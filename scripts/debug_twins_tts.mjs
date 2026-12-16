import { getNarrationById } from '../src/narrator/narrationRegistry';
import { handleNarrationGeneration } from './narratorBackendService';

async function testOne() {
  const entry = getNarrationById('twins-intro-1');
  console.log('Entry:', entry);
  const result = await handleNarrationGeneration({ narrationId: 'twins-intro-1' });
  console.log('Result:', result);
}

testOne().catch(console.error);
