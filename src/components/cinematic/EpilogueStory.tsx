import React, { useState, useEffect } from 'react';
import {
  TIMELINE_STAGES,
  EPILOGUE_P1_NARRATION,
  EPILOGUE_MONTAGE_NARRATIONS,
  EPILOGUE_EARTH_NARRATIONS,
} from '../../data/cinematicData';
import { autoplayController } from './AutoplayController';
import { scrollToTarget } from '../../lib/motion';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

interface EpilogueStoryProps {
  progress: number;
}

/**
 * EpilogueStory: Manages all narrative overlays for the cinematic conclusion:
 * 1. Phase 1: Leaving Kepler Behind narration (1.985 -> 2.032).
 * 2. Phase 2: Remembering the Journey — Symbolic Visual Montage (Moon, Mars, Stars, 2.038 -> 2.122).
 * 3. Phase 3: The Final Reflection — Earth in Deep Space (7 stages, 2.130 -> 2.282).
 * 4. Phase 4: The Final Title — "THEIR MISSIONS ENDED." followed by "THEIR LEGACY LIVES ON." (2.310 -> 2.378).
 * 5. Phase 5: Minimal Final Ending — "THE END." and discreet "REVISIT THE JOURNEY ↗" (2.380 -> 2.450).
 */
export default function EpilogueStory({ progress }: EpilogueStoryProps) {
  const p = progress;
  const [isRevisitHovered, setIsRevisitHovered] = useState(false);
  const [isSentinelHovered, setIsSentinelHovered] = useState(false);

  // Ensure default system cursor is restored on the final ending screen
  useEffect(() => {
    if (p >= 2.380) {
      document.documentElement.classList.remove('has-cursor', 'cursor-out', 'cursor-text');
    }
  }, [p]);

  // Active from end of Kepler title (1.980) through the end of the site
  if (p < 1.980) {
    return null;
  }

  // =========================================================================
  // 1. PHASE 1: LEAVING KEPLER BEHIND NARRATION (Lower Right)
  // =========================================================================
  const p1 = EPILOGUE_P1_NARRATION;
  let p1Alpha = 0;
  if (p >= p1.start && p <= p1.end) {
    if (p < p1.peakStart) {
      p1Alpha = (p - p1.start) / (p1.peakStart - p1.start);
    } else if (p <= p1.peakEnd) {
      p1Alpha = 1;
    } else {
      p1Alpha = 1 - (p - p1.peakEnd) / (p1.end - p1.peakEnd);
    }
  }

  // =========================================================================
  // 2. PHASE 2: MONTAGE NARRATIONS (Moon, Mars, Stars)
  // =========================================================================
  const isMontageActive = p >= TIMELINE_STAGES.EPILOGUE_P2_MOON_START && p <= TIMELINE_STAGES.EPILOGUE_P2_STARS_END;
  const activeMontage = isMontageActive
    ? EPILOGUE_MONTAGE_NARRATIONS.find((n) => p >= n.start && p <= n.end)
    : null;

  let montageAlpha = 0;
  if (activeMontage) {
    if (p < activeMontage.peakStart) {
      montageAlpha = (p - activeMontage.start) / (activeMontage.peakStart - activeMontage.start);
    } else if (p <= activeMontage.peakEnd) {
      montageAlpha = 1;
    } else {
      montageAlpha = 1 - (p - activeMontage.peakEnd) / (activeMontage.end - activeMontage.peakEnd);
    }
  }

  // =========================================================================
  // 3. PHASE 3: THE FINAL REFLECTION — EARTH IN DEEP SPACE (7 Stages)
  // =========================================================================
  const isEarthActive = p >= TIMELINE_STAGES.EPILOGUE_P3_EARTH_START && p <= TIMELINE_STAGES.EPILOGUE_P3_EARTH_LINGER_END;
  const activeEarth = isEarthActive
    ? EPILOGUE_EARTH_NARRATIONS.find((n) => p >= n.start && p <= n.end)
    : null;

  let earthNarrationAlpha = 0;
  if (activeEarth) {
    if (p < activeEarth.peakStart) {
      earthNarrationAlpha = (p - activeEarth.start) / (activeEarth.peakStart - activeEarth.start);
    } else if (p <= activeEarth.peakEnd) {
      earthNarrationAlpha = 1;
    } else {
      earthNarrationAlpha = 1 - (p - activeEarth.peakEnd) / (activeEarth.end - activeEarth.peakEnd);
    }
  }

  // =========================================================================
  // 4. PHASE 4: THE FINAL TITLE (Centered on solid black)
  // =========================================================================
  // Title 1: "THEIR MISSIONS ENDED." (2.310 -> 2.340)
  let title1Alpha = 0;
  if (p >= TIMELINE_STAGES.EPILOGUE_TITLE_1_START && p <= TIMELINE_STAGES.EPILOGUE_TITLE_1_END) {
    if (p < TIMELINE_STAGES.EPILOGUE_TITLE_1_PEAK_START) {
      title1Alpha = (p - TIMELINE_STAGES.EPILOGUE_TITLE_1_START) / (TIMELINE_STAGES.EPILOGUE_TITLE_1_PEAK_START - TIMELINE_STAGES.EPILOGUE_TITLE_1_START);
    } else if (p <= TIMELINE_STAGES.EPILOGUE_TITLE_1_PEAK_END) {
      title1Alpha = 1;
    } else {
      title1Alpha = 1 - (p - TIMELINE_STAGES.EPILOGUE_TITLE_1_PEAK_END) / (TIMELINE_STAGES.EPILOGUE_TITLE_1_END - TIMELINE_STAGES.EPILOGUE_TITLE_1_PEAK_END);
    }
  }

  // Title 2: "THEIR LEGACY LIVES ON." (2.342 -> 2.378)
  let title2Alpha = 0;
  if (p >= TIMELINE_STAGES.EPILOGUE_TITLE_2_START && p <= TIMELINE_STAGES.EPILOGUE_TITLE_2_END) {
    if (p < TIMELINE_STAGES.EPILOGUE_TITLE_2_PEAK_START) {
      title2Alpha = (p - TIMELINE_STAGES.EPILOGUE_TITLE_2_START) / (TIMELINE_STAGES.EPILOGUE_TITLE_2_PEAK_START - TIMELINE_STAGES.EPILOGUE_TITLE_2_START);
    } else if (p <= TIMELINE_STAGES.EPILOGUE_TITLE_2_PEAK_END) {
      title2Alpha = 1;
    } else {
      title2Alpha = 1 - (p - TIMELINE_STAGES.EPILOGUE_TITLE_2_PEAK_END) / (TIMELINE_STAGES.EPILOGUE_TITLE_2_END - TIMELINE_STAGES.EPILOGUE_TITLE_2_PEAK_END);
    }
  }

  // =========================================================================
  // 5. PHASE 5: MINIMAL FINAL ENDING — THE END. (2.380 -> 2.450)
  // =========================================================================
  let endAlpha = 0;
  let endTranslateY = 18;
  if (p >= TIMELINE_STAGES.EPILOGUE_END_SCREEN_START) {
    if (p < TIMELINE_STAGES.EPILOGUE_END_SCREEN_FULL) {
      const t =
        (p - TIMELINE_STAGES.EPILOGUE_END_SCREEN_START) /
        (TIMELINE_STAGES.EPILOGUE_END_SCREEN_FULL - TIMELINE_STAGES.EPILOGUE_END_SCREEN_START);
      endAlpha = Math.max(0, Math.min(1, t));
      endTranslateY = (1 - endAlpha) * 18;
    } else {
      endAlpha = 1;
      endTranslateY = 0;
    }
  }

  // Corner positioning styles
  const getCornerStyle = (corner: 'lower-right' | 'upper-left' | 'lower-left' | 'upper-right') => {
    switch (corner) {
      case 'lower-right':
        return {
          bottom: 'clamp(60px, 9vh, 110px)',
          right: 'clamp(36px, 6vw, 110px)',
          textAlign: 'right' as const,
          maxWidth: 'clamp(320px, 34vw, 560px)',
        };
      case 'upper-left':
        return {
          top: 'clamp(60px, 9.5vh, 115px)',
          left: 'clamp(36px, 6vw, 110px)',
          textAlign: 'left' as const,
          maxWidth: 'clamp(320px, 34vw, 560px)',
        };
      case 'lower-left':
        return {
          bottom: 'clamp(60px, 9vh, 110px)',
          left: 'clamp(36px, 6vw, 110px)',
          textAlign: 'left' as const,
          maxWidth: 'clamp(320px, 34vw, 560px)',
        };
      case 'upper-right':
      default:
        return {
          top: 'clamp(60px, 9.5vh, 115px)',
          right: 'clamp(36px, 6vw, 110px)',
          textAlign: 'right' as const,
          maxWidth: 'clamp(320px, 34vw, 560px)',
        };
    }
  };

  const narrationTextStyle: React.CSSProperties = {
    fontFamily: "'Oswald', sans-serif",
    fontSize: 'clamp(1.24rem, 1.95vw, 2.15rem)',
    fontWeight: 400,
    lineHeight: 1.45,
    letterSpacing: '0.03em',
    color: '#f4ebdd', // Warm ivory
    margin: 0,
    textShadow: '0 2px 24px rgba(0, 0, 0, 0.95), 0 0 40px rgba(0, 0, 0, 0.85)',
    whiteSpace: 'pre-line',
  };

  const handleRevisit = (e: React.MouseEvent) => {
    e.preventDefault();
    if (typeof window === 'undefined') return;

    // 1. Reset autoplay controller to idle initial state
    autoplayController.reset();

    // 2. Smoothly scroll back to the beginning
    scrollToTarget(0, { immediate: false });
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // 3. Reset GSAP ScrollTrigger
    setTimeout(() => {
      ScrollTrigger.update();
      ScrollTrigger.refresh();
    }, 200);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 60,
      }}
    >
      {/* 1. Phase 1: Leaving Kepler Behind Narration */}
      {p1Alpha > 0 && (
        <div
          className="cinematic-corner-narration"
          style={{
            position: 'absolute',
            ...getCornerStyle(p1.corner),
            opacity: p1Alpha,
            transition: 'opacity 0.2s ease-out',
          }}
        >
          <p style={narrationTextStyle}>{p1.text}</p>
        </div>
      )}

      {/* 2. Phase 2: Montage Narrations */}
      {activeMontage && montageAlpha > 0 && (
        <div
          className="cinematic-corner-narration"
          style={{
            position: 'absolute',
            ...getCornerStyle(activeMontage.corner),
            opacity: montageAlpha,
            transition: 'opacity 0.2s ease-out',
          }}
        >
          <p style={narrationTextStyle}>{activeMontage.text}</p>
        </div>
      )}

      {/* 3. Phase 3: Earth in Deep Space Narrations */}
      {activeEarth && earthNarrationAlpha > 0 && (
        <div
          className="cinematic-corner-narration"
          style={{
            position: 'absolute',
            ...getCornerStyle(activeEarth.corner),
            opacity: earthNarrationAlpha,
            transition: 'opacity 0.2s ease-out',
          }}
        >
          <p style={narrationTextStyle}>{activeEarth.text}</p>
        </div>
      )}

      {/* 4. Phase 4: Title 1 — "THEIR MISSIONS ENDED." */}
      {title1Alpha > 0 && (
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            opacity: title1Alpha,
            transition: 'opacity 0.25s ease-out',
            textAlign: 'center',
            width: '90%',
            maxWidth: '1200px',
            pointerEvents: 'none',
          }}
        >
          <h2
            style={{
              fontFamily: '"General Sans", sans-serif',
              fontWeight: 800,
              fontSize: 'clamp(2.5rem, 5.8vw, 6.2rem)',
              lineHeight: 1.05,
              letterSpacing: '-0.02em',
              color: '#ffffff',
              textTransform: 'uppercase',
              margin: 0,
              textShadow: '0 4px 32px rgba(0, 0, 0, 0.98), 0 0 60px rgba(0, 0, 0, 0.9)',
            }}
          >
            THEIR MISSIONS ENDED.
          </h2>
        </div>
      )}

      {/* 4. Phase 4: Title 2 — "THEIR LEGACY LIVES ON." (Climax) */}
      {title2Alpha > 0 && (
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            opacity: title2Alpha,
            transition: 'opacity 0.25s ease-out',
            textAlign: 'center',
            width: '90%',
            maxWidth: '1200px',
            pointerEvents: 'none',
          }}
        >
          <h2
            style={{
              fontFamily: '"General Sans", sans-serif',
              fontWeight: 800,
              fontSize: 'clamp(2.5rem, 5.8vw, 6.2rem)',
              lineHeight: 1.05,
              letterSpacing: '-0.02em',
              color: '#ffffff',
              textTransform: 'uppercase',
              margin: 0,
              textShadow: '0 4px 32px rgba(0, 0, 0, 0.98), 0 0 60px rgba(0, 0, 0, 0.9)',
            }}
          >
            THEIR LEGACY LIVES ON.
          </h2>
        </div>
      )}

      {/* 5. Phase 5: Minimal Final Ending — THE END. */}
      {endAlpha > 0.005 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            pointerEvents: 'none',
          }}
        >
          {/* THE END. — Bold Cinematic Typography */}
          <h1
            style={{
              fontFamily: '"General Sans", sans-serif',
              fontWeight: 800,
              fontSize: 'clamp(3.5rem, 8.5vw, 8.5rem)',
              lineHeight: 1,
              letterSpacing: '0.04em',
              color: '#ffffff',
              textTransform: 'uppercase',
              margin: 0,
              textAlign: 'center',
              opacity: endAlpha,
              transform: `translateY(${endTranslateY}px)`,
              transition: 'opacity 0.25s ease-out, transform 0.25s ease-out',
              userSelect: 'none',
              textShadow: '0 4px 32px rgba(0, 0, 0, 0.95)',
            }}
          >
            THE END.
          </h1>

          {/* Bottom Controls Container: Revisit Journey & Discreet Sentinel Console Entry Point */}
          <div
            style={{
              position: 'absolute',
              bottom: 'clamp(28px, 4.5vh, 48px)',
              right: 'clamp(28px, 4vw, 52px)',
              display: 'flex',
              alignItems: 'center',
              gap: '24px',
              zIndex: 70,
              opacity: endAlpha,
              pointerEvents: endAlpha > 0.4 ? 'auto' : 'none',
              transition: 'opacity 0.2s ease',
            }}
          >
            {/* Extremely discreet Sentinel Security Console link */}
            <a
              href="#sentinel-console"
              onClick={(e) => {
                e.preventDefault();
                window.location.hash = '#sentinel-console';
              }}
              onMouseEnter={() => setIsSentinelHovered(true)}
              onMouseLeave={() => setIsSentinelHovered(false)}
              style={{
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 'clamp(0.58rem, 0.68vw, 0.72rem)',
                fontWeight: 400,
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                color: isSentinelHovered ? 'rgba(56, 189, 248, 0.85)' : 'rgba(255, 255, 255, 0.22)',
                textDecoration: 'none',
                background: 'transparent',
                border: 'none',
                padding: 0,
                margin: 0,
                cursor: 'pointer',
                transition: 'color 0.2s ease',
                userSelect: 'none',
              }}
            >
              SENTINEL // CONSOLE ↗
            </a>

            {/* REVISIT THE JOURNEY ↗ — Small Discreet Monospaced Link */}
            <a
              href="#story-main"
              onClick={handleRevisit}
              onMouseEnter={() => setIsRevisitHovered(true)}
              onMouseLeave={() => setIsRevisitHovered(false)}
              style={{
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 'clamp(0.68rem, 0.8vw, 0.82rem)',
                fontWeight: 500,
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                color: isRevisitHovered ? '#ffffff' : 'rgba(255, 255, 255, 0.65)',
                textDecoration: 'none',
                background: 'transparent',
                border: 'none',
                padding: 0,
                margin: 0,
                cursor: 'pointer',
                transition: 'color 0.2s ease',
                userSelect: 'none',
              }}
            >
              REVISIT THE JOURNEY ↗
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
