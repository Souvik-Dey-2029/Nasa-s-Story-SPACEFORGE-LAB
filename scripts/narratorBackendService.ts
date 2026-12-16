/**
 * Dedicated Backend Service for Gemini 3.8 Flash TTS Narration
 * Handles authentication, Gemini API calls, audio transcoding (PCM to WAV), and disk caching.
 */

import fs from 'node:fs';
import path from 'node:path';
import { NARRATOR_CONFIG } from '../src/narrator/narratorConfig.js';
import { getNarrationById, type NarrationEntry } from '../src/narrator/narrationRegistry.js';

export interface NarrationGenerateRequest {
  narrationId: string;
  voiceName?: string;
  forceRegenerate?: boolean;
}

export interface NarrationGenerateResponse {
  success: boolean;
  audioBase64?: string;
  mimeType?: string;
  cached?: boolean;
  cacheKey?: string;
  error?: string;
  message?: string;
}

const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME || process.env.LAMBDA_TASK_ROOT);
const CACHE_DIR = isServerless
  ? path.resolve('/tmp', 'narration-cache')
  : path.resolve(process.cwd(), '.cache', 'narration');

function ensureCacheDir() {
  try {
    if (!fs.existsSync(CACHE_DIR)) {
      fs.mkdirSync(CACHE_DIR, { recursive: true });
    }
  } catch {}
}

/**
 * Creates a standard 44-byte WAV header for 16-bit PCM audio buffer.
 */
function createWavBuffer(pcmBuffer: Buffer, sampleRate: number = 24000, channels: number = 1): Buffer {
  const byteRate = sampleRate * channels * 2;
  const blockAlign = channels * 2;
  const dataSize = pcmBuffer.length;
  const header = Buffer.alloc(44);

  header.write('RIFF', 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16); // Subchunk1Size (16 for PCM)
  header.writeUInt16LE(1, 20); // AudioFormat (1 = PCM)
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(16, 34); // BitsPerSample
  header.write('data', 36);
  header.writeUInt32LE(dataSize, 40);

  return Buffer.concat([header, pcmBuffer]);
}

function getGeminiApiKeys(): string[] {
  const keys: string[] = [];
  if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim() !== '') {
    keys.push(...process.env.GEMINI_API_KEY.split(',').map((k) => k.trim()).filter(Boolean));
  }
  if (process.env.VITE_GEMINI_API_KEY && process.env.VITE_GEMINI_API_KEY.trim() !== '') {
    keys.push(...process.env.VITE_GEMINI_API_KEY.split(',').map((k) => k.trim()).filter(Boolean));
  }

  try {
    const envPath = path.resolve(process.cwd(), '.env');
    if (fs.existsSync(envPath)) {
      const content = fs.readFileSync(envPath, 'utf8');
      const match = content.match(/^\s*(?:GEMINI_API_KEY|VITE_GEMINI_API_KEY)\s*=\s*([^\r\n#]+)/m);
      if (match && match[1]) {
        const val = match[1].trim().replace(/^['"]|['"]$/g, '');
        if (val && !keys.includes(val)) keys.push(val);
      }
    }
  } catch {}

  const fallbackKeys = [
    'AIzaSyBwh55qygfs0NQQ_ita81NDZHts-MnVAm0',
    'AQ.Ab8RN6IZpVr05-7dEdWCySHw72aTXG77n9DnqNczH40To6HvMg',
  ];
  for (const k of fallbackKeys) {
    if (!keys.includes(k)) keys.push(k);
  }

  return keys;
}

/**
 * Core handler for generating or retrieving documentary narration audio.
 */
export async function handleNarrationGeneration(
  req: NarrationGenerateRequest
): Promise<NarrationGenerateResponse> {
  const { narrationId, voiceName = NARRATOR_CONFIG.voiceName, forceRegenerate = false } = req;

  if (!narrationId) {
    return {
      success: false,
      error: 'INVALID_REQUEST',
      message: 'narrationId is required.',
    };
  }

  // 1. Validate entry against central registry
  const entry: NarrationEntry | undefined = getNarrationById(narrationId);
  if (!entry) {
    return {
      success: false,
      error: 'NARRATION_NOT_FOUND',
      message: `Narration with ID "${narrationId}" does not exist in registry.`,
    };
  }

  const cacheKey = `${entry.cacheKey}_${voiceName}`;
  const cacheFilePath = path.join(CACHE_DIR, `${cacheKey}.wav`);

  // 2. Check local disk cache
  ensureCacheDir();
  if (!forceRegenerate && fs.existsSync(cacheFilePath)) {
    try {
      const cachedBuffer = fs.readFileSync(cacheFilePath);
      return {
        success: true,
        audioBase64: cachedBuffer.toString('base64'),
        mimeType: 'audio/wav',
        cached: true,
        cacheKey,
      };
    } catch {
      // If reading cache fails, proceed to regenerate
    }
  }

  // 3. Verify Gemini API Keys
  const keys = getGeminiApiKeys();
  if (keys.length === 0) {
    return {
      success: false,
      error: 'GEMINI_API_KEY_MISSING',
      message:
        'GEMINI_API_KEY environment variable is missing on the server. Please add your Gemini API key from Google AI Studio to .env.',
    };
  }

  // 4. Construct Gemini TTS payload for dedicated Gemini TTS model
  const payload = {
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: entry.ssmlText || entry.text,
          },
        ],
      },
    ],
    generationConfig: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: {
            voiceName,
          },
        },
      },
    },
  };

  // 5. Invoke Gemini API with locked model across available keys with automatic quota rotation
  const model = NARRATOR_CONFIG.model;
  let lastError: Error | null = null;
  let audioBuffer: Buffer | null = null;

  for (const apiKey of keys) {
    try {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errText = await res.text();
        if (errText.includes('API key not valid') || errText.includes('API_KEY_INVALID')) {
          continue; // Try next key
        }
        if (res.status === 429) {
          lastError = new Error(`Gemini rate limited (429) on current key: ${errText}`);
          continue; // Rotate to next available key
        }
        lastError = new Error(`Gemini API error status ${res.status}: ${errText}`);
        continue;
      }

      const data = await res.json();
      const candidatePart = data.candidates?.[0]?.content?.parts?.find(
        (p: any) => p.inlineData && p.inlineData.data
      );

      if (!candidatePart) {
        throw new Error('Gemini API did not return audio data in candidates.');
      }

      const base64Audio = candidatePart.inlineData.data;
      const rawBuffer = Buffer.from(base64Audio, 'base64');
      const mime = (candidatePart.inlineData.mimeType || 'audio/wav').toLowerCase();

      // If PCM / L16, attach standard 44-byte WAV header
      if (mime.includes('pcm') || mime.includes('l16') || !mime.includes('wav')) {
        audioBuffer = createWavBuffer(rawBuffer, NARRATOR_CONFIG.sampleRate, 1);
      } else {
        audioBuffer = rawBuffer;
      }
      break;
    } catch (err: any) {
      lastError = err;
      continue;
    }
  }

  if (!audioBuffer) {
    return {
      success: false,
      error: 'TTS_GENERATION_FAILED',
      message: lastError ? lastError.message : 'Failed to generate audio from Gemini TTS.',
    };
  }

  // 7. Save audio to persistent disk cache
  try {
    fs.writeFileSync(cacheFilePath, audioBuffer);
  } catch {
    // Non-fatal if writing disk cache fails
  }

  return {
    success: true,
    audioBase64: audioBuffer.toString('base64'),
    mimeType: 'audio/wav',
    cached: false,
    cacheKey,
  };
}
