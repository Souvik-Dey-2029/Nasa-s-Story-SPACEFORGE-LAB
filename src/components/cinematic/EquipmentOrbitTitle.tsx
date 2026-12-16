import { useMemo } from 'react';
import { TIMELINE_STAGES } from '../../data/cinematicData';

export interface EquipmentOrbitTitleConfig {
  /** Unique equipment identifier */
  id: string;
  /** Cinematic equipment title display text */
  title: string;
  /** Timeline progress when the camera-orbit sequence begins */
  orbitStart: number;
  /** Timeline progress when the camera-orbit sequence ends */
  orbitEnd: number;
  /** Progress distance for the subtle upward fade-in */
  fadeInDistance?: number;
  /** Progress distance for the smooth exit fade-out */
  fadeOutDistance?: number;
}

/**
 * Verified timeline progress configurations for all 7 equipment camera orbits.
 */
export const EQUIPMENT_ORBIT_TITLES: EquipmentOrbitTitleConfig[] = [
  {
    id: 'apollo11-eagle',
    title: 'APOLLO 11 EAGLE',
    orbitStart: TIMELINE_STAGES.EAGLE_ORBIT_START, // 0.355
    orbitEnd: TIMELINE_STAGES.EAGLE_ORBIT_END,     // 0.462
    fadeInDistance: 0.007,
    fadeOutDistance: 0.007,
  },
  {
    id: 'lunar-roving-vehicle',
    title: 'LUNAR ROVING VEHICLE',
    orbitStart: TIMELINE_STAGES.LRV_ORBIT_START,   // 0.700
    orbitEnd: TIMELINE_STAGES.LRV_ORBIT_END,       // 0.835
    fadeInDistance: 0.007,
    fadeOutDistance: 0.007,
  },
  {
    id: 'surveyor-3',
    title: 'SURVEYOR 3',
    orbitStart: TIMELINE_STAGES.SURVEYOR3_ORBIT_START, // 0.942
    orbitEnd: TIMELINE_STAGES.SURVEYOR3_ORBIT_END,     // 0.988
    fadeInDistance: 0.005,
    fadeOutDistance: 0.006,
  },
  {
    id: 'sojourner',
    title: 'SOJOURNER',
    orbitStart: TIMELINE_STAGES.SOJOURNER_ORBIT_START, // 1.212
    orbitEnd: TIMELINE_STAGES.SOJOURNER_ORBIT_END,     // 1.302
    fadeInDistance: 0.006,
    fadeOutDistance: 0.007,
  },
  {
    id: 'spirit',
    title: 'SPIRIT',
    orbitStart: TIMELINE_STAGES.SPIRIT_ORBIT_START, // 1.414
    orbitEnd: TIMELINE_STAGES.SPIRIT_ORBIT_END,     // 1.474
    fadeInDistance: 0.005,
    fadeOutDistance: 0.006,
  },
  {
    id: 'opportunity',
    title: 'OPPORTUNITY',
    orbitStart: TIMELINE_STAGES.OPPORTUNITY_ORBIT_START, // 1.554
    orbitEnd: TIMELINE_STAGES.OPPORTUNITY_ORBIT_END,     // 1.636
    fadeInDistance: 0.005,
    fadeOutDistance: 0.006,
  },
  {
    id: 'kepler',
    title: 'KEPLER SPACE TELESCOPE',
    orbitStart: TIMELINE_STAGES.KEPLER_ORBIT_START, // 1.765
    orbitEnd: TIMELINE_STAGES.KEPLER_ORBIT_END,     // 1.885
    fadeInDistance: 0.006,
    fadeOutDistance: 0.007,
  },
];

interface EquipmentOrbitTitleProps {
  /** Current continuous scroll progress across the experience */
  progress: number;
  /** Optional custom equipment configs array (defaults to EQUIPMENT_ORBIT_TITLES) */
  items?: EquipmentOrbitTitleConfig[];
}

/**
 * EquipmentOrbitTitle renders the prominent, cinematic equipment name in the upper-left corner
 * consistently across every machine's camera-orbit storytelling sequence.
 *
 * Requirements:
 * - Upper-left corner of the viewport.
 * - Bold, heavy uppercase font ("General Sans") matching main project title.
 * - Warm-white color (#f5f3ef) with subtle depth text shadow.
 * - Subtle fade-in and upward slide entrance.
 * - Visible throughout the entire camera-orbit section.
 * - Smooth dissolve when the sequence concludes.
 */
export function EquipmentOrbitTitle({
  progress,
  items = EQUIPMENT_ORBIT_TITLES,
}: EquipmentOrbitTitleProps) {
  const p = progress;

  // Find the currently active equipment whose orbit sequence encompasses the current scroll progress
  const activeItem = useMemo(() => {
    return items.find((item) => p >= item.orbitStart && p <= item.orbitEnd);
  }, [items, p]);

  if (!activeItem) return null;

  const fadeInDist = activeItem.fadeInDistance ?? 0.006;
  const fadeOutDist = activeItem.fadeOutDistance ?? 0.006;

  let opacity = 1;
  let translateY = 0;

  if (p < activeItem.orbitStart + fadeInDist) {
    // Subtle fade-in with upward slide from +12px to 0px
    const t = Math.max(0, Math.min(1, (p - activeItem.orbitStart) / fadeInDist));
    opacity = t;
    translateY = (1 - t) * 12;
  } else if (p > activeItem.orbitEnd - fadeOutDist) {
    // Smooth exit dissolve with slight gentle rise
    const t = Math.max(0, Math.min(1, (p - (activeItem.orbitEnd - fadeOutDist)) / fadeOutDist));
    opacity = 1 - t;
    translateY = -t * 6;
  }

  if (opacity <= 0.005) return null;

  return (
    <div
      className="equipment-orbit-title-container"
      style={{
        position: 'fixed',
        top: 'clamp(28px, 4.8vh, 52px)',
        left: 'clamp(32px, 5.2vw, 68px)',
        zIndex: 35,
        pointerEvents: 'none',
        userSelect: 'none',
        opacity,
        transform: `translate3d(0, ${translateY}px, 0)`,
        transition: 'opacity 0.15s ease-out',
        maxWidth: 'clamp(320px, 42vw, 680px)',
      }}
      aria-live="polite"
    >
      <h1
        style={{
          fontFamily: '"General Sans", sans-serif',
          fontWeight: 700,
          fontSize: 'clamp(1.85rem, 3.2vw, 2.85rem)',
          lineHeight: 0.95,
          letterSpacing: '-0.035em',
          textTransform: 'uppercase',
          color: '#f5f3ef', // Warm-white project tone
          margin: 0,
          padding: 0,
          textShadow: '0 4px 28px rgba(0, 0, 0, 0.95), 0 2px 8px rgba(0, 0, 0, 0.85)',
          whiteSpace: 'nowrap',
        }}
      >
        {activeItem.title}
      </h1>
    </div>
  );
}
