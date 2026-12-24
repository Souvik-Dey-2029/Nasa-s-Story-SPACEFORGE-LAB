import { Suspense, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useLoader } from '@react-three/fiber';
import { useManagedGLTF } from '../lib/threeAssetManager';
import { TIMELINE_STAGES } from '../data/cinematicData';
import { LrvHD, SurveyorHD, SojournerHD } from './machines';
import { MODELS } from './models';

interface EpilogueStageProps {
  progress: number;
}

const OpportunityModel = MODELS['opportunity'];

/**
 * EpilogueStage: Renders the cinematic visual montages and Earth in deep space:
 * 1. Visual Sequence 01: The Moon with subtle recollections of Apollo 11, LRV, Surveyor 3.
 * 2. Visual Sequence 02: Mars with subtle recollections of Sojourner, Spirit and Opportunity.
 * 3. Visual Sequence 03: The Stars with Kepler and distant exoplanetary silhouettes.
 * 4. Phase 3: The Final Reflection — Earth illuminated in deep space.
 */
export default function EpilogueStage({ progress }: EpilogueStageProps) {
  const p = progress;

  // Active during Phase 2 montage and Phase 3 Earth reflection (2.030 -> 2.305)
  const isStageActive = p >= 2.030 && p <= 2.305;

  // 1. Textures for planets
  const [moonColor, moonHeight, marsColor, marsBump, earthColor, earthClouds] = useLoader(
    THREE.TextureLoader,
    [
      `${import.meta.env.BASE_URL}textures/moon-hd.jpg`,
      `${import.meta.env.BASE_URL}textures/moon-height.jpg`,
      `${import.meta.env.BASE_URL}textures/mars-hd.jpg`,
      `${import.meta.env.BASE_URL}textures/mars-bump.jpg`,
      `${import.meta.env.BASE_URL}textures/earth.jpg`,
      `${import.meta.env.BASE_URL}textures/earth-clouds.png`,
    ]
  );

  // Group refs for smooth rotations
  const moonGroupRef = useRef<THREE.Group>(null);
  const marsGroupRef = useRef<THREE.Group>(null);
  const earthGroupRef = useRef<THREE.Group>(null);
  const cloudsRef = useRef<THREE.Mesh>(null);
  const starsGroupRef = useRef<THREE.Group>(null);

  // Opacity calculations for the 3 visual sequences & Earth
  // Visual Sequence 01: Moon (2.035 -> 2.065)
  let moonAlpha = 0;
  if (p >= TIMELINE_STAGES.EPILOGUE_P2_MOON_START && p <= TIMELINE_STAGES.EPILOGUE_P2_MOON_END) {
    if (p < TIMELINE_STAGES.EPILOGUE_P2_MOON_START + 0.007) {
      moonAlpha = (p - TIMELINE_STAGES.EPILOGUE_P2_MOON_START) / 0.007;
    } else if (p <= TIMELINE_STAGES.EPILOGUE_P2_MOON_END - 0.007) {
      moonAlpha = 1;
    } else {
      moonAlpha = (TIMELINE_STAGES.EPILOGUE_P2_MOON_END - p) / 0.007;
    }
  }

  // Visual Sequence 02: Mars (2.065 -> 2.095)
  let marsAlpha = 0;
  if (p >= TIMELINE_STAGES.EPILOGUE_P2_MARS_START && p <= TIMELINE_STAGES.EPILOGUE_P2_MARS_END) {
    if (p < TIMELINE_STAGES.EPILOGUE_P2_MARS_START + 0.007) {
      marsAlpha = (p - TIMELINE_STAGES.EPILOGUE_P2_MARS_START) / 0.007;
    } else if (p <= TIMELINE_STAGES.EPILOGUE_P2_MARS_END - 0.007) {
      marsAlpha = 1;
    } else {
      marsAlpha = (TIMELINE_STAGES.EPILOGUE_P2_MARS_END - p) / 0.007;
    }
  }

  // Visual Sequence 03: Stars & Kepler (2.095 -> 2.125)
  let starsAlpha = 0;
  if (p >= TIMELINE_STAGES.EPILOGUE_P2_STARS_START && p <= TIMELINE_STAGES.EPILOGUE_P2_STARS_END) {
    if (p < TIMELINE_STAGES.EPILOGUE_P2_STARS_START + 0.007) {
      starsAlpha = (p - TIMELINE_STAGES.EPILOGUE_P2_STARS_START) / 0.007;
    } else if (p <= TIMELINE_STAGES.EPILOGUE_P2_STARS_END - 0.007) {
      starsAlpha = 1;
    } else {
      starsAlpha = (TIMELINE_STAGES.EPILOGUE_P2_STARS_END - p) / 0.007;
    }
  }

  // Phase 3: Earth in Deep Space (2.125 -> 2.298)
  let earthAlpha = 0;
  if (p >= TIMELINE_STAGES.EPILOGUE_P3_EARTH_START && p <= TIMELINE_STAGES.EPILOGUE_BLACK_SOLID) {
    if (p < TIMELINE_STAGES.EPILOGUE_P3_EARTH_START + 0.012) {
      earthAlpha = (p - TIMELINE_STAGES.EPILOGUE_P3_EARTH_START) / 0.012;
    } else if (p <= TIMELINE_STAGES.EPILOGUE_BLACK_START) {
      earthAlpha = 1;
    } else {
      // Fade away Earth before final black screen
      earthAlpha = Math.max(0, 1 - (p - TIMELINE_STAGES.EPILOGUE_BLACK_START) / (TIMELINE_STAGES.EPILOGUE_BLACK_SOLID - TIMELINE_STAGES.EPILOGUE_BLACK_START));
    }
  }

  useFrame((_state, delta) => {
    if (!isStageActive) return;

    // Gentle micro-rotation for Earth
    if (earthGroupRef.current) {
      earthGroupRef.current.rotation.y += delta * 0.035;
    }
    // Clouds rotate slightly faster for realistic dynamic atmosphere
    if (cloudsRef.current) {
      cloudsRef.current.rotation.y += delta * 0.045;
    }
    // Gentle rotation for Moon & Mars
    if (moonGroupRef.current) {
      moonGroupRef.current.rotation.y += delta * 0.02;
    }
    if (marsGroupRef.current) {
      marsGroupRef.current.rotation.y += delta * 0.025;
    }
    if (starsGroupRef.current) {
      starsGroupRef.current.rotation.y += delta * 0.015;
    }
  });

  if (!isStageActive) return null;

  return (
    <group>
      {/* =====================================================================
          VISUAL SEQUENCE 01 — THE MOON (2.035 -> 2.065)
          ===================================================================== */}
      {moonAlpha > 0 && (
        <group position={[0.6, -0.1, 0]} scale={moonAlpha}>
          <group ref={moonGroupRef}>
            <mesh castShadow receiveShadow>
              <sphereGeometry args={[1.0, 64, 64]} />
              <meshStandardMaterial
                map={moonColor}
                bumpMap={moonHeight}
                bumpScale={0.03}
                roughness={0.92}
                metalness={0.05}
                transparent
                opacity={moonAlpha}
              />
            </mesh>
          </group>

          {/* Lunar Directional Sunlight */}
          <directionalLight position={[6, 4, 8]} intensity={3.0 * moonAlpha} color="#ffffff" />
          <ambientLight intensity={0.25 * moonAlpha} color="#1c2538" />

          {/* Symbolic 3D Recollections floating gracefully nearby */}
          {/* Apollo 11 Lunar Module (Miniature recollection) */}
          <group position={[-1.6, 0.45, 0.4]} scale={0.24 * moonAlpha} rotation={[0.2, 0.6, 0]}>
            <Suspense fallback={null}>
              <MiniLunarModule />
            </Suspense>
          </group>

          {/* Lunar Roving Vehicle (Miniature recollection) */}
          <group position={[-1.4, -0.65, 0.7]} scale={0.28 * moonAlpha} rotation={[0.1, -0.5, 0]}>
            <LrvHD />
          </group>

          {/* Surveyor 3 (Miniature recollection) */}
          <group position={[-0.8, -1.05, 0.5]} scale={0.22 * moonAlpha} rotation={[-0.2, 0.3, 0]}>
            <SurveyorHD />
          </group>
        </group>
      )}

      {/* =====================================================================
          VISUAL SEQUENCE 02 — MARS (2.065 -> 2.095)
          ===================================================================== */}
      {marsAlpha > 0 && (
        <group position={[-0.5, 0.05, 0]} scale={marsAlpha}>
          <group ref={marsGroupRef}>
            <mesh castShadow receiveShadow>
              <sphereGeometry args={[1.0, 64, 64]} />
              <meshStandardMaterial
                map={marsColor}
                bumpMap={marsBump}
                bumpScale={0.025}
                roughness={0.88}
                metalness={0.12}
                transparent
                opacity={marsAlpha}
              />
            </mesh>
          </group>

          {/* Warm Martian Directional Sunlight */}
          <directionalLight position={[-8, 4, 7]} intensity={3.2 * marsAlpha} color="#ffe2c4" />
          <ambientLight intensity={0.32 * marsAlpha} color="#2b1a16" />

          {/* Symbolic 3D Recollections floating nearby */}
          {/* Sojourner Rover (Miniature recollection) */}
          <group position={[1.45, 0.35, 0.6]} scale={0.32 * marsAlpha} rotation={[0.15, -0.7, 0]}>
            <SojournerHD />
          </group>

          {/* Spirit & Opportunity MER Rover (Miniature recollection) */}
          <group position={[1.35, -0.65, 0.8]} scale={0.26 * marsAlpha} rotation={[-0.1, 0.6, 0]}>
            <OpportunityModel />
          </group>
        </group>
      )}

      {/* =====================================================================
          VISUAL SEQUENCE 03 — THE STARS & KEPLER (2.095 -> 2.125)
          ===================================================================== */}
      {starsAlpha > 0 && (
        <group position={[0, 0, 0]} scale={starsAlpha}>
          {/* Kepler Spacecraft floating in deep space */}
          <group ref={starsGroupRef} position={[0.2, 0.1, 0]} scale={0.75 * starsAlpha}>
            <Suspense fallback={null}>
              <MiniKeplerModel />
            </Suspense>
          </group>

          {/* Distant Exoplanet Silhouettes */}
          <group position={[-2.4, 0.8, -3.2]} scale={0.45 * starsAlpha}>
            <mesh>
              <sphereGeometry args={[0.8, 32, 32]} />
              <meshStandardMaterial color="#08101e" roughness={0.7} metalness={0.3} />
            </mesh>
            {/* Exoplanet Atmospheric Rim Glow */}
            <mesh scale={1.04}>
              <sphereGeometry args={[0.8, 32, 32]} />
              <meshBasicMaterial
                color="#4a7eb8"
                transparent
                opacity={0.35 * starsAlpha}
                blending={THREE.AdditiveBlending}
                side={THREE.BackSide}
              />
            </mesh>
          </group>

          <group position={[2.8, -1.1, -4.5]} scale={0.55 * starsAlpha}>
            <mesh>
              <sphereGeometry args={[0.95, 32, 32]} />
              <meshStandardMaterial color="#1a1410" roughness={0.8} metalness={0.2} />
            </mesh>
            <mesh scale={1.03}>
              <sphereGeometry args={[0.95, 32, 32]} />
              <meshBasicMaterial
                color="#b88450"
                transparent
                opacity={0.3 * starsAlpha}
                blending={THREE.AdditiveBlending}
                side={THREE.BackSide}
              />
            </mesh>
          </group>

          <directionalLight position={[10, 8, 12]} intensity={2.8 * starsAlpha} color="#fffaf0" />
          <ambientLight intensity={0.4 * starsAlpha} color="#182238" />
        </group>
      )}

      {/* =====================================================================
          PHASE 3 — THE FINAL REFLECTION: EARTH IN DEEP SPACE (2.125 -> 2.298)
          ===================================================================== */}
      {earthAlpha > 0 && (
        <group position={[0.12, 0.04, 0]} scale={earthAlpha}>
          {/* The Earth Globe with Photorealistic NASA Blue Marble Texture */}
          <group ref={earthGroupRef}>
            <mesh castShadow receiveShadow>
              <sphereGeometry args={[0.58, 64, 64]} />
              <meshStandardMaterial
                map={earthColor}
                roughness={0.7}
                metalness={0.08}
                transparent
                opacity={earthAlpha}
              />
            </mesh>

            {/* Dynamic Clouds Sphere (Smooth semi-transparent cloud patterns) */}
            <mesh ref={cloudsRef} scale={1.012}>
              <sphereGeometry args={[0.58, 64, 64]} />
              <meshStandardMaterial
                map={earthClouds}
                transparent
                opacity={0.6 * earthAlpha}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>

            {/* Atmospheric Blue Halo Glow (Very soft, faint limb glow) */}
            <mesh scale={1.025}>
              <sphereGeometry args={[0.58, 48, 48]} />
              <meshBasicMaterial
                color="#4a88e8"
                transparent
                opacity={0.10 * earthAlpha}
                blending={THREE.AdditiveBlending}
                side={THREE.BackSide}
              />
            </mesh>
          </group>

          {/* Directional Sunlight illuminating Earth's crescent/day-side */}
          <directionalLight
            position={[10, 4, 9]}
            intensity={3.4 * earthAlpha}
            color="#ffffff"
            castShadow
          />

          {/* Gentle Deep-Space Ambient Starlight */}
          <ambientLight intensity={0.35 * earthAlpha} color="#162238" />
        </group>
      )}
    </group>
  );
}

/** Mini Apollo 11 Lunar Module Loader for symbolic recollection */
function MiniLunarModule() {
  const gltf = useManagedGLTF(`${import.meta.env.BASE_URL}models/lunar-module.glb`);
  const sceneClone = useMemo(() => {
    const root = gltf.scene.clone(true);
    const box = new THREE.Box3().setFromObject(root);
    const center = new THREE.Vector3();
    box.getCenter(center);
    root.position.sub(center);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z);
    root.scale.setScalar(2.0 / (maxDim || 1));
    return root;
  }, [gltf]);

  return <primitive object={sceneClone} />;
}

/** Mini Kepler Model Loader for symbolic recollection */
function MiniKeplerModel() {
  const gltf = useManagedGLTF(`${import.meta.env.BASE_URL}models/kepler.glb`);
  const sceneClone = useMemo(() => {
    const root = gltf.scene.clone(true);
    const box = new THREE.Box3().setFromObject(root);
    const center = new THREE.Vector3();
    box.getCenter(center);
    root.position.sub(center);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z);
    root.scale.setScalar(2.4 / (maxDim || 1));
    root.rotation.set(0.12, -0.4, 0.05);
    return root;
  }, [gltf]);

  return <primitive object={sceneClone} />;
}
