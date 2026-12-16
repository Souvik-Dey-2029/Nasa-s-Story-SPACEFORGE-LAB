/**
 * Cinematic AI Documentary Narrator Configuration
 * Powered by Google's dedicated Gemini 3.8 Flash TTS
 */

export interface NarratorConfig {
  /** Primary TTS model */
  model: string;
  /** Fallback model if primary model is unavailable or rate limited */
  fallbackModel: string;
  /** Ordered list of models to try */
  candidateModels: string[];
  /** Prebuilt voice name (Algieba: deep, soothing, smooth, and charming cinematic narrator) */
  voiceName: string;
  /** Authoritative global voice direction instruction */
  globalVoiceDirection: string;
  /** Alternative prebuilt voices available for auditioning */
  availableVoices: Array<{
    name: string;
    gender: 'male' | 'female';
    description: string;
    style: string;
  }>;
  /** Audio output sample rate (Hz) */
  sampleRate: number;
  /** Volume of background music when narrator is speaking (ducking) */
  musicDuckingVolume: number;
  /** Default background music volume when narrator is silent */
  musicNormalVolume: number;
  /** Duration for smooth audio fade transitions in milliseconds */
  fadeTransitionMs: number;
  /** Maximum number of prefetch items to keep ahead of current scroll */
  prefetchDistance: number;
  /** Cache version tag to invalidate obsolete audio if text or styles change */
  version: string;
}

export const GLOBAL_VOICE_DIRECTION =
  'Speak as a deep, warm, mature male documentary storyteller. Maintain a rich, resonant lower-register voice with controlled bass, measured cinematic pacing, natural breathing, precise articulation and restrained emotional depth. Narrate as though guiding an audience through a historical journey of human space exploration. Maintain the same vocal identity, timbre, pitch character, accent, speaking style and emotional character throughout the entire narration. Deliver the story with quiet authority and immersive documentary presence. Avoid conversational assistant delivery, excessive enthusiasm, exaggerated dramatic effects and robotic cadence.';

export const NARRATOR_CONFIG: NarratorConfig = {
  // Primary dedicated high-fidelity Gemini TTS model with reliable RPM
  model: 'gemini-2.5-flash-preview-tts',
  fallbackModel: 'gemini-3.1-flash-tts-preview',
  candidateModels: [
    'gemini-2.5-flash-preview-tts',
    'gemini-3.1-flash-tts-preview',
    'gemini-3.8-flash-tts',
    'gemini-3.8-flash-lite-tts',
  ],

  // Default voice character:
  // Algieba: Deep, charming, smooth, warm, and soothing cinematic narrator
  voiceName: 'Algieba',
  globalVoiceDirection: GLOBAL_VOICE_DIRECTION,

  availableVoices: [
    {
      name: 'Algieba',
      gender: 'male',
      description: 'Deep, soothing, smooth, and charming cinematic space documentary narrator',
      style: 'Soothing, charming & resonant',
    },
    {
      name: 'Charon',
      gender: 'male',
      description: 'Deep, mature, calm, and authoritative space documentary narrator',
      style: 'Deep & authoritative',
    },
    {
      name: 'Algenib',
      gender: 'male',
      description: 'Gravelly, textured, veteran explorer timbre',
      style: 'Gravelly & experienced',
    },
    {
      name: 'Gacrux',
      gender: 'female',
      description: 'Mature, resonant, and thoughtful documentary narrator',
      style: 'Mature & poised',
    },
    {
      name: 'Puck',
      gender: 'male',
      description: 'Rich, natural vocal texture with warm resonance',
      style: 'Engaging & warm',
    },
  ],

  sampleRate: 24000,
  musicDuckingVolume: 0.20, // Lowers music volume while narrator speaks
  musicNormalVolume: 0.65,  // Restores music volume when narrator pauses/finishes
  fadeTransitionMs: 250,    // Smooth cross-fade between clips
  prefetchDistance: 3,      // Prefetches the next 3 storytelling paragraphs
  version: 'v1.0.0',
};
