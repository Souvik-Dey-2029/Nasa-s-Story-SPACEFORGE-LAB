/**
 * Direct smoke test for Vercel Serverless Function entry points.
 * Verifies that api/security.ts and api/narration/generate.ts
 * initialize, resolve all backend imports without ERR_MODULE_NOT_FOUND,
 * and execute handlers correctly.
 */

import { EventEmitter } from 'node:events';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import esbuild from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

// Create a mock HTTP response object compatible with both ServerResponse and VercelResponse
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

// Create a mock HTTP request object
function createMockReq({ url = '/', method = 'GET', headers = {}, body = null }) {
  const req = new EventEmitter();
  req.url = url;
  req.method = method;
  req.headers = { host: 'localhost:3000', ...headers };
  req.body = body;
  return req;
}

async function runSmokeTests() {
  console.log('================================================================');
  console.log('VERCEL SERVERLESS FUNCTION MODULE RESOLUTION & SMOKE TESTS');
  console.log('================================================================\n');

  const tmpOutDir = path.join(os.tmpdir(), `sentinel-vercel-test-${Date.now()}`);
  fs.mkdirSync(tmpOutDir, { recursive: true });

  let passed = 0;
  let total = 0;

  function assert(condition, name, details = '') {
    total++;
    if (condition) {
      passed++;
      console.log(`  [PASS] ${name}`);
    } else {
      console.error(`  [FAIL] ${name} - ${details}`);
    }
  }

  try {
    // Compile functions using standard Node ESM target, matching Vercel's packaging
    const secBundlePath = path.join(tmpOutDir, 'security.mjs');
    await esbuild.build({
      entryPoints: [path.join(rootDir, 'api', 'security.ts')],
      bundle: true,
      platform: 'node',
      format: 'esm',
      outfile: secBundlePath,
      external: ['node:*'],
    });

    const narBundlePath = path.join(tmpOutDir, 'generate.mjs');
    await esbuild.build({
      entryPoints: [path.join(rootDir, 'api', 'narration', 'generate.ts')],
      bundle: true,
      platform: 'node',
      format: 'esm',
      outfile: narBundlePath,
      external: ['node:*'],
    });

    // 1. Test api/security.ts import & initialization
    let securityHandler;
    try {
      const mod = await import(pathToFileURL(secBundlePath).href);
      securityHandler = mod.default;
      assert(typeof securityHandler === 'function', 'api/security.ts exports valid default handler function');
    } catch (err) {
      assert(false, 'api/security.ts module resolution', err.message);
    }

    // 2. Test api/security/auth endpoint
    if (securityHandler) {
      try {
        const req = createMockReq({
          url: '/api/security/auth',
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: { action: 'login', passphrase: 'INCORRECT_PASSWORD' },
        });
        const res = createMockRes();

        await securityHandler(req, res);
        assert(res.statusCode === 401, 'POST /api/security/auth rejected invalid credentials (HTTP 401)', JSON.stringify(res.body));
      } catch (err) {
        assert(false, 'POST /api/security/auth handler crashed', err.message);
      }
    }

    // 3. Test api/security/telemetry endpoint
    if (securityHandler) {
      try {
        const req = createMockReq({
          url: '/api/security/telemetry',
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: { mouseMovements: 45, mouseEntropy: 3.8, scrollEvents: 12 },
        });
        const res = createMockRes();

        await securityHandler(req, res);
        assert(res.statusCode === 200 && res.body?.success === true, 'POST /api/security/telemetry processed telemetry data successfully (HTTP 200)', JSON.stringify(res.body));
      } catch (err) {
        assert(false, 'POST /api/security/telemetry handler crashed', err.message);
      }
    }

    // 4. Test api/narration/generate.ts import & initialization
    let narrationHandler;
    try {
      const mod = await import(pathToFileURL(narBundlePath).href);
      narrationHandler = mod.default;
      assert(typeof narrationHandler === 'function', 'api/narration/generate.ts exports valid default handler function');
    } catch (err) {
      assert(false, 'api/narration/generate.ts module resolution', err.message);
    }

    // 5. Test api/narration/generate.ts GET rejection (Method Not Allowed)
    if (narrationHandler) {
      try {
        const req = createMockReq({
          url: '/api/narration/generate',
          method: 'GET',
        });
        const res = createMockRes();

        await narrationHandler(req, res);
        assert(res.statusCode === 405, 'GET /api/narration/generate rejected with HTTP 405 Method Not Allowed', JSON.stringify(res.body));
      } catch (err) {
        assert(false, 'GET /api/narration/generate handler crashed', err.message);
      }
    }

    // 6. Test api/narration/generate.ts POST handler invocation
    if (narrationHandler) {
      try {
        const req = createMockReq({
          url: '/api/narration/generate',
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: { narrationId: 'hero_01_welcome' },
        });
        const res = createMockRes();

        await narrationHandler(req, res);
        const isExpected = res.statusCode === 200 || res.statusCode === 401 || (res.statusCode === 400 && res.body?.error);
        assert(
          isExpected,
          `POST /api/narration/generate executed without ERR_MODULE_NOT_FOUND (HTTP ${res.statusCode})`,
          JSON.stringify(res.body)
        );
      } catch (err) {
        assert(false, 'POST /api/narration/generate handler crashed', err.message);
      }
    }
  } finally {
    try {
      fs.rmSync(tmpOutDir, { recursive: true, force: true });
    } catch {}
  }

  console.log(`\n================================================================`);
  console.log(`SMOKE TESTS COMPLETED: ${passed} / ${total} PASSED`);
  console.log(`================================================================\n`);

  if (passed !== total) {
    process.exit(1);
  }
}

runSmokeTests();
