import { NARRATION_REGISTRY, getNarrationById, findActiveNarration } from '../src/narrator/narrationRegistry';
import { handleNarrationGeneration } from './narratorBackendService';

async function main() {
  console.log('Testing Mars narration entries...');
  const marsEntries = NARRATION_REGISTRY.filter(e => e.chapterId === 'mars');
  console.log(`Found ${marsEntries.length} Mars entries in registry.`);

  const sampleIds = [
    'chapter-02-title',
    'chapter-02-mars',
    'sojourner-intro-1',
    'sojourner-story-1',
    'twins-intro-1',
    'twins-intro-2',
    'spirit-intro-1',
    'spirit-story-1',
    'opp-intro-1',
    'opp-story-1',
    'twins-closing-1'
  ];

  for (const id of sampleIds) {
    const entry = getNarrationById(id);
    if (!entry) {
      console.log(`[MISSING] ${id} NOT FOUND in registry!`);
      continue;
    }
    console.log(`Entry ${id}: start=${entry.triggerRange.start}, end=${entry.triggerRange.end}, text="${entry.text.substring(0, 40)}..."`);
    const gen = await handleNarrationGeneration({ narrationId: id });
    console.log(`  Generation result: success=${gen.success}, fromCache=${gen.fromCache}, error=${gen.error}, bytes=${gen.audioBase64 ? gen.audioBase64.length : 0}`);
  }
}

main().catch(console.error);
