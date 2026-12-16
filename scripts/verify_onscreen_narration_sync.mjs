/**
 * Master Verification Suite: On-Screen Text & Gemini Voice Narration Synchronization
 * Validates character-for-character matching between on-screen component text and Gemini TTS registry.
 */

import * as cinematicData from '../src/data/cinematicData.ts';
import { NARRATION_REGISTRY, getNarrationById } from '../src/narrator/narrationRegistry.ts';

console.log('================================================================');
console.log('MASTER AUDIT: ON-SCREEN TEXT & VOICE NARRATION SYNCHRONIZATION');
console.log('================================================================\n');

let passed = 0;
let failed = 0;

function assertMatch(sceneName, paragraphId, screenText, registryText) {
  if (screenText === registryText) {
    passed++;
    console.log(`  [PASS] ${sceneName} | ${paragraphId}`);
  } else {
    failed++;
    console.error(`  [FAIL] ${sceneName} | ${paragraphId} - TEXT MISMATCH!`);
    console.error(`    On-Screen: "${screenText}"`);
    console.error(`    Registry:  "${registryText}"`);
  }
}

// -----------------------------------------------------------------------------
// 1. PROLOGUE / HERO OPENING
// -----------------------------------------------------------------------------
console.log('--- 1. PROLOGUE / HERO OPENING ---');
const hero = getNarrationById('hero-welcome');
if (hero) {
  assertMatch(
    'Hero Opening',
    'hero-welcome',
    "The Tale of NASA's Forgotten Legacy. A journey through the machines humanity left behind.",
    hero.text
  );
}

// -----------------------------------------------------------------------------
// 2. CHAPTER 01 / THE MOON
// -----------------------------------------------------------------------------
console.log('\n--- 2. CHAPTER 01 / THE MOON ---');

// Moon Intro
cinematicData.MOON_INTRO_NARRATIONS.forEach((it) => {
  const entry = getNarrationById(`moon-intro-${it.stage}`);
  assertMatch('Moon Intro Narrative', `moon-intro-${it.stage}`, it.text, entry?.text || '');
});

// Apollo 11 Landing Site
cinematicData.APOLLO11_SITE_NARRATIONS.forEach((it) => {
  const entry = getNarrationById(`apollo11-site-${it.stage}`);
  assertMatch('Apollo 11 Landing Site', `apollo11-site-${it.stage}`, it.text, entry?.text || '');
});

// Apollo 11 Eagle Orbit
cinematicData.APOLLO11_ORBIT_NARRATIONS.forEach((it) => {
  const entry = getNarrationById(`apollo11-orbit-${it.stage}`);
  assertMatch('Apollo 11 Eagle Orbit', `apollo11-orbit-${it.stage}`, it.text, entry?.text || '');
});

// Apollo 15 Intro & Rover
cinematicData.APOLLO15_INTRO_NARRATIONS.forEach((it) => {
  const entry = getNarrationById(`apollo15-intro-${it.stage}`);
  assertMatch('Apollo 15 Intro', `apollo15-intro-${it.stage}`, it.text, entry?.text || '');
});
cinematicData.APOLLO15_ROVER_NARRATIONS.forEach((it) => {
  const entry = getNarrationById(`apollo15-rover-${it.stage}`);
  assertMatch('Apollo 15 Rover', `apollo15-rover-${it.stage}`, it.text, entry?.text || '');
});

// Surveyor 3 Intro & Story
cinematicData.SURVEYOR3_INTRO_NARRATIONS.forEach((it) => {
  const entry = getNarrationById(`surveyor3-intro-${it.stage}`);
  assertMatch('Surveyor 3 Intro', `surveyor3-intro-${it.stage}`, it.text, entry?.text || '');
});
cinematicData.SURVEYOR3_STORY_NARRATIONS.forEach((it) => {
  const entry = getNarrationById(`surveyor3-story-${it.stage}`);
  assertMatch('Surveyor 3 Story', `surveyor3-story-${it.stage}`, it.text, entry?.text || '');
});

// -----------------------------------------------------------------------------
// 3. CHAPTER 02 / THE MARS
// -----------------------------------------------------------------------------
console.log('\n--- 3. CHAPTER 02 / THE MARS ---');

// Sojourner Intro & Story
cinematicData.SOJOURNER_INTRO_NARRATIONS.forEach((it) => {
  const entry = getNarrationById(`sojourner-intro-${it.stage}`);
  assertMatch('Sojourner Intro', `sojourner-intro-${it.stage}`, it.text, entry?.text || '');
});
cinematicData.SOJOURNER_STORY_NARRATIONS.forEach((it) => {
  const entry = getNarrationById(`sojourner-story-${it.stage}`);
  assertMatch('Sojourner Story', `sojourner-story-${it.stage}`, it.text, entry?.text || '');
});

