/**
 * Batch Narration Cache Warmup Script
 * Pre-generates all documentary voiceover audio files into .cache/narration/ using gemini-3.8-flash-tts
 * Ensures 0ms response latency for all storytelling text across the entire documentary.
 */

import fs from 'node:fs';
import path from 'node:path';
import { NARRATOR_CONFIG } from '../src/narrator/narratorConfig';
import { NARRATION_REGISTRY } from '../src/narrator/narrationRegistry';
import { handleNarrationGeneration } from './narratorBackendService';

const CACHE_DIR = path.resolve(process.cwd(), '.cache', 'narration');

async function warmup() {
  const voiceName = NARRATOR_CONFIG.voiceName;
  console.log(`Starting narration cache warm-up using voice "${voiceName}". Total entries: ${NARRATION_REGISTRY.length}`);

  let cachedCount = 0;
  let generatedCount = 0;
  let errorCount = 0;

  for (let i = 0; i < NARRATION_REGISTRY.length; i++) {
    const entry = NARRATION_REGISTRY[i];
    const cacheKey = `${entry.cacheKey}_${voiceName}`;
    const filePath = path.join(CACHE_DIR, `${cacheKey}.wav`);

    if (fs.existsSync(filePath)) {
      cachedCount++;
      continue;
    }

    process.stdout.write(`[${i + 1}/${NARRATION_REGISTRY.length}] Generating "${entry.id}" (${entry.chapterId})... `);
    const start = performance.now();

    try {
      const res = await handleNarrationGeneration({
        narrationId: entry.id,
        voiceName,
      });

      const elapsed = ((performance.now() - start) / 1000).toFixed(2);
      if (res.success) {
        generatedCount++;
        console.log(`✓ DONE in ${elapsed}s (${res.cached ? 'cached' : 'generated'})`);
      } else {
        errorCount++;
        console.log(`✗ FAILED: ${res.error || res.message}`);
        // If rate limited (429), pause for cooldown period
        if (res.error?.includes('429') || res.message?.includes('429') || res.message?.includes('quota')) {
          console.log('   Waiting 21s for Gemini rate-limit bucket replenishment...');
          await new Promise((r) => setTimeout(r, 21000));
        } else {
          await new Promise((r) => setTimeout(r, 2000));
        }
      }
    } catch (err: any) {
      errorCount++;
      console.log(`✗ ERROR: ${err.message}`);
      await new Promise((r) => setTimeout(r, 2000));
    }

    // Pacing delay between calls
    await new Promise((r) => setTimeout(r, 1200));
  }

  console.log('\n--- Narration Warm-up Complete ---');
  console.log(`Already cached: ${cachedCount}`);
  console.log(`Newly generated: ${generatedCount}`);
  console.log(`Errors: ${errorCount}`);
  console.log(`Total ready in disk cache: ${cachedCount + generatedCount}/${NARRATION_REGISTRY.length}`);
}

warmup().catch(console.error);
