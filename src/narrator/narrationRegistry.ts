/**
 * Central Narration Registry for the Cinematic AI Documentary Narrator
 * Single Source of Truth linking all floating documentary paragraphs to TTS metadata.
 */

import {
  TIMELINE_STAGES,
  MOON_INTRO_NARRATIONS,
  APOLLO11_SITE_NARRATIONS,
  APOLLO11_ORBIT_NARRATIONS,
  APOLLO15_INTRO_NARRATIONS,
  APOLLO15_ROVER_NARRATIONS,
  SURVEYOR3_INTRO_NARRATIONS,
  SURVEYOR3_STORY_NARRATIONS,
  SOJOURNER_INTRO_NARRATIONS,
  SOJOURNER_STORY_NARRATIONS,
  TWINS_INTRO_NARRATIONS,
  SPIRIT_INTRO_NARRATIONS,
  SPIRIT_STORY_NARRATIONS,
  OPPORTUNITY_INTRO_NARRATIONS,
  OPPORTUNITY_STORY_NARRATIONS,
  TWINS_CLOSING_NARRATIONS,
  KEPLER_INTRO_NARRATIONS,
  KEPLER_STORY_NARRATIONS,
  KEPLER_ENGINEERING_POINTS,
  KEPLER_LEGACY_NARRATIONS,
  EPILOGUE_P1_NARRATION,
  EPILOGUE_MONTAGE_NARRATIONS,
  EPILOGUE_EARTH_NARRATIONS,
} from '../data/cinematicData.js';
import { NARRATOR_CONFIG } from './narratorConfig.js';
import { formatDocumentarySsml } from './emotionProfiles.js';

export interface NarrationEntry {
  id: string;
  chapterId: 'hero' | 'moon' | 'mars' | 'kepler' | 'epilogue';
  sectionId: string;
  order: number;
  title?: string;
  text: string;
  ssmlText: string;
  position: 'left' | 'right' | 'center';
  emotionProfile: string;
  triggerRange: {
    start: number;
    peakStart: number;
    peakEnd: number;
    end: number;
  };
  cacheKey: string;
}

function computeCacheKey(id: string, text: string, voiceName: string, version: string): string {
  let hash = 0;
  const str = `${id}::${text}::${voiceName}::${version}`;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return `${id}_${Math.abs(hash).toString(36)}`;
}

/**
 * Normalizes visual cinematic titles into natural spoken documentary phrasing for Gemini TTS.
 * Converts numeric/styled chapter labels into natural spoken English (e.g. CHAPTER 01 -> Chapter One).
 */
export function normalizeTitleForSpeech(titleText: string): string {
  if (!titleText) return '';
  const clean = titleText.trim();
  const map: Record<string, string> = {
    'CHAPTER 01': 'Chapter One',
    'Chapter 01': 'Chapter One',
    'CHAPTER 1': 'Chapter One',
    'Chapter 1': 'Chapter One',
    'CHAPTER 02': 'Chapter Two',
    'Chapter 02': 'Chapter Two',
    'CHAPTER 2': 'Chapter Two',
    'Chapter 2': 'Chapter Two',
    'WELCOME TO THE MOON': 'Welcome to the Moon',
    'Welcome to the Moon': 'Welcome to the Moon',
    'THE MOON': 'The Moon',
    'The Moon': 'The Moon',
    'THE MARS': 'The Mars',
    'The Mars': 'The Mars',
    'EPILOGUE': 'Epilogue',
    'Epilogue': 'Epilogue',
  };
  return map[clean] || map[clean.toUpperCase()] || clean;
}

const entries: NarrationEntry[] = [];
let sequenceCounter = 1;

function register(item: {
  id: string;
  chapterId: 'hero' | 'moon' | 'mars' | 'kepler' | 'epilogue';
  sectionId: string;
  title?: string;
  text: string;
  position?: 'left' | 'right' | 'center';
  emotionProfile: string;
  start: number;
  peakStart: number;
  peakEnd: number;
  end: number;
}) {
  const cleanText = item.text.trim();
  if (!cleanText) return;

  const ssml = formatDocumentarySsml(cleanText, item.emotionProfile);
  const cacheKey = computeCacheKey(item.id, cleanText, NARRATOR_CONFIG.voiceName, NARRATOR_CONFIG.version);

  entries.push({
    id: item.id,
    chapterId: item.chapterId,
    sectionId: item.sectionId,
    order: sequenceCounter++,
    title: item.title,
    text: cleanText,
    ssmlText: ssml,
    position: item.position || 'left',
    emotionProfile: item.emotionProfile,
    triggerRange: {
      start: item.start,
      peakStart: item.peakStart,
      peakEnd: item.peakEnd,
      end: item.end,
    },
    cacheKey,
  });
}