// Twins Intro
cinematicData.TWINS_INTRO_NARRATIONS.forEach((it) => {
  const entry = getNarrationById(`twins-intro-${it.stage}`);
  assertMatch('Twins Intro', `twins-intro-${it.stage}`, it.text, entry?.text || '');
});

// Spirit Intro & Story
cinematicData.SPIRIT_INTRO_NARRATIONS.forEach((it) => {
  const entry = getNarrationById(`spirit-intro-${it.stage}`);
  assertMatch('Spirit Intro', `spirit-intro-${it.stage}`, it.text, entry?.text || '');
});
cinematicData.SPIRIT_STORY_NARRATIONS.forEach((it) => {
  const entry = getNarrationById(`spirit-story-${it.stage}`);
  assertMatch('Spirit Story', `spirit-story-${it.stage}`, it.text, entry?.text || '');
});

// Opportunity Intro & Story
cinematicData.OPPORTUNITY_INTRO_NARRATIONS.forEach((it) => {
  const entry = getNarrationById(`opp-intro-${it.stage}`);
  assertMatch('Opportunity Intro', `opp-intro-${it.stage}`, it.text, entry?.text || '');
});
cinematicData.OPPORTUNITY_STORY_NARRATIONS.forEach((it) => {
  const entry = getNarrationById(`opp-story-${it.stage}`);
  assertMatch('Opportunity Story', `opp-story-${it.stage}`, it.text, entry?.text || '');
});

// Twins Closing
cinematicData.TWINS_CLOSING_NARRATIONS.forEach((it) => {
  const entry = getNarrationById(`twins-closing-${it.stage}`);
  assertMatch('Twins Closing', `twins-closing-${it.stage}`, it.text, entry?.text || '');
});

// -----------------------------------------------------------------------------
// 4. CHAPTER 03 / KEPLER SPACE TELESCOPE
// -----------------------------------------------------------------------------
console.log('\n--- 4. CHAPTER 03 / KEPLER SPACE TELESCOPE ---');

cinematicData.KEPLER_INTRO_NARRATIONS.forEach((it) => {
  const entry = getNarrationById(`kepler-intro-${it.stage}`);
  assertMatch('Kepler Intro', `kepler-intro-${it.stage}`, it.text, entry?.text || '');
});
cinematicData.KEPLER_STORY_NARRATIONS.forEach((it) => {
  const entry = getNarrationById(`kepler-story-${it.stage}`);
  assertMatch('Kepler Story', `kepler-story-${it.stage}`, it.text, entry?.text || '');
});
cinematicData.KEPLER_LEGACY_NARRATIONS.forEach((it) => {
  const entry = getNarrationById(`kepler-legacy-${it.stage}`);
  assertMatch('Kepler Legacy', `kepler-legacy-${it.stage}`, it.text, entry?.text || '');
});

// -----------------------------------------------------------------------------
// 5. THE FINAL EPILOGUE
// -----------------------------------------------------------------------------
console.log('\n--- 5. THE FINAL EPILOGUE ---');

const ep1 = getNarrationById('epilogue-p1-leaving-kepler');
if (ep1 && cinematicData.EPILOGUE_P1_NARRATION) {
  assertMatch('Epilogue P1', 'epilogue-p1-leaving-kepler', cinematicData.EPILOGUE_P1_NARRATION.text, ep1.text);
}

cinematicData.EPILOGUE_MONTAGE_NARRATIONS.forEach((it) => {
  const entry = getNarrationById(`epilogue-montage-${it.stage}`);
  assertMatch('Epilogue Montage', `epilogue-montage-${it.stage}`, it.text, entry?.text || '');
});

cinematicData.EPILOGUE_EARTH_NARRATIONS.forEach((it) => {
  const entry = getNarrationById(`epilogue-earth-${it.stage}`);
  assertMatch('Epilogue Earth', `epilogue-earth-${it.stage}`, it.text, entry?.text || '');
});

console.log('\n================================================================');
console.log(`TOTAL PARAGRAPHS AUDITED: ${passed + failed}`);
console.log(`  PASSED: ${passed}`);
console.log(`  FAILED: ${failed}`);
console.log('================================================================\n');

if (failed > 0) {
  process.exit(1);
}
