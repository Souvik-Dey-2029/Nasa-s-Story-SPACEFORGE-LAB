import React from 'react';
import {
  TIMELINE_STAGES,
  SOJOURNER_INTRO_NARRATIONS,
  SOJOURNER_STORY_NARRATIONS,
} from '../../data/cinematicData';

interface SojournerStoryProps {
  progress: number;
}

/**
 * SojournerStory manages the storytelling UI layers for NASA's Sojourner Rover (Mars Pathfinder):
 * 1. Phase 1: 4-stage introductory narration alternating across corners during Mars site approach (1.100 -> 1.142).
 * 2. Phase 5: 11-stage historical storytelling narration alternating across corners during camera orbit (1.212 -> 1.302).
 * 3. NASA historic rover archive attribution during ground exploration.
 *
 * All text strictly adheres to Oswald typography, warm ivory palette, without quotation marks,
 * badges, borders, or container cards.
 */
export default function SojournerStory({ progress }: SojournerStoryProps) {
  const p = progress;

  // Active during Phase 1 site approach & Phase 3-5 ground landing, deployment & orbit experience
  const isIntroActive = p >= TIMELINE_STAGES.SOJOURNER_SITE_START && p <= TIMELINE_STAGES.SOJOURNER_SITE_END;
  const isGroundActive = p >= TIMELINE_STAGES.SOJOURNER_LANDING_START && p <= TIMELINE_STAGES.SOJOURNER_EXIT_BLACK_SOLID;

  if (!isIntroActive && !isGroundActive) {
    return null;
  }

  // Active intro narration (Phase 1: 4 stages)
  const activeIntro = isIntroActive
    ? SOJOURNER_INTRO_NARRATIONS.find((n) => p >= n.start && p <= n.end)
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

  // Active story narration during camera orbit (Phase 5: 11 stages)
  const isOrbitActive = p >= TIMELINE_STAGES.SOJOURNER_ORBIT_START && p <= TIMELINE_STAGES.SOJOURNER_ORBIT_END;
  const activeStoryNarration = isOrbitActive
    ? SOJOURNER_STORY_NARRATIONS.find((n) => p >= n.start && p <= n.end)
    : null;

  let storyNarrationAlpha = 0;
  if (activeStoryNarration) {
    if (p < activeStoryNarration.peakStart) {
      storyNarrationAlpha = (p - activeStoryNarration.start) / (activeStoryNarration.peakStart - activeStoryNarration.start);
    } else if (p <= activeStoryNarration.peakEnd) {
      storyNarrationAlpha = 1;
    } else {
      storyNarrationAlpha = 1 - (p - activeStoryNarration.peakEnd) / (activeStoryNarration.end - activeStoryNarration.peakEnd);
    }
  }

  // Ground layer overall opacity (fade-in from black, fade-out into exit black)
  let groundOpacity = 1;
  if (p < TIMELINE_STAGES.SOJOURNER_LANDING_START + 0.008) {
    groundOpacity = (p - TIMELINE_STAGES.SOJOURNER_LANDING_START) / 0.008;
  } else if (p > TIMELINE_STAGES.SOJOURNER_EXIT_BLACK_START) {
    groundOpacity = Math.max(
      0,
      1 - (p - TIMELINE_STAGES.SOJOURNER_EXIT_BLACK_START) /
        (TIMELINE_STAGES.SOJOURNER_EXIT_BLACK_SOLID - TIMELINE_STAGES.SOJOURNER_EXIT_BLACK_START)
    );
  }

  // Corner positioning styles matching established design system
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
          top: 'clamp(105px, 14.5vh, 150px)',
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
          top: 'clamp(55px, 9vh, 105px)',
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
    userSelect: 'none',
    whiteSpace: 'pre-line',
  };

  return (
    <div
      className="sojourner-story-container"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 26,
        overflow: 'hidden',
      }}
    >
      {/* PHASE 1: 4-STAGE INTRODUCTORY NARRATION DURING MARS ARES VALLIS APPROACH */}
      {activeIntro && introAlpha > 0.01 && (
        <div
          className="cinematic-corner-narration"
          style={{
            position: 'absolute',
            ...getCornerStyle(activeIntro.corner),
            opacity: introAlpha,
            transform: `translateY(${(1 - introAlpha) * 8}px)`,
            transition: 'opacity 0.15s ease-out, transform 0.15s ease-out',
          }}
        >
          <p style={narrationTextStyle}>{activeIntro.text}</p>
        </div>
      )}

      {/* PHASE 5: 11-STAGE STORY NARRATION DURING CAMERA ORBIT */}
      {activeStoryNarration && storyNarrationAlpha > 0.01 && (
        <div
          className="cinematic-corner-narration"
          style={{
            position: 'absolute',
            ...getCornerStyle(activeStoryNarration.corner),
            opacity: storyNarrationAlpha * groundOpacity,
            transform: `translateY(${(1 - storyNarrationAlpha) * 8}px)`,
            transition: 'opacity 0.15s ease-out, transform 0.15s ease-out',
          }}
        >
          <p style={narrationTextStyle}>{activeStoryNarration.text}</p>
        </div>
      )}
    </div>
  );
}
