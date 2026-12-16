import { Suspense, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useGLTF, useTexture } from '@react-three/drei';
import { rng } from './noise';
import { MarsLandingEnvironment } from './MarsLandingEnvironment';
import { TIMELINE_STAGES } from '../data/cinematicData';
import { MODELS } from './models';
import { useAdaptiveQuality } from '../lib/useAdaptiveQuality';

interface SpiritOpportunityStageProps {
  progress: number;
}

const OpportunityFallback = MODELS['opportunity'];

/**
 * MerRoverModel: Renders NASA's official 3D model of the Mars Exploration Rover (opportunity.glb),
 * scaled and ground-aligned, with smooth fallback to procedural MER model.
 */
function MerRoverGltf({ scale = 1 }: { scale?: number }) {
  const { tier } = useAdaptiveQuality();
  const modelFile = tier === 'low' ? 'models/opportunity-hf.glb' : 'models/opportunity.glb';
  const gltf = useGLTF(`${import.meta.env.BASE_URL}${modelFile}`);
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
            s.envMapIntensity = 0.9;
            if (/foil|gold|mli/i.test(s.name)) {
              s.metalness = 0.95;
              s.roughness = 0.28;
            } else if (s.metalness === 0) {
              s.metalness = 0.25;
              s.roughness = 0.62;
            }
          }
        });
      }
    });

    const box = new THREE.Box3().setFromObject(root);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z);
    const sc = 2.6 / (maxDim || 1);
    root.scale.setScalar(sc * scale);

    const center = new THREE.Vector3();
    box.getCenter(center);
    center.multiplyScalar(sc * scale);
    root.position.sub(center);

    const groundBox = new THREE.Box3().setFromObject(root);
    root.position.y -= groundBox.min.y;
    return root;
  }, [gltf.scene, scale]);

  return <primitive object={sceneClone} />;
}

export function MerRoverInstance({ scale = 1 }: { scale?: number }) {
  return (
    <Suspense fallback={<OpportunityFallback />}>
      <MerRoverGltf scale={scale} />
    </Suspense>
  );
}

/**
 * Hematite spherules ("blueberries") on the Meridiani Planum sulfate plain
 */
