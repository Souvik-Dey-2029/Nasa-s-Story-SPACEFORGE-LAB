// AudioController manages sound effects and background music
class AudioController {
  private musicAudio: HTMLAudioElement | null = null;
  public isPlaying: boolean = false;
  public isMuted: boolean = false;
  private listeners: Set<(playing: boolean) => void> = new Set();

  private fadeTimer: number | null = null;
  private readonly TARGET_VOLUME: number = 0.65;
  private readonly FADE_IN_DURATION: number = 1200; // ms
  private readonly FADE_OUT_DURATION: number = 600; // ms

  public subscribe(listener: (playing: boolean) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach((fn) => fn(this.isPlaying));
  }

  init() {
    if (!this.musicAudio && typeof Audio !== 'undefined') {
      this.musicAudio = new Audio('/solarflex-space-ambient-569588.mp3');
      this.musicAudio.loop = true;
      this.musicAudio.preload = 'auto';
      this.musicAudio.volume = 0; // Starts at 0 for smooth fade-in

      // Fallback for seamless looping across browsers
      this.musicAudio.addEventListener('ended', () => {
        if (this.musicAudio && this.isPlaying && !this.isMuted) {
          this.musicAudio.currentTime = 0;
          this.musicAudio.play().catch(() => {});
        }
      });
    }
  }

  private clearFade() {
    if (this.fadeTimer !== null) {
      clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
  }

  private fadeIn(targetVolume: number = this.TARGET_VOLUME, duration: number = this.FADE_IN_DURATION) {
    if (!this.musicAudio) return;
    this.clearFade();

    const audio = this.musicAudio;
    const startVolume = audio.volume;
    const startTime = performance.now();

    if (audio.paused) {
      const playPromise = audio.play();
      if (playPromise) {
        playPromise
          .then(() => {
            this.isPlaying = true;
            this.notify();
          })
          .catch(() => {
            // Autoplay policy prevented playback until explicit user interaction
            this.isPlaying = false;
            this.notify();
          });
      }
    } else {
      this.isPlaying = true;
      this.notify();
    }

    const stepMs = 25;
    this.fadeTimer = window.setInterval(() => {
      const elapsed = performance.now() - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Smooth sinusoidal curve for organic musical fade
      const curve = 0.5 - 0.5 * Math.cos(progress * Math.PI);
      const newVol = startVolume + (targetVolume - startVolume) * curve;
      audio.volume = Math.max(0, Math.min(1, newVol));

      if (progress >= 1) {
        this.clearFade();
        audio.volume = targetVolume;
      }
    }, stepMs);
  }

  private fadeOut(duration: number = this.FADE_OUT_DURATION, onComplete?: () => void) {
    if (!this.musicAudio) return;
    this.clearFade();

    const audio = this.musicAudio;
    const startVolume = audio.volume;
    const startTime = performance.now();

    const stepMs = 25;
    this.fadeTimer = window.setInterval(() => {
      const elapsed = performance.now() - startTime;
      const progress = Math.min(1, elapsed / duration);
      // Smooth sinusoidal curve
      const curve = 0.5 - 0.5 * Math.cos(progress * Math.PI);
      const newVol = startVolume * (1 - curve);
      audio.volume = Math.max(0, Math.min(1, newVol));

      if (progress >= 1) {
        this.clearFade();
        audio.volume = 0;
        audio.pause();
        if (onComplete) onComplete();
      }
    }, stepMs);
  }

  playClick() {
    try {
      if (typeof Audio !== 'undefined') {
        const clickSfx = new Audio('/BTNclick2.ogg');
        clickSfx.volume = 0.5;
        clickSfx.play().catch(() => {});
      }
    } catch {
      // Audio autoplay restrictions safeguard
    }
  }

  playMusic(force: boolean = false) {
    this.init();
    if (!this.musicAudio) return;
    if (this.isMuted && !force) return;
    if (this.isPlaying && !this.musicAudio.paused) return;

    this.isMuted = false;
    this.fadeIn(this.TARGET_VOLUME, this.FADE_IN_DURATION);
  }

  pauseMusic() {
    if (!this.musicAudio || !this.isPlaying) return;
    this.isPlaying = false;
    this.notify();
    this.fadeOut(this.FADE_OUT_DURATION);
  }

  toggleMusic(): boolean {
    this.init();
    if (!this.musicAudio) return false;

    if (this.isPlaying) {
      this.isMuted = true;
      this.isPlaying = false;
      this.notify();
      this.fadeOut(this.FADE_OUT_DURATION);
    } else {
      this.isMuted = false;
      this.isPlaying = true;
      this.notify();
      this.fadeIn(this.TARGET_VOLUME, this.FADE_IN_DURATION);
    }
    return this.isPlaying;
  }
}

export const audioController = new AudioController();

if (typeof window !== 'undefined') {
  (window as any).__audioController = audioController;
}

