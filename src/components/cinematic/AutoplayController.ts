import { getLenis } from '../../lib/motion';
import { ScrollTrigger } from '../../lib/gsap';
import { audioController } from '../hero/AudioController';
import { narrationPlaybackController } from '../../narrator/NarrationPlaybackController';
import { NARRATION_REGISTRY } from '../../narrator/narrationRegistry';
import {
  KEPLER_ENGINEERING_POINTS,
} from '../../data/cinematicData';

export type AutoplayState = 'idle' | 'playing' | 'paused' | 'completed';
export type AutoplaySpeedMode = 'slow' | 'medium' | 'high' | 'ultra';

export interface AutoplayStatus {
  state: AutoplayState;
  progress: number;
  normalizedProgress: number; // 0 to 1
  isPausedByUser: boolean;
  speedMode: AutoplaySpeedMode;
  activeNarrationTitle?: string;
  isHoldingForNarration?: boolean;
}

interface PacingInterval {
  id?: string;
  start: number;
  peakStart: number;
  peakEnd: number;
  end: number;
  readingDuration: number;
  peakSpeed: number;
  fadeInSpeed: number;
  fadeOutSpeed: number;
}

/**
 * AutoplayController manages cinematic documentary playback for the entire website.
 * Follows the existing scroll architecture (Lenis + GSAP ScrollTrigger).
 * Upgraded Features:
 * - Content-aware reading times and narrative pacing
 * - Frame-rate independent delta time updates
 * - Immediate pause on genuine human interaction (wheel, touch, pointer, keyboard)
 * - Seamless resume from exact current position
 * - Integration with audio and reduced-motion preferences
 * - Intelligent narration synchronization: animation follows real voice duration
 * - Supports selectable speed modes (slow, medium, high, ultra)
 */
class AutoplayController {
  private state: AutoplayState = 'idle';
  private animId: number | null = null;
  private lastTime: number = 0;
  private currentProgress: number = 0;
  private isUserPaused: boolean = false;
  private readonly maxProgress: number = 2.45;
  private speedMode: AutoplaySpeedMode = 'medium';
  private listeners: Set<(status: AutoplayStatus) => void> = new Set();
  private intervals: PacingInterval[] = [];
  private isProgrammaticScroll: boolean = false;
  private resetScrollTimeout: number | null = null;
  private isHoldingForNarration: boolean = false;

  constructor() {
    this.buildPacingIntervals();
    this.setupInteractionListeners();
  }

  /**
   * Sets the visual choreography speed multiplier
   */
  public setSpeed(mode: AutoplaySpeedMode) {
    this.speedMode = mode;
    this.notify();
  }

  public getSpeed(): AutoplaySpeedMode {
    return this.speedMode;
  }

  private getSpeedMultiplier(): number {
    switch (this.speedMode) {
      case 'slow':
        return 0.75;
      case 'medium':
        return 1.0;
      case 'high':
        return 1.5;
      case 'ultra':
        return 2.0;
      default:
        return 1.0;
    }
  }

  /**
   * Aggregates all narrative items and computes content-aware reading times
   */
  private buildPacingIntervals() {
    const rawItems: Array<{
      id?: string;
      start: number;
      peakStart: number;
      peakEnd: number;
      end: number;
      text: string;
    }> = [];

    // 1. Ingest all narrative stages from the central NARRATION_REGISTRY
    for (const entry of NARRATION_REGISTRY) {
      rawItems.push({
        id: entry.id,
        start: entry.triggerRange.start,
        peakStart: entry.triggerRange.peakStart,
        peakEnd: entry.triggerRange.peakEnd,
        end: entry.triggerRange.end,
        text: entry.text,
      });
    }

    // 2. Add non-narrative Kepler engineering points
    if (Array.isArray(KEPLER_ENGINEERING_POINTS)) {
      for (let i = 0; i < KEPLER_ENGINEERING_POINTS.length; i++) {
        const ep = KEPLER_ENGINEERING_POINTS[i];
        rawItems.push({
          id: `kepler-ep-${i}`,
          start: ep.start,
          peakStart: ep.peakStart,
          peakEnd: ep.peakEnd,
          end: ep.end,
          text: `${ep.title} ${ep.text || (ep as any).explanation || ''}`,
        });
      }
    }

    // Convert to PacingIntervals
    this.intervals = rawItems
      .filter((it) => it.start >= 0 && it.end > it.start)
      .map((it) => {
        const words = it.text.trim().split(/\s+/).filter(Boolean).length;
        // Natural documentary pacing baseline: ~2.6 words/sec + 1.2s pause (or 2.2s for short chapter titles)
        const readingDuration = words <= 3 ? Math.max(2.2, words / 2.0 + 1.0) : Math.max(5.0, words / 2.6 + 1.2);
        const peakRange = Math.max(0.0008, it.peakEnd - it.peakStart);
        const peakSpeed = peakRange / readingDuration;
        const fadeInRange = Math.max(0.0005, it.peakStart - it.start);
        const fadeInSpeed = fadeInRange / 1.4;
        const fadeOutRange = Math.max(0.0005, it.end - it.peakEnd);
        const fadeOutSpeed = fadeOutRange / 1.1;

        return {
          id: it.id,
          start: it.start,
          peakStart: it.peakStart,
          peakEnd: it.peakEnd,
          end: it.end,
          readingDuration,
          peakSpeed,
          fadeInSpeed,
          fadeOutSpeed,
        };
      })
      .sort((a, b) => a.start - b.start);
  }

