/**
 * AdaptivePerformanceManager.ts
 * Centralized Adaptive Device Performance Engine for The Tale of NASA's Forgotten Legacy.
 *
 * Responsibilities:
 * 1. Initial Device Classification (WebGL capabilities, Device Memory, Cores, DPR, Viewport).
 * 2. Quality Tiers: 'low' (Compatibility), 'medium' (Balanced), 'high' (Cinematic Ultra).
 * 3. Live Runtime Frame-Time Monitoring with hysteresis to prevent quality oscillation.
 * 4. User Manual Quality Preference Override ('auto' | 'low' | 'medium' | 'high').
 * 5. Tier-specific graphics configurations (DPR, shadows, post-processing, terrain LOD, particle counts).
 */

export type QualityTier = 'low' | 'medium' | 'high';
export type QualityPreference = 'auto' | 'low' | 'medium' | 'high';

export interface TierConfig {
  tier: QualityTier;
  maxDpr: number;
  enablePostProcessing: boolean;
  enableBloom: boolean;
  enableSMAA: boolean;
  enableVignette: boolean;
  shadowMapSize: number;
  enableSoftShadows: boolean;
  enableRealtimeShadows: boolean;
  terrainLod: 'low' | 'high'; // 'low' uses moon-surface.glb (1.7MB), 'high' uses moon_surface.glb (57MB)
  particleDensity: number; // 0.25 to 1.0
  maxSimultaneousLights: number;
  targetFps: number;
}

export interface PerformanceStatus {
  tier: QualityTier;
  preference: QualityPreference;
  fps: number;
  avgFrameTimeMs: number;
  isMobile: boolean;
  deviceMemoryGb?: number;
  hardwareConcurrency?: number;
  config: TierConfig;
}

const TIER_CONFIGS: Record<QualityTier, TierConfig> = {
  low: {
    tier: 'low',
    maxDpr: 1.0,
    enablePostProcessing: false,
    enableBloom: false,
    enableSMAA: false,
    enableVignette: false,
    shadowMapSize: 512,
    enableSoftShadows: false,
    enableRealtimeShadows: false,
    terrainLod: 'low',
    particleDensity: 0.3,
    maxSimultaneousLights: 2,
    targetFps: 30,
  },
  medium: {
    tier: 'medium',
    maxDpr: 1.5,
    enablePostProcessing: true,
    enableBloom: true,
    enableSMAA: false,
    enableVignette: true,
    shadowMapSize: 1024,
    enableSoftShadows: false,
    enableRealtimeShadows: true,
    terrainLod: 'low',
    particleDensity: 0.65,
    maxSimultaneousLights: 4,
    targetFps: 60,
  },
  high: {
    tier: 'high',
    maxDpr: 2.0,
    enablePostProcessing: true,
    enableBloom: true,
    enableSMAA: true,
    enableVignette: true,
    shadowMapSize: 2048,
    enableSoftShadows: true,
    enableRealtimeShadows: true,
    terrainLod: 'high',
    particleDensity: 1.0,
    maxSimultaneousLights: 6,
    targetFps: 60,
  },
};

class AdaptivePerformanceManager {
  private preference: QualityPreference = 'auto';
  private currentTier: QualityTier = 'medium';
  private isMobile: boolean = false;
  private deviceMemoryGb: number = 4;
  private hardwareConcurrency: number = 4;
  private listeners: Set<(status: PerformanceStatus) => void> = new Set();

  // Runtime frame monitoring
  private frameTimes: number[] = [];
  private lastFrameTime: number = 0;
  private monitorAnimId: number | null = null;
  private lastTierChangeTime: number = 0;
  private readonly cooldownPeriodMs: number = 9000; // 9s cooldown to avoid oscillation
  private stableHighFrameCount: number = 0;
  private poorFrameCount: number = 0;
  private currentFps: number = 60;
  private avgFrameTimeMs: number = 16.6;

  constructor() {
    this.detectInitialCapabilities();
    this.startRuntimeMonitor();
  }

  /**
   * Evaluates hardware parameters, WebGL capabilities, and screen characteristics
   */
  private detectInitialCapabilities() {
    if (typeof window === 'undefined') return;

    // Viewport & device type detection
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    const isSmallScreen = window.innerWidth <= 768;
    this.isMobile = isTouch && isSmallScreen;

    // Navigator hardware hints where supported
    const nav = navigator as any;
    if (typeof nav.deviceMemory === 'number') {
      this.deviceMemoryGb = nav.deviceMemory;
    }
    if (typeof nav.hardwareConcurrency === 'number') {
      this.hardwareConcurrency = nav.hardwareConcurrency;
    }

    // WebGL context check
    let webglTier: QualityTier = 'medium';
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      if (gl) {
        const maxTexSize = gl.getParameter(gl.MAX_TEXTURE_SIZE);
        const maxRenderBufferSize = gl.getParameter(gl.MAX_RENDERBUFFER_SIZE);

        if (maxTexSize < 4096 || maxRenderBufferSize < 4096) {
          webglTier = 'low';
        } else if (maxTexSize >= 16384 && this.hardwareConcurrency >= 8 && this.deviceMemoryGb >= 8 && !this.isMobile) {
          webglTier = 'high';
        }
      }
    } catch {
      webglTier = 'low';
    }