// -----------------------------------------------------------------------------
// 1. HERO OPENING WELCOME
// -----------------------------------------------------------------------------
register({
  id: 'hero-welcome',
  chapterId: 'hero',
  sectionId: 'opening-screen',
  text: "The Tale of NASA's Forgotten Legacy. A journey through the machines humanity left behind.",
  position: 'left',
  emotionProfile: 'warm-inviting',
  start: 0.000,
  peakStart: 0.002,
  peakEnd: 0.016,
  end: 0.022,
});

// -----------------------------------------------------------------------------
// 1B. CHAPTER 01 TITLE SCREENS (Pure Black Transitions)
// -----------------------------------------------------------------------------
register({
  id: 'chapter-01-title',
  chapterId: 'moon',
  sectionId: 'chapter-transition',
  title: 'Chapter 01',
  text: normalizeTitleForSpeech('CHAPTER 01'),
  position: 'center',
  emotionProfile: 'historical-awe',
  start: 0.036,
  peakStart: 0.044,
  peakEnd: 0.054,
  end: 0.062,
});

register({
  id: 'chapter-01-moon',
  chapterId: 'moon',
  sectionId: 'chapter-transition',
  title: 'The Moon',
  text: normalizeTitleForSpeech('THE MOON'),
  position: 'center',
  emotionProfile: 'contemplative',
  start: 0.066,
  peakStart: 0.074,
  peakEnd: 0.084,
  end: 0.092,
});

// -----------------------------------------------------------------------------
// 1C. MOON SCENE MAIN TITLE (Alfa Slab One at Upper-Left)
// -----------------------------------------------------------------------------
register({
  id: 'moon-welcome-title',
  chapterId: 'moon',
  sectionId: 'moon-intro',
  title: 'Welcome to the Moon',
  text: normalizeTitleForSpeech('WELCOME TO THE MOON'),
  position: 'left',
  emotionProfile: 'contemplative',
  start: TIMELINE_STAGES.MOON_WELCOME_START,
  peakStart: TIMELINE_STAGES.MOON_WELCOME_PEAK_START,
  peakEnd: TIMELINE_STAGES.MOON_WELCOME_PEAK_END,
  end: TIMELINE_STAGES.MOON_WELCOME_END,
});

// -----------------------------------------------------------------------------
// 2. SCENE 1: MOON INTRO NARRATIVE (4 stages)
// -----------------------------------------------------------------------------
MOON_INTRO_NARRATIONS.forEach((it) => {
  register({
    id: `moon-intro-${it.stage}`,
    chapterId: 'moon',
    sectionId: 'moon-intro',
    text: it.text,
    position: it.corner?.includes('right') ? 'right' : 'left',
    emotionProfile: 'contemplative',
    start: it.start,
    peakStart: it.peakStart,
    peakEnd: it.peakEnd,
    end: it.end,
  });
});

// -----------------------------------------------------------------------------
// 3. SCENE 2: APOLLO 11 HISTORICAL LANDING SITE (8 stages)
// -----------------------------------------------------------------------------
APOLLO11_SITE_NARRATIONS.forEach((it) => {
  register({
    id: `apollo11-site-${it.stage}`,
    chapterId: 'moon',
    sectionId: 'apollo11-site',
    text: it.text,
    position: it.corner?.includes('right') ? 'right' : 'left',
    emotionProfile: 'historical-awe',
    start: it.start,
    peakStart: it.peakStart,
    peakEnd: it.peakEnd,
    end: it.end,
  });
});

// -----------------------------------------------------------------------------
// 4. SCENE 3: APOLLO 11 EAGLE ORBIT NARRATIONS (7 items)
// -----------------------------------------------------------------------------
APOLLO11_ORBIT_NARRATIONS.forEach((it) => {
  register({
    id: `apollo11-orbit-${it.stage}`,
    chapterId: 'moon',
    sectionId: 'apollo11-orbit',
    text: it.text,
    position: it.corner?.includes('right') ? 'right' : 'left',
    emotionProfile: 'historical-awe',
    start: it.start,
    peakStart: it.peakStart,
    peakEnd: it.peakEnd,
    end: it.end,
  });
});

