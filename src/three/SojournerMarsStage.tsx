import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import { useManagedGLTF } from '../lib/threeAssetManager';
import { SojournerHD } from './machines';
import { MarsLandingEnvironment } from './MarsLandingEnvironment';
import { TIMELINE_STAGES } from '../data/cinematicData';

interface SojournerMarsStageProps {
  progress: number;
}

/**
 * Historic Martian landmark rocks at Ares Vallis landing clearing
 */
function AresVallisLandmarks() {
  return (
    <group>
      {/* Historic "Yogi" Rock near Sojourner's exploration area */}
      <mesh position={[-1.2, 0.22, 0.25]} rotation={[0.2, 0.6, -0.1]} scale={[0.42, 0.34, 0.38]} castShadow receiveShadow>
        <dodecahedronGeometry args={[1, 1]} />
        <meshStandardMaterial color="#5e2814" roughness={0.96} flatShading />
      </mesh>

      {/* Historic "Barnacle Bill" Rock */}
      <mesh position={[1.35, 0.16, -0.7]} rotation={[-0.1, 0.3, 0.2]} scale={[0.32, 0.26, 0.3]} castShadow receiveShadow>
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#552210" roughness={0.96} flatShading />
      </mesh>
    </group>
  );
}

/**
 * Mars Pathfinder Lander Base Station
 * Models the tetrahedral lander with unfolded solar petals, deflated Vectran airbags,
 * IMP (Imager for Mars Pathfinder) camera mast, and the rear deployment ramp inclined at ~20°.
 */
