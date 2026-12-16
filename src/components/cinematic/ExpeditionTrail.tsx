import { useState, useEffect, useRef } from 'react';
import { scrollToTarget } from '../../lib/motion';
import { autoplayController } from './AutoplayController';

export interface ExpeditionMilestone {
  id: string;
  label: string;
  subtitle: string;
  progress: number; // Document scroll progress (0.00 to 2.45)
}

/**
 * 11 Verified Chronological Milestones along the documentary narrative
 */
export const EXPEDITION_MILESTONES: ExpeditionMilestone[] = [
  {
    id: 'earth',
    label: 'EARTH & ISS',
    subtitle: 'Low Earth Orbit — Humanity\'s Gateway',
    progress: 0.000,
  },
  {
    id: 'moon',
    label: 'THE MOON',
    subtitle: 'Chapter 01 — Three Abandoned Machines',
    progress: 0.096,
  },
  {
    id: 'apollo11',
    label: 'APOLLO 11',
    subtitle: 'Sea of Tranquility — Lunar Laser Retroreflector',
    progress: 0.298,
  },
  {
    id: 'lrv',
    label: 'LUNAR ROVER',
    subtitle: 'Apollo 15 — Hadley–Apennine Surface Exploration',
    progress: 0.635,
  },
  {
    id: 'surveyor3',
    label: 'SURVEYOR 3',
    subtitle: 'Ocean of Storms — The Bouncing Robotic Lander',
    progress: 0.916,
  },
  {
    id: 'mars',
    label: 'MARS',
    subtitle: 'Chapter 02 — A New World of Exploration',
    progress: 1.085,
  },
  {
    id: 'sojourner',
    label: 'SOJOURNER',
    subtitle: 'Ares Vallis — First Mobile Explorer on Mars',
    progress: 1.154,
  },
  {
    id: 'twins',
    label: 'SPIRIT & OPPORTUNITY',
    subtitle: 'Gusev & Meridiani — The Twin Explorers',
    progress: 1.390,
  },
  {
    id: 'kepler',
    label: 'KEPLER',
    subtitle: 'Chapter 03 — The Hunter of Distant Worlds',
    progress: 1.744,
  },
  {
    id: 'voyager',
    label: 'VOYAGER & EARTH',
    subtitle: 'The Pale Blue Dot — Interstellar Horizon',
    progress: 2.125,
  },
  {
    id: 'the-end',
    label: 'THE END',
    subtitle: 'Their Missions Ended. Their Legacy Lives On.',
    progress: 2.395,
  },
];

interface ExpeditionTrailProps {
  progress: number;
  visible?: boolean;
}

/**
 * Computes continuous normalized progress (0.0 to 1.0) along the evenly distributed milestone track
 */
function getNormalizedFill(p: number, milestones: ExpeditionMilestone[]): number {
  const N = milestones.length - 1;
  if (p <= milestones[0].progress) return 0;
  if (p >= milestones[N].progress) return 1;

  for (let i = 0; i < N; i++) {
    const curr = milestones[i].progress;
    const next = milestones[i + 1].progress;
    if (p >= curr && p < next) {
      const segmentRatio = (p - curr) / (next - curr);
      return (i + segmentRatio) / N;
    }
  }
  return 1;
}

/**
 * Identifies the currently active milestone index
 */
function getActiveIndex(p: number, milestones: ExpeditionMilestone[]): number {
  const N = milestones.length - 1;
  if (p >= milestones[N].progress) return N;
  for (let i = N - 1; i >= 0; i--) {
    if (p >= milestones[i].progress) {
      return i;
    }
  }
  return 0;
}