  /**
   * Calculates content-aware playback speed (progress units per second) based on current timeline position
   */
  public getPacingSpeed(p: number): number {
    const speedMult = this.getSpeedMultiplier();

    // 1. Initial Hero space introduction & title reveal (0.00 -> 0.035)
    if (p < 0.035) {
      // 5.5s to establish Earth, ISS orbit, and title typography
      return (0.035 / 5.5) * speedMult;
    }

    // 2. Narrative interval dynamic pacing (including Chapter titles & documentary storytelling)
    for (let i = 0; i < this.intervals.length; i++) {
      const it = this.intervals[i];
      if (p >= it.start && p <= it.end) {
        if (p < it.peakStart) {
          return it.fadeInSpeed * speedMult;
        }
        if (p <= it.peakEnd) {
          // Dynamic duration awareness: if audio duration is known, scale velocity to match spoken audio
          let effectiveDuration = it.readingDuration;
          const active = narrationPlaybackController.getActiveNarration();
          if (active && it.id === active.id) {
            const audioDur = narrationPlaybackController.getCurrentDuration();
            if (audioDur > 0) {
              effectiveDuration = Math.max(audioDur + 0.6, it.readingDuration);
            }
          }
          const peakRange = Math.max(0.0008, it.peakEnd - it.peakStart);
          return peakRange / effectiveDuration;
        }
        return it.fadeOutSpeed * speedMult;
      }
    }

    // 3. Pure black curtain transitions between scenes and chapters
    if (
      (p >= 0.035 && p <= 0.094) || // Chapter 01 & The Moon transition gaps
      (p >= 0.470 && p <= 0.485) || // Apollo 11 exit black
      (p >= 0.618 && p <= 0.630) || // Apollo 15 deploy black
      (p >= 0.840 && p <= 0.858) || // Apollo 15 exit black
      (p >= 0.908 && p <= 0.914) || // Surveyor 3 descent black
      (p >= 0.990 && p <= 0.994) || // Surveyor 3 exit black
      (p >= 1.005 && p <= 1.085) || // Chapter 02 (The Mars) transition gaps
      (p >= 1.146 && p <= 1.152) || // Sojourner descent black
      (p >= 1.306 && p <= 1.312) || // Sojourner exit black
      (p >= 1.383 && p <= 1.388) || // Twins descent black
      (p >= 1.477 && p <= 1.485) || // Spirit exit black
      (p >= 1.525 && p <= 1.530) || // Opportunity descent black
      (p >= 1.683 && p <= 1.690) || // Opportunity exit black
      (p >= 1.741 && p <= 1.746)    // Chapter 03 (Kepler) transition
    ) {
      return 0.012 * speedMult;
    }

    // 4. Planetary Zooms & Physical Touchdowns
    // Apollo 11 Landing descent (0.298 -> 0.355): ~8.0s
    if (p >= 0.298 && p <= 0.355) {
      return ((0.355 - 0.298) / 8.0) * speedMult;
    }
    // Surveyor 3 Bouncing Touchdown (0.916 -> 0.942): ~5.5s
    if (p >= 0.916 && p <= 0.942) {
      return ((0.942 - 0.916) / 5.5) * speedMult;
    }
    // Sojourner Landing Ramp (1.152 -> 1.178): ~5.0s
    if (p >= 1.152 && p <= 1.178) {
      return ((1.178 - 1.152) / 5.0) * speedMult;
    }

    // 5. Final Epilogue Conclusion (2.290 -> 2.450): gentle reflective glide
    if (p >= 2.290) {
      return 0.008 * speedMult;
    }

    // 6. Default cinematic travel / orbit speed
    return 0.015 * speedMult;
  }

