import { Suspense, useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { ContactShadows } from '@react-three/drei';
import { MACHINES, TIMELINE_STAGES, type MachineDef, type TechnicalStoryPoint } from '../data/cinematicData';
import { MODELS, GROUND_Y } from './models';
import { NasaModel, ModelBoundary } from './ModelViewer';

const BASE = import.meta.env.BASE_URL;

interface SpatialCarouselStageProps {
  progress: number;
}

/** Creates a crisp, dynamic holographic canvas texture for card panels */
function createCardTexture(machine: MachineDef): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1360;
  const ctx = canvas.getContext('2d');
  if (!ctx) return new THREE.CanvasTexture(canvas);

  const isMars = machine.planet === 'mars';
  const primaryColor = isMars ? '#f97316' : '#38bdf8';
  const badgeBg = isMars ? 'rgba(234, 88, 12, 0.25)' : 'rgba(56, 189, 248, 0.22)';
  const borderCol = isMars ? 'rgba(249, 115, 22, 0.6)' : 'rgba(56, 189, 248, 0.6)';

  // Background deep gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  bgGrad.addColorStop(0, '#090d16');
  bgGrad.addColorStop(0.7, '#05070c');
  bgGrad.addColorStop(1, '#020306');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle interior grid pattern
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.lineWidth = 1;
  for (let x = 40; x < canvas.width; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 40);
    ctx.lineTo(x, canvas.height - 40);
    ctx.stroke();
  }
  for (let y = 40; y < canvas.height; y += 40) {
    ctx.beginPath();
    ctx.moveTo(40, y);
    ctx.lineTo(canvas.width - 40, y);
    ctx.stroke();
  }

  // Outer border with chamfered look
  ctx.strokeStyle = borderCol;
  ctx.lineWidth = 4;
  ctx.strokeRect(30, 30, canvas.width - 60, canvas.height - 60);

  // Bright corner accents
  ctx.fillStyle = '#ffffff';
  const cSize = 24;
  ctx.fillRect(26, 26, cSize, 6);
  ctx.fillRect(26, 26, 6, cSize);
  ctx.fillRect(canvas.width - 26 - cSize, 26, cSize, 6);
  ctx.fillRect(canvas.width - 32, 26, 6, cSize);
  ctx.fillRect(26, canvas.height - 32, cSize, 6);
  ctx.fillRect(26, canvas.height - 26 - cSize, 6, cSize);
  ctx.fillRect(canvas.width - 26 - cSize, canvas.height - 32, cSize, 6);
  ctx.fillRect(canvas.width - 32, canvas.height - 26 - cSize, 6, cSize);

  // Top Badge: Designation
  ctx.fillStyle = badgeBg;
  ctx.fillRect(70, 70, 340, 50);
  ctx.strokeStyle = primaryColor;
  ctx.lineWidth = 2;
  ctx.strokeRect(70, 70, 340, 50);

  ctx.fillStyle = primaryColor;
  ctx.font = 'bold 24px "Space Grotesk", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(machine.designation, 240, 95);

  // Status Badge (Top Right)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
  ctx.fillRect(canvas.width - 370, 70, 300, 50);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
  ctx.strokeRect(canvas.width - 370, 70, 300, 50);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 20px "Space Grotesk", sans-serif';
  ctx.fillText(machine.statusLabel.toUpperCase(), canvas.width - 220, 95);

  // Machine Name (Upper Third Metadata Zone - under designation badge)
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 48px "Space Grotesk", sans-serif';
  ctx.fillText(machine.shortName, 70, 195);

  // Landing Site & Coordinates
  ctx.fillStyle = primaryColor;
  ctx.font = '600 24px "Space Grotesk", sans-serif';
  ctx.fillText(`SITE: ${machine.landingSite}`, 70, 245);

  if (machine.coordinates) {
    ctx.fillStyle = '#94a3b8';
    ctx.font = '20px "JetBrains Mono", monospace';
    ctx.fillText(machine.coordinates.formatted, 70, 285);
  }

  // Subtle lower footer badge
  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('• 3D HARDWARE ARCHIVE • SCROLL TO EXPLORE •', canvas.width / 2, canvas.height - 65);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** 3D Holographic Card Panel */
