import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

interface PlaygroundIntroProps {
  onComplete: () => void;
}

const EASE_CINEMATIC = [0.16, 1, 0.3, 1] as const;

const PALETTE = {
  bg: '#E9E6DF',
  ivory: '#F5F2EB',
  charcoal: '#24231F',
  muted: '#716D65',
  border: '#C8C2B8',
  orange: '#C76A3B',
  gold: '#B89453',
} as const;

export const PlaygroundIntro: React.FC<PlaygroundIntroProps> = ({ onComplete }) => {
  const prefersReducedMotion = useReducedMotion();
  const [scene, setScene] = useState<0 | 1 | 2 | 3>(0);

  useEffect(() => {
    if (prefersReducedMotion) {
      onComplete();
      return;
    }

    // 10.4s total cinematic timeline
    const t1 = window.setTimeout(() => setScene(1), 2800);
    const t2 = window.setTimeout(() => setScene(2), 5500);
    const t3 = window.setTimeout(() => setScene(3), 8200);
    const t4 = window.setTimeout(() => onComplete(), 10400);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
    };
  }, [prefersReducedMotion, onComplete]);

  if (prefersReducedMotion) return null;

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.55, ease: EASE_CINEMATIC }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 60,
        backgroundColor: PALETTE.bg,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'clamp(1.25rem, 4vw, 3.5rem)',
        overflow: 'hidden',
      }}
    >
      {/* Subtle architectural orbital hairline */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: 0.28,
        }}
      >
        <div
          style={{
            width: 'min(78vw, 920px)',
            height: 'min(78vw, 920px)',
            borderRadius: '50%',
            border: `1px solid ${PALETTE.border}`,
          }}
        />
      </div>

      {/* Consistent Skip Intro control */}
      <button
        type="button"
        onClick={onComplete}
        style={{
          position: 'absolute',
          top: '1.5rem',
          right: '2rem',
          zIndex: 10,
          backgroundColor: PALETTE.ivory,
          border: `1px solid ${PALETTE.border}`,
          color: PALETTE.muted,
          fontFamily: 'var(--sf-font-mono)',
          fontSize: '0.72rem',
          fontWeight: 600,
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          padding: '0.5rem 0.95rem',
          borderRadius: '2px',
          cursor: 'pointer',
        }}
      >
        SKIP INTRO →
      </button>

      <AnimatePresence mode="wait">
        {/* SCENE 01 — THE OPENING */}
        {scene === 0 && (
          <motion.div
            key="scene-01"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.45, ease: EASE_CINEMATIC }}
            style={{
              width: '100%',
              maxWidth: '1320px',
              textAlign: 'center',
              position: 'relative',
              zIndex: 2,
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE_CINEMATIC }}
              style={{
                fontFamily: 'var(--sf-font-mono)',
                fontSize: 'clamp(0.7rem, 1vw, 0.85rem)',
                fontWeight: 600,
                letterSpacing: '0.24em',
                color: PALETTE.orange,
                textTransform: 'uppercase',
                marginBottom: '1.25rem',
              }}
            >
              SPACEFORGE / ENGINEERING PLAYGROUND
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -72 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.75, delay: 0.12, ease: EASE_CINEMATIC }}
              style={{
                fontSize: 'clamp(2.2rem, 6.2vw, 5.4rem)',
                fontWeight: 900,
                letterSpacing: '-0.03em',
                lineHeight: 0.98,
                color: PALETTE.charcoal,
                textTransform: 'uppercase',
              }}
            >
              WHAT IF YOU COULD CHANGE
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 72 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.75, delay: 0.28, ease: EASE_CINEMATIC }}
              style={{
                fontSize: 'clamp(2.2rem, 6.2vw, 5.4rem)',
                fontWeight: 900,
                letterSpacing: '-0.03em',
                lineHeight: 0.98,
                color: PALETTE.orange,
                textTransform: 'uppercase',
                marginTop: '0.2rem',
              }}
            >
              THE DESIGN BEFORE THE MISSION?
            </motion.div>
          </motion.div>
        )}

        {/* SCENE 02 — THE EXPERIMENT */}
        {scene === 1 && (
          <motion.div
            key="scene-02"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.45, ease: EASE_CINEMATIC }}
            style={{
              width: '100%',
              maxWidth: '1320px',
              textAlign: 'center',
              position: 'relative',
              zIndex: 2,
              display: 'flex',
              flexDirection: 'column',
              gap: '1.25rem',
            }}
          >
            {/* Rise from below with subtle scale reveal, staggered words */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: '0.32em',
                fontSize: 'clamp(2.4rem, 6.8vw, 6.2rem)',
                fontWeight: 900,
                letterSpacing: '-0.03em',
                lineHeight: 0.98,
                color: PALETTE.charcoal,
                textTransform: 'uppercase',
              }}
            >
              {['CHANGE', 'THE', 'PARAMETERS.'].map((word, idx) => (
                <motion.span
                  key={word}
                  initial={{ opacity: 0, y: 40, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    duration: 0.65,
                    delay: idx * 0.12,
                    ease: EASE_CINEMATIC,
                  }}
                >
                  {word}
                </motion.span>
              ))}
            </div>

            {/* Enter from opposite side with staggered word movement */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: '0.32em',
                fontSize: 'clamp(2.2rem, 5.8vw, 5.2rem)',
                fontWeight: 900,
                letterSpacing: '-0.03em',
                lineHeight: 1,
                color: PALETTE.gold,
                textTransform: 'uppercase',
              }}
            >
              {['TEST', 'THE', 'SYSTEM.'].map((word, idx) => (
                <motion.span
                  key={word}
                  initial={{ opacity: 0, x: 48 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{
                    duration: 0.6,
                    delay: 0.75 + idx * 0.12,
                    ease: EASE_CINEMATIC,
                  }}
                >
                  {word}
                </motion.span>
              ))}
            </div>
          </motion.div>
        )}

        {/* SCENE 03 — THE CONSEQUENCE */}
        {scene === 2 && (
          <motion.div
            key="scene-03"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.45, ease: EASE_CINEMATIC }}
            style={{
              width: '100%',
              maxWidth: '1320px',
              textAlign: 'center',
              position: 'relative',
              zIndex: 2,
              display: 'flex',
              flexDirection: 'column',
              gap: '1.35rem',
            }}
          >
            {/* Masked word-by-word reveal */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: '0.3em',
                fontSize: 'clamp(2.4rem, 6.8vw, 6.2rem)',
                fontWeight: 900,
                letterSpacing: '-0.03em',
                lineHeight: 1,
                color: PALETTE.orange,
                textTransform: 'uppercase',
              }}
            >
              {['SEE', 'WHAT', 'HAPPENS.'].map((word, idx) => (
                <span key={word} style={{ overflow: 'hidden', display: 'inline-block' }}>
                  <motion.span
                    style={{ display: 'inline-block' }}
                    initial={{ y: '110%' }}
                    animate={{ y: '0%' }}
                    transition={{
                      duration: 0.6,
                      delay: idx * 0.14,
                      ease: EASE_CINEMATIC,
                    }}
                  >
                    {word}
                  </motion.span>
                </span>
              ))}
            </div>

            {/* Staggered editorial composition */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.75, ease: EASE_CINEMATIC }}
              style={{
                fontSize: 'clamp(1.35rem, 3.2vw, 2.8rem)',
                fontWeight: 800,
                letterSpacing: '-0.02em',
                lineHeight: 1.12,
                color: PALETTE.charcoal,
                textTransform: 'uppercase',
                maxWidth: '960px',
                margin: '0 auto',
              }}
            >
              EVERY ENGINEERING DECISION HAS A CONSEQUENCE.
            </motion.div>
          </motion.div>
        )}

        {/* SCENE 04 — THE FINAL REVEAL */}
        {scene === 3 && (
          <motion.div
            key="scene-04"
            initial={{ opacity: 0, y: 28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.75, ease: EASE_CINEMATIC }}
            style={{
              width: '100%',
              maxWidth: '1320px',
              textAlign: 'center',
              position: 'relative',
              zIndex: 2,
            }}
          >
            <div
              style={{
                fontFamily: 'var(--sf-font-mono)',
                fontSize: 'clamp(0.78rem, 1.2vw, 0.95rem)',
                fontWeight: 700,
                letterSpacing: '0.32em',
                color: PALETTE.orange,
                textTransform: 'uppercase',
                marginBottom: '0.75rem',
              }}
            >
              SPACEFORGE
            </div>
            <h1
              style={{
                fontSize: 'clamp(2.8rem, 8vw, 7.75rem)',
                fontWeight: 900,
                letterSpacing: '-0.035em',
                lineHeight: 0.94,
                color: PALETTE.charcoal,
                margin: '0 0 1.25rem 0',
                textTransform: 'uppercase',
              }}
            >
              ENGINEERING
              <br />
              PLAYGROUND
            </h1>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.25, ease: EASE_CINEMATIC }}
              style={{
                fontSize: 'clamp(0.95rem, 1.4vw, 1.15rem)',
                color: PALETTE.muted,
                margin: '0 auto',
                maxWidth: '640px',
                lineHeight: 1.55,
                fontWeight: 500,
              }}
            >
              Explore spacecraft. Experiment with engineering. Understand the systems behind every mission.
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
