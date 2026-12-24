import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

interface PlaygroundIntroProps {
  onComplete: () => void;
}

export const PlaygroundIntro: React.FC<PlaygroundIntroProps> = ({ onComplete }) => {
  const prefersReducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<0 | 1 | 2>(0);

  useEffect(() => {
    if (prefersReducedMotion) {
      onComplete();
      return;
    }

    const t1 = window.setTimeout(() => setPhase(1), 950);
    const t2 = window.setTimeout(() => setPhase(2), 1850);
    const t3 = window.setTimeout(() => onComplete(), 2750);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, [prefersReducedMotion, onComplete]);

  if (prefersReducedMotion) return null;

  const ease = [0.22, 1, 0.36, 1] as const;

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, ease }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 50,
        backgroundColor: '#020408',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
        textAlign: 'center',
      }}
    >
      <button
        type="button"
        onClick={onComplete}
        style={{
          position: 'absolute',
          top: '1.5rem',
          right: '2rem',
          background: 'none',
          border: '1px solid rgba(255, 255, 255, 0.16)',
          color: '#94A3B8',
          fontFamily: 'var(--sf-font-mono)',
          fontSize: '0.75rem',
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          padding: '0.45rem 0.9rem',
          borderRadius: '2px',
          cursor: 'pointer',
        }}
      >
        Skip Intro →
      </button>

      <AnimatePresence mode="wait">
        {phase === 0 && (
          <motion.div
            key="phase-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease }}
            style={{ maxWidth: '780px' }}
          >
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.55, ease }}
              style={{
                fontSize: 'clamp(1.5rem, 3.2vw, 2.5rem)',
                fontWeight: 700,
                letterSpacing: '-0.02em',
                color: '#F8FAFC',
                textTransform: 'uppercase',
              }}
            >
              WHAT IF YOU COULD CHANGE THE DESIGN
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.55, delay: 0.1, ease }}
              style={{
                fontSize: 'clamp(1.5rem, 3.2vw, 2.5rem)',
                fontWeight: 700,
                letterSpacing: '-0.02em',
                color: '#D4774E',
                textTransform: 'uppercase',
                marginTop: '0.25rem',
              }}
            >
              BEFORE THE MISSION?
            </motion.div>
          </motion.div>
        )}

        {phase === 1 && (
          <motion.div
            key="phase-1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease }}
            style={{ display: 'grid', gap: '0.65rem' }}
          >
            {['CONFIGURE THE SYSTEM.', 'TEST THE CONDITIONS.', 'OBSERVE WHAT CHANGES.'].map(
              (line, i) => (
                <motion.div
                  key={line}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: i * 0.16, ease }}
                  style={{
                    fontFamily: 'var(--sf-font-mono)',
                    fontSize: 'clamp(1rem, 2vw, 1.35rem)',
                    letterSpacing: '0.16em',
                    color: i === 2 ? '#D4774E' : '#E2E8F0',
                  }}
                >
                  {line}
                </motion.div>
              )
            )}
          </motion.div>
        )}

        {phase === 2 && (
          <motion.div
            key="phase-2"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease }}
          >
            <div
              style={{
                fontFamily: 'var(--sf-font-mono)',
                fontSize: '0.8125rem',
                letterSpacing: '0.24em',
                color: '#D4774E',
                marginBottom: '0.6rem',
              }}
            >
              SPACEFORGE
            </div>
            <h1
              style={{
                fontSize: 'clamp(2rem, 4.2vw, 3.25rem)',
                fontWeight: 700,
                letterSpacing: '-0.02em',
                color: '#F8FAFC',
                margin: '0 0 0.75rem 0',
                textTransform: 'uppercase',
              }}
            >
              ENGINEERING PLAYGROUND
            </h1>
            <p
              style={{
                fontSize: '1.05rem',
                color: '#94A3B8',
                margin: 0,
              }}
            >
              Your virtual spacecraft engineering laboratory.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
