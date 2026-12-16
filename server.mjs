/**
 * NASA Sentinel Cyber-Defense Production Gateway Server
 * Production HTTP service delivering static assets from dist/ with strict security headers,
 * asset gatekeeping, anti-scraping threat assessment, and administrator APIs.
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.resolve(__dirname, 'dist');
const PORT = process.env.PORT || 4173;

// Load .env variables into process.env if exists
try {
  const envPath = path.resolve(__dirname, '.env');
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

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.mp4': 'video/mp4',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
};

async function main() {
  const {
    assessIncomingRequest,
    handleAdminLogin,
    verifyAdminToken,
    handleAdminLogout,
    getSentinelStats,
    getIncidentReports,
    updateIncidentStatus,
    getAuditTrail,
    handleClientTelemetry,
    logIncident,
  } = await import('./scripts/sentinelBackendService.ts');

  const { handleNarrationGeneration } = await import('./scripts/narratorBackendService.ts');

  const server = http.createServer(async (req, res) => {
    const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    const pathname = urlObj.pathname;
    const method = req.method || 'GET';
    const clientIp = (req.headers['x-forwarded-for'] ? String(req.headers['x-forwarded-for']).split(',')[0].trim() : null) || req.socket.remoteAddress || '127.0.0.1';
    const userAgent = req.headers['user-agent'] || 'unknown';

    // 1. Strict HTTP Security Headers
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
    res.setHeader('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://api.fontshare.com; font-src 'self' https://fonts.gstatic.com https://cdn.fontshare.com data:; img-src 'self' data: blob: https:; media-src 'self' data: blob:; connect-src 'self' blob: data: https://generativelanguage.googleapis.com; worker-src 'self' blob:; object-src 'none'; frame-ancestors 'none';"
    );

    // 2. Protected Asset Assessment & Delivery
    const isProtectedAsset =
      pathname.includes('/models/') ||
      pathname.includes('/textures/') ||
      pathname.endsWith('.glb') ||
      pathname.endsWith('.mp3');

    if (isProtectedAsset) {
      res.setHeader('Content-Disposition', 'inline');

      const assessment = assessIncomingRequest({
        url: pathname,
        method,
        headers: req.headers,
        ip: clientIp,
      });

      if (!assessment.allowed) {
        res.statusCode = 403;
        res.setHeader('Content-Type', 'application/json');
        res.end(
          JSON.stringify({
            error: 'SENTINEL_ACCESS_RESTRICTED',
            message: 'Automated asset extraction attempt intercepted and recorded.',
            threatScore: assessment.threatScore,
            reason: assessment.reason,
          })
        );
        return;
      }

      if (assessment.action === 'THROTTLE' && assessment.headers) {
        for (const [k, v] of Object.entries(assessment.headers)) {
          res.setHeader(k, v);
        }
      }
    }

    // 3. API Endpoints
    if (pathname.startsWith('/api/security/')) {
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-sentinel-token');

      if (method === 'OPTIONS') {
        res.statusCode = 200;
        res.end();
        return;
      }

      // Extract token from Header or Cookie
      let token = null;
      const authHeader = req.headers['authorization'] || req.headers['x-sentinel-token'];
      if (typeof authHeader === 'string') {
        token = authHeader.replace(/^Bearer\s+/i, '');
      } else if (req.headers['cookie']) {
        const match = req.headers['cookie'].match(/(?:^|;\s*)sentinel_token=([^;]+)/);
        if (match) token = match[1];
      }

      // --- /api/security/auth ---
      if (pathname === '/api/security/auth') {
        let body = '';
        req.on('data', (c) => (body += c));
        req.on('end', () => {
          try {
            const parsed = body ? JSON.parse(body) : {};
            if (parsed.action === 'login') {
              const customSession = (req.headers['x-sentinel-session'] ? String(req.headers['x-sentinel-session']) : undefined);
              const result = handleAdminLogin(parsed.passphrase, clientIp, userAgent, customSession);
              if (result.success && result.token) {
                res.setHeader(
                  'Set-Cookie',
                  `sentinel_token=${result.token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=7200`
                );
              }
              res.statusCode = result.success ? 200 : (result.error === 'ACCOUNT_LOCKED_TEMPORARILY' ? 429 : 401);
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify(result));
              return;
            } else if (parsed.action === 'verify') {
              const isValid = verifyAdminToken(parsed.token || token);
              res.statusCode = isValid ? 200 : 401;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success: isValid, valid: isValid }));
              return;
            } else if (parsed.action === 'logout') {
              const result = handleAdminLogout(parsed.token || token);
              res.setHeader('Set-Cookie', 'sentinel_token=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0');
              res.statusCode = 200;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify(result));
              return;
            }
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: false, error: 'INVALID_ACTION' }));
          } catch (err) {
            res.statusCode = 500;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: false, error: err.message }));
          }
        });
        return;
      }

      // --- /api/security/telemetry (Public client telemetry) ---
      if (pathname === '/api/security/telemetry') {
        let body = '';
        req.on('data', (c) => (body += c));
        req.on('end', () => {
          try {
            const parsed = body ? JSON.parse(body) : {};
            const result = handleClientTelemetry(parsed, clientIp, userAgent);
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(result));
          } catch (err) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: false, error: err.message }));
          }
        });
        return;
      }

      // CSRF check on mutating requests
      if (method === 'POST') {
        const origin = req.headers['origin'] || req.headers['referer'];
        const host = req.headers['host'];
        if (origin && host) {
          try {
            const parsedOrigin = new URL(origin, `http://${host}`);
            if (parsedOrigin.host !== host) {
              res.statusCode = 403;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success: false, error: 'CSRF_VIOLATION' }));
              return;
            }
          } catch {}
        }
      }

      // All remaining /api/security/* routes require valid HMAC session
      if (!verifyAdminToken(token)) {
        res.statusCode = 401;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ success: false, error: 'UNAUTHORIZED', message: 'Valid administrator session token required.' }));
        return;
      }

      // --- /api/security/stats & /api/security/status ---
      if (pathname === '/api/security/stats' || pathname === '/api/security/status') {
        const stats = await getSentinelStats();
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ success: true, stats, status: stats.systemStatus }));
        return;
      }

      // --- /api/security/incidents ---
      if (pathname.startsWith('/api/security/incidents')) {
        if (method === 'GET') {
          const filter = urlObj.searchParams.get('severity') || 'all';
          const incidents = getIncidentReports(filter);
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ success: true, incidents }));
          return;
        } else if (method === 'POST') {
          let body = '';
          req.on('data', (c) => (body += c));
          req.on('end', () => {
            try {
              const { incidentId, updates } = body ? JSON.parse(body) : {};
              const updated = updateIncidentStatus(incidentId, updates);
              res.statusCode = updated ? 200 : 404;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success: !!updated, incident: updated }));
            } catch (err) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success: false, error: err.message }));
            }
          });
          return;
        }
      }

      // --- /api/security/audit ---
      if (pathname === '/api/security/audit') {
        const audit = getAuditTrail();
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ success: true, audit, auditLogs: audit }));
        return;
      }

      // --- /api/security/simulate ---
      if (pathname === '/api/security/simulate') {
        let body = '';
        req.on('data', (c) => (body += c));
        req.on('end', () => {
          try {
            const { testType } = body ? JSON.parse(body) : {};
            let inc;
            if (testType === 'ASSET_BURST') {
              inc = logIncident({
                category: 'ASSET_EXTRACTION',
                severity: 'high',
                threatScore: 82,
                route: '/models/lunar-module.glb',
                sessionId: 'simulated-audit-session',
                sourceIp: clientIp,
                userAgent,
                description: '[SIMULATED TEST] Rapid automated 3D model enumeration detected across 18 GLB resources.',
                technicalEvidence: { burstRate: '18 requests / 1.2s', targetDir: '/public/models/' },
                mitigationStatus: 'blocked',
                actionsTaken: ['ASSET_STREAM_TERMINATED', 'SECURITY_REPORT_CREATED'],
              });
            } else {
              inc = logIncident({
                category: 'REA_AUTOMATION',
                severity: 'critical',
                threatScore: 94,
                route: '/models/astronaut.glb',
                sessionId: 'simulated-rea-session',
                sourceIp: clientIp,
                userAgent: 'Mozilla/5.0 (HeadlessChrome/124.0.0.0)',
                description: '[SIMULATED TEST] AI-agent automated extraction pipeline intercepted attempting bulk GLB decompilation.',
                technicalEvidence: { webdriverFlag: true, zeroInteractionEntropy: true, toolSignature: 'REA-Agent' },
                mitigationStatus: 'blocked',
                actionsTaken: ['SESSION_REVOKED', 'CRITICAL_NOTIFICATION_DISPATCHED'],
              });
            }
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: true, incident: inc }));
          } catch (err) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: false, error: err.message }));
          }
        });
        return;
      }
    }

    // 4. Narration Dev/Production API
    if (pathname === '/api/narration/generate') {
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

      if (method === 'OPTIONS') {
        res.statusCode = 200;
        res.end();
        return;
      }

      if (method !== 'POST') {
        res.statusCode = 405;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ success: false, error: 'METHOD_NOT_ALLOWED' }));
        return;
      }

      let body = '';
      req.on('data', (c) => (body += c));
      req.on('end', async () => {
        try {
          const parsed = body ? JSON.parse(body) : {};
          const result = await handleNarrationGeneration(parsed);
          res.statusCode = result.success ? 200 : (result.error === 'GEMINI_API_KEY_MISSING' ? 401 : 400);
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(result));
        } catch (err) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ success: false, error: 'SERVER_ERROR', message: err.message }));
        }
      });
      return;
    }

    // 5. Static File Serving from dist/ & SPA Fallback
    let relativePath = decodeURIComponent(pathname);
    if (relativePath.startsWith('/')) relativePath = relativePath.slice(1);
    let filePath = path.join(DIST_DIR, relativePath);

    // If directory or sentinel-console route, serve index.html
    if (pathname === '/' || pathname.startsWith('/sentinel-console') || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(DIST_DIR, 'index.html');
    }

    if (!fs.existsSync(filePath)) {
      res.statusCode = 404;
      res.end('Not Found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';
    res.setHeader('Content-Type', contentType);

    // Cache-Control headers: 1 year immutable for hashed assets in assets/, 0 for index.html
    if (pathname.includes('/assets/')) {
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    } else {
      res.setHeader('Cache-Control', 'no-cache, must-revalidate');
    }

    // Compression for compressible types
    const isCompressible = contentType.startsWith('text/') || contentType.includes('javascript') || contentType.includes('json');
    const acceptEncoding = req.headers['accept-encoding'] || '';

    if (isCompressible && acceptEncoding.includes('gzip')) {
      res.setHeader('Content-Encoding', 'gzip');
      const raw = fs.createReadStream(filePath);
      const gzip = zlib.createGzip();
      raw.pipe(gzip).pipe(res);
    } else {
      const raw = fs.createReadStream(filePath);
      raw.pipe(res);
    }
  });

  server.listen(PORT, () => {
    console.log(`[Sentinel] Production Gateway Server running at http://localhost:${PORT}`);
  });
}

main().catch((err) => {
  console.error('[Sentinel] Failed to initialize production server:', err);
  process.exit(1);
});

