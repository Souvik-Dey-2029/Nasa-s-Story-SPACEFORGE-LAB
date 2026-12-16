import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import type { Plugin } from 'vite';

/**
 * Sentinel Security Gateway & API Plugin
 * Enforces security headers, controlled asset delivery, threat scoring, and admin console APIs.
 */
function sentinelSecurityPlugin(): Plugin {
  const handler = async (req: any, res: any, next: any) => {
    // 1. Enforce strict HTTP Security Headers across all responses (NO unsafe-eval)
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
    res.setHeader('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://api.fontshare.com; font-src 'self' https://fonts.gstatic.com https://cdn.fontshare.com data:; img-src 'self' data: blob: https:; media-src 'self' data: blob:; connect-src 'self' blob: data: https://generativelanguage.googleapis.com; worker-src 'self' blob:; object-src 'none'; frame-ancestors 'none';"
    );

    const url = req.url || '';
    const method = req.method || 'GET';

    // 0. Intercept any access to hidden directories, internal cache or configuration
    if (url.includes('/.cache') || url.includes('/.env') || url.includes('/.git')) {
      res.statusCode = 403;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'FORBIDDEN_INTERNAL_RESOURCE' }));
      return;
    }

    // 2. SPA Route Rewrite for Sentinel Console & SPACEFORGE LAB
    if (url.startsWith('/sentinel-console') || url.startsWith('/spaceforge')) {
      req.url = '/index.html';
      return next();
    }

    // 3. Protected Asset Delivery & Anti-Scraping / Anti-Hotlink Interception
    const isProtectedAsset =
      url.includes('/models/') ||
      url.includes('/textures/') ||
      url.endsWith('.glb') ||
      url.endsWith('.mp3');

    if (isProtectedAsset) {
      res.setHeader('Content-Disposition', 'inline');

      const { assessIncomingRequest } = await import('./scripts/sentinelBackendService');
      const assessment = assessIncomingRequest({
        url,
        method,
        headers: req.headers,
        ip: req.socket?.remoteAddress || '127.0.0.1',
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

      return next();
    }

    // 4. Sentinel Cyber-Defense REST API Endpoints (/api/security/*)
    if (url.startsWith('/api/security/')) {
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-sentinel-token');

      if (method === 'OPTIONS') {
        res.statusCode = 200;
        res.end();
        return;
      }

      const {
        handleAdminLogin,
        verifyAdminToken,
        handleAdminLogout,
        getSentinelStats,
        getIncidentReports,
        updateIncidentStatus,
        getAuditTrail,
        handleClientTelemetry,
        logIncident,
      } = await import('./scripts/sentinelBackendService');

      const clientIp = (req.headers['x-forwarded-for'] as string)?.split(',')[0].trim() || req.socket?.remoteAddress || '127.0.0.1';
      const userAgent = (req.headers['user-agent'] as string) || 'unknown';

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
      if (url === '/api/security/auth') {
        let body = '';
        req.on('data', (c: any) => (body += c));
        req.on('end', () => {
          try {
            const parsed = body ? JSON.parse(body) : {};
            if (parsed.action === 'login') {
              const customSession = (req.headers['x-sentinel-session'] as string) || undefined;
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
          } catch (err: any) {
            res.statusCode = 500;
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

      // --- /api/security/telemetry (Public client behavioral telemetry) ---
      if (url === '/api/security/telemetry') {
        let body = '';
        req.on('data', (c: any) => (body += c));
        req.on('end', () => {
          try {
            const parsed = body ? JSON.parse(body) : {};
            const result = handleClientTelemetry(parsed, clientIp, userAgent);
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(result));
          } catch (err: any) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: false, error: err.message }));
          }
        });
        return;
      }

      // Authentication Gate: All remaining /api/security/* routes require valid admin session
      if (!verifyAdminToken(token)) {
        res.statusCode = 401;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ success: false, error: 'UNAUTHORIZED', message: 'Valid administrator session token required.' }));
        return;
      }

      // --- /api/security/stats & /api/security/status ---
      if (url === '/api/security/stats' || url === '/api/security/status') {
        const stats = await getSentinelStats();
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ success: true, stats, status: stats.systemStatus }));
        return;
      }

      // --- /api/security/incidents ---
      if (url.startsWith('/api/security/incidents')) {
        if (method === 'GET') {
          const filter = url.includes('severity=') ? url.split('severity=')[1].split('&')[0] : 'all';
          const incidents = getIncidentReports(filter);
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ success: true, incidents }));
          return;
        } else if (method === 'POST') {
          let body = '';
          req.on('data', (c: any) => (body += c));
          req.on('end', () => {
            try {
              const { incidentId, updates } = body ? JSON.parse(body) : {};
              const updated = updateIncidentStatus(incidentId, updates);
              res.statusCode = updated ? 200 : 404;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success: !!updated, incident: updated }));
            } catch (err: any) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success: false, error: err.message }));
            }
          });
          return;
        }
      }

      // --- /api/security/audit ---
      if (url === '/api/security/audit') {
        const audit = getAuditTrail();
        res.statusCode = 200;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ success: true, audit, auditLogs: audit }));
        return;
      }

      // --- /api/security/simulate ---
      if (url === '/api/security/simulate') {
        let body = '';
        req.on('data', (c: any) => (body += c));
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
          } catch (err: any) {
            res.statusCode = 400;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: false, error: err.message }));
          }
        });
        return;
      }
    }

    // 5. Existing Narration Generation Dev API
    if (url === '/api/narration/generate') {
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
      req.on('data', (chunk: any) => {
        body += chunk;
      });

      req.on('end', async () => {
        try {
          const parsed = body ? JSON.parse(body) : {};
          const { handleNarrationGeneration } = await import('./scripts/narratorBackendService');
          const result = await handleNarrationGeneration(parsed);

          res.statusCode = result.success ? 200 : (result.error === 'GEMINI_API_KEY_MISSING' ? 401 : 400);
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify(result));
        } catch (err: any) {
          res.statusCode = 500;
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({ success: false, error: 'SERVER_ERROR', message: err.message }));
        }
      });
      return;
    }

    return next();
  };

  return {
    name: 'sentinel-security-gateway',
    configureServer(server) {
      server.middlewares.use(handler);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handler);
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  if (env.GEMINI_API_KEY) {
    process.env.GEMINI_API_KEY = env.GEMINI_API_KEY;
  }
  if (env.SENTINEL_ADMIN_KEY) {
    process.env.SENTINEL_ADMIN_KEY = env.SENTINEL_ADMIN_KEY;
  }

  return {
    base: './',
    plugins: [react(), sentinelSecurityPlugin()],
    build: {
      sourcemap: false, // Strict protection against source-map exposure
      chunkSizeWarningLimit: 1500,
      rollupOptions: {
        output: {
          manualChunks: {
            'webgl-vendor': ['three', '@react-three/fiber', '@react-three/drei', 'postprocessing', '@react-three/postprocessing'],
            'animation-vendor': ['gsap', 'lenis', 'framer-motion'],
          },
        },
      },
    },
  };
});