  /**
   * Sets up human interaction listeners to immediately pause autoplay when the user interacts
   */
  private setupInteractionListeners() {
    if (typeof window === 'undefined') return;

    // Wheel event (Physical mouse wheel / trackpad scroll)
    window.addEventListener(
      'wheel',
      () => {
        if (this.state === 'playing') {
          this.handleUserInteraction('wheel');
        }
      },
      { capture: true, passive: true }
    );

    // Touch events (Mobile gestures: touchstart, touchmove)
    window.addEventListener(
      'touchstart',
      (e: TouchEvent) => {
        if (this.state !== 'playing') return;
        const target = e.target as HTMLElement | null;
        if (target && target.closest('.autoplay-control-btn, .responsive-audio, #header-controls, .expedition-milestone-btn, .expedition-trail-container')) {
          return;
        }
        this.handleUserInteraction('touchstart');
      },
      { capture: true, passive: true }
    );

    window.addEventListener(
      'touchmove',
      () => {
        if (this.state === 'playing') {
          this.handleUserInteraction('touchmove');
        }
      },
      { capture: true, passive: true }
    );

    // Pointer down (Canvas dragging, 3D model rotation, scrollbar dragging)
    window.addEventListener(
      'pointerdown',
      (e: PointerEvent) => {
        if (this.state !== 'playing') return;
        const target = e.target as HTMLElement | null;
        if (target && target.closest('.autoplay-control-btn, .responsive-audio, #header-controls, .expedition-milestone-btn, .expedition-trail-container')) {
          return;
        }
        this.handleUserInteraction('pointerdown');
      },
      { capture: true }
    );

    // Keyboard navigation (Arrow keys, Page Up/Down, Spacebar, Home, End)
    window.addEventListener(
      'keydown',
      (e: KeyboardEvent) => {
        if (this.state !== 'playing') return;
        const navKeys = ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Space', ' ', 'Home', 'End'];
        if (navKeys.includes(e.key)) {
          this.handleUserInteraction('keyboard');
        }
      },
      { capture: true }
    );
  }

  /**
   * Handles user interaction: immediately pauses playback and preserves exact position
   */
  public handleUserInteraction(_source?: string) {
    if (this.state !== 'playing') return;
    this.pause(true);
  }

  public isScrollingProgrammatically(): boolean {
    return this.isProgrammaticScroll;
  }

  /**
   * Starts or resumes playback
   */
  public start() {
    if (this.state === 'completed') {
      this.restart();
      return;
    }

    // Synchronize authoritative float progress to current physical scroll when starting or resuming
    const maxScroll = Math.max(1, typeof document !== 'undefined' ? document.documentElement.scrollHeight - window.innerHeight : 1);
    const lenis = getLenis();
    const currentScroll = typeof window !== 'undefined' ? (lenis ? lenis.scroll : window.scrollY) : 0;
    const currentNorm = Math.max(0, Math.min(1, currentScroll / maxScroll));
    this.currentProgress = currentNorm * this.maxProgress;

    this.state = 'playing';
    this.isUserPaused = false;
    this.lastTime = performance.now();

    // Trigger audio if not currently playing
    if (!audioController.isPlaying) {
      audioController.playMusic();
    }

    if (this.animId) cancelAnimationFrame(this.animId);
    this.animId = requestAnimationFrame(this.tick);
    this.notify();
  }

  /**
   * Pauses playback
   */
  public pause(isUserInteraction = false) {
    if (this.state !== 'playing') return;

    if (this.animId) {
      cancelAnimationFrame(this.animId);
      this.animId = null;
    }

    this.state = 'paused';
    this.isUserPaused = isUserInteraction;
    narrationPlaybackController.pause();
    this.notify();
  }

  /**
   * Resumes playback from the exact current scroll position
   */
  public resume() {
    narrationPlaybackController.resume();
    this.start();
  }

  /**
   * Toggles playback between playing and paused
   */
  public toggle() {
    if (this.state === 'playing') {
      this.pause(false);
    } else {
      this.start();
    }
  }

  /**
   * Replays the documentary from the very beginning
   */
  public restart() {
    if (this.animId) {
      cancelAnimationFrame(this.animId);
      this.animId = null;
    }

    narrationPlaybackController.stop();

    // Scroll to the very beginning
    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
    ScrollTrigger.update();

    this.currentProgress = 0;
    this.state = 'playing';
    this.isUserPaused = false;
    this.lastTime = performance.now();

    if (!audioController.isPlaying) {
      audioController.playMusic();
    }

    this.animId = requestAnimationFrame(this.tick);
    this.notify();
  }

  /**
   * Resets autoplay completely to beginning idle state
   */
  public reset() {
    if (this.animId) {
      cancelAnimationFrame(this.animId);
      this.animId = null;
    }
    narrationPlaybackController.stop();
    this.currentProgress = 0;
    this.state = 'idle';
    this.isUserPaused = false;
    this.notify();
  }

  /**
   * Stops playback and returns to idle state
   */
  public stop() {
    if (this.animId) {
      cancelAnimationFrame(this.animId);
      this.animId = null;
    }
    narrationPlaybackController.stop();
    this.currentProgress = 0;
    this.state = 'idle';
    this.isUserPaused = false;
    this.notify();
  }

