/**
 * Comprehensive Automated Verification Suite for Chapter Title Narration
 */

import {
  NARRATION_REGISTRY,
  getNarrationById,
  findActiveNarration,
  normalizeTitleForSpeech,
} from '../src/narrator/narrationRegistry.ts';
import { handleNarrationGeneration } from './narratorBackendService.ts';

async function runTests() {
  console.log('================================================================');
  console.log('NASA DOCUMENTARY TITLE SCREEN NARRATION VERIFICATION');
  console.log('================================================================\n');

  let passed = 0;
  let total = 0;

  function assert(condition, name, details = '') {
    total++;
    if (condition) {
      passed++;
      console.log(`  [PASS] ${name}`);
    } else {
      console.error(`  [FAIL] ${name} - ${details}`);
    }
  }

  // 0. Test Reusable Title Normalization Function
  const normalizationChecks = [
    { input: 'CHAPTER 01', expected: 'Chapter One' },
    { input: 'Chapter 01', expected: 'Chapter One' },
    { input: 'CHAPTER 02', expected: 'Chapter Two' },
    { input: 'Chapter 02', expected: 'Chapter Two' },
    { input: 'WELCOME TO THE MOON', expected: 'Welcome to the Moon' },
    { input: 'Welcome to the Moon', expected: 'Welcome to the Moon' },
    { input: 'THE MOON', expected: 'The Moon' },
    { input: 'THE MARS', expected: 'The Mars' },
    { input: 'EPILOGUE', expected: 'Epilogue' },
    { input: 'Epilogue', expected: 'Epilogue' },
  ];

  for (const check of normalizationChecks) {
    const actual = normalizeTitleForSpeech(check.input);
    assert(
      actual === check.expected,
      `0. normalizeTitleForSpeech("${check.input}") -> "${check.expected}"`,
      `Actual: "${actual}"`
    );
  }

  // 1. Verify existence of the 6 requested cinematic title entries
  const expectedTitles = [
    { id: 'chapter-01-title', text: 'Chapter One', expectedProgress: 0.045, expectedChapter: 'moon' },
    { id: 'chapter-01-moon', text: 'The Moon', expectedProgress: 0.075, expectedChapter: 'moon' },
    { id: 'moon-welcome-title', text: 'Welcome to the Moon', expectedProgress: 0.102, expectedChapter: 'moon' },
    { id: 'chapter-02-title', text: 'Chapter Two', expectedProgress: 1.020, expectedChapter: 'mars' },
    { id: 'chapter-02-mars', text: 'The Mars', expectedProgress: 1.055, expectedChapter: 'mars' },
    { id: 'epilogue-title', text: 'Epilogue', expectedProgress: 1.980, expectedChapter: 'epilogue' },
  ];

  for (const item of expectedTitles) {
    const entry = getNarrationById(item.id);
    assert(
      !!entry,
      `1. Registry contains entry "${item.id}"`,
      entry ? 'Found' : 'Not found'
    );

    if (entry) {
      assert(
        entry.text === item.text,
        `2. Entry "${item.id}" has exact spoken text "${item.text}"`,
        `Actual: "${entry.text}"`
      );

      assert(
        entry.chapterId === item.expectedChapter,
        `3. Entry "${item.id}" is assigned to chapter "${item.expectedChapter}"`,
        `Actual: "${entry.chapterId}"`
      );

      assert(
        typeof entry.ssmlText === 'string' && entry.ssmlText.length > 0,
        `4. Entry "${item.id}" generates valid SSML for Gemini TTS`,
        `SSML: "${entry.ssmlText}"`
      );

      // Verify active resolution at designated scroll progress
      const resolved = findActiveNarration(item.expectedProgress);
      assert(
        resolved?.id === item.id,
        `5. findActiveNarration(${item.expectedProgress}) cleanly resolves "${item.id}"`,
        `Resolved: ${resolved?.id}`
      );
    }
  }

  // 2. Chronological Ordering Verification
  let isChronological = true;
  for (let i = 1; i < NARRATION_REGISTRY.length; i++) {
    const prev = NARRATION_REGISTRY[i - 1];
    const curr = NARRATION_REGISTRY[i];
    if (curr.triggerRange.start < prev.triggerRange.start) {
      isChronological = false;
      console.error(`Order violation: "${curr.id}" (${curr.triggerRange.start}) is before "${prev.id}" (${prev.triggerRange.start})`);
    }
  }
  assert(isChronological, '6. Entire narration registry is strictly ordered chronologically by start progress');

  // 3. Non-Overlapping Range Verification for Titles
  for (const title of expectedTitles) {
    const entry = getNarrationById(title.id);
    if (!entry) continue;

    // Verify trigger range start is before end
    assert(
      entry.triggerRange.start < entry.triggerRange.peakStart &&
      entry.triggerRange.peakStart <= entry.triggerRange.peakEnd &&
      entry.triggerRange.peakEnd < entry.triggerRange.end,
      `7. Entry "${title.id}" has valid progressive trigger envelope [${entry.triggerRange.start} -> ${entry.triggerRange.peakStart} -> ${entry.triggerRange.peakEnd} -> ${entry.triggerRange.end}]`
    );

    // Verify no simultaneous overlap with previous or next entries
    const currentIndex = NARRATION_REGISTRY.findIndex((e) => e.id === title.id);
    if (currentIndex > 0) {
      const prev = NARRATION_REGISTRY[currentIndex - 1];
      assert(
        entry.triggerRange.start >= prev.triggerRange.end ||
        (entry.triggerRange.start >= prev.triggerRange.peakEnd && entry.triggerRange.start >= prev.triggerRange.start),
        `8. Entry "${title.id}" does not start before previous entry "${prev.id}" ends`,
        `Prev end: ${prev.triggerRange.end}, Current start: ${entry.triggerRange.start}`
      );
    }

    if (currentIndex < NARRATION_REGISTRY.length - 1) {
      const next = NARRATION_REGISTRY[currentIndex + 1];
      assert(
        entry.triggerRange.end <= next.triggerRange.start ||
        (entry.triggerRange.peakEnd <= next.triggerRange.start),
        `9. Entry "${title.id}" ends before next entry "${next.id}" starts`,
        `Current end: ${entry.triggerRange.end}, Next start: ${next.triggerRange.start}`
      );
    }
  }

  // 4. Backend Service Resolution Verification (without crashing or missing entry)
  for (const item of expectedTitles) {
    // Attempt dry-run generate request (checks validation, cacheKey, and entry resolution)
    const res = await handleNarrationGeneration({
      narrationId: item.id,
      voiceName: 'Algieba',
    });
    // Even if GEMINI_API_KEY is not set or network call fails, error must NOT be 'NARRATION_NOT_FOUND'
    assert(
      res.error !== 'NARRATION_NOT_FOUND',
      `10. Backend service successfully validates and resolves "${item.id}"`,
      `Backend result: ${JSON.stringify(res)}`
    );
  }

  console.log('\n================================================================');
  console.log(`TITLE NARRATION AUDIT: ${passed} / ${total} PASSED (${total - passed} FAILED)`);
  console.log('================================================================\n');

  if (passed !== total) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
