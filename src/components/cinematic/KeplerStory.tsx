import React from 'react';
import {
  TIMELINE_STAGES,
  KEPLER_INTRO_NARRATIONS,
  KEPLER_STORY_NARRATIONS,
  KEPLER_ENGINEERING_POINTS,
  KEPLER_LEGACY_NARRATIONS,
} from '../../data/cinematicData';

interface KeplerStoryProps {
  progress: number;
}

/**
 * KeplerStory manages the storytelling UI layers for NASA's Kepler Space Telescope:
 * 1. Phase 1: 4-stage intro narration (Mars recedes into deep space, 1.700 -> 1.740).
 * 2. Phase 2: Floating label "HELIOCENTRIC ORBIT" (1.718 -> 1.738).
 * 3. Phase 4 & 5: 8 concise child-friendly storytelling moments during camera orbit (1.765 -> 1.885).
 * 4. Phase 6: 5 editorial engineering focal points (1.885 -> 1.935):
 *    - TELESCOPE APERTURE
 *    - PRIMARY MIRROR
 *    - IMAGE SENSOR ARRAY
 *    - THE POINTING SYSTEM
 *    - THE K2 INNOVATION
 * 5. Phase 7: Reflective legacy narrations & concluding title: "THE HUNTER OF DISTANT WORLDS." (1.935 -> 1.975).
 */