// -----------------------------------------------------------------------------
// 5. SCENE 4: APOLLO 15 LUNAR ROVER (Intro: 4 items, Story: 9 items)
// -----------------------------------------------------------------------------
APOLLO15_INTRO_NARRATIONS.forEach((it) => {
  register({
    id: `apollo15-intro-${it.stage}`,
    chapterId: 'moon',
    sectionId: 'apollo15-lrv',
    text: it.text,
    position: it.corner?.includes('right') ? 'right' : 'left',
    emotionProfile: 'contemplative',
    start: it.start,
    peakStart: it.peakStart,
    peakEnd: it.peakEnd,
    end: it.end,
  });
});

APOLLO15_ROVER_NARRATIONS.forEach((it) => {
  register({
    id: `apollo15-rover-${it.stage}`,
    chapterId: 'moon',
    sectionId: 'apollo15-lrv',
    text: it.text,
    position: it.corner?.includes('right') ? 'right' : 'left',
    emotionProfile: 'contemplative',
    start: it.start,
    peakStart: it.peakStart,
    peakEnd: it.peakEnd,
    end: it.end,
  });
});

// -----------------------------------------------------------------------------
// 6. SCENE 5: SURVEYOR 3 (Intro: 4 items, Story: 12 items)
// -----------------------------------------------------------------------------
SURVEYOR3_INTRO_NARRATIONS.forEach((it) => {
  register({
    id: `surveyor3-intro-${it.stage}`,
    chapterId: 'moon',
    sectionId: 'surveyor3',
    text: it.text,
    position: it.corner?.includes('right') ? 'right' : 'left',
    emotionProfile: 'contemplative',
    start: it.start,
    peakStart: it.peakStart,
    peakEnd: it.peakEnd,
    end: it.end,
  });
});

SURVEYOR3_STORY_NARRATIONS.forEach((it) => {
  register({
    id: `surveyor3-story-${it.stage}`,
    chapterId: 'moon',
    sectionId: 'surveyor3',
    text: it.text,
    position: it.corner?.includes('right') ? 'right' : 'left',
    emotionProfile: 'contemplative',
    start: it.start,
    peakStart: it.peakStart,
    peakEnd: it.peakEnd,
    end: it.end,
  });
});

// -----------------------------------------------------------------------------
// 6B. CHAPTER 02 TITLE SCREENS (Live Space Overlay Transitions)
// -----------------------------------------------------------------------------
register({
  id: 'chapter-02-title',
  chapterId: 'mars',
  sectionId: 'chapter-transition',
  title: 'Chapter 02',
  text: normalizeTitleForSpeech('CHAPTER 02'),
  position: 'center',
  emotionProfile: 'mars-suspense',
  start: 1.010,
  peakStart: 1.018,
  peakEnd: 1.030,
  end: 1.038,
});

register({
  id: 'chapter-02-mars',
  chapterId: 'mars',
  sectionId: 'chapter-transition',
  title: 'The Mars',
  text: normalizeTitleForSpeech('THE MARS'),
  position: 'center',
  emotionProfile: 'mars-suspense',
  start: 1.045,
  peakStart: 1.053,
  peakEnd: 1.068,
  end: 1.078,
});

// -----------------------------------------------------------------------------
// 7. SCENE 6: SOJOURNER MARS ROVER (Intro: 4 items, Story: 11 items)
// -----------------------------------------------------------------------------
SOJOURNER_INTRO_NARRATIONS.forEach((it) => {
  register({
    id: `sojourner-intro-${it.stage}`,
    chapterId: 'mars',
    sectionId: 'sojourner',
    text: it.text,
    position: it.corner?.includes('right') ? 'right' : 'left',
    emotionProfile: 'mars-suspense',
    start: it.start,
    peakStart: it.peakStart,
    peakEnd: it.peakEnd,
    end: it.end,
  });
});