function Card3DBackdrop({
  machine,
  opacity,
  scale = 1
}: {
  machine: MachineDef;
  opacity: number;
  scale?: number;
}) {
  const texture = useMemo(() => createCardTexture(machine), [machine]);

  if (opacity <= 0.01) return null;

  return (
    <group scale={scale}>
      {/* Front textured holographic panel */}
      <mesh position={[0, 0, -0.05]}>
        <planeGeometry args={[2.5, 3.3]} />
        <meshBasicMaterial
          map={texture}
          transparent
          opacity={opacity * 0.95}
          depthWrite={false}
        />
      </mesh>

      {/* Glass depth backplate */}
      <mesh position={[0, 0, -0.15]}>
        <planeGeometry args={[2.56, 3.36]} />
        <meshPhysicalMaterial
          color="#060913"
          roughness={0.2}
          metalness={0.9}
          transmission={0.5}
          transparent
          opacity={opacity * 0.85}
          depthWrite={false}
        />
      </mesh>

      {/* Base pedestal illumination ring */}
      <mesh position={[0, -1.68, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.9, 1.05, 48]} />
        <meshBasicMaterial
          color={machine.planet === 'mars' ? '#f97316' : '#38bdf8'}
          side={THREE.DoubleSide}
          transparent
          opacity={opacity * 0.75}
        />
      </mesh>
    </group>
  );
}

/** 3D Pulsing Holographic Hotspot Marker */
function PulsingHotspot({ position }: { position: [number, number, number] }) {
  const ringRef = useRef<THREE.Mesh>(null);
  const glowRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * 3.5;
    if (ringRef.current) {
      const scale = 1 + Math.sin(t) * 0.25;
      ringRef.current.scale.set(scale, scale, scale);
    }
    if (glowRef.current) {
      const mat = glowRef.current.material as THREE.MeshBasicMaterial;
      if (mat) {
        mat.opacity = 0.5 + Math.sin(t * 1.5) * 0.35;
      }
    }
  });

  return (
    <group position={position}>
      <mesh ref={glowRef}>
        <sphereGeometry args={[0.055, 16, 16]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.85} />
      </mesh>
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.08, 0.11, 32]} />
        <meshBasicMaterial color="#67e8f9" side={THREE.DoubleSide} transparent opacity={0.7} />
      </mesh>
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.004, 0.004, 0.3, 8]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.65} />
      </mesh>
      <mesh position={[0, 0.3, 0]}>
        <sphereGeometry args={[0.025, 8, 8]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    </group>
  );
}

/** Single Machine Renderer (handles GLB models and procedural machine assemblies) */
function MachineRenderer({
  machine,
  isMiniature = false
}: {
  machine: MachineDef;
  isMiniature?: boolean;
}) {
  const Stand = MODELS[machine.modelKind];
  const ground = GROUND_Y[machine.modelKind] ?? 0;

  if (machine.modelPath) {
    const fullUrl = machine.modelPath.startsWith('http') || machine.modelPath.startsWith('/')
      ? machine.modelPath
      : `${BASE}${machine.modelPath}`;

    return (
      <group position={[0, ground, 0]}>
        <Suspense fallback={Stand ? <Stand /> : null}>
          <ModelBoundary fallback={Stand ? <Stand /> : null}>
            <NasaModel path={fullUrl} kind={machine.modelKind} />
          </ModelBoundary>
        </Suspense>
        {!isMiniature && (
          <ContactShadows
            position={[0, ground - 0.02, 0]}
            opacity={0.75}
            scale={5.5}
            blur={2.2}
            far={3.8}
          />
        )}
      </group>
    );
  }

  return (
    <group position={[0, ground, 0]}>
      {Stand && <Stand />}
      {!isMiniature && (
        <ContactShadows
          position={[0, ground - 0.02, 0]}
          opacity={0.7}
          scale={5.2}
          blur={2.2}
          far={3.5}
        />
      )}
    </group>
  );
}