function MeridianiBlueberries() {
  const blueberries = useMemo(() => {
    const r = rng(20040124);
    return Array.from({ length: 90 }, () => {
      const a = r() * Math.PI * 2;
      const d = 1.2 + r() * 18;
      const s = 0.045 + r() * 0.04;
      return {
        p: [Math.cos(a) * d, s * 0.8, Math.sin(a) * d] as [number, number, number],
        s,
      };
    });
  }, []);

  return (
    <group>
      {blueberries.map((b, i) => (
        <mesh key={i} position={b.p} scale={[b.s, b.s, b.s]} castShadow receiveShadow>
          <sphereGeometry args={[1, 10, 8]} />
          <meshStandardMaterial color="#2d323b" roughness={0.35} metalness={0.65} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Calculates dynamic ground clearance height (Y position of airbag center)
 * needed to guarantee that NO part of the rotated 24-lobe airbag assembly penetrates the Martian soil.
 */
function getMerAirbagGroundOffset(rotX: number, rotZ: number = 0, scale: number = 1.22): number {
  const normX = ((rotX % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
  const sinX = Math.abs(Math.sin(normX));
  const cosX = Math.cos(normX);
  const pitchOffset = 1.44 + 0.62 * sinX + 0.20 * Math.max(0, -cosX);
  const rollOffset = 0.55 * Math.abs(Math.sin(rotZ));
  return (pitchOffset + rollOffset) * scale;
}

/**
 * Mars Exploration Rover 24-Lobe Vectran Airbag System (Descent & Bouncing Stages)
 * Built with native 3D geometry from '/models/pathfinder_airbags.glb' and 4K Vectran fabric texture.
 * Scaled to 1.22 to authentically enclose the larger MER spacecraft structure.
 */
function MerAirbags({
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
  const { scene } = useGLTF(`${BASE}models/pathfinder_airbags.glb`);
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
      scale={1.22}
    />
  );
}

/**
 * Stage 03 — Airbag Deflation Component
 * Animates the Vectran airbags deflating, venting gas, collapsing vertically,
 * and visibly separating and moving outwards towards the sides away from the central lander.
 */
function MerDeflatingAirbags({
  deflateProgress,
  position = [0, 0, -3.1],
}: {
  deflateProgress: number;
  position?: [number, number, number];
}) {
  const t = THREE.MathUtils.clamp(deflateProgress, 0, 1);
  const BASE = import.meta.env.BASE_URL;
  const [diffuseTex, normalTex] = useTexture([
    `${BASE}textures/pathfinder_airbag_lobe_4k.jpg`,
    `${BASE}textures/pathfinder_airbag_normal.jpg`,
  ]);

  const mat = useMemo(() => {
    diffuseTex.wrapS = diffuseTex.wrapT = THREE.RepeatWrapping;
    diffuseTex.colorSpace = THREE.SRGBColorSpace;
    normalTex.wrapS = normalTex.wrapT = THREE.RepeatWrapping;
    return new THREE.MeshStandardMaterial({
      map: diffuseTex,
      normalMap: normalTex,
      roughness: 0.9,
      metalness: 0.05,
      transparent: true,
      opacity: 1.0,
    });
  }, [diffuseTex, normalTex]);

  // Outward parting distance, vertical sag/collapse, and lateral spreading
  const radialDist = THREE.MathUtils.lerp(0.95, 2.35, THREE.MathUtils.smoothstep(t, 0, 1));
  const scaleY = THREE.MathUtils.lerp(1.0, 0.18, t);
  const scaleXZ = THREE.MathUtils.lerp(1.0, 1.45, t);
  const tiltOutward = THREE.MathUtils.lerp(0.0, 0.42, t);
  const currentOpacity = THREE.MathUtils.clamp(1 - (t - 0.35) / 0.65, 0, 1);

  useFrame(() => {
    if (mat) {
      mat.opacity = currentOpacity;
      mat.transparent = currentOpacity < 0.999;
    }
  });

  if (currentOpacity <= 0.001) return null;

  return (
    <group position={position}>
      {/* Three outward collapsing airbag lobe groups aligned with the 3 lander sides */}
      {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((angle, i) => (
        <group key={i} rotation={[0, angle, 0]}>
          <group
            position={[0, 0.45 * scaleY, radialDist]}
            rotation={[tiltOutward, 0, 0]}
            scale={[scaleXZ, scaleY, scaleXZ]}
          >
            {/* Clustered Vectran lobes deflating outwards */}
            <mesh material={mat} castShadow receiveShadow>
              <sphereGeometry args={[0.62, 18, 14]} />
            </mesh>
            <mesh position={[-0.55, -0.05, -0.15]} material={mat} castShadow receiveShadow>
              <sphereGeometry args={[0.52, 16, 12]} />
            </mesh>
            <mesh position={[0.55, -0.05, -0.15]} material={mat} castShadow receiveShadow>
              <sphereGeometry args={[0.52, 16, 12]} />
            </mesh>
            <mesh position={[0, 0.38, -0.2]} material={mat} castShadow receiveShadow>
              <sphereGeometry args={[0.48, 16, 12]} />
            </mesh>
            <mesh position={[-0.35, 0.25, 0.2]} material={mat} castShadow receiveShadow>
              <sphereGeometry args={[0.44, 14, 10]} />
            </mesh>
            <mesh position={[0.35, 0.25, 0.2]} material={mat} castShadow receiveShadow>
              <sphereGeometry args={[0.44, 14, 10]} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}

/**
 * Mars Exploration Rover Lander Platform (Stage 04: Petals Open & Egress Ramp)
 * Faithful reconstruction of the MER landing base with central gold MLI electronics deck,
 * 3 unfolding triangular solar petals with perimeter deflated Vectran bladders,
 * and the forward egress deployment ramp.
 */
function MerLanderPlatform({
  unfoldProgress,
  rampProgress,
  position = [0, 0, -3.1],
}: {
  unfoldProgress: number;
  rampProgress: number;
  position?: [number, number, number];
}) {
  // Triangular side petals unfold from upright (stowed) to resting flat on the Martian soil
  const petalAngle = THREE.MathUtils.lerp(1.25, 0.0, unfoldProgress);
  // Airbag sag on petal perimeter
  const airbagSag = THREE.MathUtils.lerp(1.0, 0.35, unfoldProgress);

  return (
    <group position={position}>
      {/* Central Triangular Base Plate */}
      <mesh position={[0, 0.10, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[1.35, 1.48, 0.18, 3]} />
        <meshStandardMaterial color="#d4b46a" metalness={0.5} roughness={0.4} />
      </mesh>

      {/* Central Electronics Module & Stowage Deck */}
      <mesh position={[0, 0.22, 0]} receiveShadow castShadow>
        <boxGeometry args={[0.95, 0.14, 0.85]} />
        <meshStandardMaterial color="#b8860b" metalness={0.65} roughness={0.35} />
      </mesh>

      {/* Low-gain and umbilical communication fixtures */}
      <group position={[0.45, 0.28, -0.2]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.025, 0.025, 0.65, 12]} />
          <meshStandardMaterial color="#c0c0c0" metalness={0.8} roughness={0.25} />
        </mesh>
      </group>

      {/* Three Unfolding Triangular Petals with Solar Cell Arrays & Deflated Airbag Perimeters */}
      {[0, (2 * Math.PI) / 3, (4 * Math.PI) / 3].map((angle, i) => (
        <group key={i} rotation={[0, angle, 0]}>
          <group position={[0, 0.08, 1.25]} rotation={[petalAngle, 0, 0]}>
            {/* Petal Structure Honeycomb Panel */}
            <mesh position={[0, 0, 0.72]} receiveShadow castShadow>
              <boxGeometry args={[1.45, 0.045, 1.45]} />
              <meshStandardMaterial color="#1a2542" metalness={0.7} roughness={0.25} />
            </mesh>
            {/* Solar Panel Dark Surface */}
            <mesh position={[0, 0.026, 0.72]} receiveShadow>
              <planeGeometry args={[1.36, 1.36]} />
              <meshStandardMaterial color="#152038" roughness={0.2} metalness={0.8} />
            </mesh>

            {/* Deflated Vectran Airbags bunched along outer petal edges */}
            {/* For the front petal (i=0), airbags are placed only at the flanks so the egress ramp path is clean */}
            <group position={[0, 0.04, 1.45]} scale={[1.1, airbagSag, 1.0]}>
              {i !== 0 && (
                <mesh castShadow receiveShadow>
                  <sphereGeometry args={[0.38, 16, 12]} />
                  <meshStandardMaterial color="#d4cbba" roughness={0.95} />
                </mesh>
              )}
              <mesh position={[-0.56, -0.04, -0.1]} castShadow receiveShadow>
                <sphereGeometry args={[0.32, 14, 10]} />
                <meshStandardMaterial color="#c8bea8" roughness={0.95} />
              </mesh>
              <mesh position={[0.56, -0.04, -0.1]} castShadow receiveShadow>
                <sphereGeometry args={[0.32, 14, 10]} />
                <meshStandardMaterial color="#c8bea8" roughness={0.95} />
              </mesh>
            </group>
          </group>
        </group>
      ))}

      {/* FORWARD EGRESS RAMP: Inclined from the lander deck down to the Martian regolith */}
      {/* Extends smoothly along +Z towards the rover's rollout path */}
      <group position={[0, 0.22, 1.55]} rotation={[0.22 * (1 - rampProgress), 0, 0]}>
        {/* Main ramp surface */}
        <mesh position={[0, -0.10, 0.58]} rotation={[-0.24, 0, 0]} receiveShadow castShadow>
          <boxGeometry args={[1.20, 0.025, 1.25]} />
          <meshStandardMaterial color="#4a4a4a" metalness={0.65} roughness={0.4} />
        </mesh>
        {/* Twin guide rails with high-contrast safety stripes */}
        <mesh position={[-0.58, -0.08, 0.58]} rotation={[-0.24, 0, 0]} castShadow>
          <boxGeometry args={[0.045, 0.05, 1.25]} />
          <meshStandardMaterial color="#d4b46a" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0.58, -0.08, 0.58]} rotation={[-0.24, 0, 0]} castShadow>
          <boxGeometry args={[0.045, 0.05, 1.25]} />
          <meshStandardMaterial color="#d4b46a" metalness={0.6} roughness={0.35} />
        </mesh>
      </group>
    </group>
  );
}

useGLTF.preload(`${import.meta.env.BASE_URL}models/pathfinder_airbags.glb`);
useTexture.preload([
  `${import.meta.env.BASE_URL}textures/pathfinder_airbag_lobe_4k.jpg`,
  `${import.meta.env.BASE_URL}textures/pathfinder_airbag_normal.jpg`,
]);
useGLTF.preload(`${import.meta.env.BASE_URL}models/opportunity.glb`);
useGLTF.preload(`${import.meta.env.BASE_URL}models/opportunity-hf.glb`);

/**
 * SpiritOpportunityStage: Renders the 3D ground stages for:
 * 1. Spirit at Gusev Crater (1.383 -> 1.485)
 * 2. Opportunity at Meridiani Planum (1.525 -> 1.636)
 * 3. Side-by-side comparison with both rovers (1.636 -> 1.685)
 */
export default function SpiritOpportunityStage({ progress }: SpiritOpportunityStageProps) {
  const p = progress;

  // Active check for all MER phases: unmount cleanly during solid black before next phase or Mars return
  const isSpiritVisible =
    p >= TIMELINE_STAGES.SPIRIT_TRANSITION_BLACK_SOLID &&
    p <= TIMELINE_STAGES.SPIRIT_EXIT_BLACK_SOLID;
  const isOppVisible =
    p >= TIMELINE_STAGES.OPPORTUNITY_TRANSITION_BLACK_SOLID &&
    p <= TIMELINE_STAGES.TWINS_EXIT_BLACK_SOLID;

  const sunLightRef = useRef<THREE.DirectionalLight>(null);
  const ambientLightRef = useRef<THREE.AmbientLight>(null);
  const spiritGroupRef = useRef<THREE.Group>(null);
  const oppGroupRef = useRef<THREE.Group>(null);

  // Fade calculation
  useFrame(() => {
    let alpha = 0;
    if (isSpiritVisible) {
      const fadeIn = THREE.MathUtils.clamp((p - TIMELINE_STAGES.SPIRIT_DEPLOY_START) / 0.012, 0, 1);
      const fadeOut =
        p > TIMELINE_STAGES.SPIRIT_EXIT_BLACK_START
          ? Math.max(
              0,
              1 -
                (p - TIMELINE_STAGES.SPIRIT_EXIT_BLACK_START) /
                  (TIMELINE_STAGES.SPIRIT_EXIT_BLACK_SOLID - TIMELINE_STAGES.SPIRIT_EXIT_BLACK_START)
            )
          : 1;
      alpha = fadeIn * fadeOut;
    } else if (isOppVisible) {
      const fadeIn = THREE.MathUtils.clamp((p - TIMELINE_STAGES.OPPORTUNITY_DEPLOY_START) / 0.012, 0, 1);
      const fadeOut =
        p > TIMELINE_STAGES.TWINS_EXIT_BLACK_START
          ? Math.max(
              0,
              1 -
                (p - TIMELINE_STAGES.TWINS_EXIT_BLACK_START) /
                  (TIMELINE_STAGES.TWINS_EXIT_BLACK_SOLID - TIMELINE_STAGES.TWINS_EXIT_BLACK_START)
            )
          : 1;
      alpha = fadeIn * fadeOut;
    }

    if (sunLightRef.current) {
      sunLightRef.current.intensity = 3.4 * alpha;
    }
    if (ambientLightRef.current) {
      ambientLightRef.current.intensity = 0.45 * alpha;
    }
  });

  if (!isSpiritVisible && !isOppVisible) return null;

  // ==========================================
  // 1. SPIRIT AT GUSEV CRATER (3 Jan 2004)
  // ==========================================
  if (isSpiritVisible) {
    // -------------------------------------------------------------------------
    // SPIRIT AIRBAG DESCENT, BOUNCING & SETTLING (1.3900 -> 1.3965)
    // -------------------------------------------------------------------------
    const showBouncingAirbag = p < 1.3965;
    let bounceX = 0;
    let bounceY = 1.8;
    let bounceZ = -3.1;
    let bounceRotX = 0;
    let bounceRotZ = 0;
    let airbagOpacity = 1.0;

    if (p < 1.3925) {
      // Stage 01: Descent from sky towards Gusev Crater
      const t = THREE.MathUtils.clamp((p - 1.3900) / (1.3925 - 1.3900), 0, 1);
      bounceRotX = t * 1.5;
      bounceRotZ = Math.sin(t * Math.PI) * 0.15;
      const groundY = getMerAirbagGroundOffset(bounceRotX, bounceRotZ);
      bounceY = THREE.MathUtils.lerp(14.0, groundY, t * t);
      bounceX = THREE.MathUtils.lerp(-1.8, -0.6, t);
      bounceZ = THREE.MathUtils.lerp(-5.8, -3.8, t);
      airbagOpacity = 1.0;
    } else if (p < 1.3942) {
      // Stage 02: First impact & high rebound arc
      const t = (p - 1.3925) / (1.3942 - 1.3925);
      const arc = Math.sin(t * Math.PI);
      bounceRotX = 1.5 + t * (Math.PI * 2);
      bounceRotZ = Math.sin(t * Math.PI) * 0.18;
      const groundY = getMerAirbagGroundOffset(bounceRotX, bounceRotZ);
      bounceY = groundY + arc * 2.3;
      bounceX = THREE.MathUtils.lerp(-0.6, 0.25, t);
      bounceZ = THREE.MathUtils.lerp(-3.8, -3.35, t);
      airbagOpacity = 1.0;
    } else if (p < 1.3954) {
      // Second impact & medium rebound arc
      const t = (p - 1.3942) / (1.3954 - 1.3942);
      const arc = Math.sin(t * Math.PI);
      bounceRotX = 1.5 + Math.PI * 2 + t * (Math.PI * 1.5);
      bounceRotZ = Math.sin(t * Math.PI) * 0.10;
      const groundY = getMerAirbagGroundOffset(bounceRotX, bounceRotZ);
      bounceY = groundY + arc * 1.1;
      bounceX = THREE.MathUtils.lerp(0.25, 0.08, t);
      bounceZ = THREE.MathUtils.lerp(-3.35, -3.14, t);
      airbagOpacity = 1.0;
    } else if (p < 1.3965) {
      // Damping hops and settling stably on Gusev Crater
      const t = (p - 1.3954) / (1.3965 - 1.3954);
      const envelope = Math.pow(1 - t, 1.7);
      const hop = Math.abs(Math.sin(t * Math.PI * 4.0)) * 0.55 * envelope;
      const startRot = 1.5 + Math.PI * 3.5;
      bounceRotX = THREE.MathUtils.lerp(startRot, Math.PI * 4, THREE.MathUtils.smoothstep(t, 0, 1));
      bounceRotZ = Math.sin(t * Math.PI * 3) * 0.08 * envelope;
      const groundY = getMerAirbagGroundOffset(bounceRotX, bounceRotZ);
      bounceY = groundY + hop;
      bounceX = THREE.MathUtils.lerp(0.08, 0.0, t);
      bounceZ = THREE.MathUtils.lerp(-3.14, -3.10, t);
      airbagOpacity = 1.0;
    }

    // -------------------------------------------------------------------------
    // STAGE 03: AIRBAG DEFLATION & COLLAPSE TO SIDES (1.3965 -> 1.3995)
    // -------------------------------------------------------------------------
    const showDeflatingAirbags = p >= 1.3965 && p < 1.4010;
    const deflateProgress = THREE.MathUtils.clamp((p - 1.3965) / (1.3998 - 1.3965), 0, 1);

    // -------------------------------------------------------------------------
    // STAGE 04: LANDER PETALS UNFOLD & EGRESS RAMP LOWERING (1.3980 -> 1.4040)
    // -------------------------------------------------------------------------
    const showLanderPlatform = p >= 1.3980;
    const unfoldProgress = THREE.MathUtils.clamp((p - 1.3980) / (1.4040 - 1.3980), 0, 1);
    const rampProgress = THREE.MathUtils.clamp((p - 1.4005) / (1.4045 - 1.4005), 0, 1);

    // -------------------------------------------------------------------------
    // STAGE 05: SPIRIT ROVER EMERGENCE & ROLL-OUT (1.4020 -> 1.4140)
    // Local wheels sit on ground at Y = 0.00
    // On lander deck, deck top is at Y = 0.22
    // Rolls forward down ramp to Z = 0.00 resting on the bare Martian regolith
    // -------------------------------------------------------------------------
    const showRover = p >= 1.4020;
    let roverX = 0;
    let roverY = 0;
    let roverZ = 0;
    let roverRotX = 0;

    if (p < 1.4050) {
      // Stowed on central lander deck
      roverX = 0;
      roverY = 0.22;
      roverZ = -3.1;
      roverRotX = 0;
    } else if (p < 1.4075) {
      // Drives forward along lander deck towards ramp threshold
      const t = (p - 1.4050) / (1.4075 - 1.4050);
      const easeT = THREE.MathUtils.smoothstep(t, 0, 1);
      roverX = 0;
      roverY = 0.22;
      roverZ = THREE.MathUtils.lerp(-3.1, -2.2, easeT);
      roverRotX = 0;
    } else if (p < 1.4110) {
      // Rolls down the 14-degree egress ramp
      const t = (p - 1.4075) / (1.4110 - 1.4075);
      const easeT = THREE.MathUtils.smoothstep(t, 0, 1);
      roverX = 0;
      roverY = THREE.MathUtils.lerp(0.22, 0.0, easeT);
      roverZ = THREE.MathUtils.lerp(-2.2, -0.9, easeT);
      roverRotX = THREE.MathUtils.lerp(0.24, 0.08, easeT); // front tilted down ramp
    } else if (p < 1.4140) {
      // Contacts terrain and drives forward across regolith to final storytelling station
      const t = (p - 1.4110) / (1.4140 - 1.4110);
      const easeT = THREE.MathUtils.smoothstep(t, 0, 1);
      roverX = 0;
      roverY = 0;
      roverZ = THREE.MathUtils.lerp(-0.9, 0.0, easeT);
      roverRotX = THREE.MathUtils.lerp(0.08, 0.0, easeT);
    } else {
      // Stationed proudly on open Gusev Crater soil for camera orbit and storytelling
      roverX = 0;
      roverY = 0;
      roverZ = 0;
      roverRotX = 0;
    }

    return (
      <group position={[0, 0, 0]}>
        <directionalLight
          ref={sunLightRef}
          position={[14, 16, 14]}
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
        <directionalLight
          position={[-6, 8, 12]}
          intensity={1.6}
          color="#ffd6b8"
        />
        <ambientLight ref={ambientLightRef} intensity={0.45} color="#5a2414" />

        {/* Authentic High-Resolution Mars Surface Terrain (Gusev Crater) */}
        <MarsLandingEnvironment seed={2004} />

        {/* Stage 01 & 02: Inflated Airbag Assembly (Descent & Bounces) */}
        {showBouncingAirbag && (
          <MerAirbags
            bounceY={bounceY}
            bounceX={bounceX}
            bounceZ={bounceZ}
            rotX={bounceRotX}
            rotZ={bounceRotZ}
            opacity={airbagOpacity}
          />
        )}

        {/* Stage 03: Airbags Deflating and Collapsing to Sides */}
        {showDeflatingAirbags && (
          <MerDeflatingAirbags
            deflateProgress={deflateProgress}
            position={[0, 0, -3.1]}
          />
        )}

        {/* Stage 04: MER Lander Platform with Unfolding Petals & Ramp */}
        {showLanderPlatform && (
          <MerLanderPlatform
            unfoldProgress={unfoldProgress}
            rampProgress={rampProgress}
            position={[0, 0, -3.1]}
          />
        )}

        {/* Stage 05: Spirit Rover Emergence, Egress & Storytelling Position */}
        {showRover && (
          <group
            ref={spiritGroupRef}
            position={[roverX, roverY, roverZ]}
            rotation={[roverRotX, 0, 0]}
          >
            <MerRoverInstance scale={1.0} />
          </group>
        )}
      </group>
    );
  }

  // ==========================================
  // 3. COMPARISON PHASE (Side-by-side)
  // ==========================================
  const isComparisonPhase = p >= TIMELINE_STAGES.TWINS_COMPARISON_START;

  if (isComparisonPhase) {
    // Both rovers side-by-side on Meridiani Planum
    return (
      <group position={[0, 0, 0]}>
        <directionalLight
          ref={sunLightRef}
          position={[14, 18, 14]}
          intensity={3.4}
          color="#ffebd4"
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-near={0.5}
          shadow-camera-far={70}
          shadow-camera-left={-18}
          shadow-camera-right={18}
          shadow-camera-top={18}
          shadow-camera-bottom={-18}
          shadow-bias={-0.0004}
        />
        <directionalLight
          position={[-6, 8, 12]}
          intensity={1.6}
          color="#ffd6b8"
        />
        <ambientLight ref={ambientLightRef} intensity={0.45} color="#5a2616" />

        {/* Authentic High-Resolution Mars Surface Terrain & Hematite Blueberries */}
        <MarsLandingEnvironment seed={2005} />
        <MeridianiBlueberries />

        {/* Spirit on the left */}
        <group position={[-2.6, -0.01, 0.2]} rotation={[0, 0.22, 0]}>
          <MerRoverInstance scale={0.92} />
        </group>

        {/* Opportunity on the right */}
        <group position={[2.6, -0.01, 0.2]} rotation={[0, -0.22, 0]}>
          <MerRoverInstance scale={0.92} />
        </group>
      </group>
    );
  }

  // ==========================================
  // 2. OPPORTUNITY AT MERIDIANI PLANUM (24 Jan 2004)
  // ==========================================
  // -------------------------------------------------------------------------
  // OPPORTUNITY AIRBAG DESCENT, BOUNCING & SETTLING (1.5320 -> 1.5385)
  // -------------------------------------------------------------------------
  const showBouncingAirbagOpp = p < 1.5385;
  let oppBounceX = 0;
  let oppBounceY = 1.8;
  let oppBounceZ = -3.1;
  let oppBounceRotX = 0;
  let oppBounceRotZ = 0;
  let oppAirbagOpacity = 1.0;

  if (p < 1.5345) {
    // Stage 01: Descent from sky towards Meridiani Planum
    const t = THREE.MathUtils.clamp((p - 1.5320) / (1.5345 - 1.5320), 0, 1);
    oppBounceRotX = t * 1.5;
    oppBounceRotZ = Math.sin(t * Math.PI) * 0.15;
    const groundY = getMerAirbagGroundOffset(oppBounceRotX, oppBounceRotZ);
    oppBounceY = THREE.MathUtils.lerp(14.0, groundY, t * t);
    oppBounceX = THREE.MathUtils.lerp(-1.8, -0.6, t);
    oppBounceZ = THREE.MathUtils.lerp(-5.8, -3.8, t);
    oppAirbagOpacity = 1.0;
  } else if (p < 1.5362) {
    // Stage 02: First impact & high rebound arc across the plain
    const t = (p - 1.5345) / (1.5362 - 1.5345);
    const arc = Math.sin(t * Math.PI);
    oppBounceRotX = 1.5 + t * (Math.PI * 2);
    oppBounceRotZ = Math.sin(t * Math.PI) * 0.18;
    const groundY = getMerAirbagGroundOffset(oppBounceRotX, oppBounceRotZ);
    oppBounceY = groundY + arc * 2.3;
    oppBounceX = THREE.MathUtils.lerp(-0.6, 0.25, t);
    oppBounceZ = THREE.MathUtils.lerp(-3.8, -3.35, t);
    oppAirbagOpacity = 1.0;
  } else if (p < 1.5374) {
    // Second impact & medium rebound arc
    const t = (p - 1.5362) / (1.5374 - 1.5362);
    const arc = Math.sin(t * Math.PI);
    oppBounceRotX = 1.5 + Math.PI * 2 + t * (Math.PI * 1.5);
    oppBounceRotZ = Math.sin(t * Math.PI) * 0.10;
    const groundY = getMerAirbagGroundOffset(oppBounceRotX, oppBounceRotZ);
    oppBounceY = groundY + arc * 1.1;
    oppBounceX = THREE.MathUtils.lerp(0.25, 0.08, t);
    oppBounceZ = THREE.MathUtils.lerp(-3.35, -3.14, t);
    oppAirbagOpacity = 1.0;
  } else if (p < 1.5385) {
    // Damping hops and settling stably near Eagle Crater
    const t = (p - 1.5374) / (1.5385 - 1.5374);
    const envelope = Math.pow(1 - t, 1.7);
    const hop = Math.abs(Math.sin(t * Math.PI * 4.0)) * 0.55 * envelope;
    const startRot = 1.5 + Math.PI * 3.5;
    oppBounceRotX = THREE.MathUtils.lerp(startRot, Math.PI * 4, THREE.MathUtils.smoothstep(t, 0, 1));
    oppBounceRotZ = Math.sin(t * Math.PI * 3) * 0.08 * envelope;
    const groundY = getMerAirbagGroundOffset(oppBounceRotX, oppBounceRotZ);
    oppBounceY = groundY + hop;
    oppBounceX = THREE.MathUtils.lerp(0.08, 0.0, t);
    oppBounceZ = THREE.MathUtils.lerp(-3.14, -3.10, t);
    oppAirbagOpacity = 1.0;
  }

  // -------------------------------------------------------------------------
  // STAGE 03: AIRBAG DEFLATION & COLLAPSE TO SIDES (1.5385 -> 1.5415)
  // -------------------------------------------------------------------------
  const showDeflatingAirbagsOpp = p >= 1.5385 && p < 1.5430;
  const deflateProgressOpp = THREE.MathUtils.clamp((p - 1.5385) / (1.5418 - 1.5385), 0, 1);

  // -------------------------------------------------------------------------
  // STAGE 04: LANDER PETALS UNFOLD & EGRESS RAMP LOWERING (1.5400 -> 1.5460)
  // -------------------------------------------------------------------------
  const showLanderPlatformOpp = p >= 1.5400;
  const unfoldProgressOpp = THREE.MathUtils.clamp((p - 1.5400) / (1.5460 - 1.5400), 0, 1);
  const rampProgressOpp = THREE.MathUtils.clamp((p - 1.5425) / (1.5465 - 1.5425), 0, 1);

  // -------------------------------------------------------------------------
  // STAGE 05: OPPORTUNITY ROVER EMERGENCE & ROLL-OUT (1.5440 -> 1.5540)
  // -------------------------------------------------------------------------
  const showRoverOpp = p >= 1.5440;
  let oppRoverX = 0;
  let oppRoverY = 0;
  let oppRoverZ = 0;
  let oppRoverRotX = 0;

  if (p < 1.5470) {
    // Stowed on central lander deck
    oppRoverX = 0;
    oppRoverY = 0.22;
    oppRoverZ = -3.1;
    oppRoverRotX = 0;
  } else if (p < 1.5495) {
    // Drives forward along deck towards ramp threshold
    const t = (p - 1.5470) / (1.5495 - 1.5470);
    const easeT = THREE.MathUtils.smoothstep(t, 0, 1);
    oppRoverX = 0;
    oppRoverY = 0.22;
    oppRoverZ = THREE.MathUtils.lerp(-3.1, -2.2, easeT);
    oppRoverRotX = 0;
  } else if (p < 1.5520) {
    // Rolls down the 14-degree egress ramp onto Meridiani Planum
    const t = (p - 1.5495) / (1.5520 - 1.5495);
    const easeT = THREE.MathUtils.smoothstep(t, 0, 1);
    oppRoverX = 0;
    oppRoverY = THREE.MathUtils.lerp(0.22, 0.0, easeT);
    oppRoverZ = THREE.MathUtils.lerp(-2.2, -0.9, easeT);
    oppRoverRotX = THREE.MathUtils.lerp(0.24, 0.08, easeT);
  } else if (p < 1.5540) {
    // Contacts terrain and drives forward to final storytelling station
    const t = (p - 1.5520) / (1.5540 - 1.5520);
    const easeT = THREE.MathUtils.smoothstep(t, 0, 1);
    oppRoverX = 0;
    oppRoverY = 0;
    oppRoverZ = THREE.MathUtils.lerp(-0.9, 0.0, easeT);
    oppRoverRotX = THREE.MathUtils.lerp(0.08, 0.0, easeT);
  } else {
    // Stationed proudly on open Meridiani Planum soil for camera orbit and storytelling
    oppRoverX = 0;
    oppRoverY = 0;
    oppRoverZ = 0;
    oppRoverRotX = 0;
  }

  return (
    <group position={[0, 0, 0]}>
      <directionalLight
        ref={sunLightRef}
        position={[14, 16, 14]}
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
      <directionalLight
        position={[-6, 8, 12]}
        intensity={1.6}
        color="#ffd6b8"
      />
      <ambientLight ref={ambientLightRef} intensity={0.45} color="#5a2414" />

      {/* Authentic High-Resolution Mars Surface Terrain & Hematite Blueberries */}
      <MarsLandingEnvironment seed={2005} />
      <MeridianiBlueberries />

      {/* Stage 01 & 02: Inflated Airbag Assembly (Descent & Bounces) */}
      {showBouncingAirbagOpp && (
        <MerAirbags
          bounceY={oppBounceY}
          bounceX={oppBounceX}
          bounceZ={oppBounceZ}
          rotX={oppBounceRotX}
          rotZ={oppBounceRotZ}
          opacity={oppAirbagOpacity}
        />
      )}

      {/* Stage 03: Airbags Deflating and Collapsing to Sides */}
      {showDeflatingAirbagsOpp && (
        <MerDeflatingAirbags
          deflateProgress={deflateProgressOpp}
          position={[0, 0, -3.1]}
        />
      )}

      {/* Stage 04: MER Lander Platform with Unfolding Petals & Ramp */}
      {showLanderPlatformOpp && (
        <MerLanderPlatform
          unfoldProgress={unfoldProgressOpp}
          rampProgress={rampProgressOpp}
          position={[0, 0, -3.1]}
        />
      )}

      {/* Stage 05: Opportunity Rover Emergence, Egress & Storytelling Position */}
      {showRoverOpp && (
        <group
          ref={oppGroupRef}
          position={[oppRoverX, oppRoverY, oppRoverZ]}
          rotation={[oppRoverRotX, 0, 0]}
        >
          <MerRoverInstance scale={1.0} />
        </group>
      )}
    </group>
  );
}
