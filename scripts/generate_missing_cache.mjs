import fs from 'node:fs';
import path from 'node:path';
import { NARRATION_REGISTRY } from '../src/narrator/narrationRegistry';
import { NARRATOR_CONFIG } from '../src/narrator/narratorConfig';

const CACHE_DIR = path.resolve(process.cwd(), '.cache', 'narration');

const KEYS = [
  'AIzaSyBwh55qygfs0NQQ_ita81NDZHts-MnVAm0',
  'AQ.Ab8RN6IZpVr05-7dEdWCySHw72aTXG77n9DnqNczH40To6HvMg',
];

function createWavBuffer(pcmBuffer, sampleRate = 24000, channels = 1) {
  const dataSize = pcmBuffer.length;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * channels * 2, 28);
  header.writeUInt16LE(channels * 2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(dataSize, 40);
  return Buffer.concat([header, pcmBuffer]);
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function generateWithKey(entry, key) {
  const promptText = entry.ssmlText || entry.text;
  const payload = {
    contents: [
      {
        role: 'user',
        parts: [{ text: promptText }],
      },
    ],
    generationConfig: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: {
            voiceName: NARRATOR_CONFIG.voiceName,
          },
        },
      },
    },
  };

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${key}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errorText = await res.text();
    return { ok: false, status: res.status, errorText };
  }

  const data = await res.json();
  const part = data.candidates?.[0]?.content?.parts?.[0]?.inlineData;
  if (!part || !part.data) {
    return { ok: false, status: 500, errorText: 'No audio part in response' };
  }

  const pcmBuffer = Buffer.from(part.data, 'base64');
  const wavBuffer = createWavBuffer(pcmBuffer, 24000, 1);
  return { ok: true, buffer: wavBuffer };
}

async function run() {
  if (!fs.existsSync(CACHE_DIR)) {
    fs.mkdirSync(CACHE_DIR, { recursive: true });
  }

  let keyIndex = 0;
  let successCount = 0;
  let skipCount = 0;
  let failCount = 0;

  for (const entry of NARRATION_REGISTRY) {
    const cacheKey = `${entry.cacheKey}_${NARRATOR_CONFIG.voiceName}.wav`;
    const filePath = path.join(CACHE_DIR, cacheKey);

    if (fs.existsSync(filePath) && fs.statSync(filePath).size > 1000) {
      skipCount++;
      continue;
    }

    console.log(`Generating [${entry.id}] (${entry.section}): "${entry.text.slice(0, 45)}..."`);

    let generated = false;
    let attempts = 0;

    while (!generated && attempts < KEYS.length * 2) {
      const activeKey = KEYS[keyIndex % KEYS.length];
      const result = await generateWithKey(entry, activeKey);

      if (result.ok) {
        fs.writeFileSync(filePath, result.buffer);
        console.log(`  -> Saved ${cacheKey} (${result.buffer.length} bytes) using Key ${keyIndex % KEYS.length}`);
        successCount++;
        generated = true;
        // Small rate delay
        await sleep(1500);
      } else {
        console.warn(`  -> Key ${keyIndex % KEYS.length} failed with status ${result.status}. Rotating...`);
        keyIndex++;
        attempts++;
        await sleep(1000);
      }
    }

    if (!generated) {
      console.error(`  -> FAILED to generate ${entry.id} after all key attempts.`);
      failCount++;
      break;
    }
  }

  console.log(`\nBATCH RUN COMPLETED:`);
  console.log(`- Success: ${successCount}`);
  console.log(`- Skipped: ${skipCount}`);
  console.log(`- Failed: ${failCount}`);
}

run().catch(console.error);
