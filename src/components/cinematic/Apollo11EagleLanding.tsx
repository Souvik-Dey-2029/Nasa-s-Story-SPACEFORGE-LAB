import {
  TIMELINE_STAGES,
  APOLLO11_ORBIT_NARRATIONS,
} from '../../data/cinematicData';

interface Apollo11EagleLandingProps {
  progress: number;
}

/**
 * Apollo11EagleLanding manages:
 * 1. The 7-stage alternating corner narration during the camera orbit around the stationary Eagle.
 * 2. Pure cinematic visual presentation during descent (without premature stage/altitude HUD overlays).
 */
export default function Apollo11EagleLanding({ progress }: Apollo11EagleLandingProps) {
  const p = progress;

  // Active during Apollo 11 Landing, Orbit, and until transition to black
  if (p < TIMELINE_STAGES.EAGLE_LANDING_START || p > TIMELINE_STAGES.EAGLE_EXIT_BLACK_SOLID) {
    return null;
  }

  // Overall layer opacity: smooth fade-in from initial black curtain, smooth fade-out into exit black
  let layerOpacity = 1;
  if (p < TIMELINE_STAGES.EAGLE_LANDING_START + 0.01) {
    layerOpacity = (p - TIMELINE_STAGES.EAGLE_LANDING_START) / 0.01;
  } else if (p > TIMELINE_STAGES.EAGLE_EXIT_BLACK_START) {
    layerOpacity = Math.max(
      0,
      1 - (p - TIMELINE_STAGES.EAGLE_EXIT_BLACK_START) /
        (TIMELINE_STAGES.EAGLE_EXIT_BLACK_SOLID - TIMELINE_STAGES.EAGLE_EXIT_BLACK_START)
    );
  }

  // Active narration item during camera orbit exploration (0.355 to 0.462)
  const isOrbitActive = p >= TIMELINE_STAGES.EAGLE_ORBIT_START && p <= TIMELINE_STAGES.EAGLE_ORBIT_END;

  // Find active narration item among the 7 stages
  const activeNarration = isOrbitActive
    ? APOLLO11_ORBIT_NARRATIONS.find((n) => p >= n.start && p <= n.end)
    : null;

  let narrationAlpha = 0;
  if (activeNarration) {
    if (p < activeNarration.peakStart) {
      narrationAlpha = (p - activeNarration.start) / (activeNarration.peakStart - activeNarration.start);
    } else if (p <= activeNarration.peakEnd) {
      narrationAlpha = 1;
    } else {
      narrationAlpha = 1 - (p - activeNarration.peakEnd) / (activeNarration.end - activeNarration.peakEnd);
    }
  }

  // Positioning style helper for each corner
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
        return {
          top: 'clamp(55px, 9vh, 105px)',
          right: 'clamp(36px, 6vw, 110px)',
          textAlign: 'right' as const,
          maxWidth: 'clamp(320px, 34vw, 560px)',
        };
    }
  };

  return (
    <div
      className="apollo11-eagle-landing-layer"
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 26,
        pointerEvents: 'none',
        opacity: layerOpacity,
        transition: 'opacity 0.2s ease-out',
        overflow: 'hidden',
      }}
      aria-label="Apollo 11 Eagle Lunar Landing and Orbit Exploration"
    >
      {/* Scroll-Driven 7-Stage Orbit Story Narration.
          Displays ONE narration block at a time, alternating diagonally opposite corners.
          No cards, no rectangular backgrounds, pure cinematic editorial typography.
          Appears ONLY after touchdown during the camera orbit storytelling sequence. */}
      {activeNarration && (
        <div
          key={`orbit-narrative-${activeNarration.stage}`}
          className="cinematic-corner-narration"
          style={{
            position: 'absolute',
            pointerEvents: 'none',
            userSelect: 'none',
            opacity: narrationAlpha,
            transition: 'opacity 0.2s ease-out',
            ...getCornerStyle(activeNarration.corner),
          }}
        >
          <p
            style={{
              fontFamily: "'Oswald', sans-serif",
              fontSize: 'clamp(1.2rem, 1.85vw, 1.7rem)',
              fontWeight: 400,
              lineHeight: 1.42,
              letterSpacing: '0.015em',
              color: '#ece8df',
              margin: 0,
              textShadow:
                '0 2px 14px rgba(0, 0, 0, 0.95), 0 0 28px rgba(0, 0, 0, 0.95)',
            }}
          >
            {activeNarration.text}
          </p>
        </div>
      )}
    </div>
  );
}
