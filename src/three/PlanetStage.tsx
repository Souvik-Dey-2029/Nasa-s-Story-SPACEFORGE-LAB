import { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Html, useTexture } from '@react-three/drei';
import { latLonToVec, faceSite } from './Globe';
import { useAdaptiveQuality } from '../lib/useAdaptiveQuality';
import {
  MARS_LOCATIONS,
  TIMELINE_STAGES,
  APOLLO_11_LM_SITE,
  APOLLO_15_LRV_SITE,
  SURVEYOR_3_SITE,
  GUSEV_CRATER_SITE,
  MERIDIANI_PLANUM_SITE,
  type PlanetaryLocation,
} from '../data/cinematicData';

const BASE = import.meta.env.BASE_URL;

interface PlanetStageProps {
  progress: number;
}

/** 3D Marker Pin with leader line and glassmorphism pill label that rotates with the planet and respects planetary occlusion */
function PlanetaryMarker({
  loc,
  isHighlight,
  isMars = false,
}: {
  loc: PlanetaryLocation;
  isHighlight: boolean;
  isMars?: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const pos = useMemo(() => latLonToVec(loc.lat, loc.lon, 1.012), [loc.lat, loc.lon]);
  const normal = useMemo(() => pos.clone().normalize(), [pos]);
  const quat = useMemo(
    () => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal),
    [normal]
  );

  const anchorRef = useRef<THREE.Group>(null);
  const elRef = useRef<HTMLDivElement>(null);
  const pulseMeshRef = useRef<THREE.Mesh>(null);
  const { camera } = useThree();
  const tmp = useMemo(() => ({ p: new THREE.Vector3(), c: new THREE.Vector3(), n: new THREE.Vector3() }), []);

  useFrame(({ clock }) => {
    // Pulse animation
    if (pulseMeshRef.current) {
      const t = clock.getElapsedTime() * 3;
      const s = 1 + Math.sin(t) * 0.15;
      pulseMeshRef.current.scale.set(s, s, 1);
    }

    // Planetary occlusion calculation
    const a = anchorRef.current;
    const parent = a?.parent?.parent; // marker group -> rotGroup -> planetGroup
    if (!a || !parent || !elRef.current) return;

    a.getWorldPosition(tmp.p);
    parent.getWorldPosition(tmp.c);
    tmp.n.copy(tmp.p).sub(tmp.c).normalize();
    const facing = tmp.n.dot(tmp.c.copy(camera.position).sub(tmp.p).normalize());
    const vis = THREE.MathUtils.clamp((facing - 0.05) * 5, 0, 1);

    elRef.current.style.opacity = String(vis);
    elRef.current.style.pointerEvents = vis > 0.35 ? 'auto' : 'none';
  });

  const primaryColor = isMars ? '#fb923c' : '#38bdf8';
  const glowColor = isMars ? '#ea580c' : '#0284c7';
  const showDetails = isHighlight || hovered;

  return (
    <group position={pos}>
      {/* 3D Surface Beacon Anchor */}
      {/* Outer pulsing ping ring oriented along surface normal */}
      <mesh ref={pulseMeshRef} quaternion={quat} position={[0, 0, 0.002]}>
        <ringGeometry args={[isHighlight ? 0.038 : 0.024, isHighlight ? 0.054 : 0.036, 32]} />
        <meshBasicMaterial
          color={isHighlight ? '#ffffff' : primaryColor}
          side={THREE.DoubleSide}
          transparent
          opacity={isHighlight ? 0.95 : 0.65}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* 3D Glowing Core Sphere */}
      <mesh>
        <sphereGeometry args={[isHighlight ? 0.02 : 0.014, 16, 16]} />
        <meshBasicMaterial color={isHighlight ? '#ffffff' : primaryColor} toneMapped={false} />
      </mesh>

      {/* Atmospheric Soft Glow Halo */}
      <mesh>
        <sphereGeometry args={[isHighlight ? 0.035 : 0.026, 16, 16]} />
        <meshBasicMaterial
          color={glowColor}
          transparent
          opacity={isHighlight ? 0.6 : 0.35}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Anchor for Connecting Leader Line & Glassmorphism Pill */}
      <group ref={anchorRef} position={[0, 0, 0.04]}>
        <Html center zIndexRange={[15, 0]}>
          <div
            ref={elRef}
            style={{ opacity: 0 }}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
          >
            <div
              className={`globe-label${isMars ? ' is-mars' : ''}${isHighlight ? ' is-on' : ''}`}
            >
              {/* Glassmorphism Pill Displaying Equipment Actual Name */}
              <div className="globe-label-pill">
                <span className="globe-label-dot" />
                <span className="globe-label-name">{loc.machineName}</span>
              </div>

              {/* Hover or Active Reveal Details: Location Name & Coordinates */}
              <div
                className="globe-label-details"
                style={showDetails ? { maxHeight: '56px', opacity: 1, marginTop: '4px' } : undefined}
              >
                <span className="globe-label-site">{loc.name}</span>
                <span className="globe-label-coords">{loc.formattedCoords}</span>
              </div>

              {/* Connecting leader line from planet surface */}
              <div className="globe-label-leader" />
            </div>
          </div>
        </Html>
      </group>
    </group>
  );
}