export default function ExpeditionTrail({ progress, visible = true }: ExpeditionTrailProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [mobileActiveIndex, setMobileActiveIndex] = useState<number | null>(null);
  const mobileTimerRef = useRef<number | null>(null);

  const N = EXPEDITION_MILESTONES.length - 1;
  const normalizedFill = getNormalizedFill(progress, EXPEDITION_MILESTONES);
  const fillPercent = Math.max(0, Math.min(100, normalizedFill * 100));
  const activeIndex = getActiveIndex(progress, EXPEDITION_MILESTONES);

  const lastProgressRef = useRef(progress);

  // Auto-dismiss tooltip labels when user is scrolling actively
  useEffect(() => {
    if (Math.abs(progress - lastProgressRef.current) > 0.008) {
      if (hoveredIndex !== null) {
        setHoveredIndex(null);
      }
      lastProgressRef.current = progress;
    }
  }, [progress, hoveredIndex]);

  // Clean up mobile timer
  useEffect(() => {
    return () => {
      if (mobileTimerRef.current) clearTimeout(mobileTimerRef.current);
    };
  }, []);

  const handleMilestoneClick = (milestone: ExpeditionMilestone, index: number) => {
    // 1. If cinematic autoplay is running, cleanly hand control over and pause
    if (autoplayController.getState() === 'playing') {
      autoplayController.pause(true);
    }

    // 2. Temporarily display label on mobile touch devices
    setMobileActiveIndex(index);
    if (mobileTimerRef.current) clearTimeout(mobileTimerRef.current);
    mobileTimerRef.current = window.setTimeout(() => {
      setMobileActiveIndex(null);
    }, 2200);

    // 3. Compute target scroll pixel coordinate
    if (typeof document !== 'undefined') {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const MAX_PROGRESS = 2.45;
      const targetPx = (milestone.progress / MAX_PROGRESS) * maxScroll;

      // 4. Smoothly navigate using Lenis/GSAP continuous scroll architecture
      scrollToTarget(targetPx, { immediate: false });
    }
  };

  return (
    <aside
      aria-label="Expedition Trail — Journey Progress"
      className="expedition-trail-container"
      style={{
        position: 'fixed',
        right: 'clamp(14px, 1.6vw, 22px)',
        top: '50%',
        transform: 'translateY(-50%)',
        zIndex: 450,
        pointerEvents: 'none',
        opacity: visible ? 1 : 0,
        transition: 'opacity 0.4s ease-out',
        userSelect: 'none',
      }}
    >
      {/* Vertical Trajectory Line & Milestone Dots */}
      <div
        className="expedition-trail-track"
        style={{
          position: 'relative',
          height: 'clamp(280px, 48vh, 360px)',
          width: '28px',
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        {/* Base Unfilled Trajectory Track (Muted space grey) */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: '50%',
            width: '1px',
            transform: 'translateX(-50%)',
            background: 'rgba(255, 255, 255, 0.14)',
            pointerEvents: 'none',
          }}
        />

        {/* Progressively Filled Trajectory Track (Muted champagne gold) */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            height: `${fillPercent}%`,
            left: '50%',
            width: '1px',
            transform: 'translateX(-50%)',
            background: '#e2d5c3',
            boxShadow: '0 0 3px rgba(226, 213, 195, 0.45)',
            transition: 'height 0.12s linear',
            pointerEvents: 'none',
          }}
        />

        {/* Subtle Travelling Highlight Marker */}
        <div
          style={{
            position: 'absolute',
            top: `${fillPercent}%`,
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '3px',
            height: '3px',
            borderRadius: '50%',
            backgroundColor: '#ffffff',
            boxShadow: '0 0 6px rgba(240, 228, 205, 0.85)',
            transition: 'top 0.12s linear',
            pointerEvents: 'none',
            zIndex: 3,
          }}
        />

        {/* Milestone Checkpoint Dots */}
        {EXPEDITION_MILESTONES.map((m, i) => {
          const topPct = (i / N) * 100;
          const isCompleted = fillPercent >= topPct;
          const isActive = activeIndex === i;
          const isHovered = hoveredIndex === i || mobileActiveIndex === i;

          return (
            <div
              key={m.id}
              style={{
                position: 'absolute',
                top: `${topPct}%`,
                left: '50%',
                transform: 'translate(-50%, -50%)',
                zIndex: isActive ? 4 : 2,
              }}
            >
              {/* Interactive Hit Area Button */}
              <button
                type="button"
                className="expedition-milestone-btn"
                data-cursor="pointer"
                onClick={() => handleMilestoneClick(m, i)}
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
                onPointerEnter={() => setHoveredIndex(i)}
                onPointerLeave={() => setHoveredIndex(null)}
                aria-label={`Jump to expedition milestone: ${m.label}`}
                title={`${m.label} — ${m.subtitle}`}
                style={{
                  width: '28px',
                  height: '24px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'transparent',
                  border: 'none',
                  padding: 0,
                  margin: 0,
                  cursor: 'pointer',
                  pointerEvents: 'auto',
                  outline: 'none',
                  position: 'relative',
                }}
              >
                {/* Visual Dot */}
                <span
                  style={{
                    display: 'block',
                    width: isActive ? '6px' : isHovered ? '5px' : '4px',
                    height: isActive ? '6px' : isHovered ? '5px' : '4px',
                    borderRadius: '50%',
                    backgroundColor: isActive
                      ? '#ffffff'
                      : isHovered
                      ? '#ffffff'
                      : isCompleted
                      ? '#ded2bd'
                      : 'rgba(255, 255, 255, 0.22)',
                    boxShadow: isActive
                      ? '0 0 8px rgba(240, 228, 205, 0.8), 0 0 2px #ffffff'
                      : isHovered
                      ? '0 0 6px rgba(255, 255, 255, 0.9)'
                      : isCompleted
                      ? '0 0 3px rgba(222, 210, 189, 0.35)'
                      : 'none',
                    border: isActive ? '1px solid #e8dcc4' : 'none',
                    transform: isActive || isHovered ? 'scale(1.15)' : 'scale(1)',
                    transition: 'all 0.22s ease-out',
                  }}
                />
              </button>

              {/* Contextual Quick-Access Label Pill (Revealed on hover / mobile tap) */}
              {isHovered && (
                <div
                  className="expedition-context-label"
                  role="tooltip"
                  style={{
                    position: 'absolute',
                    right: 'calc(100% + 10px)',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    pointerEvents: 'none',
                    whiteSpace: 'nowrap',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-end',
                    textAlign: 'right',
                    gap: '2px',
                    background: 'rgba(10, 12, 16, 0.88)',
                    backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)',
                    border: '1px solid rgba(255, 255, 255, 0.14)',
                    borderRadius: '4px',
                    padding: '5px 9px',
                    boxShadow: '0 4px 18px rgba(0, 0, 0, 0.7)',
                    animation: 'expedition-fade-in 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                >
                  <span
                    style={{
                      fontFamily: '"JetBrains Mono", monospace',
                      fontSize: '10px',
                      fontWeight: 600,
                      letterSpacing: '0.14em',
                      textTransform: 'uppercase',
                      color: '#ffffff',
                      lineHeight: 1.2,
                    }}
                  >
                    {m.label}
                  </span>
                  <span
                    style={{
                      fontFamily: '"General Sans", -apple-system, BlinkMacSystemFont, sans-serif',
                      fontSize: '9px',
                      fontWeight: 400,
                      letterSpacing: '0.04em',
                      color: 'rgba(255, 255, 255, 0.65)',
                      lineHeight: 1.2,
                    }}
                  >
                    {m.subtitle}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <style>{`
        @keyframes expedition-fade-in {
          from {
            opacity: 0;
            transform: translate(6px, -50%);
          }
          to {
            opacity: 1;
            transform: translate(0, -50%);
          }
        }
        @media (max-width: 768px) {
          .expedition-trail-container {
            right: 8px !important;
          }
          .expedition-trail-track {
            height: clamp(230px, 44vh, 290px) !important;
          }
          .expedition-milestone-btn {
            width: 32px !important;
            height: 24px !important;
          }
          .expedition-context-label {
            right: calc(100% + 6px) !important;
            padding: 4px 7px !important;
          }
          .expedition-context-label span:first-child {
            font-size: 9px !important;
          }
          .expedition-context-label span:last-child {
            font-size: 8px !important;
            max-width: 170px !important;
            overflow: hidden !important;
            text-overflow: ellipsis !important;
          }
        }
      `}</style>
    </aside>
  );
}