SOJOURNER_STORY_NARRATIONS.forEach((it) => {
  register({
    id: `sojourner-story-${it.stage}`,
    chapterId: 'mars',
    sectionId: 'sojourner',
    text: it.text,
    position: it.corner?.includes('right') ? 'right' : 'left',
    emotionProfile: 'mars-suspense',
    start: it.start,
    peakStart: it.peakStart,
    peakEnd: it.peakEnd,
    end: it.end,
  });
});

// -----------------------------------------------------------------------------
// 8. SCENE 7: SPIRIT & OPPORTUNITY TWINS
// -----------------------------------------------------------------------------
TWINS_INTRO_NARRATIONS.forEach((it) => {
  register({
    id: `twins-intro-${it.stage}`,
    chapterId: 'mars',
    sectionId: 'twins-spirit-opp',
    text: it.text,
    position: it.corner?.includes('right') ? 'right' : 'left',
    emotionProfile: 'reflective-emotional',
    start: it.start,
    peakStart: it.peakStart,
    peakEnd: it.peakEnd,
    end: it.end,
  });
});

SPIRIT_INTRO_NARRATIONS.forEach((it) => {
  register({
    id: `spirit-intro-${it.stage}`,
    chapterId: 'mars',
    sectionId: 'twins-spirit',
    text: it.text,
    position: it.corner?.includes('right') ? 'right' : 'left',
    emotionProfile: 'reflective-emotional',
    start: it.start,
    peakStart: it.peakStart,
    peakEnd: it.peakEnd,
    end: it.end,
  });
});

SPIRIT_STORY_NARRATIONS.forEach((it) => {
  register({
    id: `spirit-story-${it.stage}`,
    chapterId: 'mars',
    sectionId: 'twins-spirit',
    text: it.text,
    position: it.corner?.includes('right') ? 'right' : 'left',
    emotionProfile: 'reflective-emotional',
    start: it.start,
    peakStart: it.peakStart,
    peakEnd: it.peakEnd,
    end: it.end,
  });
});

OPPORTUNITY_INTRO_NARRATIONS.forEach((it) => {
  register({
    id: `opp-intro-${it.stage}`,
    chapterId: 'mars',
    sectionId: 'twins-opportunity',
    text: it.text,
    position: it.corner?.includes('right') ? 'right' : 'left',
    emotionProfile: 'reflective-emotional',
    start: it.start,
    peakStart: it.peakStart,
    peakEnd: it.peakEnd,
    end: it.end,
  });
});

OPPORTUNITY_STORY_NARRATIONS.forEach((it) => {
  register({
    id: `opp-story-${it.stage}`,
    chapterId: 'mars',
    sectionId: 'twins-opportunity',
    text: it.text,
    position: it.corner?.includes('right') ? 'right' : 'left',
    emotionProfile: 'reflective-emotional',
    start: it.start,
    peakStart: it.peakStart,
    peakEnd: it.peakEnd,
    end: it.end,
  });
});

TWINS_CLOSING_NARRATIONS.forEach((it) => {
  register({
    id: `twins-closing-${it.stage}`,
    chapterId: 'mars',
    sectionId: 'twins-closing',
    text: it.text,
    position: it.corner?.includes('right') ? 'right' : 'left',
    emotionProfile: 'reflective-emotional',
    start: it.start,
    peakStart: it.peakStart,
    peakEnd: it.peakEnd,
    end: it.end,
  });
});

// -----------------------------------------------------------------------------
// 9. SCENE 8: KEPLER SPACE TELESCOPE
// -----------------------------------------------------------------------------
KEPLER_INTRO_NARRATIONS.forEach((it) => {
  register({
    id: `kepler-intro-${it.stage}`,
    chapterId: 'kepler',
    sectionId: 'kepler',
    text: it.text,
    position: it.corner?.includes('right') ? 'right' : 'left',
    emotionProfile: 'scientific-inspiring',
    start: it.start,
    peakStart: it.peakStart,
    peakEnd: it.peakEnd,
    end: it.end,
  });
});

KEPLER_STORY_NARRATIONS.forEach((it) => {
  register({
    id: `kepler-story-${it.stage}`,
    chapterId: 'kepler',
    sectionId: 'kepler',
    text: it.text,
    position: it.corner?.includes('right') ? 'right' : 'left',
    emotionProfile: 'scientific-inspiring',
    start: it.start,
    peakStart: it.peakStart,
    peakEnd: it.peakEnd,
    end: it.end,
  });
});

