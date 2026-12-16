/**
 * Master Narration Playback Controller (Singleton)
 * Coordinates AI voiceover, prefetching, music ducking, and single-channel audio playback.
 */

import { NARRATOR_CONFIG } from './narratorConfig';
import { NarrationEntry, findNextNarration, NARRATION_REGISTRY } from './narrationRegistry';
import { getCachedAudioBlob, saveAudioBlobToCache, base64ToUint8Array } from './audioUtils';
import { audioController } from '../components/hero/AudioController';
import { formatDocumentarySsml } from './emotionProfiles';

export type NarrationState =
  | 'uninitialized'
  | 'idle'
  | 'loading'
  | 'playing'
  | 'paused'
  | 'disabled'
  | 'key_missing'
  | 'error';

export interface NarrationStatus {
  state: NarrationState;
  activeNarration: NarrationEntry | null;
  errorMessage: string | null;
  isMuted: boolean;
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  completedNarrationId: string | null;
}

class NarrationPlaybackController {
  private currentAudio: HTMLAudioElement | null = null;
  private activeNarration: NarrationEntry | null = null;
  private state: NarrationState = 'uninitialized';
  private errorMessage: string | null = null;

  // Real-time audio timing for intelligent autoplay synchronization
  private audioDuration: number = 0;
  private audioCurrentTime: number = 0;
  private completedNarrationId: string | null = null;
  private completedNarrationIds: Set<string> = new Set();
  private completionListeners: Set<(entry: NarrationEntry | null) => void> = new Set();
  private startListeners: Set<(entry: NarrationEntry) => void> = new Set();

  // In-memory audio Blob and ObjectURL cache
  private memoryCache: Map<string, string> = new Map();
  // Set of cacheKeys currently being fetched to prevent duplicate network calls
  private inFlightRequests: Map<string, Promise<string | null>> = new Map();

  // Active abort controller for rapid scroll cancellation
  private activeAbortController: AbortController | null = null;

  // Web Speech API fallback engine (SpeechSynthesis)
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private isSpeakingSpeechSynthesis: boolean = false;
  private speechKeepAliveTimer: number | null = null;
  private cachedVoices: SpeechSynthesisVoice[] = [];
  // Permanent lock for narrator voice across the entire documentary
  private selectedVoice: SpeechSynthesisVoice | null = null;

  // State change subscribers
  private listeners: Set<(status: NarrationStatus) => void> = new Set();

  private isDucking: boolean = false;
  private userEnabled: boolean = true;
  private backendAvailable: boolean | null = null;

  constructor() {
    // Initialize available browser voices
    this.initVoices();
    this.setupGlobalInteractionUnlock();

    // Synchronize with global audioController mute state
    if (typeof window !== 'undefined') {
      audioController.subscribe((playing) => {
        if (!playing && this.state === 'playing') {
          this.pause();
        }
      });
    }
  }

