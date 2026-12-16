/**
 * Sentinel Modular Storage Layer
 * Supports:
 * 1. FileStorageAdapter (Local development & fallback: .cache/security or /tmp/security)
 * 2. VercelKVAdapter (Production Vercel deployment via Upstash / Vercel KV REST API)
 *
 * Does NOT use Supabase or external heavy relational databases.
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export interface StorageAdapter {
  name: string;
  isCloud: boolean;
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T): Promise<void>;
}

// ---------------------------------------------------------------------------
// 1. Local File Storage Adapter
// ---------------------------------------------------------------------------
export class FileStorageAdapter implements StorageAdapter {
  name = 'LocalFileStorage';
  isCloud = false;
  private baseDir: string;

  constructor() {
    // In Vercel serverless functions, the root is read-only, so use /tmp if not in dev
    const isVercel = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
    if (isVercel) {
      this.baseDir = path.resolve('/tmp', 'sentinel-storage');
    } else {
      this.baseDir = path.resolve(process.cwd(), '.cache', 'security');
    }
    this.ensureDir();
  }

  private ensureDir() {
    try {
      if (!fs.existsSync(this.baseDir)) {
        fs.mkdirSync(this.baseDir, { recursive: true, mode: 0o700 });
      }
    } catch {}
  }

  async get<T>(key: string): Promise<T | null> {
    this.ensureDir();
    const filePath = path.join(this.baseDir, `${key}.json`);
    if (!fs.existsSync(filePath)) return null;
    try {
      const raw = fs.readFileSync(filePath, 'utf8');
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  async set<T>(key: string, value: T): Promise<void> {
    this.ensureDir();
    const filePath = path.join(this.baseDir, `${key}.json`);
    const tmpPath = `${filePath}.${Date.now()}.${crypto.randomBytes(4).toString('hex')}.tmp`;
    try {
      fs.writeFileSync(tmpPath, JSON.stringify(value, null, 2), { encoding: 'utf8', mode: 0o600 });
      fs.renameSync(tmpPath, filePath);
    } catch (err) {
      try {
        if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
      } catch {}
    }
  }
}

// ---------------------------------------------------------------------------
// 2. Vercel KV / Upstash Redis REST Adapter (Zero-dependency HTTP REST)
// ---------------------------------------------------------------------------
export class VercelKVAdapter implements StorageAdapter {
  name = 'VercelKVStorage';
  isCloud = true;
  private url: string;
  private token: string;

  constructor(url: string, token: string) {
    this.url = url.replace(/\/$/, '');
    this.token = token;
  }

  async get<T>(key: string): Promise<T | null> {
    try {
      const res = await fetch(`${this.url}/get/${encodeURIComponent(key)}`, {
        headers: {
          Authorization: `Bearer ${this.token}`,
        },
      });
      if (!res.ok) return null;
      const data = await res.json();
      if (!data || data.result === null || data.result === undefined) return null;
      let val = data.result;
      if (typeof val === 'string') {
        try {
          val = JSON.parse(val);
          // Safeguard against double-stringified payloads
          if (typeof val === 'string') {
            try {
              val = JSON.parse(val);
            } catch {}
          }
        } catch {
          // Keep raw string if not valid JSON
        }
      }
      return val as T;
    } catch (err) {
      console.error(`[Sentinel VercelKV] Error getting key ${key}:`, err);
      return null;
    }
  }

  async set<T>(key: string, value: T): Promise<void> {
    try {
      const body = typeof value === 'string' ? value : JSON.stringify(value);
      await fetch(`${this.url}/set/${encodeURIComponent(key)}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.token}`,
          'Content-Type': 'application/json',
        },
        body: typeof value === 'string' ? JSON.stringify(value) : body,
      });
    } catch (err) {
      console.error(`[Sentinel VercelKV] Error setting key ${key}:`, err);
    }
  }
}

// ---------------------------------------------------------------------------
// Storage Factory
// ---------------------------------------------------------------------------
export function getStorageAdapter(): StorageAdapter {
  const kvUrl = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const kvToken = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

  if (kvUrl && kvToken) {
    return new VercelKVAdapter(kvUrl, kvToken);
  }

  return new FileStorageAdapter();
}
