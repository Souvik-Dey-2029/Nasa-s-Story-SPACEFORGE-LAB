import { TIMELINE_STAGES, APOLLO11_SITE_NARRATIONS } from '../../data/cinematicData';

interface ApolloLandingNarrativeProps {
  progress: number;
}

/**
 * Calculates smooth opacity and vertical translation for editorial narration based on scroll progress.
 * Returns opacity clamped between 0 and 1, plus a subtle vertical drift in pixels.
 */
function getStageOpacity(
  p: number,
  start: number,
  peakStart: number,
  peakEnd: number,
  end: number
): { opacity: number; translateY: number } {
  // Completely hidden outside the stage window
  if (p < start || p > end) {
    return { opacity: 0, translateY: 10 };
  }
  // Full visibility at peak scroll window
  if (p >= peakStart && p <= peakEnd) {
    return { opacity: 1, translateY: 0 };
  }
  // Smooth fade in as user scrolls forward into the stage
  if (p < peakStart) {
    const t = (p - start) / (peakStart - start);
    return { opacity: t, translateY: (1 - t) * 8 };
  }
  // Smooth fade out as user scrolls past the peak
  const t = 1 - (p - peakEnd) / (end - peakEnd);
  return { opacity: Math.max(0, t), translateY: (1 - t) * -8 };
}

/**
 * ApolloLandingNarrative presents the 8-stage historical storytelling sequence
 * as the camera zooms towards the Apollo 11 landing site at Mare Tranquillitatis.
 * Uses Oswald typography with alternating corner placement, strictly displaying
 * one narration block at a time.
 */
export default function ApolloLandingNarrative({ progress }: ApolloLandingNarrativeProps) {
  const p = progress;

  // Active only during the Apollo 11 landing site sequence window
  if (p < TIMELINE_STAGES.APOLLO11_SITE_START || p > TIMELINE_STAGES.APOLLO11_SITE_END) {
    return null;
  }

  // Shared Oswald typography styling for cinematic historical narration
  const narrationTextStyle: React.CSSProperties = {
    fontFamily: "'Oswald', sans-serif",
    fontSize: 'clamp(1.35rem, 2.1vw, 2.25rem)',
    fontWeight: 400,
    lineHeight: 1.45,
    letterSpacing: '0.03em',
    color: '#f4ebdd', // Warm ivory
    margin: 0,
    textShadow: '0 2px 24px rgba(0, 0, 0, 0.95), 0 0 40px rgba(0, 0, 0, 0.85)',
    userSelect: 'none',
  };

  /** Returns corner placement CSS styles according to corner key */
  const getCornerStyle = (corner: string): React.CSSProperties => {
    const isTop = corner.includes('top') || corner.includes('upper');
    const isRight = corner.includes('right');
    return {
      position: 'absolute',
      ...(isTop
        ? { top: 'clamp(44px, 7vh, 85px)' }
        : { bottom: 'clamp(44px, 7vh, 85px)' }),
      ...(isRight
        ? { right: 'clamp(36px, 5.5vw, 95px)', textAlign: 'right' }
        : { left: 'clamp(36px, 5.5vw, 95px)', textAlign: 'left' }),
      maxWidth: 'clamp(320px, 30vw, 520px)',
    };
  };

  return (
    <div
      className="apollo-landing-narrative-layer"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 25,
        overflow: 'hidden',
      }}
      aria-live="polite"
    >
      {APOLLO11_SITE_NARRATIONS.map((stage) => {
        const anim = getStageOpacity(p, stage.start, stage.peakStart, stage.peakEnd, stage.end);
        if (anim.opacity <= 0) return null;

        return (
          <div
            key={`apollo11-site-${stage.stage}`}
            className="cinematic-corner-narration"
            style={{
              ...getCornerStyle(stage.corner),
              opacity: anim.opacity,
              transform: `translateY(${anim.translateY.toFixed(1)}px)`,
              transition: 'opacity 0.12s ease-out, transform 0.12s ease-out',
            }}
          >
            <p style={narrationTextStyle}>{stage.text}</p>
          </div>
        );
      })}
    </div>
  );
}