KEPLER_ENGINEERING_POINTS.forEach((ep) => {
  const fullText = ep.title ? `${ep.title}. ${ep.text}` : ep.text;
  register({
    id: `kepler-eng-${ep.id}`,
    chapterId: 'kepler',
    sectionId: 'kepler-engineering',
    title: ep.title,
    text: fullText,
    position: 'left',
    emotionProfile: 'scientific-inspiring',
    start: ep.start,
    peakStart: ep.peakStart,
    peakEnd: ep.peakEnd,
    end: ep.end,
  });
});

KEPLER_LEGACY_NARRATIONS.forEach((it) => {
  register({
    id: `kepler-legacy-${it.stage}`,
    chapterId: 'kepler',
    sectionId: 'kepler',
    text: it.text,
    position: it.corner?.includes('right') ? 'right' : 'left',
    emotionProfile: 'scientific-inspiring',
    start: it.start,
    peakStart: it.peakStart,
    peakEnd: it.peakEnd,
    end: it.end,
  });
});

// -----------------------------------------------------------------------------
// 10. SCENE 9: THE FINAL EPILOGUE
// -----------------------------------------------------------------------------
register({
  id: 'epilogue-title',
  chapterId: 'epilogue',
  sectionId: 'epilogue-transition',
  title: 'Epilogue',
  text: normalizeTitleForSpeech('EPILOGUE'),
  position: 'center',
  emotionProfile: 'conclusive',
  start: 1.975,
  peakStart: 1.977,
  peakEnd: 1.982,
  end: 1.985,
});

if (EPILOGUE_P1_NARRATION) {
  register({
    id: 'epilogue-p1-leaving-kepler',
    chapterId: 'epilogue',
    sectionId: 'epilogue',
    text: EPILOGUE_P1_NARRATION.text,
    position: EPILOGUE_P1_NARRATION.corner?.includes('right') ? 'right' : 'left',
    emotionProfile: 'conclusive',
    start: EPILOGUE_P1_NARRATION.start,
    peakStart: EPILOGUE_P1_NARRATION.peakStart,
    peakEnd: EPILOGUE_P1_NARRATION.peakEnd,
    end: EPILOGUE_P1_NARRATION.end,
  });
}

EPILOGUE_MONTAGE_NARRATIONS.forEach((it) => {
  register({
    id: `epilogue-montage-${it.stage}`,
    chapterId: 'epilogue',
    sectionId: 'epilogue',
    text: it.text,
    position: it.corner?.includes('right') ? 'right' : 'left',
    emotionProfile: 'conclusive',
    start: it.start,
    peakStart: it.peakStart,
    peakEnd: it.peakEnd,
    end: it.end,
  });
});

EPILOGUE_EARTH_NARRATIONS.forEach((it) => {
  register({
    id: `epilogue-earth-${it.stage}`,
    chapterId: 'epilogue',
    sectionId: 'epilogue',
    text: it.text,
    position: it.corner?.includes('right') ? 'right' : 'left',
    emotionProfile: 'conclusive',
    start: it.start,
    peakStart: it.peakStart,
    peakEnd: it.peakEnd,
    end: it.end,
  });
});

// Sort strictly by scroll start progress
entries.sort((a, b) => a.triggerRange.start - b.triggerRange.start);

// Re-assign 1-based order index after sort
entries.forEach((entry, index) => {
  entry.order = index + 1;
});

export const NARRATION_REGISTRY: NarrationEntry[] = entries;

export function getNarrationById(id: string): NarrationEntry | undefined {
  return NARRATION_REGISTRY.find((e) => e.id === id);
}

/**
 * Finds the single active storytelling narration entry for a given scroll progress.
 * If progress falls cleanly within a narrative's start and end, returns that entry.
 */
export function findActiveNarration(progress: number): NarrationEntry | null {
  for (let i = 0; i < NARRATION_REGISTRY.length; i++) {
    const entry = NARRATION_REGISTRY[i];
    if (progress >= entry.triggerRange.start && progress <= entry.triggerRange.end) {
      return entry;
    }
  }
  return null;
}

/**
 * Finds the next chronological narration entry in the registry
 * to enable proactive prefetching.
 */
export function findNextNarration(currentOrder: number): NarrationEntry | null {
  return NARRATION_REGISTRY.find((e) => e.order === currentOrder + 1) || null;
}