interface PreciseLocationMarkerProps {
  lat: number;
  lon: number;
  formattedCoords: string;
  siteName?: string;
  progress: number;
  startProgress: number;
  endProgress: number;
  fadeInDuration?: number;
  fadeOutStart?: number;
  fadeOutDuration?: number;
  isMars?: boolean;
}

/**
 * PreciseLocationMarker displays a small, luminous visual dot anchored directly
 * to the planetary surface at exact coordinates, with subtle pulsing and clean floating text.
 */
function PreciseLocationMarker({
  lat,
  lon,
  formattedCoords,
  siteName,
  progress,
  startProgress,
  endProgress,
  fadeInDuration = 0.010,
  fadeOutStart,
  fadeOutDuration = 0.003,
  isMars = false,
}: PreciseLocationMarkerProps) {
  // If outside active approach window, do not render to save resources and hide inactive markers
  if (progress < startProgress || progress > endProgress) {
    return null;
  }

  // Calculate 3D surface position slightly above planetary radius 1.0 to avoid z-fighting
  const pos = useMemo(() => latLonToVec(lat, lon, 1.006), [lat, lon]);
  const anchorRef = useRef<THREE.Group>(null);
  const dotRef = useRef<THREE.Group>(null);
  const coreMeshRef = useRef<THREE.Mesh>(null);
  const haloMeshRef = useRef<THREE.Mesh>(null);
  const elRef = useRef<HTMLDivElement>(null);
  const { camera } = useThree();
  const tmp = useMemo(
    () => ({ p: new THREE.Vector3(), c: new THREE.Vector3(), n: new THREE.Vector3() }),
    []
  );

  useFrame(({ clock }) => {
    // 1. Subtle, gentle breathing pulse (10-12% pulsation, avoiding distracting rings)
    if (dotRef.current) {
      const t = clock.getElapsedTime() * 2.8;
      const pulse = 1.0 + Math.sin(t) * 0.12;
      dotRef.current.scale.setScalar(pulse);
    }

    // 2. Occlusion check: hide when on the far hemisphere
    const a = anchorRef.current;
    const parent = a?.parent?.parent; // marker -> rotGroup -> planetGroup
    if (!a || !parent) return;

    a.getWorldPosition(tmp.p);
    parent.getWorldPosition(tmp.c);
    tmp.n.copy(tmp.p).sub(tmp.c).normalize();
    const facing = tmp.n.dot(tmp.c.copy(camera.position).sub(tmp.p).normalize());
    const vis = THREE.MathUtils.clamp((facing - 0.04) * 6, 0, 1);

    // 3. Smooth fadeIn and fadeOut
    const fadeIn = THREE.MathUtils.clamp((progress - startProgress) / fadeInDuration, 0, 1);
    const foStart = fadeOutStart ?? (endProgress - fadeOutDuration);
    const fadeOut = progress > foStart
      ? THREE.MathUtils.clamp(1 - (progress - foStart) / fadeOutDuration, 0, 1)
      : 1;

    const alpha = vis * fadeIn * fadeOut;

    // Apply alpha to HTML floating coordinate text
    if (elRef.current) {
      elRef.current.style.opacity = String(alpha);
    }

    // Apply alpha to 3D dot meshes
    if (coreMeshRef.current) {
      const mat = coreMeshRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = alpha;
      coreMeshRef.current.visible = alpha > 0.01;
    }
    if (haloMeshRef.current) {
      const mat = haloMeshRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.35 * alpha;
      haloMeshRef.current.visible = alpha > 0.01;
    }
  });

  // Warm-white or subtle luminous cyan depending on planetary contrast
  const haloColor = isMars ? '#38bdf8' : '#7dd3fc';

  return (
    <group ref={anchorRef} position={pos}>
      {/* 3D Visual Luminous Dot anchored to the planetary surface */}
      <group ref={dotRef}>
        {/* Core luminous dot (small, precise pin-point dot) */}
        <mesh ref={coreMeshRef}>
          <sphereGeometry args={[0.0055, 16, 16]} />
          <meshBasicMaterial
            color="#ffffff"
            toneMapped={false}
            transparent
            opacity={0}
            depthTest={true}
            depthWrite={false}
          />
        </mesh>

        {/* Subtle luminous halo aura */}
        <mesh ref={haloMeshRef}>
          <sphereGeometry args={[0.011, 16, 16]} />
          <meshBasicMaterial
            color={haloColor}
            toneMapped={false}
            transparent
            opacity={0}
            depthTest={true}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>

      {/* Floating Coordinate Text (Separated, clean, without rectangular background) */}
      <group position={[0, 0, 0.025]}>
        <Html center zIndexRange={[20, 0]}>
          <div
            ref={elRef}
            style={{
              opacity: 0,
              pointerEvents: 'none',
              userSelect: 'none',
              whiteSpace: 'nowrap',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '2px',
              transform: 'translateY(-36px)',
            }}
          >
            {siteName && (
              <span
                style={{
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: 'clamp(0.60rem, 0.68vw, 0.72rem)',
                  fontWeight: 600,
                  letterSpacing: '0.14em',
                  color: isMars ? '#fed7aa' : '#cbd5e1',
                  textTransform: 'uppercase',
                  textShadow: '0 2px 8px rgba(0, 0, 0, 0.95), 0 0 16px rgba(0, 0, 0, 0.95)',
                }}
              >
                {siteName}
              </span>
            )}
            <span
              style={{
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 'clamp(0.72rem, 0.85vw, 0.88rem)',
                fontWeight: 500,
                letterSpacing: '0.08em',
                color: '#ffffff',
                textShadow: '0 2px 8px rgba(0, 0, 0, 0.95), 0 0 16px rgba(0, 0, 0, 0.95)',
              }}
            >
              {formattedCoords}
            </span>
          </div>
        </Html>
      </group>
    </group>
  );
}