function PathfinderLander({ unfoldProgress, rampProgress }: { unfoldProgress: number; rampProgress: number }) {
  // Triangular side petals unfold from upright (stowed) to resting flat on the Martian soil
  const petalAngle = THREE.MathUtils.lerp(1.25, 0.0, unfoldProgress);
  // Airbag deflation scale
  const airbagSag = THREE.MathUtils.lerp(1.0, 0.32, unfoldProgress);

  return (
    <group position={[0, 0, -2.4]}>
      {/* Central Triangular Base Plate */}
      <mesh position={[0, 0.08, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[0.95, 1.05, 0.14, 3]} />
        <meshStandardMaterial color="#d4b46a" metalness={0.4} roughness={0.5} />
      </mesh>

      {/* Central Electronics Module & Battery Deck */}
      <mesh position={[0, 0.24, 0]} receiveShadow castShadow>
        <boxGeometry args={[0.7, 0.2, 0.6]} />
        <meshStandardMaterial color="#b8860b" metalness={0.65} roughness={0.35} />
      </mesh>

      {/* IMP (Imager for Mars Pathfinder) Twin-Stereo Camera Mast */}
      <group position={[0.15, 0.32, -0.1]}>
        <mesh position={[0, 0.45, 0]} castShadow>
          <cylinderGeometry args={[0.022, 0.022, 0.9, 12]} />
          <meshStandardMaterial color="#silver" metalness={0.8} roughness={0.25} />
        </mesh>
        {/* Stereo Camera Housing */}
        <group position={[0, 0.92, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.18, 0.08, 0.09]} />
            <meshStandardMaterial color="#333333" metalness={0.5} roughness={0.5} />
          </mesh>
          <mesh position={[-0.06, 0, 0.05]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.03, 16]} />
            <meshStandardMaterial color="#111111" metalness={0.9} roughness={0.1} />
          </mesh>
          <mesh position={[0.06, 0, 0.05]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.03, 16]} />
            <meshStandardMaterial color="#111111" metalness={0.9} roughness={0.1} />
          </mesh>
        </group>
        {/* High Gain Antenna Dish */}
        <group position={[-0.35, 0.3, 0.1]} rotation={[0.4, 0.6, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.22, 0.08, 0.06, 24]} />
            <meshStandardMaterial color="#e0e0e0" metalness={0.7} roughness={0.3} />
          </mesh>
        </group>
      </group>

      {/* Three Unfolding Triangular Petals with Solar Cell Arrays */}
      {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((angle, i) => (
        <group key={i} rotation={[0, angle, 0]}>
          <group position={[0, 0.06, 0.88]} rotation={[petalAngle, 0, 0]}>
            <mesh position={[0, 0, 0.55]} receiveShadow castShadow>
              <boxGeometry args={[1.05, 0.04, 1.1]} />
              <meshStandardMaterial color="#1a2542" metalness={0.7} roughness={0.25} />
            </mesh>
            {/* Solar panel grid lines */}
            <mesh position={[0, 0.022, 0.55]} receiveShadow>
              <planeGeometry args={[0.98, 1.02]} />
              <meshStandardMaterial color="#152038" roughness={0.2} metalness={0.8} />
            </mesh>

            {/* Deflated Vectran Airbag Lobes bunched around petal perimeter */}
            <group position={[0, 0.05, 1.15]} scale={[1, airbagSag, 1]}>
              <mesh castShadow receiveShadow>
                <sphereGeometry args={[0.34, 16, 12]} />
                <meshStandardMaterial color="#d8cdb8" roughness={0.95} />
              </mesh>
              <mesh position={[-0.38, -0.05, -0.1]} castShadow receiveShadow>
                <sphereGeometry args={[0.28, 14, 10]} />
                <meshStandardMaterial color="#c8bea8" roughness={0.95} />
              </mesh>
              <mesh position={[0.38, -0.05, -0.1]} castShadow receiveShadow>
                <sphereGeometry args={[0.28, 14, 10]} />
                <meshStandardMaterial color="#c8bea8" roughness={0.95} />
              </mesh>
            </group>
          </group>
        </group>
      ))}

      {/* REAR DEPLOYMENT RAMP: Inclined at ~20 degrees relative to surface */}
      {/* Extends from the forward-facing petal down to the Martian regolith */}
      <group position={[0, 0.24, 1.45]} rotation={[0.25 * (1 - rampProgress), 0, 0]}>
        <mesh position={[0, -0.12, 0.38]} rotation={[-0.32, 0, 0]} receiveShadow castShadow>
          <boxGeometry args={[0.62, 0.02, 0.78]} />
          <meshStandardMaterial color="#555555" metalness={0.65} roughness={0.4} />
        </mesh>
        {/* Twin guide rails */}
        <mesh position={[-0.29, -0.10, 0.38]} rotation={[-0.32, 0, 0]} castShadow>
          <boxGeometry args={[0.035, 0.04, 0.78]} />
          <meshStandardMaterial color="#d4b46a" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[0.29, -0.10, 0.38]} rotation={[-0.32, 0, 0]} castShadow>
          <boxGeometry args={[0.035, 0.04, 0.78]} />
          <meshStandardMaterial color="#d4b46a" metalness={0.5} roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Calculates the dynamic ground clearance height (Y position of airbag center)
 * needed to prevent any point of the rotated 24-lobe airbag assembly from sinking into the terrain.
 *
 * Native unrotated bounding box extends down to Y = -1.42m.
 * When rotated along pitch (rotX) and roll (rotZ), outer lobes extend down up to ~2.04m.
 * This function guarantees a consistent safety clearance above the Martian regolith (Y_terrain = 0.00).
 */
