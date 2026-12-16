import { EventEmitter } from 'node:events';
import path from 'node:path';
import os from 'node:os';
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import esbuild from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

function createMockRes() {
  const headers = {};
  const res = new EventEmitter();
  res.statusCode = 200;
  res.headersSent = false;
  res.body = null;

  res.setHeader = (key, val) => {
    headers[key.toLowerCase()] = val;
  };
  res.getHeader = (key) => headers[key.toLowerCase()];
  res.status = function (code) {
    this.statusCode = code;
    return this;
  };
  res.json = function (data) {
    this.body = data;
    this.emit('finish');
    return this;
  };
  res.end = function (data) {
    if (data && !this.body) {
      try {
        this.body = JSON.parse(data);
      } catch {
        this.body = data;
      }
    }
    this.emit('finish');
    return this;
  };
  return res;
}

function createMockReq({ url = '/', method = 'GET', headers = {}, body = null }) {
  const req = new EventEmitter();
  req.url = url;
  req.method = method;
  req.headers = { host: 'localhost:3000', ...headers };
  req.body = body;
  return req;
}

async function testLifecycle() {
  console.log('================================================================');
  console.log('SENTINEL CONSOLE AUTHENTICATION LIFECYCLE VERIFICATION');
  console.log('================================================================\n');

  const tmpOutDir = path.join(os.tmpdir(), `sentinel-lifecycle-test-${Date.now()}`);
  fs.mkdirSync(tmpOutDir, { recursive: true });

  const secBundlePath = path.join(tmpOutDir, 'security.mjs');
  await esbuild.build({
    entryPoints: [path.join(rootDir, 'api', 'security.ts')],
    bundle: true,
    platform: 'node',
    format: 'esm',
    outfile: secBundlePath,
    external: ['node:*'],
  });

  const { default: securityHandler } = await import(pathToFileURL(secBundlePath).href);

  const { getAdminSecret } = await import('./sentinelBackendService.ts');
  const validSecret = getAdminSecret();

  let total = 0;
  let passed = 0;
  function assert(cond, name, info = '') {
    total++;
    if (cond) {
      passed++;
      console.log(`  [PASS] ${name}`);
    } else {
      console.error(`  [FAIL] ${name} - ${info}`);
    }
  }

  // 1. Invalid login
  const req1 = createMockReq({
    url: '/api/security/auth',
    method: 'POST',
    body: { action: 'login', passphrase: 'WRONG_PASSWORD_123' },
  });
  const res1 = createMockRes();
  await securityHandler(req1, res1);
  assert(res1.statusCode === 401 && res1.body?.success === false, '1. Invalid key correctly rejected with HTTP 401');

  // 2. Valid login
  const req2 = createMockReq({
    url: '/api/security/auth',
    method: 'POST',
    body: { action: 'login', passphrase: validSecret },
  });
  const res2 = createMockRes();
  await securityHandler(req2, res2);
  const issuedToken = res2.body?.token;
  assert(res2.statusCode === 200 && issuedToken && typeof issuedToken === 'string', '2. Valid key successfully issues signed token');

  // 3. Verify token
  const req3 = createMockReq({
    url: '/api/security/auth',
    method: 'POST',
    body: { action: 'verify', token: issuedToken },
  });
  const res3 = createMockRes();
  await securityHandler(req3, res3);
  assert(res3.statusCode === 200 && res3.body?.valid === true, '3. Issued token passes verification with HTTP 200');

  // 4. Fetch Stats
  const req4 = createMockReq({
    url: '/api/security/stats',
    method: 'GET',
    headers: { authorization: `Bearer ${issuedToken}` },
  });
  const res4 = createMockRes();
  await securityHandler(req4, res4);
  assert(res4.statusCode === 200 && res4.body?.stats?.systemStatus, '4. GET /api/security/stats returns operational stats');

  // 5. Fetch Status (alias)
  const req5 = createMockReq({
    url: '/api/security/status',
    method: 'GET',
    headers: { authorization: `Bearer ${issuedToken}` },
  });
  const res5 = createMockRes();
  await securityHandler(req5, res5);
  assert(res5.statusCode === 200 && res5.body?.status, '5. GET /api/security/status alias succeeds with HTTP 200');

  // 6. Fetch Incidents
  const req6 = createMockReq({
    url: '/api/security/incidents?severity=all',
    method: 'GET',
    headers: { authorization: `Bearer ${issuedToken}` },
  });
  const res6 = createMockRes();
  await securityHandler(req6, res6);
  assert(res6.statusCode === 200 && Array.isArray(res6.body?.incidents), '6. GET /api/security/incidents returns incidents array');

  // 7. Fetch Audit Trail (returns both audit and auditLogs)
  const req7 = createMockReq({
    url: '/api/security/audit',
    method: 'GET',
    headers: { authorization: `Bearer ${issuedToken}` },
  });
  const res7 = createMockRes();
  await securityHandler(req7, res7);
  assert(
    res7.statusCode === 200 && Array.isArray(res7.body?.auditLogs) && Array.isArray(res7.body?.audit),
    '7. GET /api/security/audit returns array in both auditLogs and audit properties'
  );

  // 8. Logout
  const req8 = createMockReq({
    url: '/api/security/auth',
    method: 'POST',
    body: { action: 'logout', token: issuedToken },
  });
  const res8 = createMockRes();
  await securityHandler(req8, res8);
  assert(res8.statusCode === 200, '8. Admin logout successfully executes');

  // 9. Re-verify revoked token
  const req9 = createMockReq({
    url: '/api/security/auth',
    method: 'POST',
    body: { action: 'verify', token: issuedToken },
  });
  const res9 = createMockRes();
  await securityHandler(req9, res9);
  assert(res9.statusCode === 401 && res9.body?.valid === false, '9. Revoked token is rejected with HTTP 401');

  fs.rmSync(tmpOutDir, { recursive: true, force: true });

  console.log(`\n================================================================`);
  console.log(`LIFECYCLE VERIFICATION: ${passed} / ${total} PASSED`);
  console.log(`================================================================\n`);

  if (passed !== total) process.exit(1);
}

testLifecycle().catch((err) => {
  console.error(err);
  process.exit(1);
});
