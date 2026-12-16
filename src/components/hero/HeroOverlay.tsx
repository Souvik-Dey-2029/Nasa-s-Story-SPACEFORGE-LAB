import { useState, useEffect } from 'react';

const SCRAMBLE_POOL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&/()=+*<>?';

function useScramble(targetText: string, active: boolean, duration = 1500) {
  const [displayText, setDisplayText] = useState('');

  useEffect(() => {
    if (!active) {
      setDisplayText('');
      return;
    }

    const length = targetText.length;
    const startTime = performance.now();
    let frameId: number;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const revealedCount = Math.floor(progress * length);

      let result = '';
      for (let i = 0; i < length; i++) {
        const char = targetText[i];
        if (char === '\n' || char === ' ') {
          result += char;
        } else if (i < revealedCount) {
          result += char;
        } else {
          result += SCRAMBLE_POOL[Math.floor(Math.random() * SCRAMBLE_POOL.length)];
        }
      }

      setDisplayText(result);

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        setDisplayText(targetText);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [targetText, active, duration]);

  return displayText;
}

interface HeroOverlayProps {
  visible: boolean;
  mousePos: { clientX: number; clientY: number };
  opacity?: number;
  hasMovedMouse?: boolean;
  onExploreStory?: () => void;
  onExploreSpaceforge?: () => void;
}

// HeroOverlay renders the typography and custom orbit cursor
export default function HeroOverlay({
  visible,
  mousePos,
  opacity = 1,
  hasMovedMouse = false,
  onExploreStory,
  onExploreSpaceforge,
}: HeroOverlayProps) {
  const orbitalText = useScramble("THE TALE OF NASA'S\nFORGOTTEN LEGACY", visible, 1400);

  const combinedOpacity = visible ? opacity : 0;
  if (combinedOpacity <= 0) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        pointerEvents: 'none',
        opacity: combinedOpacity,
        transition: 'opacity 0.4s ease-out',
      }}
    >
      {/* Bottom Left: Title & Narrative Subtitle */}
      <div
        style={{
          position: 'absolute',
          left: 'clamp(24px, 5vw, 64px)',
          bottom: 'clamp(32px, 6vw, 70px)',
          maxWidth: 'min(760px, 90vw)',
          pointerEvents: combinedOpacity > 0.2 ? 'auto' : 'none',
        }}
      >
        {/* Title */}
        <h1
          style={{
            fontFamily: '"General Sans", sans-serif',
            fontWeight: 700,
            fontSize: 'clamp(30px, 4.0vw, 56px)',
            lineHeight: 0.95,
            letterSpacing: '-0.04em',
            textTransform: 'uppercase',
            color: '#ffffff',
            margin: 0,
            whiteSpace: 'pre-line',
            textShadow: '0 4px 24px rgba(0, 0, 0, 0.6)',
          }}
        >
          {orbitalText}
        </h1>

        {/* Subtitle with crosshair icon */}
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '12px',
            marginTop: '18px',
          }}
        >
          {/* Plus / Crosshair Icon matching original bodyIcon */}
          <span
            style={{
              display: 'inline-flex',
              width: '14px',
              height: '14px',
              marginTop: '3px',
              flexShrink: 0,
              color: '#ffffff',
            }}
          >
            <svg width="100%" height="100%" viewBox="0 0 21 21" fill="none">
              <line x1="10.5" y1="0" x2="10.5" y2="21" stroke="currentColor" strokeWidth="1.5" />
              <line x1="0" y1="10.5" x2="21" y2="10.5" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </span>

          <p
            style={{
              margin: 0,
              fontFamily: '"JetBrains Mono", monospace',
              fontWeight: 400,
              fontSize: 'clamp(10px, 1.1vw, 12px)',
              lineHeight: 1.6,
              letterSpacing: '0.02em',
              textTransform: 'uppercase',
              color: '#ffffff',
              opacity: 0.9,
              maxWidth: '520px',
            }}
          >
            A JOURNEY THROUGH THE MACHINES HUMANITY LEFT BEHIND.
          </p>
        </div>

        {/* Two Primary Entry Actions */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '14px',
            marginTop: '24px',
            alignItems: 'center',
          }}
        >
          <button
            type="button"
            onClick={onExploreStory}
            style={{
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: '12px',
              fontWeight: 600,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              padding: '13px 24px',
              borderRadius: '4px',
              border: '1px solid rgba(255, 255, 255, 0.92)',
              background: '#ffffff',
              color: '#06090f',
              cursor: 'pointer',
              transition: 'transform 0.2s ease, background-color 0.2s ease',
            }}
          >
            EXPLORE THE STORY
          </button>

          <button
            type="button"
            onClick={onExploreSpaceforge}
            style={{
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: '12px',
              fontWeight: 600,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              padding: '13px 24px',
              borderRadius: '4px',
              border: '1px solid rgba(108, 164, 217, 0.75)',
              background: 'rgba(10, 18, 32, 0.72)',
              backdropFilter: 'blur(8px)',
              color: '#E6F0FA',
              cursor: 'pointer',
              transition: 'transform 0.2s ease, border-color 0.2s ease, background-color 0.2s ease',
            }}
          >
            EXPLORE THE DESKTOP
          </button>
        </div>
      </div>

      {/* Custom Orbit Ring Cursor with Difference Mix-Blend-Mode */}
      {hasMovedMouse && (
        <div
          style={{
            position: 'fixed',
            left: `${mousePos.clientX - 35}px`,
            top: `${mousePos.clientY - 35}px`,
            width: '70px',
            height: '70px',
            pointerEvents: 'none',
            zIndex: 99999,
            mixBlendMode: 'difference',
            transition: 'transform 0.05s linear',
          }}
        >
          <svg
            width="70"
            height="70"
            viewBox="0 0 120 120"
            style={{
              display: 'block',
              animation: 'cursorOrbitSpin 6s linear infinite',
              transformOrigin: 'center center',
            }}
          >
            <circle
              cx="60"
              cy="60"
              r="56"
              fill="none"
              stroke="rgba(255, 255, 255, 0.8)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray="130 45"
            />
          </svg>
        </div>
      )}
    </div>
  );
}