export function SpatialCarouselStage({ progress }: SpatialCarouselStageProps) {
  // Master transforms
  const mainStageGroup = useRef<THREE.Group>(null);
  const userInteractiveGroup = useRef<THREE.Group>(null);

  // Inactive card slot refs for Left/Rear and Right/Rear
  const slotLeftGroup = useRef<THREE.Group>(null);
  const slotRightGroup = useRef<THREE.Group>(null);

  // User interactive rotation physics (mouse drag & touch)
  const isDragging = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0 });
  const userRotation = useRef({ x: 0, y: 0 });
  const userVelocity = useRef({ x: 0, y: 0 });

  // Handle pointer drag rotation on the active exhibition machine
  useEffect(() => {
    const handlePointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      isDragging.current = true;
      lastPointer.current = { x: e.clientX, y: e.clientY };
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!isDragging.current) return;
      const dx = e.clientX - lastPointer.current.x;
      const dy = e.clientY - lastPointer.current.y;
      lastPointer.current = { x: e.clientX, y: e.clientY };

      userVelocity.current.y += dx * 0.005;
      userVelocity.current.x += dy * 0.003;
    };

    const handlePointerUp = () => {
      isDragging.current = false;
    };

    window.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);

    return () => {
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, []);

  // Determine active planetary chapter, current machine, and left/right companion machines
  const state = useMemo(() => {
    // MOON MACHINES
    // Machine 1: Retroreflector (Foreground), Left: Surveyor 3, Right: LRV
    if (progress >= TIMELINE_STAGES.MOON_M1_CAROUSEL_START && progress < TIMELINE_STAGES.MOON_M1_RETURN_CAROUSEL) {
      return {
        activeMachineKey: 'apollo-11-retroreflector',
        carouselStart: TIMELINE_STAGES.MOON_M1_CAROUSEL_START,
        selectTransition: TIMELINE_STAGES.MOON_M1_SELECT_TRANSITION,
        introStart: TIMELINE_STAGES.MOON_M1_INTRO,
        p1: TIMELINE_STAGES.MOON_M1_POINT_1,
        p2: TIMELINE_STAGES.MOON_M1_POINT_2,
        p3: TIMELINE_STAGES.MOON_M1_POINT_3,
        p4: TIMELINE_STAGES.MOON_M1_POINT_4,
        endingStart: TIMELINE_STAGES.MOON_M1_ENDING,
        end: TIMELINE_STAGES.MOON_M1_RETURN_CAROUSEL,
        leftMachine: MACHINES['surveyor-3'],
        rightMachine: MACHINES['apollo-lunar-roving-vehicle']
      };
    }

    // Machine 2: LRV (Foreground), Left: Retroreflector, Right: Surveyor 3
    if (progress >= TIMELINE_STAGES.MOON_M2_CAROUSEL_START && progress < TIMELINE_STAGES.MOON_M2_RETURN_CAROUSEL) {
      return {
        activeMachineKey: 'apollo-lunar-roving-vehicle',
        carouselStart: TIMELINE_STAGES.MOON_M2_CAROUSEL_START,
        selectTransition: TIMELINE_STAGES.MOON_M2_SELECT_TRANSITION,
        introStart: TIMELINE_STAGES.MOON_M2_INTRO,
        p1: TIMELINE_STAGES.MOON_M2_POINT_1,
        p2: TIMELINE_STAGES.MOON_M2_POINT_2,
        p3: TIMELINE_STAGES.MOON_M2_POINT_3,
        p4: TIMELINE_STAGES.MOON_M2_POINT_4,
        endingStart: TIMELINE_STAGES.MOON_M2_ENDING,
        end: TIMELINE_STAGES.MOON_M2_RETURN_CAROUSEL,
        leftMachine: MACHINES['apollo-11-retroreflector'],
        rightMachine: MACHINES['surveyor-3']
      };
    }

    // Machine 3: Surveyor 3 (Foreground), Left: LRV, Right: Retroreflector
    if (progress >= TIMELINE_STAGES.MOON_M3_CAROUSEL_START && progress < TIMELINE_STAGES.MOON_M3_RETURN_CAROUSEL) {
      return {
        activeMachineKey: 'surveyor-3',
        carouselStart: TIMELINE_STAGES.MOON_M3_CAROUSEL_START,
        selectTransition: TIMELINE_STAGES.MOON_M3_SELECT_TRANSITION,
        introStart: TIMELINE_STAGES.MOON_M3_INTRO,
        p1: TIMELINE_STAGES.MOON_M3_POINT_1,
        p2: TIMELINE_STAGES.MOON_M3_POINT_2,
        p3: TIMELINE_STAGES.MOON_M3_POINT_3,
        p4: TIMELINE_STAGES.MOON_M3_POINT_4,
        endingStart: TIMELINE_STAGES.MOON_M3_ENDING,
        end: TIMELINE_STAGES.MOON_M3_RETURN_CAROUSEL,
        leftMachine: MACHINES['apollo-lunar-roving-vehicle'],
        rightMachine: MACHINES['apollo-11-retroreflector']
      };
    }

    // MARS MACHINES
    // Machine 1: Sojourner (Foreground), Left: InSight, Right: Opportunity
    if (progress >= TIMELINE_STAGES.MARS_M1_CAROUSEL_START && progress < TIMELINE_STAGES.MARS_M1_RETURN_CAROUSEL) {
      return {
        activeMachineKey: 'sojourner',
        carouselStart: TIMELINE_STAGES.MARS_M1_CAROUSEL_START,
        selectTransition: TIMELINE_STAGES.MARS_M1_SELECT_TRANSITION,
        introStart: TIMELINE_STAGES.MARS_M1_INTRO,
        p1: TIMELINE_STAGES.MARS_M1_POINT_1,
        p2: TIMELINE_STAGES.MARS_M1_POINT_2,
        p3: TIMELINE_STAGES.MARS_M1_POINT_3,
        p4: TIMELINE_STAGES.MARS_M1_POINT_4,
        endingStart: TIMELINE_STAGES.MARS_M1_ENDING,
        end: TIMELINE_STAGES.MARS_M1_RETURN_CAROUSEL,
        leftMachine: MACHINES['insight'],
        rightMachine: MACHINES['opportunity']
      };
    }

    // Machine 2: Opportunity (Foreground), Left: Sojourner, Right: InSight
    if (progress >= TIMELINE_STAGES.MARS_M2_CAROUSEL_START && progress < TIMELINE_STAGES.MARS_M2_RETURN_CAROUSEL) {
      return {
        activeMachineKey: 'opportunity',
        carouselStart: TIMELINE_STAGES.MARS_M2_CAROUSEL_START,
        selectTransition: TIMELINE_STAGES.MARS_M2_SELECT_TRANSITION,
        introStart: TIMELINE_STAGES.MARS_M2_INTRO,
        p1: TIMELINE_STAGES.MARS_M2_POINT_1,
        p2: TIMELINE_STAGES.MARS_M2_POINT_2,
        p3: TIMELINE_STAGES.MARS_M2_POINT_3,
        p4: TIMELINE_STAGES.MARS_M2_POINT_4,
        endingStart: TIMELINE_STAGES.MARS_M2_ENDING,
        end: TIMELINE_STAGES.MARS_M2_RETURN_CAROUSEL,
        leftMachine: MACHINES['sojourner'],
        rightMachine: MACHINES['insight']
      };
    }

    // Machine 3: InSight (Foreground), Left: Opportunity, Right: Sojourner
    if (progress >= TIMELINE_STAGES.MARS_M3_CAROUSEL_START && progress < TIMELINE_STAGES.MARS_M3_RETURN_CAROUSEL) {
      return {
        activeMachineKey: 'insight',
        carouselStart: TIMELINE_STAGES.MARS_M3_CAROUSEL_START,
        selectTransition: TIMELINE_STAGES.MARS_M3_SELECT_TRANSITION,
        introStart: TIMELINE_STAGES.MARS_M3_INTRO,
        p1: TIMELINE_STAGES.MARS_M3_POINT_1,
        p2: TIMELINE_STAGES.MARS_M3_POINT_2,
        p3: TIMELINE_STAGES.MARS_M3_POINT_3,
        p4: TIMELINE_STAGES.MARS_M3_POINT_4,
        endingStart: TIMELINE_STAGES.MARS_M3_ENDING,
        end: TIMELINE_STAGES.MARS_M3_RETURN_CAROUSEL,
        leftMachine: MACHINES['opportunity'],
        rightMachine: MACHINES['sojourner']
      };
    }

    // Epilogue Voyager
    if (progress >= TIMELINE_STAGES.EPILOGUE_VOYAGER) {
      return {
        activeMachineKey: 'voyager-1',
        carouselStart: TIMELINE_STAGES.EPILOGUE_VOYAGER,
        selectTransition: TIMELINE_STAGES.EPILOGUE_VOYAGER,
        introStart: TIMELINE_STAGES.EPILOGUE_VOYAGER,
        p1: 0.997,
        p2: 0.998,
        p3: 0.999,
        p4: 1.00,
        endingStart: 0.999,
        end: 1.00,
        leftMachine: null,
        rightMachine: null
      };
    }

    return null;
  }, [progress]);

  // Identify active point for hotspot display
  const activePoint: TechnicalStoryPoint | null = useMemo(() => {
    if (!state || !state.activeMachineKey) return null;
    const m = MACHINES[state.activeMachineKey];
    if (!m) return null;

    if (progress >= state.p1 && progress < state.p2) return m.points[0];
    if (progress >= state.p2 && progress < state.p3) return m.points[1];
    if (progress >= state.p3 && progress < state.p4) return m.points[2];
    if (progress >= state.p4 && progress < state.endingStart) return m.points[3];
    return null;
  }, [state, progress]);

  // Three.js animation and spatial transition loop
  useFrame(() => {
    // 1. Update user rotation momentum
    userRotation.current.y += userVelocity.current.y;
    userRotation.current.x += userVelocity.current.x;
    userVelocity.current.x *= 0.90;
    userVelocity.current.y *= 0.90;
    userRotation.current.x = Math.max(-0.4, Math.min(0.4, userRotation.current.x));

    if (!state || !mainStageGroup.current) {
      if (mainStageGroup.current) {
        mainStageGroup.current.position.set(0, -999, 0);
      }
      return;
    }

    const isCarouselStaging = progress >= state.carouselStart && progress < state.selectTransition;
    const isSelecting = progress >= state.selectTransition && progress < state.introStart;
    const isMainExhibition = progress >= state.introStart && progress < state.endingStart;
    const isEnding = progress >= state.endingStart && progress < state.end;

    let transitionToExhibition = 0;
    if (isCarouselStaging) {
      transitionToExhibition = 0;
    } else if (isSelecting) {
      transitionToExhibition = (progress - state.selectTransition) / (state.introStart - state.selectTransition);
    } else if (isMainExhibition || isEnding) {
      transitionToExhibition = 1;
    }

    // 1. PRIMARY FOREGROUND CARD (Slot 0 -> Main Exhibition)
    // Carousel Position: [0.0, -0.05, 1.2], Scale: 0.68
    // Main Exhibition Position: [1.15, -0.15, 0.0], Scale: 1.35 (Substantial, majestic expansion!)
    const posX = THREE.MathUtils.lerp(0.0, 1.15, transitionToExhibition);
    const posY = THREE.MathUtils.lerp(-0.05, -0.15, transitionToExhibition);
    const posZ = THREE.MathUtils.lerp(1.2, 0.0, transitionToExhibition);
    const scale = THREE.MathUtils.lerp(0.68, 1.35, transitionToExhibition);

    mainStageGroup.current.position.set(posX, posY, posZ);
    mainStageGroup.current.scale.setScalar(scale);

    // Apply interactive user rotation to the active machine
    if (userInteractiveGroup.current) {
      const idleRot = isMainExhibition ? Math.sin(progress * 15) * 0.12 : 0;
      userInteractiveGroup.current.rotation.y = userRotation.current.y + idleRot;
      userInteractiveGroup.current.rotation.x = userRotation.current.x;
    }

    // 2. LEFT / REAR CARD
    // Position: [-3.6, 0.45, -2.6], Rotation: [0, 0.42, 0], Scale: 0.52
    if (slotLeftGroup.current) {
      const leftOpacity = Math.max(0, 1 - transitionToExhibition * 1.8);
      // Smoothly slide leftward into the deep archive when expanding
      const lx = THREE.MathUtils.lerp(-3.6, -7.0, transitionToExhibition);
      const lz = THREE.MathUtils.lerp(-2.6, -7.5, transitionToExhibition);
      slotLeftGroup.current.position.set(lx, 0.45, lz);
      slotLeftGroup.current.rotation.set(0.02, 0.42, -0.02);
      slotLeftGroup.current.scale.setScalar(0.52 * leftOpacity);
    }

    // 3. RIGHT / REAR CARD
    // Position: [+3.6, 0.45, -2.6], Rotation: [0, -0.42, 0], Scale: 0.52
    if (slotRightGroup.current) {
      const rightOpacity = Math.max(0, 1 - transitionToExhibition * 1.8);
      // Smoothly slide rightward into the deep archive when expanding
      const rx = THREE.MathUtils.lerp(3.6, 7.0, transitionToExhibition);
      const rz = THREE.MathUtils.lerp(-2.6, -7.5, transitionToExhibition);
      slotRightGroup.current.position.set(rx, 0.45, rz);
      slotRightGroup.current.rotation.set(0.02, -0.42, 0.02);
      slotRightGroup.current.scale.setScalar(0.52 * rightOpacity);
    }
  });

  if (!state) return null;

  const activeMachine = MACHINES[state.activeMachineKey];
  const leftMachine = state.leftMachine;
  const rightMachine = state.rightMachine;

  // Card backdrop opacity fades as model becomes dominant
  const isCarousel = progress < state.introStart;
  const cardBackdropOpacity = isCarousel ? 0.95 : 0;

  return (
    <group>
      {/* Dedicated Key Lighting Rig for 3D Carousel & Machine Exhibits */}
      <directionalLight position={[5, 8, 8]} intensity={1.8} color="#ffffff" castShadow />
      <directionalLight position={[-6, 4, 4]} intensity={0.9} color="#93c5fd" />
      <ambientLight intensity={0.55} />

      {/* ============================================================== */}
      {/* 1. PRIMARY FOREGROUND CARD (Slot 0 -> Main Exhibition) */}
      {/* ============================================================== */}
      <group ref={mainStageGroup}>
        {/* Holographic 3D Card Panel (Fades during exhibition) */}
        {cardBackdropOpacity > 0.01 && (
          <Card3DBackdrop
            machine={activeMachine}
            opacity={cardBackdropOpacity}
            scale={1.0}
          />
        )}

        {/* The Complete 3D Machine (Expanded & Interactive) */}
        <group ref={userInteractiveGroup} position={[0, -0.15, 0.25]}>
          <MachineRenderer machine={activeMachine} isMiniature={false} />

          {/* 3D Holographic Hotspot Marker during 4 Technical Points */}
          {activePoint && (
            <PulsingHotspot position={activePoint.hotspotPosition} />
          )}
        </group>
      </group>

      {/* ============================================================== */}
      {/* 2. LEFT / REAR CARD (Receding into depth to the left) */}
      {/* ============================================================== */}
      {leftMachine && (
        <group ref={slotLeftGroup}>
          <Card3DBackdrop machine={leftMachine} opacity={0.85} scale={1.0} />
          <group position={[0, -0.15, 0.35]}>
            <MachineRenderer machine={leftMachine} isMiniature={true} />
          </group>
        </group>
      )}

      {/* ============================================================== */}
      {/* 3. RIGHT / REAR CARD (Receding into depth to the right) */}
      {/* ============================================================== */}
      {rightMachine && (
        <group ref={slotRightGroup}>
          <Card3DBackdrop machine={rightMachine} opacity={0.85} scale={1.0} />
          <group position={[0, -0.15, 0.35]}>
            <MachineRenderer machine={rightMachine} isMiniature={true} />
          </group>
        </group>
      )}
    </group>
  );
}
