/**
 * Reusable Emotional Delivery Profiles for the Cinematic AI Documentary Narrator
 * Configures Gemini's speech delivery style and natural pauses.
 */

export interface EmotionProfile {
  id: string;
  name: string;
  styleDescription: string;
  pacingMultiplier: number;
  pauseAfterMs: number;
}

export const EMOTION_PROFILES: Record<string, EmotionProfile> = {
  'warm-inviting': {
    id: 'warm-inviting',
    name: 'Opening Invitation',
    styleDescription:
      'Warm, inviting, mysterious, calm, and slightly anticipatory. An experienced space documentary presenter introducing a grand journey.',
    pacingMultiplier: 0.95,
    pauseAfterMs: 600,
  },
  'contemplative': {
    id: 'contemplative',
    name: 'Contemplative Solitude',
    styleDescription:
      'Thoughtful, quiet, immersive, and deeply respectful. Reflecting on the silent, timeless surface of an alien world.',
    pacingMultiplier: 0.92,
    pauseAfterMs: 700,
  },
  'historical-awe': {
    id: 'historical-awe',
    name: 'Historical Reverence & Awe',
    styleDescription:
      'A sense of monumental historical importance, quiet awe, and restrained excitement. Describing humanity taking its first steps beyond Earth.',
    pacingMultiplier: 0.96,
    pauseAfterMs: 650,
  },
  'mars-suspense': {
    id: 'mars-suspense',
    name: 'Mars Exploration & Anticipation',
    styleDescription:
      'Pioneering excitement, wonder, and subtle suspense. Journeying through the harsh red dust of an uncharted planetary frontier.',
    pacingMultiplier: 0.98,
    pauseAfterMs: 600,
  },
  'reflective-emotional': {
    id: 'reflective-emotional',
    name: 'Tender Robotic Companionship',
    styleDescription:
      'Deeply reflective, warm, and emotionally resonant. Expressing sincere admiration and gratitude for courageous rovers that exceeded all human limits.',
    pacingMultiplier: 0.92,
    pauseAfterMs: 800,
  },
  'scientific-inspiring': {
    id: 'scientific-inspiring',
    name: 'Curious & Inspiring Intellect',
    styleDescription:
      'Intelligent, curious, and quietly inspiring. Explaining ingenious astrophysical discoveries and mechanical ingenuity with clarity and wonder.',
    pacingMultiplier: 1.0,
    pauseAfterMs: 650,
  },
  'conclusive': {
    id: 'conclusive',
    name: 'Philosophical & Timeless Legacy',
    styleDescription:
      'Profound, deep, emotionally satisfying, and enduring. A warm, contemplative goodbye that echoes humanity’s eternal yearning to explore.',
    pacingMultiplier: 0.90,
    pauseAfterMs: 900,
  },
};

/**
 * Formats narrative text for natural documentary cadence, adding soothing,
 * measured pauses between clauses and sentences without disruptive XML artifacts.
 */
export function formatDocumentarySsml(text: string, _emotionId?: string): string {
  if (!text) return '';
  return text
    .trim()
    .replace(/\s*<short pause>\s*/gi, '... ')
    .replace(/\s*[—–]\s*/g, '... ')
    .replace(/(\.|\!|\?)\s+/g, '$1 ... ')
    .replace(/;\s+/g, ', ')
    .replace(/:\s+/g, '... ');
}
