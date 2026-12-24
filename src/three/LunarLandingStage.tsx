import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useManagedGLTF } from '../lib/threeAssetManager';
import { rng } from './noise';
import { LunarSurfaceEnvironment } from './LunarSurfaceEnvironment';
import { TIMELINE_STAGES } from '../data/cinematicData';
import { useAdaptiveQuality } from '../lib/useAdaptiveQuality';

interface LunarLandingStageProps {
  progress: number;
}

/**
 * Restrained Vacuum Dust Simulation
 * In a vacuum, descent engine exhaust blows regolith outward horizontally in straight trajectories.
 */
function VacuumDustRing({ progress }: { progress: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const ptsRef = useRef<THREE.Points>(null);
  const { config } = useAdaptiveQuality();

  // Landing sequence progress 0..1 (from 0.298 to 0.355 touchdown)
  const lp = THREE.MathUtils.clamp(
    (progress - TIMELINE_STAGES.EAGLE_LANDING_START) /
      (TIMELINE_STAGES.EAGLE_LANDING_TOUCHDOWN - TIMELINE_STAGES.EAGLE_LANDING_START),
    0,
    1
  );

  // Soft feathered radial dust texture to prevent hard polygon edges
  const dustTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(128, 128, 25, 128, 128, 124);
      grad.addColorStop(0, 'rgba(210, 205, 192, 0)');
      grad.addColorStop(0.32, 'rgba(210, 205, 192, 0.38)');
      grad.addColorStop(0.7, 'rgba(210, 205, 192, 0.18)');
      grad.addColorStop(1, 'rgba(210, 205, 192, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);
    }
    const tex = new THREE.CanvasTexture(c);
    return tex;
  }, []);

  const { geo, dirs } = useMemo(() => {
    const r = rng(7);
    const n = Math.round(520 * config.particleDensity);
    const pos = new Float32Array(n * 3);
    const d: number[] = [];
    for (let i = 0; i < n; i++) {
      const a = r() * Math.PI * 2;
      d.push(Math.cos(a), 0.05 + r() * 0.25, Math.sin(a), 0.6 + r());
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return { geo: g, dirs: d };
  }, [config.particleDensity]);

  useFrame(() => {
    // Dust is active during Stage 03 (Approach: lp 0.52 to 0.85) and disperses at Touchdown (lp > 0.86)
    const dustPhase = THREE.MathUtils.clamp((lp - 0.52) / 0.30, 0, 1);
    const disperse = lp > 0.86 ? Math.max(0, 1 - (lp - 0.86) / 0.08) : 1;
    const dustAlpha = Math.sin(dustPhase * Math.PI) * disperse;

    if (meshRef.current) {
      const s = 1.0 + dustPhase * 7.5;
      meshRef.current.scale.set(s, s, 1);
      (meshRef.current.material as THREE.MeshBasicMaterial).opacity = dustAlpha * 0.5;
    }

    if (ptsRef.current) {
      const p = geo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) {
        const k = i * 4;
        const reach = dustPhase * 7.2 * dirs[k + 3];
        p.setXYZ(
          i,
          dirs[k] * (0.6 + reach),
          dirs[k + 1] * reach * 0.35,
          dirs[k + 2] * (0.6 + reach)
        );
      }
      p.needsUpdate = true;
      (ptsRef.current.material as THREE.PointsMaterial).opacity = dustAlpha * 0.7;
    }
  });

  return (
    <group position={[0, 0.035, 0]}>
      {/* Soft feathered expanding vacuum dust sheet */}
      <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.2, 3.2]} />
        <meshBasicMaterial
          map={dustTex}
          transparent
          opacity={0}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* High-velocity vacuum dust particle points */}
      <points ref={ptsRef} geometry={geo}>
        <pointsMaterial
          size={0.045}
          color="#dfd9cc"
          transparent
          opacity={0}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

/**
 * Authentic Apollo 11 Lunar Module (Eagle)
 * Features 4-stage scroll-driven descent, dynamic rocket exhaust flame,
 * engine thrust illumination, and touchdown settling directly on the lunar surface.
 */
