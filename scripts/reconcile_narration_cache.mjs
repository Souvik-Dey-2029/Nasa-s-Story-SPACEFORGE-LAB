import fs from 'node:fs';
import path from 'node:path';
import { NARRATION_REGISTRY } from '../src/narrator/narrationRegistry.ts';
import { NARRATOR_CONFIG } from '../src/narrator/narratorConfig.ts';
import { handleNarrationGeneration } from './narratorBackendService.ts';

const CACHE_DIR = path.resolve(process.cwd(), '.cache', 'narration');
const voiceName = NARRATOR_CONFIG.voiceName;

// 1. Build set of valid active file basenames
const validFileNames = new Set(
  NARRATION_REGISTRY.map((e) => `${e.cacheKey}_${voiceName}.wav`)
);

console.log(`Active narration entries in registry: ${NARRATION_REGISTRY.length}`);
console.log(`Expected active voice: ${voiceName}\n`);

// 2. Scan .cache/narration/ and remove obsolete / mismatched files
if (fs.existsSync(CACHE_DIR)) {
  const existingFiles = fs.readdirSync(CACHE_DIR);
  let removedCount = 0;
  for (const file of existingFiles) {
    if (!validFileNames.has(file)) {
      console.log(`[PRUNING OBSOLETE CACHE] Removing: ${file}`);
      fs.unlinkSync(path.join(CACHE_DIR, file));
      removedCount++;
    }
  }
  console.log(`\nPruned ${removedCount} outdated / mismatched audio cache files.`);
}

// 3. Pre-generate any missing active audio files for the first 30 narrative items (covering the complete Moon intro & Apollo 11 sequence)
console.log('\nVerifying and generating audio for early journey (Moon intro & Apollo 11)...');
const priorityEntries = NARRATION_REGISTRY.filter((e) => e.chapterId === 'hero' || e.chapterId === 'moon');

for (const entry of priorityEntries) {
  const cacheKey = `${entry.cacheKey}_${voiceName}`;
  const filePath = path.join(CACHE_DIR, `${cacheKey}.wav`);
  if (!fs.existsSync(filePath)) {
    console.log(`Generating audio for "${entry.id}": "${entry.text.slice(0, 50)}..."`);
    const res = await handleNarrationGeneration({
      narrationId: entry.id,
      voiceName,
    });
    if (res.success) {
      console.log(`  -> SUCCESS: ${entry.id} (${res.cacheKey}.wav)`);
    } else {
      console.error(`  -> FAILED: ${entry.id} - ${res.error || res.message}`);
    }
  } else {
    console.log(`  [ALREADY CACHED] ${entry.id} (${cacheKey})`);
  }
}

console.log('\nNarration cache reconciliation completed successfully.');
