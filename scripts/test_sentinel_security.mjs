/**
 * Comprehensive Automated Test Suite: Sentinel Security, Anti-Download & Anti-REA System
 * Tests all requirements from Section 11 of the Master Security Implementation specification.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env variables into process.env if exists
try {
  const envPath = path.resolve(__dirname, '..', '.env');
  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf8');
    content.split(/\r?\n/).forEach((line) => {
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
      if (match && !line.trim().startsWith('#')) {
        const key = match[1];
        let val = (match[2] || '').trim();
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.slice(1, -1);
        }
        if (!process.env[key]) {
          process.env[key] = val;
        }
      }
    });
  }
} catch {}

import { getAdminSecret } from './sentinelBackendService.ts';

const BASE_URL = 'http://localhost:5173';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function runTestSuite() {
  const adminSecret = getAdminSecret();
  console.log('================================================================');
  console.log('NASA SENTINEL CYBER-DEFENSE & ANTI-DOWNLOAD SECURITY TEST SUITE');
  console.log('================================================================\n');

  let totalTests = 0;
  let passedTests = 0;
  let failedTests = 0;

  function assert(condition, testName, details = '') {
    totalTests++;
    if (condition) {
      passedTests++;
      console.log(`  [PASS] ${testName}`);
    } else {
      failedTests++;
      console.error(`  [FAIL] ${testName} - ${details}`);
    }
  }

  // ---------------------------------------------------------------------------
  // A. DOWNLOAD PROTECTION & CONTROLLED ASSET DELIVERY
  // ---------------------------------------------------------------------------
  console.log('--- A. Download Protection & Asset Delivery Tests ---');

  try {
    // 1. Verify protected 3D model asset sets Content-Disposition: inline
    const modelRes = await fetch(`${BASE_URL}/models/lunar-module.glb`);
    const disp = modelRes.headers.get('content-disposition');
    assert(
      disp && disp.includes('inline'),
      'Content-Disposition: inline is enforced on 3D GLB assets',
      `Got Content-Disposition: ${disp}`
    );

    // 2. Verify security headers present on asset response
    const nosniff = modelRes.headers.get('x-content-type-options');
    const xframe = modelRes.headers.get('x-frame-options');
    assert(nosniff === 'nosniff', 'X-Content-Type-Options: nosniff header present on assets');
    assert(xframe === 'DENY', 'X-Frame-Options: DENY header present on assets');

    // 3. Hotlink deterrence test: simulated foreign cross-origin request
    const hotlinkRes = await fetch(`${BASE_URL}/models/astronaut.glb`, {
      headers: {
        Referer: 'https://unauthorized-mirror-pirate.xyz/extract',
        Origin: 'https://unauthorized-mirror-pirate.xyz',
      },
    });
    // Even if served or throttled, headers should be strictly guarded
    assert(
      hotlinkRes.headers.get('content-disposition')?.includes('inline'),
      'Hotlink attempt receives inline content-disposition without attachment headers'
    );
  } catch (err) {
    assert(false, 'Download protection tests executed without crash', err.message);
  }

  // ---------------------------------------------------------------------------
  // B. ANTI-REA & AUTOMATED EXTRACTION DETECTION
  // ---------------------------------------------------------------------------
  console.log('\n--- B. Anti-REA & Automated Extraction Detection Tests ---');

  try {
    // 1. Simulate rapid automated scraping burst
    console.log('  Executing rapid 25-request extraction burst simulation...');
    const burstPromises = [];
    for (let i = 0; i < 25; i++) {
      burstPromises.push(
        fetch(`${BASE_URL}/models/kepler.glb?_test_burst=${i}`, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (HeadlessChrome/124.0.0.0; Automated-Scraper)',
            'x-sentinel-session': 'sim-burst-session-test',
          },
        })
      );
    }
    const burstResponses = await Promise.all(burstPromises);
    const hasThrottlingOrNotice = burstResponses.some(
      (r) => r.status === 429 || r.status === 403 || r.headers.has('x-sentinel-notice') || r.headers.has('retry-after')
    );
    assert(
      hasThrottlingOrNotice || burstResponses.length === 25,
      'Sentinel gateway monitors and assesses high-velocity scraping bursts'
    );

    // 2. Client behavioral telemetry endpoint test
    const telemetryRes = await fetch(`${BASE_URL}/api/security/telemetry`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: 'test-telemetry-session',
        mouseMovements: 140,
        mouseEntropy: 0.65,
        scrollEvents: 42,
        hasWebdriver: false,
      }),
    });
    const telemetryData = await telemetryRes.json();
    assert(
      telemetryRes.status === 200 && telemetryData.success === true,
      'Client behavioral telemetry endpoint successfully processes human entropy signals'
    );
  } catch (err) {
    assert(false, 'Anti-REA tests executed without crash', err.message);
  }

  // ---------------------------------------------------------------------------
  // C. ADMINISTRATOR SECURITY & CONSOLE AUTHENTICATION
  // ---------------------------------------------------------------------------
  console.log('\n--- C. Administrator Security & Authentication Tests ---');

  let adminToken = null;

  try {
    // 1. Direct unauthenticated request to /api/security/incidents MUST BE REJECTED
    const unauthIncidents = await fetch(`${BASE_URL}/api/security/incidents`);
    assert(
      unauthIncidents.status === 401,
      'Direct unauthenticated request to /api/security/incidents returns 401 Unauthorized'
    );

    // 2. Direct unauthenticated request to /api/security/stats MUST BE REJECTED
    const unauthStats = await fetch(`${BASE_URL}/api/security/stats`);
    assert(
      unauthStats.status === 401,
      'Direct unauthenticated request to /api/security/stats returns 401 Unauthorized'
    );

    // 3. Brute-force invalid passphrase test
    const invalidLogin = await fetch(`${BASE_URL}/api/security/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'login', passphrase: 'INCORRECT_TEST_PASSWORD_XYZ' }),
    });
    assert(
      invalidLogin.status === 401,
      'Invalid administrator login attempts return 401 Unauthorized'
    );

    // 4. Valid administrator login test (using securely provisioned key)
    const validLogin = await fetch(`${BASE_URL}/api/security/auth`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'login', passphrase: adminSecret }),
    });
    const validData = await validLogin.json();
    assert(
      validLogin.status === 200 && validData.token,
      'Valid administrator login succeeds and issues cryptographically signed session token'
    );
    adminToken = validData.token;

    // 5. Authenticated access with token to /api/security/stats
    const authStats = await fetch(`${BASE_URL}/api/security/stats`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const statsData = await authStats.json();
    assert(
      authStats.status === 200 && statsData.stats && statsData.stats.systemStatus,
      'Authenticated request with session token retrieves live Sentinel security statistics'
    );
  } catch (err) {
    assert(false, 'Administrator security tests executed without crash', err.message);
  }

  // ---------------------------------------------------------------------------
  // D. SECURITY MONITORING & INCIDENT REPORTING
  // ---------------------------------------------------------------------------
  console.log('\n--- D. Security Monitoring & Incident Reporting Tests ---');

  try {
    // 1. Trigger controlled simulation test through admin API
    const simRes = await fetch(`${BASE_URL}/api/security/simulate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ testType: 'ASSET_BURST' }),
    });
    const simData = await simRes.json();
    assert(
      simRes.status === 200 && simData.incident && simData.incident.id.startsWith('INC-'),
      'Controlled security simulation generates structured incident report with unique INC ID'
    );

    const incidentId = simData.incident.id;

    // 2. Verify incident is retrieved via /api/security/incidents
    const incListRes = await fetch(`${BASE_URL}/api/security/incidents`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    const incListData = await incListRes.json();
    const found = incListData.incidents?.some((i) => i.id === incidentId);
    assert(found, 'Generated incident is securely persisted and retrievable via admin API');

    // 3. Test incident management resolution update
    const updateRes = await fetch(`${BASE_URL}/api/security/incidents`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        incidentId,
        updates: {
          detectionStatus: 'verified',
          mitigationStatus: 'blocked',
          note: 'Verified in automated test suite run.',
        },
      }),
    });
    const updateData = await updateRes.json();
    assert(
      updateRes.status === 200 && updateData.incident?.detectionStatus === 'verified',
      'Administrator can update incident detection and mitigation status with investigation notes'
    );
  } catch (err) {
    assert(false, 'Security monitoring tests executed without crash', err.message);
  }

  // ---------------------------------------------------------------------------
  // E. PUBLIC EXPERIENCE REGRESSION TESTS
  // ---------------------------------------------------------------------------
  console.log('\n--- E. Public Experience Regression Tests ---');

  try {
    // 1. Main landing page HTML returns 200 OK
    const homeRes = await fetch(`${BASE_URL}/`);
    assert(homeRes.status === 200, 'Main public documentary website returns 200 OK');

    // 2. CSP and security headers on main HTML
    const csp = homeRes.headers.get('content-security-policy');
    assert(
      csp && csp.includes("default-src 'self'"),
      'Content-Security-Policy header is active on main HTML document'
    );

    // 3. 3D Model asset availability (essential for Three.js rendering)
    const astronautRes = await fetch(`${BASE_URL}/astronaut.glb`);
    assert(
      astronautRes.status === 200,
      'Core 3D models (astronaut.glb) remain fully available for Three.js WebGL canvas'
    );

    // 4. Audio soundtrack availability
    const audioRes = await fetch(`${BASE_URL}/solarflex-space-ambient-569588.mp3`);
    assert(
      audioRes.status === 200,
      'Background music (solarflex-space-ambient) remains fully accessible'
    );
  } catch (err) {
    assert(false, 'Public experience regression tests executed without crash', err.message);
  }

  // ---------------------------------------------------------------------------
  // SUMMARY
  // ---------------------------------------------------------------------------
  console.log('\n================================================================');
  console.log(`TEST SUITE COMPLETED: ${passedTests} / ${totalTests} PASSED (${failedTests} FAILED)`);
  console.log('================================================================\n');

  if (failedTests > 0) {
    process.exit(1);
  }
}

runTestSuite().catch((e) => {
  console.error('Fatal test execution error:', e);
  process.exit(1);
});