function Apollo11EagleLander({ progress }: { progress: number }) {
  const BASE = import.meta.env.BASE_URL;
  const { scene } = useManagedGLTF(`${BASE}models/lunar-module.glb`);
  const flameRef = useRef<THREE.Group>(null);
  const landerRef = useRef<THREE.Group>(null);

  // Landing sequence progress 0..1 (from 0.298 to 0.355 touchdown)
  const lp = THREE.MathUtils.clamp(
    (progress - TIMELINE_STAGES.EAGLE_LANDING_START) /
      (TIMELINE_STAGES.EAGLE_LANDING_TOUCHDOWN - TIMELINE_STAGES.EAGLE_LANDING_START),
    0,
    1
  );

  const model = useMemo(() => {
    const root = scene.clone(true);
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.castShadow = true;
        m.receiveShadow = true;
      }
    });
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    root.scale.multiplyScalar(3.2 / size.y);
    root.updateMatrixWorld(true);
    box.setFromObject(root);
    const c = box.getCenter(new THREE.Vector3());
    // Align footpads precisely to y = 0
    root.position.set(-c.x, -box.min.y, -c.z);
    return root;
  }, [scene]);

  useFrame((state) => {
    if (!landerRef.current) return;

    // 4-Stage Descent Trajectory:
    let y = 0;
    let pitch = 0;
    let roll = 0;
    let thrust = 0;

    if (lp < 0.25) {
      // Stage 01: High Altitude Appearance (reveals high above the horizon mountains)
      const t = lp / 0.25;
      y = THREE.MathUtils.lerp(4.4, 2.7, t);
      pitch = (1 - t) * 0.08;
      roll = (1 - t) * 0.04;
      thrust = 0.55 + t * 0.25;
    } else if (lp < 0.55) {
      // Stage 02: Powered Descent (smooth downward descent towards surface)
      const t = (lp - 0.25) / 0.30;
      y = THREE.MathUtils.lerp(2.7, 1.1, t);
      pitch = Math.sin(t * Math.PI) * 0.02;
      thrust = 0.85 + Math.sin(state.clock.elapsedTime * 45) * 0.1;
    } else if (lp < 0.85) {
      // Stage 03: Final Approach (braking deceleration, landing gear near regolith)
      const t = (lp - 0.55) / 0.30;
      const easedT = 1 - Math.pow(1 - t, 2.5);
      y = THREE.MathUtils.lerp(1.1, 0.05, easedT);
      thrust = (1 - t * 0.65) * 0.7;
    } else {
      // Stage 04: Touchdown & Settling (engine stop, footpads settle firmly)
      const t = (lp - 0.85) / 0.15;
      const settle = Math.sin(t * (Math.PI / 2));
      y = THREE.MathUtils.lerp(0.05, 0.0, settle);
      thrust = 0; // Engine shutdown!
    }

    landerRef.current.position.set(0, y, 0);
    landerRef.current.rotation.set(pitch, 0.45, roll);

    if (flameRef.current) {
      const f = thrust * (0.85 + Math.sin(state.clock.elapsedTime * 50) * 0.15);
      flameRef.current.visible = f > 0.05;
      flameRef.current.scale.set(0.7 + f * 0.4, Math.max(0.01, f * 1.3), 0.7 + f * 0.4);
    }
  });

  return (
    <group ref={landerRef} position={[0, 4.4, 0]}>
      <primitive object={model} />

      {/* Descent Rocket Engine Plume (downward pointing vacuum exhaust) */}
      <group ref={flameRef} position={[0, 0.78, 0]}>
        <mesh position={[0, -0.32, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.22, 0.65, 16]} />
          <meshBasicMaterial color="#ffe8aa" transparent opacity={0.88} />
        </mesh>
        <mesh position={[0, -0.52, 0]} rotation={[Math.PI, 0, 0]}>
          <coneGeometry args={[0.38, 1.05, 16]} />
          <meshBasicMaterial color="#ff9533" transparent opacity={0.35} />
        </mesh>
        <pointLight position={[0, -0.35, 0]} color="#ff9030" intensity={25} distance={6} />
      </group>
    </group>
  );
}

// Preload the lunar module model
// Model loaded on-demand when LunarLandingStage mounts

/**
 * LunarLandingStage renders the 3D ground environment for Apollo 11 Eagle's descent.
 * Features realistic regolith terrain, harsh vacuum sunlight, deep shadows, engine exhaust illumination,
 * and restrained vacuum surface dust.
 */