function getAirbagGroundOffset(rotX: number, rotZ: number = 0): number {
  const normX = ((rotX % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  const sinX = Math.abs(Math.sin(normX));
  const cosX = Math.cos(normX);
  // Pitch profile derived from the 24-lobe geometry bounding box
  const pitchOffset = 1.44 + 0.62 * sinX + 0.20 * Math.max(0, -cosX);
  const rollOffset = 0.55 * Math.abs(Math.sin(rotZ));
  return pitchOffset + rollOffset;
}

/**
 * NASA Pathfinder Airbags (24-Lobe Vectran Fabric Impact Attenuation System)
 * Native 3D model loading from '/models/pathfinder_airbags.glb' with 4K Vectran fabric texture,
 * retention seam straps, and authentic NASA identification stencils.
 *
 * Surrounds and protects Mars Pathfinder during atmospheric descent and the ~15 damping bounces.
 */
function PathfinderAirbags({
  bounceY,
  bounceX,
  bounceZ,
  rotX,
  rotZ,
  opacity = 1.0,
}: {
  bounceY: number;
  bounceX: number;
  bounceZ: number;
  rotX: number;
  rotZ: number;
  opacity?: number;
}) {
  const BASE = import.meta.env.BASE_URL;
  const { scene } = useManagedGLTF(`${BASE}models/pathfinder_airbags.glb`);
  const [diffuseTex, normalTex] = useTexture([
    `${BASE}textures/pathfinder_airbag_lobe_4k.jpg`,
    `${BASE}textures/pathfinder_airbag_normal.jpg`,
  ]);

  const clonedScene = useMemo(() => {
    const clone = scene.clone(true);
    diffuseTex.wrapS = diffuseTex.wrapT = THREE.RepeatWrapping;
    diffuseTex.colorSpace = THREE.SRGBColorSpace;
    normalTex.wrapS = normalTex.wrapT = THREE.RepeatWrapping;

    const vectranMat = new THREE.MeshStandardMaterial({
      map: diffuseTex,
      normalMap: normalTex,
      roughness: 0.88,
      metalness: 0.04,
      transparent: true,
      opacity: 1.0,
    });

    const strapMat = new THREE.MeshStandardMaterial({
      color: 0x1f1f1f,
      roughness: 0.75,
      metalness: 0.2,
      transparent: true,
      opacity: 1.0,
    });

    const landerGoldMat = new THREE.MeshStandardMaterial({
      color: 0xd4b46a,
      metalness: 0.5,
      roughness: 0.4,
      transparent: true,
      opacity: 1.0,
    });

    const landerDarkMat = new THREE.MeshStandardMaterial({
      color: 0x1a2542,
      metalness: 0.7,
      roughness: 0.25,
      transparent: true,
      opacity: 1.0,
    });

    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        const matName = Array.isArray(mesh.material) ? mesh.material[0]?.name : mesh.material?.name;
        if (mesh.name.includes('Airbag') || matName === 'VectranFabric') {
          mesh.material = vectranMat.clone();
        } else if (matName === 'KevlarStrap') {
          mesh.material = strapMat.clone();
        } else if (matName === 'LanderGoldFoil') {
          mesh.material = landerGoldMat.clone();
        } else if (matName === 'SolarPanelDark') {
          mesh.material = landerDarkMat.clone();
        }
      }
    });
    return clone;
  }, [scene, diffuseTex, normalTex]);

  // Update opacity dynamically across all mesh materials when fading out
  useFrame(() => {
    clonedScene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (mat) {
          mat.transparent = opacity < 0.999;
          mat.opacity = opacity;
        }
      }
    });
  });

  return (
    <primitive
      object={clonedScene}
      position={[bounceX, bounceY, bounceZ]}
      rotation={[rotX, 0, rotZ]}
      scale={1.0}
    />
  );
}

// Model loaded on-demand when SojournerMarsStage mounts
useTexture.preload([
  `${import.meta.env.BASE_URL}textures/pathfinder_airbag_lobe_4k.jpg`,
  `${import.meta.env.BASE_URL}textures/pathfinder_airbag_normal.jpg`,
]);

/**
 * SojournerMarsStage Component
 * Integrates:
 * 1. Ares Vallis Martian floodplain environment.
 * 2. Pathfinder airbag bouncing landing reconstruction.
 * 3. Airbags deflating & lander petals opening.
 * 4. Sojourner rolling down the ~20° rear ramp onto Mars.
 * 5. Stationary rover for the 11-stage camera orbit & storytelling.
 */
