import { NARRATION_REGISTRY } from '../src/narrator/narrationRegistry';

console.log('Checking all registry entries for sequence and trigger coverage...');

for (let i = 0; i < NARRATION_REGISTRY.length; i++) {
  const curr = NARRATION_REGISTRY[i];
  const next = NARRATION_REGISTRY[i + 1];

  if (curr.triggerRange.start > curr.triggerRange.end) {
    console.error(`ERROR: ${curr.id} start (${curr.triggerRange.start}) > end (${curr.triggerRange.end})`);
  }

  if (next) {
    if (curr.triggerRange.start > next.triggerRange.start) {
      console.error(`ORDER ERROR: ${curr.id} (${curr.triggerRange.start}) > ${next.id} (${next.triggerRange.start})`);
    }
  }
}

console.log('Done checking registry sequence.');
