import { TIMELINE_STAGES, MOON_INTRO_NARRATIONS } from '../../data/cinematicData';

interface MoonIntroNarrativeProps {
  progress: number;
}

/**
 * Calculates smooth opacity and vertical translation for editorial text elements based on scroll progress.
 * Returns opacity clamped between 0 and 1, plus a subtle vertical drift in pixels.
 */
function getStageOpacity(
  p: number,
  start: number,
  peakStart: number,
  peakEnd: number,
  end: number
): { opacity: number; translateY: number } {
  if (p < start || p > end) {
    return { opacity: 0, translateY: 10 };
  }
  if (p >= peakStart && p <= peakEnd) {
    return { opacity: 1, translateY: 0 };
  }
  if (p < peakStart) {
    const t = (p - start) / (peakStart - start);
    return { opacity: t, translateY: (1 - t) * 8 };
  }
  // p > peakEnd
  const t = 1 - (p - peakEnd) / (end - peakEnd);
  return { opacity: Math.max(0, t), translateY: (1 - t) * -8 };
}

/**
 * MoonIntroNarrative renders the redesigned Moon introduction scene:
 * 1. Bold "WELCOME TO THE MOON" title in Alfa Slab One positioned at UPPER-LEFT.
 * 2. Alternating corner narration in Oswald (Lower Right -> Upper Left -> Lower Left -> Upper Right).
 * Strictly guarantees that only one narration block is visible at a time.
 */