export function LunarLandingStage({ progress }: LunarLandingStageProps) {
  const { config } = useAdaptiveQuality();
  const p = progress;
  // Scene unmounts at solid black (0.472) before solid black pause (0.472 -> 0.485) and Moon return (0.485)
  const isVisible =
    p >= TIMELINE_STAGES.EAGLE_LANDING_START &&
    p <= TIMELINE_STAGES.EAGLE_EXIT_BLACK_SOLID;

  const glowLightRef = useRef<THREE.PointLight>(null);
  const sunLightRef = useRef<THREE.DirectionalLight>(null);
  const ambientLightRef = useRef<THREE.AmbientLight>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight>(null);
  const stageGroupRef = useRef<THREE.Group>(null);

  // Landing sequence progress 0..1 (from 0.298 to 0.355 touchdown)
  const lp = THREE.MathUtils.clamp(
    (p - TIMELINE_STAGES.EAGLE_LANDING_START) /
      (TIMELINE_STAGES.EAGLE_LANDING_TOUCHDOWN - TIMELINE_STAGES.EAGLE_LANDING_START),
    0,
    1
  );

  useFrame(() => {
    if (!stageGroupRef.current) return;

    // Smooth entrance fade-in from darkness
    const fadeIn = THREE.MathUtils.clamp((p - TIMELINE_STAGES.EAGLE_LANDING_START) / 0.015, 0, 1);
    // Smooth exit fade-out into complete darkness (0.462 -> 0.472)
    const fadeOut =
      p > TIMELINE_STAGES.EAGLE_EXIT_BLACK_START
        ? Math.max(
            0,
            1 -
              (p - TIMELINE_STAGES.EAGLE_EXIT_BLACK_START) /
                (TIMELINE_STAGES.EAGLE_EXIT_BLACK_SOLID - TIMELINE_STAGES.EAGLE_EXIT_BLACK_START)
          )
        : 1;
    const sceneAlpha = fadeIn * fadeOut;

    stageGroupRef.current.position.set(0, THREE.MathUtils.lerp(-1.2, 0, fadeIn), 0);

    // Fade lights to pure black during exit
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

    // Engine exhaust glow on the ground beneath the lander:
    // Glows during descent and approach (lp 0.20 to 0.84), shuts down at touchdown (lp > 0.85)
    if (glowLightRef.current) {
      if (lp >= 0.15 && lp < 0.86) {
        const t = Math.sin(((lp - 0.15) / 0.71) * Math.PI);
        glowLightRef.current.intensity = t * 35 * sceneAlpha;
      } else {
        glowLightRef.current.intensity = 0;
      }
    }
  });

  if (!isVisible) return null;

  return (
    <group ref={stageGroupRef} position={[0, 0, 0]}>
      {/* Cinematic directional sunlight with adaptive shadow maps */}
      <directionalLight
        ref={sunLightRef}
        position={[18, 16, 12]}
        intensity={3.4}
        color="#fffdfa"
        castShadow={config.enableRealtimeShadows}
        shadow-mapSize={[config.shadowMapSize, config.shadowMapSize]}
        shadow-camera-near={0.5}
        shadow-camera-far={80}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
        shadow-bias={-0.00015}
      />

      {/* Lunar ambient light: subtle earthshine fill preventing deep pitch-black voids */}
      <ambientLight ref={ambientLightRef} intensity={0.18} color="#252b3b" />

      {/* Gentle secondary sky/regolith fill bounce */}
      <hemisphereLight ref={hemiLightRef} args={['#dce5f2', '#45423c', 0.12]} />

      {/* Dynamic descent engine illumination on the ground surface */}
      <pointLight
        ref={glowLightRef}
        position={[0, 0.7, 0]}
        color="#ffaa55"
        distance={12}
        decay={2}
        intensity={0}
      />

      {/* Authentic Moon Surface Landscape (Giorgi Samukashvili) */}
      <LunarSurfaceEnvironment />

      {/* Apollo 11 Eagle Lunar Module with 4-Stage Descent Animation */}
      <Apollo11EagleLander progress={progress} />

      {/* Vacuum Dust Ring and Particles */}
      <VacuumDustRing progress={progress} />
    </group>
  );
}
