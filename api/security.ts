import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  handleAdminLogin,
  verifyAdminToken,
  handleAdminLogout,
  getSentinelStats,
  getIncidentReports,
  updateIncidentStatus,
  getAuditTrail,
  handleClientTelemetry,
  logIncident,
} from '../scripts/sentinelBackendService.js';

// Vercel Serverless Function Handler for /api/security/*
export default async function handler(req: IncomingMessage & { query?: any; body?: any }, res: ServerResponse) {
  const urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = urlObj.pathname;
  const method = req.method || 'GET';

  // Apply strict HTTP security headers
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  res.setHeader('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://api.fontshare.com; font-src 'self' https://fonts.gstatic.com https://cdn.fontshare.com data:; img-src 'self' data: blob: https:; media-src 'self' data: blob:; connect-src 'self' blob: data: https://generativelanguage.googleapis.com; worker-src 'self' blob:; object-src 'none'; frame-ancestors 'none';"
  );

  // CORS for same-origin APIs
  const reqOrigin = req.headers['origin'] as string;
  const referer = req.headers['referer'] as string;
  let allowedOrigin = '*';
  if (reqOrigin) {
    allowedOrigin = reqOrigin;
  } else if (referer) {
    try {
      allowedOrigin = new URL(referer).origin;
    } catch {
      allowedOrigin = '*';
    }
  }
  
  res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, x-sentinel-token, x-sentinel-session');
  res.setHeader('Access-Control-Allow-Credentials', 'true');

  if (method === 'OPTIONS') {
    res.statusCode = 200;
    res.end();
    return;
  }

  // Parse request body if not already parsed
  let body: any = req.body;
  if (!body && method === 'POST') {
    body = await new Promise((resolve) => {
      let data = '';
      req.on('data', (c) => (data += c));
      req.on('end', () => {
        try {
          resolve(data ? JSON.parse(data) : {});
        } catch {
          resolve({});
        }
      });
    });
  }

  const clientIp = (req.headers['x-forwarded-for'] ? String(req.headers['x-forwarded-for']).split(',')[0].trim() : null) || '127.0.0.1';
  const userAgent = (req.headers['user-agent'] as string) || 'unknown';

  // Extract auth token from Header, Cookie, Query, or Body
  let token: string | null = null;
  const authHeader = req.headers['authorization'] || req.headers['x-sentinel-token'];
  if (typeof authHeader === 'string') {
    token = authHeader.replace(/^Bearer\s+/i, '');
  } else if (req.headers['cookie']) {
    const match = req.headers['cookie'].match(/(?:^|;\s*)sentinel_token=([^;]+)/);
    if (match) token = match[1];
  }
  if (!token && urlObj.searchParams.get('token')) {
    token = urlObj.searchParams.get('token');
  }
  if (!token && body?.token) {
    token = body.token;
  }

  // Route matching: query param ?path=... or pathname
  const actionPath = (urlObj.searchParams.get('path') || pathname).replace(/^\/api\/security\/?/, '');

  // 1. /api/security/auth
  if (actionPath === 'auth' || actionPath.startsWith('auth/')) {
    if (body?.action === 'login') {
      const customSession = (req.headers['x-sentinel-session'] as string) || undefined;
      const result = handleAdminLogin(body.passphrase, clientIp, userAgent, customSession);
      if (result.success && result.token) {
        res.setHeader('Set-Cookie', `sentinel_token=${result.token}; Path=/; HttpOnly; SameSite=Strict; Secure; Max-Age=7200`);
      }
      res.statusCode = result.success ? 200 : (result.error === 'ACCOUNT_LOCKED_TEMPORARILY' ? 429 : 401);
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(result));
      return;
    } else if (body?.action === 'verify') {
      const isValid = verifyAdminToken(body.token || token);
      res.statusCode = isValid ? 200 : 401;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ success: isValid, valid: isValid }));
      return;
    } else if (body?.action === 'logout') {
      const result = handleAdminLogout(body.token || token || '');
      res.setHeader('Set-Cookie', 'sentinel_token=; Path=/; HttpOnly; SameSite=Strict; Secure; Max-Age=0');
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(result));
      return;
    }
    res.statusCode = 400;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ success: false, error: 'INVALID_ACTION' }));
    return;
  }

  // 2. /api/security/telemetry (Public client behavioral telemetry)
  if (actionPath === 'telemetry') {
    const telemetryData = body || {};
    const result = handleClientTelemetry(telemetryData, clientIp, userAgent);
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ success: true, assessed: result }));
    return;
  }

  // Admin authorization gate for protected endpoints
  if (!verifyAdminToken(token)) {
    res.statusCode = 401;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ success: false, error: 'UNAUTHORIZED' }));
    return;
  }

  // 3. /api/security/stats & /api/security/status
  if (actionPath === 'stats' || actionPath === 'status') {
    const stats = await getSentinelStats();
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ success: true, stats, status: stats.systemStatus }));
    return;
  }

  // 4. /api/security/incidents
  if (actionPath === 'incidents') {
    if (method === 'GET') {
      const severity = urlObj.searchParams.get('severity') || undefined;
      const limit = parseInt(urlObj.searchParams.get('limit') || '50', 10);
      let incidents = getIncidentReports(severity);
      if (!isNaN(limit)) {
        incidents = incidents.slice(0, limit);
      }
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ success: true, incidents }));
      return;
    } else if (method === 'POST') {
      const { incidentId, updates } = body || {};
      const updated = updateIncidentStatus(incidentId, updates);
      res.statusCode = updated ? 200 : 404;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ success: !!updated, incident: updated }));
      return;
    }
  }

  // 5. /api/security/audit
  if (actionPath === 'audit') {
    const limit = parseInt(urlObj.searchParams.get('limit') || '100', 10);
    let auditLogs = getAuditTrail();
    if (!isNaN(limit)) {
      auditLogs = auditLogs.slice(0, limit);
    }
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ success: true, auditLogs, audit: auditLogs }));
    return;
  }

  // 6. /api/security/simulate
  if (actionPath === 'simulate' && method === 'POST') {
    const { attackType } = body || {};
    const simIncident = logIncident({
      category: attackType === 'REA_DECOMPILATION' ? 'REA_AUTOMATION' : 'ASSET_EXTRACTION',
      severity: 'high',
      threatScore: 82,
      route: '/models/astronaut.glb',
      sessionId: 'simulated-session-' + Date.now(),
      sourceIp: clientIp,
      userAgent: 'AdversarialSimulationAgent/1.0',
      description: `Simulated attack trigger: ${attackType || 'GENERIC_EXTRACTION'}`,
      technicalEvidence: { simulated: true, attackType },
      mitigationStatus: 'monitored',
      actionsTaken: ['SIMULATION_LOGGED'],
    });
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ success: true, incident: simIncident }));
    return;
  }

  res.statusCode = 404;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ success: false, error: 'NOT_FOUND' }));
}
