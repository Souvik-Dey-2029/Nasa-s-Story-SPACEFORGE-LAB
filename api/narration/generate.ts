import { handleNarrationGeneration } from '../../scripts/narratorBackendService.js';

export default async function handler(req: any, res: any) {
  // Set CORS headers for API calls
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    if (typeof res.status === 'function') {
      return res.status(200).end();
    } else {
      res.statusCode = 200;
      return res.end();
    }
  }

  if (req.method !== 'POST') {
    const payload = {
      success: false,
      error: 'METHOD_NOT_ALLOWED',
      message: 'Only POST requests are supported on this endpoint.',
    };
    if (typeof res.status === 'function') {
      return res.status(405).json(payload);
    } else {
      res.statusCode = 405;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify(payload));
    }
  }

  // Parse body if req is stream (Node standard http) or string
  let body = req.body;
  if (!body && typeof req.on === 'function') {
    body = await new Promise((resolve) => {
      let data = '';
      req.on('data', (c: any) => (data += c));
      req.on('end', () => {
        try {
          resolve(data ? JSON.parse(data) : {});
        } catch {
          resolve({});
        }
      });
    });
  } else if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }

  try {
    const result = await handleNarrationGeneration(body || {});
    const status = result.success ? 200 : (result.error === 'GEMINI_API_KEY_MISSING' || result.error === 'GEMINI_API_KEY_INVALID' ? 401 : 400);
    if (typeof res.status === 'function') {
      return res.status(status).json(result);
    } else {
      res.statusCode = status;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify(result));
    }
  } catch (err: any) {
    const errorPayload = {
      success: false,
      error: 'SERVER_ERROR',
      message: err?.message || 'An unexpected error occurred during narration generation.',
    };
    if (typeof res.status === 'function') {
      return res.status(500).json(errorPayload);
    } else {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      return res.end(JSON.stringify(errorPayload));
    }
  }
}