  /**
   * Core frame-rate independent animation loop
   */
  private tick = (now: number) => {
    if (this.state !== 'playing') return;

    // Delta time in seconds, clamped to max 100ms to avoid huge jumps on tab switch
    const dt = Math.min((now - this.lastTime) / 1000, 0.1);
    this.lastTime = now;

    // Check completion condition (when reached >= 99.7% of documentary)
    if (this.currentProgress >= this.maxProgress - 0.006) {
      this.currentProgress = this.maxProgress;
      this.state = 'completed';
      if (this.animId) {
        cancelAnimationFrame(this.animId);
        this.animId = null;
      }
      this.notify();
      return;
    }

    // Find active narrative interval
    const activeInterval = this.intervals.find(
      (it) => this.currentProgress >= it.start && this.currentProgress <= it.end
    );

    let speed = this.getPacingSpeed(this.currentProgress);
    let holding = false;

    // INTELLIGENT SYNCHRONIZATION:
    // If we are in a narrative section, ensure the spoken narration has finished before advancing!
    if (activeInterval && activeInterval.id) {
      const isNarrationPlaying = narrationPlaybackController.isPlaying();
      const activeNarration = narrationPlaybackController.getActiveNarration();
      const isThisClipActive = activeNarration?.id === activeInterval.id;
      const hasCompleted = narrationPlaybackController.hasCompleted(activeInterval.id);

      if (this.currentProgress >= activeInterval.peakStart) {
        if (isNarrationPlaying && isThisClipActive) {
          // Narration is actively speaking: hold at peakEnd until complete
          if (this.currentProgress >= activeInterval.peakEnd - 0.0002) {
            speed = 0;
            holding = true;
            this.currentProgress = activeInterval.peakEnd - 0.0002;
          }
        } else if (!hasCompleted && isThisClipActive) {
          // Audio is still loading/preparing for this section: hold at peak
          if (this.currentProgress >= activeInterval.peakEnd - 0.0002) {
            speed = 0;
            holding = true;
            this.currentProgress = activeInterval.peakEnd - 0.0002;
          }
        }
      }
    }

    if (this.isHoldingForNarration !== holding) {
      this.isHoldingForNarration = holding;
      this.notify();
    }

    // Compute progress delta using our floating-point accumulator
    const deltaP = speed * dt;
    this.currentProgress = Math.min(this.maxProgress, this.currentProgress + deltaP);

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const targetScrollY = (this.currentProgress / this.maxProgress) * maxScroll;

    // Programmatic scroll update
    this.isProgrammaticScroll = true;
    const lenis = getLenis();
    if (lenis) {
      lenis.scrollTo(targetScrollY, { immediate: true });
    } else {
      window.scrollTo(0, targetScrollY);
    }
    ScrollTrigger.update();

    if (this.resetScrollTimeout) clearTimeout(this.resetScrollTimeout);
    this.resetScrollTimeout = window.setTimeout(() => {
      this.isProgrammaticScroll = false;
    }, 50);

    this.animId = requestAnimationFrame(this.tick);
  };

  /**
   * Returns current autoplay state
   */
  public getState(): AutoplayState {
    return this.state;
  }

  /**
   * Returns current autoplay status snapshot
   */
  public getStatus(): AutoplayStatus {
    const maxScroll = Math.max(1, typeof document !== 'undefined' ? document.documentElement.scrollHeight - window.innerHeight : 1);
    const lenis = getLenis();
    const currentScroll = typeof window !== 'undefined' ? (lenis ? lenis.scroll : window.scrollY) : 0;
    const norm = Math.max(0, Math.min(1, currentScroll / maxScroll));

    const p = this.state === 'playing' ? this.currentProgress : norm * this.maxProgress;
    const normalized = p / this.maxProgress;
    const activeNarration = narrationPlaybackController.getActiveNarration();

    return {
      state: this.state,
      progress: p,
      normalizedProgress: normalized,
      isPausedByUser: this.isUserPaused,
      speedMode: this.speedMode,
      activeNarrationTitle: activeNarration?.title,
      isHoldingForNarration: this.isHoldingForNarration,
    };
  }

  /**
   * Subscribe to autoplay status updates
   */
  public subscribe(listener: (status: AutoplayStatus) => void): () => void {
    this.listeners.add(listener);
    listener(this.getStatus());
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    const status = this.getStatus();
    this.listeners.forEach((listener) => {
      try {
        listener(status);
      } catch (err) {
        console.error('Error in autoplay subscriber:', err);
      }
    });
  }

  public destroy() {
    if (this.animId) {
      cancelAnimationFrame(this.animId);
      this.animId = null;
    }
    this.listeners.clear();
  }
}

export const autoplayController = new AutoplayController();

if (typeof window !== 'undefined') {
  (window as any).autoplayController = autoplayController;
}