export default function KeplerStory({ progress }: KeplerStoryProps) {
  const p = progress;

  // Active from Mars recession (1.700) through end of legacy transition (2.000)
  if (p < TIMELINE_STAGES.KEPLER_DEEP_SPACE_START || p > TIMELINE_STAGES.EPILOGUE_START) {
    return null;
  }

  // =========================================================================
  // 1. PHASE 1: INTRO NARRATION (Mars recedes, 1.700 -> 1.740)
  // =========================================================================
  const isIntroActive =
    p >= TIMELINE_STAGES.KEPLER_DEEP_SPACE_START &&
    p <= TIMELINE_STAGES.KEPLER_TRANSITION_BLACK_START;
  const activeIntro = isIntroActive
    ? KEPLER_INTRO_NARRATIONS.find((n) => p >= n.start && p <= n.end)
    : null;

  let introAlpha = 0;
  if (activeIntro) {
    if (p < activeIntro.peakStart) {
      introAlpha = (p - activeIntro.start) / (activeIntro.peakStart - activeIntro.start);
    } else if (p <= activeIntro.peakEnd) {
      introAlpha = 1;
    } else {
      introAlpha = 1 - (p - activeIntro.peakEnd) / (activeIntro.end - activeIntro.peakEnd);
    }
  }

  // =========================================================================
  // 2. PHASE 2: FLOATING HELIOCENTRIC ORBIT LABEL (1.718 -> 1.738)
  // =========================================================================
  let orbitLabelAlpha = 0;
  if (p >= 1.718 && p <= 1.738) {
    if (p < 1.724) {
      orbitLabelAlpha = (p - 1.718) / 0.006;
    } else if (p <= 1.732) {
      orbitLabelAlpha = 1;
    } else {
      orbitLabelAlpha = 1 - (p - 1.732) / 0.006;
    }
  }

  // =========================================================================
  // 3. PHASE 4 & 5: 8 CONCISE STORY MOMENTS DURING CAMERA ORBIT (1.765 -> 1.885)
  // =========================================================================
  const isOrbitActive =
    p >= TIMELINE_STAGES.KEPLER_ORBIT_START && p <= TIMELINE_STAGES.KEPLER_ORBIT_END;
  const activeStoryNarration = isOrbitActive
    ? KEPLER_STORY_NARRATIONS.find((n) => p >= n.start && p <= n.end)
    : null;

  let storyNarrationAlpha = 0;
  if (activeStoryNarration) {
    if (p < activeStoryNarration.peakStart) {
      storyNarrationAlpha =
        (p - activeStoryNarration.start) / (activeStoryNarration.peakStart - activeStoryNarration.start);
    } else if (p <= activeStoryNarration.peakEnd) {
      storyNarrationAlpha = 1;
    } else {
      storyNarrationAlpha =
        1 - (p - activeStoryNarration.peakEnd) / (activeStoryNarration.end - activeStoryNarration.peakEnd);
    }
  }

  // =========================================================================
  // 4. PHASE 6: SIMPLIFIED ENGINEERING EXPLORATION (3 focal points, 1.885 -> 1.935)
  // =========================================================================
  const isEngActive =
    p >= TIMELINE_STAGES.KEPLER_ENGINEERING_START && p <= TIMELINE_STAGES.KEPLER_ENGINEERING_END;
  const activeEngPoint = isEngActive
    ? KEPLER_ENGINEERING_POINTS.find((item) => p >= item.start && p <= item.end)
    : null;

  let engAlpha = 0;
  if (activeEngPoint) {
    if (p < activeEngPoint.peakStart) {
      engAlpha = (p - activeEngPoint.start) / (activeEngPoint.peakStart - activeEngPoint.start);
    } else if (p <= activeEngPoint.peakEnd) {
      engAlpha = 1;
    } else {
      engAlpha = 1 - (p - activeEngPoint.peakEnd) / (activeEngPoint.end - activeEngPoint.peakEnd);
    }
  }

  // =========================================================================
  // 5. PHASE 7: KEPLER'S LEGACY (Reflective narrations & closing title, 1.935 -> 1.975)
  // =========================================================================
  const isLegacyActive =
    p >= TIMELINE_STAGES.KEPLER_LEGACY_START && p <= TIMELINE_STAGES.KEPLER_TITLE_END;
  const activeLegacyNarration = isLegacyActive
    ? KEPLER_LEGACY_NARRATIONS.find((n) => p >= n.start && p <= n.end)
    : null;

  let legacyNarrationAlpha = 0;
  if (activeLegacyNarration) {
    if (p < activeLegacyNarration.peakStart) {
      legacyNarrationAlpha =
        (p - activeLegacyNarration.start) / (activeLegacyNarration.peakStart - activeLegacyNarration.start);
    } else if (p <= activeLegacyNarration.peakEnd) {
      legacyNarrationAlpha = 1;
    } else {
      legacyNarrationAlpha =
        1 - (p - activeLegacyNarration.peakEnd) / (activeLegacyNarration.end - activeLegacyNarration.peakEnd);
    }
  }

  // Closing Title Card: "THE HUNTER OF DISTANT WORLDS." (1.962 -> 1.975)
  let closingTitleAlpha = 0;
  if (p >= 1.962 && p <= 1.975) {
    if (p < 1.966) {
      closingTitleAlpha = (p - 1.962) / 0.004;
    } else if (p <= 1.972) {
      closingTitleAlpha = 1;
    } else {
      closingTitleAlpha = 1 - (p - 1.972) / 0.003;
    }
  }

  // Helper for 4-corner alternating diagonal positioning with dedicated top-right safe area
  const getCornerStyle = (corner: 'lower-right' | 'upper-left' | 'lower-left' | 'upper-right') => {
    switch (corner) {
      case 'lower-right':
        return {
          bottom: 'clamp(55px, 8.5vh, 100px)',
          right: 'clamp(36px, 6vw, 110px)',
          textAlign: 'right' as const,
          maxWidth: 'clamp(320px, 34vw, 560px)',
        };
      case 'upper-left':
        return {
          top: 'clamp(96px, 13.5vh, 130px)',
          left: 'clamp(36px, 6vw, 110px)',
          textAlign: 'left' as const,
          maxWidth: 'clamp(320px, 34vw, 560px)',
        };
      case 'lower-left':
        return {
          bottom: 'clamp(55px, 8.5vh, 100px)',
          left: 'clamp(36px, 6vw, 110px)',
          textAlign: 'left' as const,
          maxWidth: 'clamp(320px, 34vw, 560px)',
        };
      case 'upper-right':
      default:
        return {
          top: 'clamp(96px, 13.5vh, 130px)',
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

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 55,
      }}
    >
      {/* 1. Phase 1: Intro Narrations */}
      {activeIntro && introAlpha > 0 && (
        <div
          className="cinematic-corner-narration"
          style={{
            position: 'absolute',
            ...getCornerStyle(activeIntro.corner),
            opacity: introAlpha,
            transition: 'opacity 0.2s ease-out',
          }}
        >
          <p style={narrationTextStyle}>{activeIntro.text}</p>
        </div>
      )}

      {/* 2. Phase 2: Floating "HELIOCENTRIC ORBIT" Label */}
      {orbitLabelAlpha > 0 && (
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            opacity: orbitLabelAlpha,
            transition: 'opacity 0.25s ease-out',
            textAlign: 'center',
            pointerEvents: 'none',
          }}
        >
          <span
            style={{
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: 'clamp(0.85rem, 1.1vw, 1.15rem)',
              fontWeight: 500,
              letterSpacing: '0.22em',
              color: '#ffffff',
              textTransform: 'uppercase',
              textShadow: '0 2px 14px rgba(0, 0, 0, 0.95), 0 0 24px rgba(0, 0, 0, 0.95)',
            }}
          >
            HELIOCENTRIC ORBIT
          </span>
        </div>
      )}

      {/* 3. Phase 4 & 5: 8 Story Narrations During Camera Orbit */}
      {activeStoryNarration && storyNarrationAlpha > 0 && (
        <div
          className="cinematic-corner-narration"
          style={{
            position: 'absolute',
            ...getCornerStyle(activeStoryNarration.corner),
            opacity: storyNarrationAlpha,
            transition: 'opacity 0.2s ease-out',
          }}
        >
          <p style={narrationTextStyle}>{activeStoryNarration.text}</p>
        </div>
      )}

      {/* 4. Phase 6: Editorial Engineering Storytelling (5 focal points) */}
      {activeEngPoint && engAlpha > 0 && (
        <div
          className="kepler-editorial-story"
          style={{
            position: 'absolute',
            bottom: 'clamp(55px, 9.5vh, 105px)',
            left: 'clamp(36px, 6.5vw, 110px)',
            maxWidth: 'clamp(360px, 33vw, 540px)',
            opacity: engAlpha,
            transform: `translateY(${(1 - engAlpha) * 10}px)`,
            transition: 'opacity 0.25s ease-out, transform 0.25s ease-out',
            textAlign: 'left',
            pointerEvents: 'none',
          }}
        >
          {/* Main Heading — Exact bold, heavy uppercase title typography established by main title */}
          <h2
            style={{
              fontFamily: '"General Sans", sans-serif',
              fontSize: 'clamp(2.3rem, 3.8vw, 3.5rem)',
              fontWeight: 800,
              lineHeight: 1.02,
              letterSpacing: '-0.035em',
              textTransform: 'uppercase',
              color: '#f4ebdd', // Warm white / ivory
              margin: '0 0 clamp(16px, 2.2vh, 22px) 0',
              textShadow: '0 4px 28px rgba(0, 0, 0, 0.95), 0 2px 10px rgba(0, 0, 0, 0.85)',
            }}
          >
            {activeEngPoint.title}
          </h2>

          {/* Editorial Storytelling Text — Oswald clean medium-weight supporting explanations */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 'clamp(14px, 1.8vh, 18px)',
            }}
          >
            {(activeEngPoint.paragraphs || [activeEngPoint.text]).map((para, idx) => (
              <p
                key={idx}
                style={{
                  fontFamily: "'Oswald', sans-serif",
                  fontSize: 'clamp(1.15rem, 1.55vw, 1.38rem)',
                  fontWeight: 400,
                  lineHeight: 1.65,
                  letterSpacing: '0.025em',
                  color: idx === 0 ? '#f4ebdd' : 'rgba(244, 235, 221, 0.92)',
                  margin: 0,
                  textShadow: '0 2px 20px rgba(0, 0, 0, 0.95), 0 0 35px rgba(0, 0, 0, 0.85)',
                }}
              >
                {para}
              </p>
            ))}
          </div>
        </div>
      )}

      {/* 5. Phase 7: Kepler's Legacy Narrations */}
      {activeLegacyNarration && legacyNarrationAlpha > 0 && !closingTitleAlpha && (
        <div
          className="cinematic-corner-narration"
          style={{
            position: 'absolute',
            ...getCornerStyle(activeLegacyNarration.corner),
            opacity: legacyNarrationAlpha,
            transition: 'opacity 0.2s ease-out',
          }}
        >
          <p style={narrationTextStyle}>{activeLegacyNarration.text}</p>
        </div>
      )}

      {/* Closing Title Card: "THE HUNTER OF DISTANT WORLDS." */}
      {closingTitleAlpha > 0 && (
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            opacity: closingTitleAlpha,
            transition: 'opacity 0.3s ease-out',
            textAlign: 'center',
            width: '90%',
            maxWidth: '1100px',
            pointerEvents: 'none',
          }}
        >
          <h2
            style={{
              fontFamily: '"General Sans", sans-serif',
              fontWeight: 800,
              fontSize: 'clamp(2.4rem, 5.2vw, 5.4rem)',
              lineHeight: 1.05,
              letterSpacing: '-0.02em',
              color: '#ffffff',
              textTransform: 'uppercase',
              margin: 0,
              textShadow: '0 4px 32px rgba(0, 0, 0, 0.98), 0 0 60px rgba(0, 0, 0, 0.9)',
            }}
          >
            THE HUNTER OF DISTANT WORLDS.
          </h2>
        </div>
      )}
    </div>
  );
}
