import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { LunarSurfaceEnvironment } from './LunarSurfaceEnvironment';
import { SurveyorHD } from './machines';
import { TIMELINE_STAGES } from '../data/cinematicData';

interface SurveyorLandingStageProps {
  progress: number;
}

/**
 * Surveyor 3 Historic Landing Stage
 * Accurately models the defining three-contact bouncing landing of 20 April 1967:
 * - Descent from altitude
 * - First bounce rising ~10m (33 ft)
 * - Second bounce rising ~3m (10 ft)
 * - Final soft touchdown and stationary settlement on regolith slope
 */
export function SurveyorLandingStage({ progress }: SurveyorLandingStageProps) {
  const p = progress;
  const isVisible =
    p >= TIMELINE_STAGES.SURVEYOR3_TRANSITION_BLACK_SOLID &&
    p <= TIMELINE_STAGES.SURVEYOR3_EXIT_BLACK_SOLID;

  const sunLightRef = useRef<THREE.DirectionalLight>(null);
  const ambientLightRef = useRef<THREE.AmbientLight>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight>(null);
  const thrusterGlowRef = useRef<THREE.PointLight>(null);
  const stageGroupRef = useRef<THREE.Group>(null);
  const landerGroupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (!stageGroupRef.current || !landerGroupRef.current) return;

    // Smooth entrance fade-in from pure black
    const fadeIn = THREE.MathUtils.clamp((p - TIMELINE_STAGES.SURVEYOR3_LANDING_START) / 0.010, 0, 1);
    // Smooth exit fade-out into complete darkness
    const fadeOut =
      p > TIMELINE_STAGES.SURVEYOR3_EXIT_BLACK_START
        ? Math.max(
            0,
            1 -
              (p - TIMELINE_STAGES.SURVEYOR3_EXIT_BLACK_START) /
                (TIMELINE_STAGES.SURVEYOR3_EXIT_BLACK_SOLID - TIMELINE_STAGES.SURVEYOR3_EXIT_BLACK_START)
          )
        : 1;
    const sceneAlpha = fadeIn * fadeOut;

    // Adjust scene lighting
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

    // -------------------------------------------------------------------------
    // HISTORIC 3-CONTACT BOUNCING LANDING TRAJECTORY
    // Ground level footpad contact is at y = 0.70
    // -------------------------------------------------------------------------
    let posY = 0.70;
    let posX = 0.0;
    let posZ = 0.0;
    let rotX = 0.0;
    let rotZ = 0.0;
    let thrusterActive = false;
    let thrusterPower = 0;

    if (p < TIMELINE_STAGES.SURVEYOR3_LANDING_START) {
      // High altitude before landing sequence begins
      posY = 14.0;
      thrusterActive = true;
      thrusterPower = 0.8;
    } else if (p < TIMELINE_STAGES.SURVEYOR3_LANDING_STAGE1_END) {
      // STAGE 01: DESCENT (from 14.0m down to first contact at 0.70m)
      const t = (p - TIMELINE_STAGES.SURVEYOR3_LANDING_START) /
        (TIMELINE_STAGES.SURVEYOR3_LANDING_STAGE1_END - TIMELINE_STAGES.SURVEYOR3_LANDING_START);
      const easeT = t * t; // accelerating slightly as radar is confused
      posY = THREE.MathUtils.lerp(14.0, 0.70, easeT);
      posX = THREE.MathUtils.lerp(-0.6, 0.0, t);
      posZ = THREE.MathUtils.lerp(-0.4, 0.0, t);
      rotX = THREE.MathUtils.lerp(0.08, 0.02, t);
      thrusterActive = true;
      thrusterPower = 1.0;
    } else if (p < TIMELINE_STAGES.SURVEYOR3_LANDING_STAGE2_END) {
      // STAGE 02: FIRST BOUNCE (first contact, bounces up to ~10m / 2.70m in scene units)
      const t = (p - TIMELINE_STAGES.SURVEYOR3_LANDING_STAGE1_END) /
        (TIMELINE_STAGES.SURVEYOR3_LANDING_STAGE2_END - TIMELINE_STAGES.SURVEYOR3_LANDING_STAGE1_END);
      // Parabolic ballistic arc in vacuum
      const bounceArc = Math.sin(t * Math.PI);
      posY = 0.70 + bounceArc * 2.70;
      posX = THREE.MathUtils.lerp(0.0, 0.45, t);
      posZ = THREE.MathUtils.lerp(0.0, 0.25, t);
      rotX = Math.sin(t * Math.PI) * 0.06;
      rotZ = -Math.sin(t * Math.PI) * 0.04;
      thrusterActive = true;
      thrusterPower = 0.9;
    } else if (p < TIMELINE_STAGES.SURVEYOR3_LANDING_STAGE3_END) {
      // STAGE 03: SECOND BOUNCE (second contact, bounces up to ~3m / 1.15m in scene units)
      const t = (p - TIMELINE_STAGES.SURVEYOR3_LANDING_STAGE2_END) /
        (TIMELINE_STAGES.SURVEYOR3_LANDING_STAGE3_END - TIMELINE_STAGES.SURVEYOR3_LANDING_STAGE2_END);
      const bounceArc = Math.sin(t * Math.PI);
      posY = 0.70 + bounceArc * 1.15;
      posX = THREE.MathUtils.lerp(0.45, 0.75, t);
      posZ = THREE.MathUtils.lerp(0.25, 0.42, t);
      rotX = Math.sin(t * Math.PI) * 0.03;
      rotZ = -Math.sin(t * Math.PI) * 0.02;
      thrusterActive = true;
      thrusterPower = 0.6;
    } else if (p < TIMELINE_STAGES.SURVEYOR3_LANDING_STAGE4_END) {
      // STAGE 04: FINAL TOUCHDOWN & SETTLING
      const t = (p - TIMELINE_STAGES.SURVEYOR3_LANDING_STAGE3_END) /
        (TIMELINE_STAGES.SURVEYOR3_LANDING_STAGE4_END - TIMELINE_STAGES.SURVEYOR3_LANDING_STAGE3_END);
      // Settle gently onto regolith slope, crushable footpad compression
      const settle = Math.sin(t * Math.PI * 0.5);
      posY = THREE.MathUtils.lerp(0.74, 0.70, settle);
      posX = 0.75;
      posZ = 0.42;
      rotX = THREE.MathUtils.lerp(0.03, 0.04, settle); // 12-degree crater tilt
      rotZ = THREE.MathUtils.lerp(-0.02, 0.0, settle);
      // Thrusters cut off as command from Earth arrives
      thrusterActive = t < 0.35;
      thrusterPower = Math.max(0, (1 - t * 3));
    } else {
      // Stationary settled posture on lunar crater floor
      posY = 0.70;
      posX = 0.75;
      posZ = 0.42;
      rotX = 0.04;
      rotZ = 0.0;
      thrusterActive = false;
      thrusterPower = 0;
    }

    landerGroupRef.current.position.set(posX, posY, posZ);
    landerGroupRef.current.rotation.set(rotX, 0.35, rotZ);

    // Dynamic vernier thruster engine illumination on regolith beneath lander
    if (thrusterGlowRef.current) {
      if (thrusterActive && sceneAlpha > 0.01) {
        thrusterGlowRef.current.position.set(posX, posY - 0.25, posZ);
        thrusterGlowRef.current.intensity = thrusterPower * 24 * sceneAlpha;
      } else {
        thrusterGlowRef.current.intensity = 0;
      }
    }
  });

  if (!isVisible) return null;

  return (
    <group ref={stageGroupRef} position={[0, 0, 0]}>
      {/* Directional sunlight matching low-angle solar elevation with 4K soft shadows */}
      <directionalLight
        ref={sunLightRef}
        position={[20, 15, 14]}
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

      {/* Dynamic vernier descent thruster light */}
      <pointLight
        ref={thrusterGlowRef}
        color="#ff9944"
        distance={10}
        decay={2}
        intensity={0}
      />

      {/* Authentic Moon Surface Landscape (Giorgi Samukashvili) */}
      <LunarSurfaceEnvironment />

      {/* Surveyor 3 Lander Spacecraft */}
      <group ref={landerGroupRef} position={[0, 0.7, 0]}>
        <SurveyorHD />
      </group>
    </group>
  );
}
