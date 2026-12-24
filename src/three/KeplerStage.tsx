import { Suspense, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useManagedGLTF } from '../lib/threeAssetManager';
import { TIMELINE_STAGES } from '../data/cinematicData';
import { foilNormal, solarTexture } from './textures';

interface KeplerStageProps {
  progress: number;
}

/**
 * Procedural fallback for NASA Kepler Space Telescope
 * Displays a cylindrical service module bus with gold foil MLI,
 * curved solar array, angled telescope barrel, aperture ring, and high-gain dish.
 */
function KeplerProceduralFallback() {
  const foilNorm = useMemo(() => foilNormal(), []);
  const solarTex = useMemo(() => solarTexture(), []);

  return (
    <group>
      {/* Cylindrical Service Module / Main Bus */}
      <mesh position={[0, -0.6, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.75, 0.85, 0.9, 32]} />
        <meshStandardMaterial
          color="#d4af37"
          metalness={0.92}
          roughness={0.32}
          normalMap={foilNorm}
          normalScale={new THREE.Vector2(0.8, 0.8)}
        />
      </mesh>

      {/* Main Telescope Barrel (Schmidt photometer tube) */}
      <group position={[0, 0.35, 0]} rotation={[0.18, 0, 0]}>
        <mesh castShadow receiveShadow>
          <cylinderGeometry args={[0.62, 0.72, 1.6, 32]} />
          <meshStandardMaterial
            color="#22252a"
            metalness={0.75}
            roughness={0.4}
          />
        </mesh>

        {/* Aperture Sunshade & Baffle Ring */}
        <mesh position={[0, 0.82, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.62, 0.04, 16, 32]} />
          <meshStandardMaterial color="#b0b5bc" metalness={0.85} roughness={0.25} />
        </mesh>

        {/* Aperture Interior / Corrector Lens opening */}
        <mesh position={[0, 0.78, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.58, 32]} />
          <meshStandardMaterial color="#05070a" roughness={0.1} metalness={0.9} />
        </mesh>
      </group>

      {/* Curved Solar Array Wing (wrapped around backside) */}
      <mesh position={[0, -0.1, -0.72]} rotation={[0, 0, 0]} castShadow>
        <cylinderGeometry args={[0.92, 0.92, 1.7, 32, 1, true, Math.PI * 0.75, Math.PI * 1.5]} />
        <meshStandardMaterial
          color="#1b2c5a"
          map={solarTex}
          metalness={0.7}
          roughness={0.28}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* High-Gain Communication Antenna Dish */}
      <group position={[0.95, -0.65, 0.1]} rotation={[0.4, 0, -1.2]}>
        <mesh castShadow>
          <sphereGeometry args={[0.42, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.35]} />
          <meshStandardMaterial color="#e8eaed" roughness={0.3} metalness={0.6} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.22, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 0.26, 8]} />
          <meshStandardMaterial color="#999999" metalness={0.9} roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Official NASA Kepler Space Telescope 3D Model
 * Sourced directly from NASA 3D Resources (`public/models/kepler.glb`).
 * Centered, scaled, and configured with authentic deep space PBR materials.
 */
function KeplerGltfModel() {
  const gltf = useManagedGLTF(`${import.meta.env.BASE_URL}models/kepler.glb`);

  const sceneClone = useMemo(() => {
    const root = gltf.scene.clone(true);
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.castShadow = true;
        m.receiveShadow = true;
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        mats.forEach((mat) => {
          const s = mat as THREE.MeshStandardMaterial;
          if (s.isMeshStandardMaterial) {
            s.envMapIntensity = 1.3;
            if (/gold|foil_gold/i.test(s.name) || /foil_gold/i.test(m.name)) {
              s.color = new THREE.Color('#d4af37');
              s.metalness = 0.95;
              s.roughness = 0.28;
            } else if (/silver|foil_silver/i.test(s.name) || /foil_silver/i.test(m.name)) {
              s.color = new THREE.Color('#c8ced8');
              s.metalness = 0.92;
              s.roughness = 0.25;
            } else if (/shiny_panel|panel|solar/i.test(s.name) || /shiny_panel/i.test(m.name)) {
              s.color = new THREE.Color('#102244');
              s.metalness = 0.88;
              s.roughness = 0.20;
            } else if (/dish/i.test(s.name) || /dish/i.test(m.name)) {
              s.color = new THREE.Color('#eaecee');
              s.metalness = 0.55;
              s.roughness = 0.42;
            }
          }
        });
      }
    });

    // Auto-center and normalize size
    const box = new THREE.Box3().setFromObject(root);
    const center = new THREE.Vector3();
    box.getCenter(center);
    root.position.sub(center);

    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z);
    const sc = 2.45 / (maxDim || 1);
    root.scale.setScalar(sc);

    // Initial natural orientation: telescope pointing slightly upward and forward
    root.rotation.set(0.18, -0.40, 0.06);

    const wrapper = new THREE.Group();
    wrapper.add(root);
    return wrapper;
  }, [gltf]);

  return <primitive object={sceneClone} />;
}