    // Initial tier classification
    if (this.isMobile) {
      // Mobile devices: Low for budget phones (<=4GB RAM or <=4 cores), Medium for modern phones
      if (this.deviceMemoryGb <= 4 || this.hardwareConcurrency <= 4) {
        this.currentTier = 'low';
      } else {
        this.currentTier = 'medium';
      }
    } else {
      // Desktop / Laptop
      if (this.deviceMemoryGb <= 4 || this.hardwareConcurrency <= 4 || webglTier === 'low') {
        this.currentTier = 'low';
      } else if (webglTier === 'high' || (this.hardwareConcurrency >= 8 && this.deviceMemoryGb >= 8)) {
        this.currentTier = 'high';
      } else {
        this.currentTier = 'medium';
      }
    }

    this.lastTierChangeTime = performance.now();
  }

  /**
   * Starts non-intrusive 60-frame rolling frame-time monitor
   */
  private startRuntimeMonitor() {
    if (typeof window === 'undefined') return;

    const tick = (now: number) => {
      if (this.lastFrameTime > 0) {
        const delta = now - this.lastFrameTime;
        // Ignore tab-hidden anomalies (> 250ms)
        if (delta > 0 && delta < 250) {
          this.frameTimes.push(delta);
          if (this.frameTimes.length > 60) {
            this.frameTimes.shift();
          }

          if (this.frameTimes.length >= 30) {
            const sum = this.frameTimes.reduce((a, b) => a + b, 0);
            this.avgFrameTimeMs = sum / this.frameTimes.length;
            this.currentFps = Math.min(144, Math.max(1, 1000 / this.avgFrameTimeMs));

            // Dynamic Adaptation (only in 'auto' preference and when outside cooldown)
            if (this.preference === 'auto' && now - this.lastTierChangeTime > this.cooldownPeriodMs) {
              this.evaluateDynamicAdaptation(now);
            }
          }
        }
      }

      this.lastFrameTime = now;
      this.monitorAnimId = requestAnimationFrame(tick);
    };

    this.monitorAnimId = requestAnimationFrame(tick);
  }

  /**
   * Evaluates sustained performance and adapts quality tier with hysteresis
   */
  private evaluateDynamicAdaptation(now: number) {
    // Drop condition: sustained average frame time > 38ms (< 26 FPS)
    if (this.avgFrameTimeMs > 38) {
      this.poorFrameCount++;
      this.stableHighFrameCount = 0;

      if (this.poorFrameCount >= 3) {
        if (this.currentTier === 'high') {
          this.setTier('medium', now);
        } else if (this.currentTier === 'medium') {
          this.setTier('low', now);
        }
        this.poorFrameCount = 0;
      }
    }
    // Upgrade condition: sustained average frame time < 17.5ms (> 57 FPS) on desktop or tablet
    else if (this.avgFrameTimeMs < 17.5) {
      this.stableHighFrameCount++;
      this.poorFrameCount = 0;

      // Require 10 continuous evaluations (~10s) before upgrading to avoid oscillation
      if (this.stableHighFrameCount >= 10) {
        if (this.currentTier === 'low' && !this.isMobile) {
          this.setTier('medium', now);
        } else if (this.currentTier === 'medium' && !this.isMobile && this.hardwareConcurrency >= 6) {
          this.setTier('high', now);
        }
        this.stableHighFrameCount = 0;
      }
    } else {
      this.poorFrameCount = 0;
      this.stableHighFrameCount = 0;
    }
  }

  private setTier(newTier: QualityTier, timestamp: number = performance.now()) {
    if (this.currentTier === newTier) return;
    this.currentTier = newTier;
    this.lastTierChangeTime = timestamp;
    this.notify();
  }

  /**
   * User manual preference selection
   */
  public setPreference(pref: QualityPreference) {
    this.preference = pref;
    if (pref === 'auto') {
      this.detectInitialCapabilities();
    } else {
      this.currentTier = pref;
      this.lastTierChangeTime = performance.now();
    }
    this.notify();
  }

  public getPreference(): QualityPreference {
    return this.preference;
  }

  public getTier(): QualityTier {
    return this.currentTier;
  }

  public getConfig(): TierConfig {
    return TIER_CONFIGS[this.currentTier];
  }

  public getStatus(): PerformanceStatus {
    return {
      tier: this.currentTier,
      preference: this.preference,
      fps: Math.round(this.currentFps),
      avgFrameTimeMs: Number(this.avgFrameTimeMs.toFixed(1)),
      isMobile: this.isMobile,
      deviceMemoryGb: this.deviceMemoryGb,
      hardwareConcurrency: this.hardwareConcurrency,
      config: TIER_CONFIGS[this.currentTier],
    };
  }

  public subscribe(listener: (status: PerformanceStatus) => void): () => void {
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
        console.error('Error in performance subscriber:', err);
      }
    });
  }

  public destroy() {
    if (this.monitorAnimId) {
      cancelAnimationFrame(this.monitorAnimId);
      this.monitorAnimId = null;
    }
    this.listeners.clear();
  }
}

export const adaptivePerformance = new AdaptivePerformanceManager();

if (typeof window !== 'undefined') {
  (window as any).adaptivePerformance = adaptivePerformance;
  (window as any).__adaptivePerformance = adaptivePerformance;
}