export function SojournerMarsStage({ progress }: SojournerMarsStageProps) {
  const p = progress;
  const isVisible =
    p >= TIMELINE_STAGES.SOJOURNER_TRANSITION_BLACK_SOLID &&
    p <= TIMELINE_STAGES.SOJOURNER_EXIT_BLACK_SOLID;

  const sunLightRef = useRef<THREE.DirectionalLight>(null);
  const ambientLightRef = useRef<THREE.AmbientLight>(null);
  const stageGroupRef = useRef<THREE.Group>(null);
  const roverGroupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (!stageGroupRef.current) return;

    // Smooth entrance fade-in from pure black
    const fadeIn = THREE.MathUtils.clamp((p - TIMELINE_STAGES.SOJOURNER_LANDING_START) / 0.008, 0, 1);
    // Smooth exit fade-out into complete darkness
    const fadeOut =
      p > TIMELINE_STAGES.SOJOURNER_EXIT_BLACK_START
        ? Math.max(
            0,
            1 -
              (p - TIMELINE_STAGES.SOJOURNER_EXIT_BLACK_START) /
                (TIMELINE_STAGES.SOJOURNER_EXIT_BLACK_SOLID - TIMELINE_STAGES.SOJOURNER_EXIT_BLACK_START)
          )
        : 1;
    const sceneAlpha = fadeIn * fadeOut;

    // Adjust scene lighting for harsh Martian sunlight with dusty atmosphere
    if (sunLightRef.current) {
      sunLightRef.current.intensity = 3.4 * sceneAlpha;
    }
    if (ambientLightRef.current) {
      ambientLightRef.current.intensity = 0.45 * sceneAlpha;
    }

    // Completely hide stage group once sceneAlpha reaches zero to prevent ghosting
    if (stageGroupRef.current) {
      stageGroupRef.current.visible = sceneAlpha > 0.001;
    }

    // -------------------------------------------------------------------------
    // SOJOURNER ROVER TRAJECTORY
    // Stowed on lander petal -> Prepares -> Rolls down 20° ramp -> Rests on terrain
    // Local +X is front of rover -> rotY = -Math.PI / 2 faces world +Z (forward)
    // Wheel bottoms sit at G = -0.60 local, so roverY = 0.60 places wheels exactly on ground
    // -------------------------------------------------------------------------
    let roverX = 0;
    let roverY = 0.60;
    let roverZ = 0.85;
    let roverRotX = 0;
    let roverRotY = -Math.PI / 2;
    let roverRotZ = 0;

    if (p < TIMELINE_STAGES.SOJOURNER_DEPLOY_STAGE1_END) {
      // Scroll Stage 01: Stowed in deployment position on lander petal
      roverX = 0;
      roverY = 0.84;
      roverZ = -1.5;
      roverRotX = 0;
      roverRotY = -Math.PI / 2;
    } else if (p < TIMELINE_STAGES.SOJOURNER_DEPLOY_STAGE2_END) {
      // Scroll Stage 02: Preparing to explore - standing to full height, ramp aligned
      const t = (p - TIMELINE_STAGES.SOJOURNER_DEPLOY_STAGE1_END) /
        (TIMELINE_STAGES.SOJOURNER_DEPLOY_STAGE2_END - TIMELINE_STAGES.SOJOURNER_DEPLOY_STAGE1_END);
      roverX = 0;
      roverY = THREE.MathUtils.lerp(0.84, 0.82, t);
      roverZ = THREE.MathUtils.lerp(-1.5, -0.95, t);
      roverRotX = THREE.MathUtils.lerp(0, 0.32, t); // front wheels tilting down 20-degree ramp
      roverRotY = -Math.PI / 2;
    } else if (p < TIMELINE_STAGES.SOJOURNER_DEPLOY_STAGE3_END) {
      // Scroll Stage 03: The first ride - rolling down the rear ramp onto Martian soil
      const t = (p - TIMELINE_STAGES.SOJOURNER_DEPLOY_STAGE2_END) /
        (TIMELINE_STAGES.SOJOURNER_DEPLOY_STAGE3_END - TIMELINE_STAGES.SOJOURNER_DEPLOY_STAGE2_END);
      const easeT = THREE.MathUtils.smoothstep(t, 0, 1);
      roverX = 0;
      // Rolls down the incline from petal to surface
      roverY = THREE.MathUtils.lerp(0.82, 0.60, easeT);
      roverZ = THREE.MathUtils.lerp(-0.95, -0.20, easeT);
      // Flattens out as wheels make contact with the soil
      roverRotX = THREE.MathUtils.lerp(0.32, 0.0, easeT);
      roverRotY = -Math.PI / 2;
    } else if (p < TIMELINE_STAGES.SOJOURNER_DEPLOY_STAGE4_END) {
      // Scroll Stage 04: Rolls forward into position and rests on Martian terrain
      const t = (p - TIMELINE_STAGES.SOJOURNER_DEPLOY_STAGE3_END) /
        (TIMELINE_STAGES.SOJOURNER_DEPLOY_STAGE4_END - TIMELINE_STAGES.SOJOURNER_DEPLOY_STAGE3_END);
      const easeT = THREE.MathUtils.smoothstep(t, 0, 1);
      roverX = 0;
      roverY = 0.60;
      roverZ = THREE.MathUtils.lerp(-0.20, 0.85, easeT);
      roverRotX = 0.0;
      roverRotY = -Math.PI / 2;
    } else {
      // Stationed proudly on Ares Vallis surface for the camera orbit & storytelling!
      roverX = 0;
      roverY = 0.60;
      roverZ = 0.85;
      roverRotX = 0.0;
      roverRotY = -Math.PI / 2;
    }

    if (roverGroupRef.current) {
      roverGroupRef.current.position.set(roverX, roverY, roverZ);
      roverGroupRef.current.rotation.set(roverRotX, roverRotY, roverRotZ);
    }
  });

  if (!isVisible) return null;

  // -------------------------------------------------------------------------
  // PATHFINDER AIRBAG BOUNCING & SETTLING TRAJECTORY
  // Strictly maintains 1.0 scale (NO shrinking or distortion)
  // Dynamic ground clearance offset guarantees Y_bottom >= 0.00 at all angles
  // 1. Atmospheric descent from sky (1.154 -> 1.158)
  // 2. First impact and rebound arc (~3.4m height) (1.158 -> 1.164)
  // 3. Second impact and rebound arc (~1.55m height) (1.164 -> 1.169)
  // 4. Succession of diminishing damping bounces (1.169 -> 1.174)
  // 5. Stable resting position on Mars terrain at [0, 1.48, -2.4] (1.174 -> 1.178)
  // 6. Smooth fade-out (opacity 1.0 -> 0.0) revealing resting lander (1.178 -> 1.182)
  // -------------------------------------------------------------------------
  const showAirbag = p < 1.182;
  let bounceX = 0;
  let bounceY = 1.48;
  let bounceZ = -2.4;
  let bounceRotX = 0;
  let bounceRotZ = 0;
  let airbagOpacity = 1.0;

  if (p < 1.158) {
    // 1. Initial Descent from sky
    const t = THREE.MathUtils.clamp((p - 1.154) / (1.158 - 1.154), 0, 1);
    bounceRotX = t * 1.5;
    bounceRotZ = Math.sin(t * Math.PI) * 0.15;
    const groundY = getAirbagGroundOffset(bounceRotX, bounceRotZ);
    bounceY = THREE.MathUtils.lerp(14.0, groundY, t * t);
    bounceX = THREE.MathUtils.lerp(-2.2, -0.8, t);
    bounceZ = THREE.MathUtils.lerp(-6.0, -3.4, t);
    airbagOpacity = 1.0;
  } else if (p < 1.164) {
    // 2. First Impact & Controlled Rebound Arc (stays beautifully centered in camera frame)
    const t = (p - 1.158) / (1.164 - 1.158);
    const arc = Math.sin(t * Math.PI);
    bounceRotX = 1.5 + t * (Math.PI * 2);
    bounceRotZ = Math.sin(t * Math.PI) * 0.18;
    const groundY = getAirbagGroundOffset(bounceRotX, bounceRotZ);
    bounceY = groundY + arc * 2.1;
    bounceX = THREE.MathUtils.lerp(-0.8, 0.35, t);
    bounceZ = THREE.MathUtils.lerp(-3.4, -2.7, t);
    airbagOpacity = 1.0;
  } else if (p < 1.169) {
    // 3. Second Impact & Medium Rebound Arc
    const t = (p - 1.164) / (1.169 - 1.164);
    const arc = Math.sin(t * Math.PI);
    bounceRotX = 1.5 + Math.PI * 2 + t * (Math.PI * 1.5);
    bounceRotZ = Math.sin(t * Math.PI) * 0.10;
    const groundY = getAirbagGroundOffset(bounceRotX, bounceRotZ);
    bounceY = groundY + arc * 1.05;
    bounceX = THREE.MathUtils.lerp(0.35, 0.12, t);
    bounceZ = THREE.MathUtils.lerp(-2.7, -2.46, t);
    airbagOpacity = 1.0;
  } else if (p < 1.174) {
    // 4. Succession of Diminishing Damping Bounces
    const t = (p - 1.169) / (1.174 - 1.169);
    const envelope = Math.pow(1 - t, 1.7);
    const hop = Math.abs(Math.sin(t * Math.PI * 4.0)) * 0.65 * envelope;
    const startRot = 1.5 + Math.PI * 3.5;
    bounceRotX = THREE.MathUtils.lerp(startRot, Math.PI * 4, THREE.MathUtils.smoothstep(t, 0, 1));
    bounceRotZ = Math.sin(t * Math.PI * 3) * 0.08 * envelope;
    const groundY = getAirbagGroundOffset(bounceRotX, bounceRotZ);
    bounceY = groundY + hop;
    bounceX = THREE.MathUtils.lerp(0.12, 0.0, t);
    bounceZ = THREE.MathUtils.lerp(-2.46, -2.40, t);
    airbagOpacity = 1.0;
  } else if (p < 1.178) {
    // 5. Stable Resting Position on Martian Terrain
    bounceX = 0.0;
    bounceY = getAirbagGroundOffset(0, 0); // ~1.48m
    bounceZ = -2.40;
    bounceRotX = 0.0;
    bounceRotZ = 0.0;
    airbagOpacity = 1.0;
  } else if (p < 1.182) {
    // 6. Smooth Fade Out to Reveal the Resting Lander (Proportions preserved, strictly NO shrinking)
    const t = (p - 1.178) / (1.182 - 1.178);
    bounceX = 0.0;
    bounceY = getAirbagGroundOffset(0, 0);
    bounceZ = -2.40;
    bounceRotX = 0.0;
    bounceRotZ = 0.0;
    airbagOpacity = Math.max(0, 1.0 - t);
  } else {
    airbagOpacity = 0.0;
  }

  // Lander Petal Unfold & Ramp Progress
  const unfoldProgress = THREE.MathUtils.clamp(
    (p - 1.180) / (1.188 - 1.180),
    0,
    1
  );
  const rampProgress = THREE.MathUtils.clamp(
    (p - TIMELINE_STAGES.SOJOURNER_DEPLOY_STAGE1_END) /
      (TIMELINE_STAGES.SOJOURNER_DEPLOY_STAGE2_END - TIMELINE_STAGES.SOJOURNER_DEPLOY_STAGE1_END),
    0,
    1
  );

  return (
    <group ref={stageGroupRef} position={[0, 0, 0]}>
      {/* Directional sunlight simulating warm, atmospheric Martian afternoon at Ares Vallis */}
      <directionalLight
        ref={sunLightRef}
        position={[18, 16, 12]}
        intensity={3.4}
        color="#ffecd6"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={0.5}
        shadow-camera-far={70}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
        shadow-bias={-0.0004}
      />

      {/* Warm Martian atmospheric ambient fill light */}
      <ambientLight ref={ambientLightRef} intensity={0.45} color="#5a2414" />

      {/* Official High-Resolution Mars Surface Terrain */}
      <MarsLandingEnvironment seed={1997} />

      {/* Historic Ares Vallis Landmark Rocks ("Yogi" & "Barnacle Bill") */}
      <AresVallisLandmarks />

      {/* Official Thomas Flynn NASA Pathfinder Airbags (Visible during bounce landing reconstruction) */}
      {showAirbag && (
        <PathfinderAirbags
          bounceY={bounceY}
          bounceX={bounceX}
          bounceZ={bounceZ}
          rotX={bounceRotX}
          rotZ={bounceRotZ}
          opacity={airbagOpacity}
        />
      )}

      {/* Mars Pathfinder Lander Base Station */}
      {p >= 1.178 && (
        <PathfinderLander unfoldProgress={unfoldProgress} rampProgress={rampProgress} />
      )}

      {/* Sojourner Rover (Visible after lander begins opening) */}
      {p >= 1.186 && (
        <group ref={roverGroupRef} position={[0, 0.22, 0.85]}>
          <SojournerHD />
        </group>
      )}
    </group>
  );
}