/**
 * KeplerStage: Renders NASA's Kepler Space Telescope in Heliocentric Orbit
 * Features:
 * - Actual 3D GLB model directly in the Three.js deep-space WebGL scene
 * - Continuous slow cinematic rotation in space
 * - Subtle zero-gravity floating movement
 * - Deep space heliocentric sunlight with specular reflections on solar panels and MLI foil
 * - Soft fill starlight and galactic rim light
 * - Positioned harmoniously alongside floating editorial typography
 * - Smooth entrance from black curtain at 1.744 and exit into distant stars for Epilogue
 */
export default function KeplerStage({ progress }: KeplerStageProps) {
  const groupRef = useRef<THREE.Group>(null);
  const spinRef = useRef<THREE.Group>(null);
  const driftRef = useRef<THREE.Group>(null);

  // Active during Kepler deep space phases & Epilogue Phase 1 (1.740 -> 2.040)
  const isKeplerActive = progress >= 1.740 && progress <= 2.040;

  useFrame((state) => {
    if (!groupRef.current || !isKeplerActive) return;

    const t = state.clock.getElapsedTime();

    // 1. Continuous slow cinematic rotation in space
    if (spinRef.current) {
      spinRef.current.rotation.y = t * 0.08;
    }

    // 2. Subtle zero-gravity floating movement (gentle bobbing & micro-drift)
    if (driftRef.current) {
      driftRef.current.position.y = Math.sin(t * 0.65) * 0.035;
      driftRef.current.position.x = Math.cos(t * 0.45) * 0.02;
      driftRef.current.rotation.z = Math.sin(t * 0.35) * 0.012;
      driftRef.current.rotation.x = Math.cos(t * 0.30) * 0.010;
    }

    // 3. Centered composition for seamless 360-degree camera orbit
    const targetX = 0;
    const targetY = 0;

    // 4. Scale and position transitions across scroll progress
    if (progress < TIMELINE_STAGES.KEPLER_REVEAL_START) {
      groupRef.current.scale.setScalar(0.001);
    } else if (progress <= TIMELINE_STAGES.KEPLER_ORBIT_START) {
      // Smooth scale-in from deep space reveal (1.744 -> 1.765)
      const prog =
        (progress - TIMELINE_STAGES.KEPLER_REVEAL_START) /
        (TIMELINE_STAGES.KEPLER_ORBIT_START - TIMELINE_STAGES.KEPLER_REVEAL_START);
      const s = THREE.MathUtils.lerp(0.3, 1.0, THREE.MathUtils.smoothstep(prog, 0, 1));
      groupRef.current.scale.setScalar(s);
      groupRef.current.position.set(targetX, targetY, 0);
    } else if (progress <= TIMELINE_STAGES.KEPLER_TITLE_END) {
      // Full presence during all 5 storytelling acts (1.765 -> 1.975)
      groupRef.current.scale.setScalar(1.0);
      groupRef.current.position.set(targetX, targetY, 0);
    } else {
      // Epilogue Phase 1: Spacecraft recedes into the distant stars (1.975 -> 2.040)
      const prog = THREE.MathUtils.clamp(
        (progress - TIMELINE_STAGES.KEPLER_TITLE_END) /
          (TIMELINE_STAGES.EPILOGUE_P1_END - TIMELINE_STAGES.KEPLER_TITLE_END),
        0,
        1
      );
      const s = THREE.MathUtils.lerp(1.0, 0.28, THREE.MathUtils.smoothstep(prog, 0, 1));
      const pz = THREE.MathUtils.lerp(0, -3.0, THREE.MathUtils.smoothstep(prog, 0, 1));
      groupRef.current.scale.setScalar(s);
      groupRef.current.position.set(targetX * (1 - prog), targetY * (1 - prog), pz);
    }
  });

  if (!isKeplerActive) return null;

  const sunIntensity =
    progress > TIMELINE_STAGES.KEPLER_TITLE_END
      ? THREE.MathUtils.lerp(
          3.4,
          0.6,
          THREE.MathUtils.clamp((progress - TIMELINE_STAGES.KEPLER_TITLE_END) / 0.04, 0, 1)
        )
      : 3.4;

  return (
    <group ref={groupRef}>
      {/* Heliocentric Deep-Space Lighting */}
      {/* Primary Directional Sunlight from the distant Sun */}
      <directionalLight
        position={[14, 9, 15]}
        intensity={sunIntensity}
        color="#fffaf0"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.5}
        shadow-camera-far={40}
        shadow-camera-left={-4}
        shadow-camera-right={4}
        shadow-camera-top={4}
        shadow-camera-bottom={-4}
        shadow-bias={-0.0005}
      />

      {/* Front-left Starlight Fill so the shadowed side of the spacecraft is illuminated */}
      <directionalLight
        position={[-10, 5, 12]}
        intensity={1.1}
        color="#d2dcf0"
      />

      {/* Subtle Starlight / Deep-Space Ambient Fill */}
      <ambientLight intensity={0.55} color="#25354a" />

      {/* Gentle Rim Light from Galactic Background */}
      <directionalLight
        position={[-12, -6, -14]}
        intensity={0.85}
        color="#849ec5"
      />

      {/* Continuous Slow Rotation & Zero-G Drift Hierarchy */}
      <group ref={driftRef}>
        <group ref={spinRef}>
          <Suspense fallback={<KeplerProceduralFallback />}>
            <KeplerGltfModel />
          </Suspense>
        </group>
      </group>
    </group>
  );
}

// Model loaded on-demand when KeplerStage mounts