export function PlanetStage({ progress }: PlanetStageProps) {
  const { tier } = useAdaptiveQuality();
  const sphereSegments = tier === 'low' ? 36 : tier === 'medium' ? 48 : 64;

  const moonGroup = useRef<THREE.Group>(null);
  const marsGroup = useRef<THREE.Group>(null);
  const moonRotGroup = useRef<THREE.Group>(null);
  const marsRotGroup = useRef<THREE.Group>(null);

  // Load Moon & Mars surface textures
  const [moonColor, moonHeight] = useTexture([
    `${BASE}textures/moon.jpg`,
    `${BASE}textures/moon-height.jpg`
  ]);

  const [marsColor] = useTexture([
    `${BASE}textures/mars.jpg`
  ]);

  useMemo(() => {
    moonColor.colorSpace = THREE.SRGBColorSpace;
    marsColor.colorSpace = THREE.SRGBColorSpace;
  }, [moonColor, marsColor]);

  // Determine visibility & active locations based on progress
  const isMarsActive = false; // Legacy carousel markers disabled in favor of dedicated story sequences

  // Active Mars location index (0, 1, 2, or -1)
  const activeMarsLocIdx = -1;

  useFrame(() => {
    // Smooth planetary rotation calculation
    if (moonRotGroup.current) {
      if (progress >= TIMELINE_STAGES.APOLLO11_SITE_START && progress <= 0.300) {
        // Apollo 11 Lunar Module landing site orientation at Mare Tranquillitatis
        const targetRot = faceSite(APOLLO_11_LM_SITE.lat, APOLLO_11_LM_SITE.lon);
        const introRotYAtEnd = (TIMELINE_STAGES.MOON_NARRATION_4_END - TIMELINE_STAGES.MOON_CHAPTER_START) * 5.5;
        // Smoothly orient the Moon towards the Sea of Tranquility as visitor scrolls into sequence
        const orientT = THREE.MathUtils.clamp(
          (progress - TIMELINE_STAGES.APOLLO11_SITE_START) / 0.018,
          0,
          1
        );
        const smoothT = orientT * orientT * (3 - 2 * orientT);
        const curY = THREE.MathUtils.lerp(introRotYAtEnd, targetRot.y, smoothT);
        const curX = THREE.MathUtils.lerp(0.05, targetRot.x, smoothT);
        moonRotGroup.current.rotation.y = THREE.MathUtils.lerp(moonRotGroup.current.rotation.y, curY, 0.1);
        moonRotGroup.current.rotation.x = THREE.MathUtils.lerp(moonRotGroup.current.rotation.x, curX, 0.1);
      } else if (progress >= TIMELINE_STAGES.APOLLO15_SITE_START && progress <= TIMELINE_STAGES.APOLLO15_SITE_END + 0.03) {
        // Apollo 15 Lunar Roving Vehicle landing site orientation (Hadley–Apennine / Mare Imbrium)
        const targetRot = faceSite(APOLLO_15_LRV_SITE.lat, APOLLO_15_LRV_SITE.lon);
        const orientT = THREE.MathUtils.clamp(
          (progress - TIMELINE_STAGES.APOLLO15_SITE_START) / 0.018,
          0,
          1
        );
        const smoothT = orientT * orientT * (3 - 2 * orientT);
        const curY = THREE.MathUtils.lerp(moonRotGroup.current.rotation.y, targetRot.y, smoothT);
        const curX = THREE.MathUtils.lerp(moonRotGroup.current.rotation.x, targetRot.x, smoothT);
        moonRotGroup.current.rotation.y = THREE.MathUtils.lerp(moonRotGroup.current.rotation.y, curY, 0.1);
        moonRotGroup.current.rotation.x = THREE.MathUtils.lerp(moonRotGroup.current.rotation.x, curX, 0.1);
      } else if (progress >= TIMELINE_STAGES.SURVEYOR3_SITE_START && progress <= TIMELINE_STAGES.SURVEYOR3_SITE_END + 0.03) {
        // Surveyor 3 landing site orientation (Oceanus Procellarum)
        const targetRot = faceSite(SURVEYOR_3_SITE.lat, SURVEYOR_3_SITE.lon);
        const orientT = THREE.MathUtils.clamp(
          (progress - TIMELINE_STAGES.SURVEYOR3_SITE_START) / 0.015,
          0,
          1
        );
        const smoothT = orientT * orientT * (3 - 2 * orientT);
        const curY = THREE.MathUtils.lerp(moonRotGroup.current.rotation.y, targetRot.y, smoothT);
        const curX = THREE.MathUtils.lerp(moonRotGroup.current.rotation.x, targetRot.x, smoothT);
        moonRotGroup.current.rotation.y = THREE.MathUtils.lerp(moonRotGroup.current.rotation.y, curY, 0.1);
        moonRotGroup.current.rotation.x = THREE.MathUtils.lerp(moonRotGroup.current.rotation.x, curX, 0.1);
      } else if (progress >= TIMELINE_STAGES.MOON_RETURN_START) {
        // Continuous, smooth planetary rotation when revealed again
        const rotTargetY = (progress - TIMELINE_STAGES.MOON_RETURN_START) * 4.0;
        moonRotGroup.current.rotation.y = THREE.MathUtils.lerp(moonRotGroup.current.rotation.y, rotTargetY, 0.08);
        moonRotGroup.current.rotation.x = 0.05;
      } else {
        // Continuous, smooth planetary rotation throughout the entire introductory narration
        const rotTargetY = Math.max(0, progress - TIMELINE_STAGES.MOON_CHAPTER_START) * 5.5;
        moonRotGroup.current.rotation.y = THREE.MathUtils.lerp(moonRotGroup.current.rotation.y, rotTargetY, 0.08);
        moonRotGroup.current.rotation.x = 0.05;
      }
    }

    if (marsRotGroup.current) {
      if (progress >= TIMELINE_STAGES.SOJOURNER_SITE_START && progress <= TIMELINE_STAGES.SOJOURNER_SITE_END + 0.03) {
        // Sojourner landing site orientation at Ares Vallis (19.33° N, 33.55° W)
        const targetRot = faceSite(MARS_LOCATIONS[0].lat, MARS_LOCATIONS[0].lon);
        const orientT = THREE.MathUtils.clamp(
          (progress - TIMELINE_STAGES.SOJOURNER_SITE_START) / 0.015,
          0,
          1
        );
        const smoothT = orientT * orientT * (3 - 2 * orientT);
        const curY = THREE.MathUtils.lerp(marsRotGroup.current.rotation.y, targetRot.y, smoothT);
        const curX = THREE.MathUtils.lerp(marsRotGroup.current.rotation.x, targetRot.x, smoothT);
        marsRotGroup.current.rotation.y = THREE.MathUtils.lerp(marsRotGroup.current.rotation.y, curY, 0.1);
        marsRotGroup.current.rotation.x = THREE.MathUtils.lerp(marsRotGroup.current.rotation.x, curX, 0.1);
      } else if (progress >= TIMELINE_STAGES.SPIRIT_APPROACH_START && progress <= TIMELINE_STAGES.SPIRIT_APPROACH_END + 0.03) {
        // Spirit landing site orientation at Gusev Crater (14.5684° S, 175.4726° E)
        const targetRot = faceSite(GUSEV_CRATER_SITE.lat, GUSEV_CRATER_SITE.lon);
        const orientT = THREE.MathUtils.clamp(
          (progress - TIMELINE_STAGES.SPIRIT_APPROACH_START) / 0.015,
          0,
          1
        );
        const smoothT = orientT * orientT * (3 - 2 * orientT);
        const curY = THREE.MathUtils.lerp(marsRotGroup.current.rotation.y, targetRot.y, smoothT);
        const curX = THREE.MathUtils.lerp(marsRotGroup.current.rotation.x, targetRot.x, smoothT);
        marsRotGroup.current.rotation.y = THREE.MathUtils.lerp(marsRotGroup.current.rotation.y, curY, 0.1);
        marsRotGroup.current.rotation.x = THREE.MathUtils.lerp(marsRotGroup.current.rotation.x, curX, 0.1);
      } else if (progress >= TIMELINE_STAGES.OPPORTUNITY_APPROACH_START && progress <= TIMELINE_STAGES.OPPORTUNITY_APPROACH_END + 0.03) {
        // Opportunity landing site orientation at Meridiani Planum (1.9483° S, 5.5258° W)
        const targetRot = faceSite(MERIDIANI_PLANUM_SITE.lat, MERIDIANI_PLANUM_SITE.lon);
        const orientT = THREE.MathUtils.clamp(
          (progress - TIMELINE_STAGES.OPPORTUNITY_APPROACH_START) / 0.015,
          0,
          1
        );
        const smoothT = orientT * orientT * (3 - 2 * orientT);
        const curY = THREE.MathUtils.lerp(marsRotGroup.current.rotation.y, targetRot.y, smoothT);
        const curX = THREE.MathUtils.lerp(marsRotGroup.current.rotation.x, targetRot.x, smoothT);
        marsRotGroup.current.rotation.y = THREE.MathUtils.lerp(marsRotGroup.current.rotation.y, curY, 0.1);
        marsRotGroup.current.rotation.x = THREE.MathUtils.lerp(marsRotGroup.current.rotation.x, curX, 0.1);
      } else if (progress >= TIMELINE_STAGES.MARS_SPIRIT_RETURN_START && progress < TIMELINE_STAGES.OPPORTUNITY_APPROACH_START) {
        // Continuous, smooth planetary rotation when returning from Spirit
        const rotTargetY = (progress - TIMELINE_STAGES.MARS_SPIRIT_RETURN_START) * 3.5;
        marsRotGroup.current.rotation.y = THREE.MathUtils.lerp(marsRotGroup.current.rotation.y, rotTargetY, 0.08);
        marsRotGroup.current.rotation.x = -0.12;
      } else if (progress >= TIMELINE_STAGES.MARS_FINAL_RETURN_START) {
        // Continuous, smooth planetary rotation on final Mars return
        const rotTargetY = (progress - TIMELINE_STAGES.MARS_FINAL_RETURN_START) * 3.5;
        marsRotGroup.current.rotation.y = THREE.MathUtils.lerp(marsRotGroup.current.rotation.y, rotTargetY, 0.08);
        marsRotGroup.current.rotation.x = -0.12;
      } else if (progress >= TIMELINE_STAGES.MARS_RETURN_START && progress < TIMELINE_STAGES.SPIRIT_APPROACH_START) {
        // Continuous, smooth planetary rotation during Twins overview
        const rotTargetY = (progress - TIMELINE_STAGES.MARS_RETURN_START) * 4.0;
        marsRotGroup.current.rotation.y = THREE.MathUtils.lerp(marsRotGroup.current.rotation.y, rotTargetY, 0.08);
        marsRotGroup.current.rotation.x = -0.12;
      } else {
        marsRotGroup.current.rotation.y = (progress - TIMELINE_STAGES.STAGE_MARS_EMERGE_START) * 4.5;
        marsRotGroup.current.rotation.x = -0.12;
      }
    }

    // Scale & position transitions for Moon
    if (moonGroup.current) {
      if (progress < TIMELINE_STAGES.MOON_CHAPTER_START) {
        moonGroup.current.position.set(0, 0, -20);
        moonGroup.current.scale.setScalar(0.001);
      } else if (progress <= TIMELINE_STAGES.MOON_GLOBE_END) {
        // Real 3D Moon sphere at constant physical scale, centered in viewport
        moonGroup.current.position.set(0, 0, 0);
        moonGroup.current.scale.setScalar(1.15);
      } else if (progress <= TIMELINE_STAGES.STAGE_MOON_DISAPPEAR) {
        // Stage 01 & 02: The Moon gradually shrinks and retreats into the darkness of space
        const t = (progress - TIMELINE_STAGES.MOON_GLOBE_END) /
          (TIMELINE_STAGES.STAGE_MOON_DISAPPEAR - TIMELINE_STAGES.MOON_GLOBE_END);
        const easeT = THREE.MathUtils.smoothstep(t, 0, 1);
        const mx = THREE.MathUtils.lerp(0, -7.5, easeT);
        const my = THREE.MathUtils.lerp(0, 3.2, easeT);
        const mz = THREE.MathUtils.lerp(0, -55, easeT);
        const ms = THREE.MathUtils.lerp(1.15, 0.05, easeT);
        moonGroup.current.position.set(mx, my, mz);
        moonGroup.current.scale.setScalar(ms);
      } else {
        // Moon completely disappears into the distant background
        moonGroup.current.scale.setScalar(0.001);
      }
    }

    // Scale & position transitions for Mars
    if (marsGroup.current) {
      if (progress < TIMELINE_STAGES.STAGE_MARS_EMERGE_START) {
        marsGroup.current.position.set(0.5, -0.2, -50);
        marsGroup.current.scale.setScalar(0.001);
      } else if (progress <= TIMELINE_STAGES.STAGE_MARS_ARRIVAL_FULL) {
        // Stage 02: Mars emerges near center and gradually grows, approaching the viewer
        const t = (progress - TIMELINE_STAGES.STAGE_MARS_EMERGE_START) /
          (TIMELINE_STAGES.STAGE_MARS_ARRIVAL_FULL - TIMELINE_STAGES.STAGE_MARS_EMERGE_START);
        const enterT = THREE.MathUtils.smoothstep(t, 0, 1);
        const px = THREE.MathUtils.lerp(0.3, 0, enterT);
        const py = THREE.MathUtils.lerp(-0.1, 0, enterT);
        const pz = THREE.MathUtils.lerp(-24, 0, enterT);
        const ps = THREE.MathUtils.lerp(0.12, 1.15, enterT);
        marsGroup.current.position.set(px, py, pz);
        marsGroup.current.scale.setScalar(ps);
      } else if (progress >= TIMELINE_STAGES.KEPLER_DEEP_SPACE_START) {
        // Phase 1: Mars recedes away into deep space (1.700 -> 1.740)
        const t = THREE.MathUtils.clamp(
          (progress - TIMELINE_STAGES.KEPLER_DEEP_SPACE_START) /
            (TIMELINE_STAGES.KEPLER_TRANSITION_BLACK_START - TIMELINE_STAGES.KEPLER_DEEP_SPACE_START),
          0,
          1
        );
        const exitT = THREE.MathUtils.smoothstep(t, 0, 1);
        const ps = THREE.MathUtils.lerp(1.15, 0.001, exitT);
        const pz = THREE.MathUtils.lerp(0, -60, exitT);
        marsGroup.current.position.set(0, 0, pz);
        marsGroup.current.scale.setScalar(ps);
      } else {
        // Stage 03: Mars arrival - Mars is large and prominently positioned in the center
        marsGroup.current.position.set(0, 0, 0);
        marsGroup.current.scale.setScalar(1.15);
      }
    }
  });

  return (
    <>
      {/* THE MOON GLOBE: Visible during initial Moon chapter, Apollo 15 discovery, Surveyor 3 discovery, and receding transition */}
      <group
        ref={moonGroup}
        visible={
          (progress >= TIMELINE_STAGES.MOON_CHAPTER_START && progress <= 0.288) ||
          (progress >= TIMELINE_STAGES.MOON_RETURN_START && progress <= TIMELINE_STAGES.LRV_TRANSITION_BLACK_START) ||
          (progress >= TIMELINE_STAGES.MOON_RETURN_2_START && progress <= TIMELINE_STAGES.SURVEYOR3_TRANSITION_BLACK_START) ||
          (progress >= TIMELINE_STAGES.MOON_RETURN_3_START && progress <= TIMELINE_STAGES.STAGE_MOON_DISAPPEAR)
        }
      >
        <group ref={moonRotGroup}>
          <mesh castShadow receiveShadow>
            <sphereGeometry args={[1, sphereSegments, sphereSegments]} />
            <meshStandardMaterial
              map={moonColor}
              bumpMap={moonHeight}
              bumpScale={0.035}
              roughness={0.92}
              metalness={0.05}
            />
          </mesh>

          {/* Apollo 11 Lunar Module Landing Site Locator (Mare Tranquillitatis) */}
          <PreciseLocationMarker
            lat={APOLLO_11_LM_SITE.lat}
            lon={APOLLO_11_LM_SITE.lon}
            formattedCoords={APOLLO_11_LM_SITE.formattedCoords}
            siteName="Mare Tranquillitatis"
            progress={progress}
            startProgress={TIMELINE_STAGES.APOLLO11_SITE_START}
            endProgress={0.285}
            fadeInDuration={0.012}
            fadeOutStart={0.270}
            fadeOutDuration={0.003}
          />

          {/* Apollo 15 Lunar Roving Vehicle Landing Site Locator (Hadley–Apennine / Mare Imbrium) */}
          <PreciseLocationMarker
            lat={APOLLO_15_LRV_SITE.lat}
            lon={APOLLO_15_LRV_SITE.lon}
            formattedCoords={APOLLO_15_LRV_SITE.formattedCoords}
            siteName="Hadley–Apennine"
            progress={progress}
            startProgress={TIMELINE_STAGES.APOLLO15_SITE_START}
            endProgress={TIMELINE_STAGES.APOLLO15_SITE_END + 0.008}
            fadeInDuration={0.012}
            fadeOutStart={0.610}
            fadeOutDuration={0.002}
          />

          {/* Surveyor 3 Landing Site Locator (Southeastern region of Oceanus Procellarum) */}
          <PreciseLocationMarker
            lat={SURVEYOR_3_SITE.lat}
            lon={SURVEYOR_3_SITE.lon}
            formattedCoords={SURVEYOR_3_SITE.formattedCoords}
            siteName="Oceanus Procellarum"
            progress={progress}
            startProgress={TIMELINE_STAGES.SURVEYOR3_SITE_START}
            endProgress={TIMELINE_STAGES.SURVEYOR3_SITE_END + 0.008}
            fadeInDuration={0.008}
            fadeOutStart={0.902}
            fadeOutDuration={0.002}
          />
        </group>
      </group>

      {/* THE MARS GLOBE: Emerging in deep space during Stage 02 and taking over in Stage 03 */}
      <group
        ref={marsGroup}
        visible={
          (progress >= TIMELINE_STAGES.STAGE_MARS_EMERGE_START && progress <= TIMELINE_STAGES.SOJOURNER_TRANSITION_BLACK_START + 0.005) ||
          (progress >= TIMELINE_STAGES.MARS_RETURN_START && progress <= TIMELINE_STAGES.SPIRIT_TRANSITION_BLACK_START + 0.005) ||
          (progress >= TIMELINE_STAGES.MARS_SPIRIT_RETURN_START && progress <= TIMELINE_STAGES.OPPORTUNITY_TRANSITION_BLACK_START + 0.005) ||
          (progress >= TIMELINE_STAGES.MARS_FINAL_RETURN_START && progress <= TIMELINE_STAGES.KEPLER_TRANSITION_BLACK_START + 0.005)
        }
      >
        <group ref={marsRotGroup}>
          <mesh castShadow receiveShadow>
            <sphereGeometry args={[1, sphereSegments, sphereSegments]} />
            <meshStandardMaterial
              map={marsColor}
              roughness={0.88}
              metalness={0.12}
            />
          </mesh>

          {/* Ares Vallis Landing Site Marker (Mars Pathfinder / Sojourner) */}
          <PreciseLocationMarker
            lat={MARS_LOCATIONS[0].lat}
            lon={MARS_LOCATIONS[0].lon}
            formattedCoords={MARS_LOCATIONS[0].formattedCoords}
            siteName="Ares Vallis"
            progress={progress}
            startProgress={TIMELINE_STAGES.SOJOURNER_SITE_START}
            endProgress={TIMELINE_STAGES.SOJOURNER_SITE_END + 0.008}
            fadeInDuration={0.010}
            fadeOutStart={TIMELINE_STAGES.SOJOURNER_SITE_END}
            fadeOutDuration={0.002}
            isMars={true}
          />

          {/* Gusev Crater Landing Site Marker (Spirit Rover / MER-A) */}
          <PreciseLocationMarker
            lat={GUSEV_CRATER_SITE.lat}
            lon={GUSEV_CRATER_SITE.lon}
            formattedCoords={GUSEV_CRATER_SITE.formatted}
            siteName="Gusev Crater"
            progress={progress}
            startProgress={TIMELINE_STAGES.SPIRIT_APPROACH_START}
            endProgress={TIMELINE_STAGES.SPIRIT_APPROACH_END + 0.008}
            fadeInDuration={0.010}
            fadeOutStart={TIMELINE_STAGES.SPIRIT_MARKER_FADE_START}
            fadeOutDuration={0.002}
            isMars={true}
          />

          {/* Meridiani Planum Landing Site Marker (Opportunity Rover / MER-B) */}
          <PreciseLocationMarker
            lat={MERIDIANI_PLANUM_SITE.lat}
            lon={MERIDIANI_PLANUM_SITE.lon}
            formattedCoords={MERIDIANI_PLANUM_SITE.formatted}
            siteName="Meridiani Planum"
            progress={progress}
            startProgress={TIMELINE_STAGES.OPPORTUNITY_APPROACH_START}
            endProgress={TIMELINE_STAGES.OPPORTUNITY_APPROACH_END + 0.008}
            fadeInDuration={0.010}
            fadeOutStart={TIMELINE_STAGES.OPPORTUNITY_MARKER_FADE_START}
            fadeOutDuration={0.002}
            isMars={true}
          />

          {/* Mars Landing Location Markers */}
          {isMarsActive && MARS_LOCATIONS.map((loc, idx) => (
            <PlanetaryMarker
              key={loc.id}
              loc={loc}
              isHighlight={activeMarsLocIdx === idx}
              isMars={true}
            />
          ))}
        </group>
      </group>
    </>
  );
}