export default function MoonIntroNarrative({ progress }: MoonIntroNarrativeProps) {
  const p = progress;

  // Scene is active from Moon reveal through the final narration fade-out
  if (p < TIMELINE_STAGES.MOON_WELCOME_START || p > TIMELINE_STAGES.MOON_NARRATION_4_END + 0.003) {
    return null;
  }

  // 1. MAIN TITLE: "WELCOME TO THE MOON" at UPPER-LEFT
  const welcomeAnim = getStageOpacity(
    p,
    TIMELINE_STAGES.MOON_WELCOME_START,
    TIMELINE_STAGES.MOON_WELCOME_PEAK_START,
    TIMELINE_STAGES.MOON_WELCOME_PEAK_END,
    TIMELINE_STAGES.MOON_WELCOME_END
  );

  // 2. SCROLL STAGE 01: LOWER RIGHT
  // Somewhere across this silent world, machines sent from Earth still remain.
  const narr1Anim = getStageOpacity(
    p,
    TIMELINE_STAGES.MOON_NARRATION_1_START,
    TIMELINE_STAGES.MOON_NARRATION_1_PEAK_START,
    TIMELINE_STAGES.MOON_NARRATION_1_PEAK_END,
    TIMELINE_STAGES.MOON_NARRATION_1_END
  );

  // 3. SCROLL STAGE 02: UPPER LEFT
  // They came here to explore, to experiment, and to help humanity take its first steps beyond Earth.
  const narr2Anim = getStageOpacity(
    p,
    TIMELINE_STAGES.MOON_NARRATION_2_START,
    TIMELINE_STAGES.MOON_NARRATION_2_PEAK_START,
    TIMELINE_STAGES.MOON_NARRATION_2_PEAK_END,
    TIMELINE_STAGES.MOON_NARRATION_2_END
  );

  // 4. SCROLL STAGE 03: LOWER LEFT
  // Their journeys would test the unknown, uncover scientific secrets, and change what humanity understood about our nearest neighbour.
  const narr3Anim = getStageOpacity(
    p,
    TIMELINE_STAGES.MOON_NARRATION_3_START,
    TIMELINE_STAGES.MOON_NARRATION_3_PEAK_START,
    TIMELINE_STAGES.MOON_NARRATION_3_PEAK_END,
    TIMELINE_STAGES.MOON_NARRATION_3_END
  );

  // 5. SCROLL STAGE 04: UPPER RIGHT
  // And even today, their silent presence reminds us of the extraordinary things we can achieve when we dare to explore.
  const narr4Anim = getStageOpacity(
    p,
    TIMELINE_STAGES.MOON_NARRATION_4_START,
    TIMELINE_STAGES.MOON_NARRATION_4_PEAK_START,
    TIMELINE_STAGES.MOON_NARRATION_4_PEAK_END,
    TIMELINE_STAGES.MOON_NARRATION_4_END
  );

  // Shared typography styling for Oswald introductory narration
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

  return (
    <div
      className="moon-intro-narrative-layer"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 25,
        overflow: 'hidden',
      }}
      aria-live="polite"
    >
      {/* 1. MAIN TITLE — UPPER LEFT (Alfa Slab One) */}
      {welcomeAnim.opacity > 0 && (
        <div
          className="cinematic-scene-title"
          style={{
            position: 'absolute',
            top: 'clamp(44px, 7vh, 85px)',
            left: 'clamp(36px, 5.5vw, 95px)',
            maxWidth: 'clamp(340px, 34vw, 560px)',
            opacity: welcomeAnim.opacity,
            transform: `translateY(${welcomeAnim.translateY.toFixed(1)}px)`,
            transition: 'opacity 0.12s ease-out, transform 0.12s ease-out',
          }}
        >
          <h1
            style={{
              fontFamily: '"General Sans", sans-serif',
              fontSize: 'clamp(2.6rem, 5.0vw, 4.8rem)',
              fontWeight: 700,
              lineHeight: 0.95,
              letterSpacing: '-0.04em',
              textTransform: 'uppercase',
              color: '#ffffff',
              margin: 0,
              textShadow: '0 4px 28px rgba(0, 0, 0, 0.95), 0 0 50px rgba(0, 0, 0, 0.8)',
              userSelect: 'none',
            }}
          >
            Welcome to the Moon
          </h1>
        </div>
      )}

      {/* 2. SCROLL STAGE 01 — LOWER RIGHT */}
      {narr1Anim.opacity > 0 && (
        <div
          className="cinematic-corner-narration"
          style={{
            position: 'absolute',
            bottom: 'clamp(44px, 7vh, 85px)',
            right: 'clamp(36px, 5.5vw, 95px)',
            maxWidth: 'clamp(300px, 28vw, 480px)',
            opacity: narr1Anim.opacity,
            transform: `translateY(${narr1Anim.translateY.toFixed(1)}px)`,
            transition: 'opacity 0.12s ease-out, transform 0.12s ease-out',
          }}
        >
          <p style={{ ...narrationTextStyle, textAlign: 'right' }}>
            {MOON_INTRO_NARRATIONS[0].text}
          </p>
        </div>
      )}

      {/* 3. SCROLL STAGE 02 — UPPER LEFT */}
      {narr2Anim.opacity > 0 && (
        <div
          className="cinematic-corner-narration"
          style={{
            position: 'absolute',
            top: 'clamp(44px, 7vh, 85px)',
            left: 'clamp(36px, 5.5vw, 95px)',
            maxWidth: 'clamp(300px, 28vw, 480px)',
            opacity: narr2Anim.opacity,
            transform: `translateY(${narr2Anim.translateY.toFixed(1)}px)`,
            transition: 'opacity 0.12s ease-out, transform 0.12s ease-out',
          }}
        >
          <p style={{ ...narrationTextStyle, textAlign: 'left' }}>
            {MOON_INTRO_NARRATIONS[1].text}
          </p>
        </div>
      )}

      {/* 4. SCROLL STAGE 03 — LOWER LEFT */}
      {narr3Anim.opacity > 0 && (
        <div
          className="cinematic-corner-narration"
          style={{
            position: 'absolute',
            bottom: 'clamp(44px, 7vh, 85px)',
            left: 'clamp(36px, 5.5vw, 95px)',
            maxWidth: 'clamp(300px, 28vw, 480px)',
            opacity: narr3Anim.opacity,
            transform: `translateY(${narr3Anim.translateY.toFixed(1)}px)`,
            transition: 'opacity 0.12s ease-out, transform 0.12s ease-out',
          }}
        >
          <p style={{ ...narrationTextStyle, textAlign: 'left' }}>
            {MOON_INTRO_NARRATIONS[2].text}
          </p>
        </div>
      )}

      {/* 5. SCROLL STAGE 04 — UPPER RIGHT */}
      {narr4Anim.opacity > 0 && (
        <div
          className="cinematic-corner-narration"
          style={{
            position: 'absolute',
            top: 'clamp(80px, 11vh, 120px)',
            right: 'clamp(36px, 5.5vw, 95px)',
            maxWidth: 'clamp(300px, 28vw, 480px)',
            opacity: narr4Anim.opacity,
            transform: `translateY(${narr4Anim.translateY.toFixed(1)}px)`,
            transition: 'opacity 0.12s ease-out, transform 0.12s ease-out',
          }}
        >
          <p style={{ ...narrationTextStyle, textAlign: 'right' }}>
            {MOON_INTRO_NARRATIONS[3].text}
          </p>
        </div>
      )}
    </div>
  );
}
