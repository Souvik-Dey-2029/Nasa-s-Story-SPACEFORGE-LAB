import React from 'react';
import {
  TIMELINE_STAGES,
  APOLLO15_INTRO_NARRATIONS,
  APOLLO15_ROVER_NARRATIONS,
} from '../../data/cinematicData';

interface Apollo15RoverStoryProps {
  progress: number;
}

/**
 * Apollo15RoverStory manages the storytelling UI layers for the Apollo 15 Lunar Roving Vehicle:
 * 1. Phase 1: 4-stage introductory narration alternating across corners during Moon site approach (0.535 -> 0.610).
 * 2. Phase 5: 9-stage historical narration alternating across corners during camera orbit (0.700 -> 0.835).
 * 3. NASA historic vehicle archive attribution during ground exploration.
 *
 * All text strictly adheres to Oswald typography, warm ivory palette, without quotation marks,
 * badges, borders, or container cards.
 */
export default function Apollo15RoverStory({ progress }: Apollo15RoverStoryProps) {
  const p = progress;

  // Active during Phase 1 site zoom & Phase 3-5 Rover ground experience
  const isIntroActive = p >= TIMELINE_STAGES.APOLLO15_SITE_START && p <= TIMELINE_STAGES.APOLLO15_SITE_END;
  const isGroundActive = p >= TIMELINE_STAGES.LRV_DEPLOY_START && p <= TIMELINE_STAGES.LRV_EXIT_BLACK_SOLID;

  if (!isIntroActive && !isGroundActive) {
    return null;
  }

  // Active intro narration (Phase 1: 4 stages)
  const activeIntro = isIntroActive
    ? APOLLO15_INTRO_NARRATIONS.find((n) => p >= n.start && p <= n.end)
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

  // Active rover orbit narration (Phase 5: 9 stages)
  const isOrbitActive = p >= TIMELINE_STAGES.LRV_ORBIT_START && p <= TIMELINE_STAGES.LRV_ORBIT_END;
  const activeRoverNarration = isOrbitActive
    ? APOLLO15_ROVER_NARRATIONS.find((n) => p >= n.start && p <= n.end)
    : null;

  let roverNarrationAlpha = 0;
  if (activeRoverNarration) {
    if (p < activeRoverNarration.peakStart) {
      roverNarrationAlpha = (p - activeRoverNarration.start) / (activeRoverNarration.peakStart - activeRoverNarration.start);
    } else if (p <= activeRoverNarration.peakEnd) {
      roverNarrationAlpha = 1;
    } else {
      roverNarrationAlpha = 1 - (p - activeRoverNarration.peakEnd) / (activeRoverNarration.end - activeRoverNarration.peakEnd);
    }
  }

  // Ground layer overall opacity (fade-in from black, fade-out into exit black)
  let groundOpacity = 1;
  if (p < TIMELINE_STAGES.LRV_DEPLOY_START + 0.01) {
    groundOpacity = (p - TIMELINE_STAGES.LRV_DEPLOY_START) / 0.01;
  } else if (p > TIMELINE_STAGES.LRV_EXIT_BLACK_START) {
    groundOpacity = Math.max(
      0,
      1 - (p - TIMELINE_STAGES.LRV_EXIT_BLACK_START) /
        (TIMELINE_STAGES.LRV_EXIT_BLACK_SOLID - TIMELINE_STAGES.LRV_EXIT_BLACK_START)
    );
  }

  // Corner positioning styles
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
    fontSize: 'clamp(1.28rem, 2.0vw, 2.2rem)',
    fontWeight: 400,
    lineHeight: 1.45,
    letterSpacing: '0.03em',
    color: '#f4ebdd', // Warm ivory
    margin: 0,
    textShadow: '0 2px 24px rgba(0, 0, 0, 0.95), 0 0 40px rgba(0, 0, 0, 0.85)',
    userSelect: 'none',
  };

  return (
    <div
      className="apollo15-rover-story-container"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 26,
        overflow: 'hidden',
      }}
    >
      {/* PHASE 1: 4-STAGE INTRODUCTORY NARRATION DURING MOON APPROACH */}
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

      {/* PHASE 5: 9-STAGE ROVER ORBIT NARRATION */}
      {activeRoverNarration && roverNarrationAlpha > 0.01 && (
        <div
          className="cinematic-corner-narration"
          style={{
            position: 'absolute',
            ...getCornerStyle(activeRoverNarration.corner),
            opacity: roverNarrationAlpha * groundOpacity,
            transform: `translateY(${(1 - roverNarrationAlpha) * 8}px)`,
            transition: 'opacity 0.15s ease-out, transform 0.15s ease-out',
          }}
        >
          <p style={narrationTextStyle}>{activeRoverNarration.text}</p>
        </div>
      )}
    </div>
  );
}
