import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { LunarSurfaceEnvironment } from './LunarSurfaceEnvironment';
import { LrvHD } from './machines';
import { TIMELINE_STAGES } from '../data/cinematicData';

interface Apollo15RoverStageProps {
  progress: number;
}

/**
 * Apollo 15 Lunar Roving Vehicle 3D Scene
 * Renders the LRV deployed on the lunar surface against the Apennine foothills,
 * illuminated by directional sunlight with sharp vacuum shadows.
 */
export function Apollo15RoverStage({ progress }: Apollo15RoverStageProps) {
  const p = progress;
  // Scene mounts at solid black (0.620) and completely unmounts at solid black (0.845)
  // before the black pause (0.845 -> 0.858) and Moon return (0.858)
  const isVisible =
    p >= TIMELINE_STAGES.LRV_TRANSITION_BLACK_SOLID &&
    p <= TIMELINE_STAGES.LRV_EXIT_BLACK_SOLID;

  const sunLightRef = useRef<THREE.DirectionalLight>(null);
  const ambientLightRef = useRef<THREE.AmbientLight>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight>(null);
  const stageGroupRef = useRef<THREE.Group>(null);

  // Staged deployment progress (0 to 1) between 0.635 and 0.700
  const deployProgress = useMemo(() => {
    if (p < TIMELINE_STAGES.LRV_DEPLOY_START) return 0;
    if (p >= TIMELINE_STAGES.LRV_DEPLOY_END) return 1;

    if (p < TIMELINE_STAGES.LRV_DEPLOY_STAGE1_END) {
      // Stage 1: Compact/stowed position
      return 0;
    } else if (p < TIMELINE_STAGES.LRV_DEPLOY_STAGE2_END) {
      // Stage 2: Chassis unfolding & wheels swinging out
      const t = (p - TIMELINE_STAGES.LRV_DEPLOY_STAGE1_END) /
        (TIMELINE_STAGES.LRV_DEPLOY_STAGE2_END - TIMELINE_STAGES.LRV_DEPLOY_STAGE1_END);
      return t * 0.65;
    } else {
      // Stage 3: Seats & antenna erecting into exploration posture
      const t = (p - TIMELINE_STAGES.LRV_DEPLOY_STAGE2_END) /
        (TIMELINE_STAGES.LRV_DEPLOY_STAGE3_END - TIMELINE_STAGES.LRV_DEPLOY_STAGE2_END);
      return 0.65 + t * 0.35;
    }
  }, [p]);

  useFrame(() => {
    if (!stageGroupRef.current) return;

    // Smooth entrance fade-in from pure black
    const fadeIn = THREE.MathUtils.clamp((p - TIMELINE_STAGES.LRV_DEPLOY_START) / 0.015, 0, 1);
    // Smooth exit fade-out into complete darkness
    const fadeOut =
      p > TIMELINE_STAGES.LRV_EXIT_BLACK_START
        ? Math.max(
            0,
            1 -
              (p - TIMELINE_STAGES.LRV_EXIT_BLACK_START) /
                (TIMELINE_STAGES.LRV_EXIT_BLACK_SOLID - TIMELINE_STAGES.LRV_EXIT_BLACK_START)
          )
        : 1;
    const sceneAlpha = fadeIn * fadeOut;

    // Adjust light intensities for smooth fade
    if (sunLightRef.current) {
      sunLightRef.current.intensity = 3.4 * sceneAlpha;
    }
    if (ambientLightRef.current) {
      ambientLightRef.current.intensity = 0.18 * sceneAlpha;
    }
    if (hemiLightRef.current) {
      hemiLightRef.current.intensity = 0.12 * sceneAlpha;
    }

    // Completely hide stage group once sceneAlpha reaches zero to prevent ghosting
    if (stageGroupRef.current) {
      stageGroupRef.current.visible = sceneAlpha > 0.001;
    }
  });

  if (!isVisible) return null;

  return (
    <group ref={stageGroupRef} position={[0, 0, 0]}>
      {/* Directional sunlight matching low lunar solar elevation with 4K soft shadows */}
      <directionalLight
        ref={sunLightRef}
        position={[22, 14, 18]}
        intensity={3.4}
        color="#fffdfa"
        castShadow
        shadow-mapSize={[4096, 4096]}
        shadow-camera-near={0.5}
        shadow-camera-far={80}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
        shadow-bias={-0.00015}
      />

      {/* Lunar ambient light: subtle earthshine fill */}
      <ambientLight ref={ambientLightRef} intensity={0.18} color="#252b3b" />

      {/* Gentle secondary sky/regolith fill bounce */}
      <hemisphereLight ref={hemiLightRef} args={['#dce5f2', '#45423c', 0.12]} />

      {/* Authentic Moon Surface Landscape (Giorgi Samukashvili) */}
      <LunarSurfaceEnvironment />

      {/* Apollo 15 Lunar Roving Vehicle */}
      {/* Positioned at y = 0.64 to align wheel contact points precisely with ground level */}
      <group position={[0, 0.64, 0]}>
        <LrvHD deployProgress={deployProgress} />
      </group>
    </group>
  );
}
