import fs from 'node:fs';
import path from 'node:path';
import { NARRATION_REGISTRY } from '../src/narrator/narrationRegistry';
import { NARRATOR_CONFIG } from '../src/narrator/narratorConfig';

const CACHE_DIR = path.resolve(process.cwd(), '.cache', 'narration');

const missing = [];
const cached = [];

for (const entry of NARRATION_REGISTRY) {
  const cacheKey = `${entry.cacheKey}_${NARRATOR_CONFIG.voiceName}`;
  const filePath = path.join(CACHE_DIR, `${cacheKey}.wav`);
  if (fs.existsSync(filePath)) {
    cached.push(entry);
  } else {
    missing.push(entry);
  }
}

console.log(`TOTAL ENTRIES: ${NARRATION_REGISTRY.length}`);
console.log(`CACHED: ${cached.length}`);
console.log(`MISSING: ${missing.length}`);

console.log('\nMISSING ENTRIES:');
missing.forEach((m, idx) => {
  console.log(`${idx + 1}. [${m.chapterId}] [order ${m.order}] id: ${m.id} (start: ${m.triggerRange.start}) - "${m.text.substring(0, 50)}..."`);
});
