import { useState, useEffect } from 'react';

interface LoadingScreenProps {
  onInitiate: () => void;
}

// LoadingScreen reproduces the percentage countdown and black shutter band split from the source project
export default function LoadingScreen({ onInitiate }: LoadingScreenProps) {
  const [phase, setPhase] = useState<'counting' | 'bandsOpening' | 'hidden'>('counting');
  const [progress, setProgress] = useState(0);

  // Stepped rolling percentage counter (0% to 100%)
  useEffect(() => {
    let current = 0;
    const interval = setInterval(() => {
      const increment = current < 30 ? 3 : current < 70 ? 4 : current < 95 ? 5 : 3;
      current = Math.min(100, current + increment);
      setProgress(current);

      if (current >= 100) {
        clearInterval(interval);
        // After reaching 100%, hold briefly, then open shutter bands
        setTimeout(() => {
          setPhase('bandsOpening');
          // Trigger system initiation: start 3D astronaut entrance
          onInitiate();

          // After shutter bands complete transition, unmount overlay
          setTimeout(() => {
            setPhase('hidden');
          }, 1800);
        }, 300);
      }
    }, 35);

    return () => clearInterval(interval);
  }, [onInitiate]);

  if (phase === 'hidden') return null;

  const isBandsOpen = phase === 'bandsOpening';

  // Format progress digits
  const units = String(progress % 10);
  const tens = progress >= 10 ? String(Math.floor((progress % 100) / 10)) : '';
  const hundreds = progress === 100 ? '1' : '';

  return (
    <div
      id="custom-splash-wrapper"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100svh',
        backgroundColor: 'transparent',
        zIndex: 1000,
        overflow: 'hidden',
        pointerEvents: isBandsOpen ? 'none' : 'auto',
      }}
    >
      {/* Top Black Shutter Band */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '50%',
          backgroundColor: '#000000',
          zIndex: 3,
          pointerEvents: 'none',
          transform: isBandsOpen ? 'translateY(-100%)' : 'translateY(0)',
          transition: isBandsOpen ? 'transform 1600ms cubic-bezier(0.65, 0, 0.35, 1)' : 'none',
        }}
      />

      {/* Bottom Black Shutter Band */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          width: '100%',
          height: '50%',
          backgroundColor: '#000000',
          zIndex: 3,
          pointerEvents: 'none',
          transform: isBandsOpen ? 'translateY(100%)' : 'translateY(0)',
          transition: isBandsOpen ? 'transform 1600ms cubic-bezier(0.65, 0, 0.35, 1)' : 'none',
        }}
      />

      {/* Progress Readout during countdown phase */}
      {phase === 'counting' && (
        <div
          id="custom-progress-text"
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#ffffff',
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: '0.85rem',
            letterSpacing: '0.15em',
            opacity: 0.8,
            zIndex: 4,
          }}
        >
          {hundreds && <span style={{ display: 'inline-block', width: '1ch', textAlign: 'center' }}>{hundreds}</span>}
          {tens && <span style={{ display: 'inline-block', width: '1ch', textAlign: 'center' }}>{tens}</span>}
          <span style={{ display: 'inline-block', width: '1ch', textAlign: 'center' }}>{units}</span>
          <span style={{ marginLeft: '0.15em' }}>%</span>
        </div>
      )}
    </div>
  );
}