  private initVoices() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    this.cachedVoices = window.speechSynthesis.getVoices();
    if (!this.selectedVoice && this.cachedVoices.length > 0) {
      this.getBestSpeechSynthesisVoice();
    }
    window.speechSynthesis.onvoiceschanged = () => {
      this.cachedVoices = window.speechSynthesis.getVoices();
      if (!this.selectedVoice && this.cachedVoices.length > 0) {
        this.getBestSpeechSynthesisVoice();
      }
    };
  }

  /**
   * Unlocks audio & speech synthesis on the very first user interaction
   */
  private setupGlobalInteractionUnlock() {
    if (typeof window === 'undefined') return;

    const unlock = () => {
      if ('speechSynthesis' in window && window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
      if (audioController) {
        audioController.init();
      }
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
      window.removeEventListener('touchstart', unlock);
    };

    window.addEventListener('pointerdown', unlock, { once: true, passive: true });
    window.addEventListener('keydown', unlock, { once: true, passive: true });
    window.addEventListener('touchstart', unlock, { once: true, passive: true });
  }

  /**
   * Selects and locks the single highest quality documentary storytelling voice available.
   * Guarantees 100% voice continuity throughout the entire website.
   */
  public getBestSpeechSynthesisVoice(): SpeechSynthesisVoice | null {
    if (this.selectedVoice) return this.selectedVoice;

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
    const voices = this.cachedVoices.length ? this.cachedVoices : window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;

    // Top-tier deep, soothing, charming natural/documentary narrator voices in order:
    const preferredNames = [
      'Microsoft Christopher Online (Natural)',
      'Christopher',
      'Microsoft Ryan Online (Natural)',
      'Ryan',
      'Microsoft Guy Online (Natural)',
      'Guy',
      'Google UK English Male',
      'Daniel',
      'Arthur',
      'Microsoft George',
      'Microsoft David',
      'Google US English',
    ];

    for (const name of preferredNames) {
      const match = voices.find((v) => v.name.toLowerCase().includes(name.toLowerCase()));
      if (match) {
        this.selectedVoice = match;
        return match;
      }
    }

    // Secondary fallback: Any English male/natural voice
    const enMale = voices.find(
      (v) =>
        v.lang.startsWith('en') &&
        (v.name.toLowerCase().includes('male') || v.name.toLowerCase().includes('natural'))
    );
    if (enMale) {
      this.selectedVoice = enMale;
      return enMale;
    }

    // Tertiary fallback: Any English voice
    const anyEn = voices.find((v) => v.lang.startsWith('en'));
    if (anyEn) {
      this.selectedVoice = anyEn;
      return anyEn;
    }

    this.selectedVoice = voices[0] || null;
    return this.selectedVoice;
  }

  public subscribe(listener: (status: NarrationStatus) => void): () => void {
    this.listeners.add(listener);
    listener(this.getStatus());
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getStatus(): NarrationStatus {
    return {
      state: this.state,
      activeNarration: this.activeNarration,
      errorMessage: this.errorMessage,
      isMuted: !this.userEnabled || audioController.isMuted,
      currentTime: this.audioCurrentTime,
      duration: this.audioDuration,
      isPlaying: this.state === 'playing' && !!this.currentAudio && !this.currentAudio.paused,
      completedNarrationId: this.completedNarrationId,
    };
  }

  public isPlaying(): boolean {
    return this.state === 'playing' && !!this.currentAudio && !this.currentAudio.paused;
  }

  public getActiveNarration(): NarrationEntry | null {
    return this.activeNarration;
  }

  public getCurrentDuration(): number {
    return this.audioDuration;
  }

  public getCurrentTime(): number {
    return this.audioCurrentTime;
  }

  public hasCompleted(narrationId: string): boolean {
    return this.completedNarrationIds.has(narrationId);
  }

  public onNarrationCompletion(cb: (entry: NarrationEntry | null) => void): () => void {
    this.completionListeners.add(cb);
    return () => {
      this.completionListeners.delete(cb);
    };
  }

  public onNarrationStart(cb: (entry: NarrationEntry) => void): () => void {
    this.startListeners.add(cb);
    return () => {
      this.startListeners.delete(cb);
    };
  }

  private notify() {
    const status = this.getStatus();
    this.listeners.forEach((fn) => fn(status));
  }

  private setState(newState: NarrationState, errorMsg: string | null = null) {
    this.state = newState;
    this.errorMessage = errorMsg;
    this.notify();
  }

  /**
   * User interaction trigger (e.g. from PLAY EXPERIENCE or initial click)
   */
  public init() {
    if (this.state === 'uninitialized') {
      this.setState('idle');
      this.warmUpEarlyJourney();
    }
  }

  public setEnabled(enabled: boolean) {
    this.userEnabled = enabled;
    if (!enabled) {
      this.stop();
      this.setState('disabled');
    } else {
      if (this.state === 'disabled') {
        this.setState('idle');
      }
    }
  }

  /**
   * Retrieves audio URL for a narration entry from memory, IndexedDB, or server API.
   */
  public async getAudioUrl(entry: NarrationEntry): Promise<string | null> {
    const cacheKey = `${entry.cacheKey}_${NARRATOR_CONFIG.voiceName}`;

    // 1. Check in-memory URL cache
    if (this.memoryCache.has(cacheKey)) {
      return this.memoryCache.get(cacheKey)!;
    }

    // Fast-path: If backend TTS is known to be unconfigured or unavailable, skip network fetch
    if (this.backendAvailable === false) {
      return null;
    }

    // 2. Check in-flight requests
    if (this.inFlightRequests.has(cacheKey)) {
      return this.inFlightRequests.get(cacheKey)!;
    }

    // 3. Initiate fetch promise with generous timeout for authentic Gemini synthesis
    const fetchPromise = (async () => {
      // 1. Check client-side IndexedDB cache
      const cachedBlob = await getCachedAudioBlob(cacheKey);
      if (cachedBlob) {
        const objectUrl = URL.createObjectURL(cachedBlob);
        this.memoryCache.set(cacheKey, objectUrl);
        return objectUrl;
      }

      // 2. Fast-path: Check static pre-generated audio asset in /narration/
      const staticUrl = `/narration/${cacheKey}.wav`;
      try {
        const headRes = await fetch(staticUrl, { method: 'HEAD' });
        if (headRes.ok) {
          const staticBlobRes = await fetch(staticUrl);
          if (staticBlobRes.ok) {
            const blob = await staticBlobRes.blob();
            await saveAudioBlobToCache(cacheKey, blob);
            const objectUrl = URL.createObjectURL(blob);
            this.memoryCache.set(cacheKey, objectUrl);
            return objectUrl;
          }
        }
      } catch {
        // Fall back to serverless synthesis if static fetch fails
      }

      // 3. Fallback: Fetch from serverless backend narration service (Gemini synthesis)
      try {
        const fetchAbort = new AbortController();
        const timeoutId = window.setTimeout(() => fetchAbort.abort(), 25000);

        const response = await fetch('/api/narration/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: fetchAbort.signal,
          body: JSON.stringify({
            narrationId: entry.id,
            voiceName: NARRATOR_CONFIG.voiceName,
          }),
        }).finally(() => {
          window.clearTimeout(timeoutId);
        });

        if (!response.ok) {
          return null;
        }

        const data = await response.json();
        if (!data.success || !data.audioBase64) {
          return null;
        }

        const audioBytes = base64ToUint8Array(data.audioBase64);
        const blob = new Blob([audioBytes], { type: data.mimeType || 'audio/wav' });

        // Save to IndexedDB for offline / future replays
        await saveAudioBlobToCache(cacheKey, blob);

        const objectUrl = URL.createObjectURL(blob);
        this.memoryCache.set(cacheKey, objectUrl);
        return objectUrl;
      } catch {
        return null;
      } finally {
        this.inFlightRequests.delete(cacheKey);
      }
    })();

    this.inFlightRequests.set(cacheKey, fetchPromise);
    return fetchPromise;
  }

  /**
   * Proactively prefetches the next narration entry in chronological order.
   */
  public prefetchNext(currentOrder: number) {
    const nextEntry = findNextNarration(currentOrder);
    if (nextEntry) {
      this.getAudioUrl(nextEntry).catch(() => { });
    }
  }

  /**
   * Proactively prefetches the next `count` narration entries ahead of the given scroll progress.
   */
  public prefetchAhead(currentProgress: number, count = 3) {
    const upcoming = NARRATION_REGISTRY.filter(
      (e) => e.triggerRange.start >= currentProgress - 0.002
    ).slice(0, count + 1);

    for (const item of upcoming) {
      this.getAudioUrl(item).catch(() => { });
    }
  }

  /**
   * Warms up early journey narration audio on experience start
   */
  public warmUpEarlyJourney() {
    const firstItems = NARRATION_REGISTRY.slice(0, 6);
    for (const item of firstItems) {
      this.getAudioUrl(item).catch(() => { });
    }
  }

  /**
   * Rapidly fades out audio over 50-80ms in background without blocking.
   */
  private quickFadeOut(audio: HTMLAudioElement, duration = 60) {
    const startVol = audio.volume;
    const startTime = performance.now();
    const timer = window.setInterval(() => {
      const elapsed = performance.now() - startTime;
      const progress = Math.min(1, elapsed / duration);
      audio.volume = Math.max(0, startVol * (1 - progress));
      if (progress >= 1) {
        clearInterval(timer);
        audio.pause();
      }
    }, 15);
  }

  /**
   * Plays a designated narration entry with music ducking and smooth cross-fade.
   * If audio is pre-cached, playback begins with 0ms delay!
   */
  public async playNarration(entry: NarrationEntry) {
    if (!this.userEnabled || audioController.isMuted) {
      return;
    }

    // If already playing this exact clip, don't restart
    if (this.activeNarration?.id === entry.id && this.state === 'playing') {
      return;
    }

    // Cancel any previous in-progress transition
    if (this.activeAbortController) {
      this.activeAbortController.abort();
    }
    this.activeAbortController = new AbortController();
    const signal = this.activeAbortController.signal;

    // Fast non-blocking fade-out of previous audio (do not block on await)
    const prevAudio = this.currentAudio;
    if (prevAudio && !prevAudio.paused) {
      this.quickFadeOut(prevAudio, 60);
    }
    this.currentAudio = null;

    this.activeNarration = entry;

    // Fast-path: If audio is already in memory cache, start playing immediately!
    const cacheKey = `${entry.cacheKey}_${NARRATOR_CONFIG.voiceName}`;
    const cachedUrl = this.memoryCache.get(cacheKey);
    if (cachedUrl) {
      this.startAudioElement(cachedUrl, entry, signal);
      this.prefetchAhead(entry.triggerRange.start, 3);
      return;
    }

    this.setState('loading');
    const audioUrl = await this.getAudioUrl(entry);
    if (signal.aborted) return;

    if (!audioUrl) {
      // Do not silently fall back to robotic SpeechSynthesis!
      // Preserve authentic Gemini documentary voice identity
      this.setState('idle', `Audio for "${entry.id}" generating or unavailable.`);
      return;
    }

    this.startAudioElement(audioUrl, entry, signal);
    this.prefetchAhead(entry.triggerRange.start, 3);
  }

  /**
   * Speaks the narration text out loud using the browser's native Web Speech API.
   * Exposed publicly as an accessible fallback if user requests browser speech.
   */
  public speakWithWebSpeech(entry: NarrationEntry, signal: AbortSignal) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.setState('idle');
      return;
    }

    if (!this.userEnabled || audioController.isMuted) {
      return;
    }

    // Cancel any ongoing speech immediately
    try {
      window.speechSynthesis.cancel();
    } catch { }

    if (signal.aborted) return;

    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
    }

    const cleanText = formatDocumentarySsml(entry.text) || entry.text.trim();
    if (!cleanText) {
      this.setState('idle');
      return;
    }

    const utterance = new SpeechSynthesisUtterance(cleanText);
    this.currentUtterance = utterance;

    const voice = this.getBestSpeechSynthesisVoice();
    if (voice) {
      utterance.voice = voice;
    }

    // Cinematic vocal tuning: deep, soothing, and charming documentary delivery
    // pitch 0.82 lowers the vocal formant into a rich, warm, resonant baritone
    // rate 0.85 delivers a calm, soothing, charming documentary cadence
    utterance.pitch = 0.82;
    utterance.rate = 0.85;
    utterance.volume = 1.0;

    utterance.onstart = () => {
      if (signal.aborted) {
        window.speechSynthesis.cancel();
        return;
      }
      this.isSpeakingSpeechSynthesis = true;
      this.setState('playing');
      this.duckMusicVolume();
    };

    utterance.onend = () => {
      if (this.currentUtterance === utterance) {
        this.isSpeakingSpeechSynthesis = false;
        this.currentUtterance = null;
        this.activeNarration = null;
        this.setState('idle');
        this.restoreMusicVolume();
        if (this.speechKeepAliveTimer) {
          clearInterval(this.speechKeepAliveTimer);
          this.speechKeepAliveTimer = null;
        }
      }
    };

    utterance.onerror = () => {
      if (this.currentUtterance === utterance) {
        this.isSpeakingSpeechSynthesis = false;
        this.currentUtterance = null;
        this.activeNarration = null;
        this.setState('idle');
        this.restoreMusicVolume();
        if (this.speechKeepAliveTimer) {
          clearInterval(this.speechKeepAliveTimer);
          this.speechKeepAliveTimer = null;
        }
      }
    };

    try {
      this.isSpeakingSpeechSynthesis = true;
      this.setState('playing');
      this.duckMusicVolume();
      window.speechSynthesis.speak(utterance);
      this.startSpeechKeepAlive();
    } catch (err) {
      console.warn('[Narrator] Web Speech error:', err);
      this.setState('idle');
      this.restoreMusicVolume();
    }
  }

  /**
   * Workaround for Chromium engine pausing SpeechSynthesis after long utterances
   */
  private startSpeechKeepAlive() {
    if (this.speechKeepAliveTimer) clearInterval(this.speechKeepAliveTimer);
    this.speechKeepAliveTimer = window.setInterval(() => {
      if (!this.isSpeakingSpeechSynthesis) {
        if (this.speechKeepAliveTimer) {
          clearInterval(this.speechKeepAliveTimer);
          this.speechKeepAliveTimer = null;
        }
        return;
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
    }, 4000);
  }

  private async startAudioElement(audioUrl: string, entry: NarrationEntry, signal: AbortSignal) {
    if (signal.aborted || this.activeNarration?.id !== entry.id) {
      return;
    }

    try {
      const audio = new Audio(audioUrl);
      audio.volume = 1.0;
      this.currentAudio = audio;

      audio.addEventListener('loadedmetadata', () => {
        this.audioDuration = audio.duration || 0;
        this.notify();
      });

      audio.addEventListener('timeupdate', () => {
        this.audioCurrentTime = audio.currentTime || 0;
      });

      audio.onended = () => {
        if (this.currentAudio === audio) {
          const endedEntry = this.activeNarration || entry;
          if (endedEntry) {
            this.completedNarrationId = endedEntry.id;
            this.completedNarrationIds.add(endedEntry.id);
          }
          this.activeNarration = null;
          this.currentAudio = null;
          this.audioCurrentTime = 0;
          this.audioDuration = 0;
          this.setState('idle');
          this.restoreMusicVolume();
          this.completionListeners.forEach((cb) => {
            try {
              cb(endedEntry);
            } catch (e) {
              console.error(e);
            }
          });
        }
      };

      audio.onerror = () => {
        if (this.currentAudio === audio) {
          this.activeNarration = null;
          this.currentAudio = null;
          this.audioCurrentTime = 0;
          this.audioDuration = 0;
          this.setState('idle');
          this.restoreMusicVolume();
        }
      };

      const playPromise = audio.play();
      if (playPromise) {
        await playPromise;
      }

      if (signal.aborted || this.activeNarration?.id !== entry.id) {
        audio.pause();
        return;
      }

      this.audioDuration = audio.duration || 0;
      this.audioCurrentTime = audio.currentTime || 0;
      this.setState('playing');
      this.duckMusicVolume();

      this.startListeners.forEach((cb) => {
        try {
          cb(entry);
        } catch (e) {
          console.error(e);
        }
      });
    } catch {
      // Autoplay restriction or interruption
      this.setState('idle');
      this.restoreMusicVolume();
    }
  }

  public pause() {
    if (this.currentAudio && !this.currentAudio.paused) {
      this.currentAudio.pause();
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
    }
    this.setState('paused');
    this.restoreMusicVolume();
  }

  public resume() {
    if (this.currentAudio && this.currentAudio.paused && this.userEnabled && !audioController.isMuted) {
      this.currentAudio.play().then(() => {
        this.setState('playing');
        this.duckMusicVolume();
      }).catch(() => { });
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.paused && this.userEnabled && !audioController.isMuted) {
      window.speechSynthesis.resume();
      this.setState('playing');
      this.duckMusicVolume();
    }
  }

  public stop() {
    if (this.activeAbortController) {
      this.activeAbortController.abort();
      this.activeAbortController = null;
    }
    if (this.currentAudio) {
      this.quickFadeOut(this.currentAudio, 70);
      this.currentAudio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch { }
    }
    this.isSpeakingSpeechSynthesis = false;
    this.currentUtterance = null;
    if (this.speechKeepAliveTimer) {
      clearInterval(this.speechKeepAliveTimer);
      this.speechKeepAliveTimer = null;
    }
    this.activeNarration = null;
    this.setState('idle');
    this.restoreMusicVolume();
  }

  /**
   * Smoothly ducks background music volume to make speech crystal-clear.
   */
  private duckMusicVolume() {
    if (this.isDucking) return;
    this.isDucking = true;

    // Use audioController instance volume adjustment
    const audioEl = (audioController as any).musicAudio as HTMLAudioElement | null;
    if (audioEl) {
      audioEl.volume = NARRATOR_CONFIG.musicDuckingVolume;
    }
  }

  /**
   * Restores background music to its full cinematic level.
   */
  private restoreMusicVolume() {
    if (!this.isDucking) return;
    this.isDucking = false;

    const audioEl = (audioController as any).musicAudio as HTMLAudioElement | null;
    if (audioEl && audioController.isPlaying && !audioController.isMuted) {
      audioEl.volume = NARRATOR_CONFIG.musicNormalVolume;
    }
  }
}

export const narrationPlaybackController = new NarrationPlaybackController();

if (typeof window !== 'undefined') {
  (window as any).__narrationController = narrationPlaybackController;
}
