import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import {
  SPACECRAFT_STORIES,
  SPACECRAFT_RANGES,
} from '../data/spacecraftStoryData';
import { InteractiveMachineExhibit } from './InteractiveMachineExhibit';

interface SpatialStoryStageProps {
  progress: number;
  activeHotspotId?: string | null;
  onSelectHotspot?: (id: string) => void;
}

export function SpatialStoryStage({
  progress,
  activeHotspotId = null,
  onSelectHotspot = () => {},
}: SpatialStoryStageProps) {
  // User orbit / rotation delta
  const userRotation = useRef({ x: 0, y: 0 });
  const userVelocity = useRef({ x: 0, y: 0 });

  const activeGroupRef = useRef<THREE.Group>(null);
  const nextGroupRef = useRef<THREE.Group>(null);

  // Active machine determination
  const { currentStory, nextStory, stageKind, stageProgress, side } = useMemo(() => {
    // Check Moon machines (Superseded by dedicated cinematic 3D stages: Apollo 11 & Apollo 15)
    const moonKeys: string[] = [];
    for (let i = 0; i < moonKeys.length; i++) {
      const k = moonKeys[i];
      const range = SPACECRAFT_RANGES[k];
      if (progress >= range.start && progress < range.end) {
        const nextK = moonKeys[i + 1] || null;

        let sKind: 'meet' | 'mission' | 'discovery1' | 'discovery2' | 'location' | 'exhibition' | 'question' | 'endMoment' = 'meet';
        let sProg = 0;

        if (progress < range.stages.mission[0]) {
          sKind = 'meet';
          sProg = (progress - range.stages.meet[0]) / (range.stages.meet[1] - range.stages.meet[0]);
        } else if (progress < range.stages.discovery1[0]) {
          sKind = 'mission';
          sProg = (progress - range.stages.mission[0]) / (range.stages.mission[1] - range.stages.mission[0]);
        } else if (progress < range.stages.discovery2[0]) {
          sKind = 'discovery1';
          sProg = (progress - range.stages.discovery1[0]) / (range.stages.discovery1[1] - range.stages.discovery1[0]);
        } else if (progress < range.stages.location[0]) {
          sKind = 'discovery2';
          sProg = (progress - range.stages.discovery2[0]) / (range.stages.discovery2[1] - range.stages.discovery2[0]);
        } else if (progress < range.stages.exhibition[0]) {
          sKind = 'location';
          sProg = (progress - range.stages.location[0]) / (range.stages.location[1] - range.stages.location[0]);
        } else if (progress < range.stages.question[0]) {
          sKind = 'exhibition';
          sProg = (progress - range.stages.exhibition[0]) / (range.stages.exhibition[1] - range.stages.exhibition[0]);
        } else if (progress < range.stages.endMoment[0]) {
          sKind = 'question';
          sProg = (progress - range.stages.question[0]) / (range.stages.question[1] - range.stages.question[0]);
        } else {
          sKind = 'endMoment';
          sProg = (progress - range.stages.endMoment[0]) / (range.stages.endMoment[1] - range.stages.endMoment[0]);
        }

        // Alternating side: Card 1 (Left), Card 2 (Right), Card 3 (Left)
        // Opposite side for 3D model frame!
        const cardSide: 'left' | 'right' = i % 2 === 0 ? 'left' : 'right';

        return {
          currentStory: SPACECRAFT_STORIES[k],
          nextStory: nextK ? SPACECRAFT_STORIES[nextK] : null,
          stageKind: sKind,
          stageProgress: Math.max(0, Math.min(1, sProg)),
          side: cardSide,
        };
      }
    }

    // Check Mars machines (Reserved for Chapter 02)
    const marsKeys: string[] = [];
    for (let i = 0; i < marsKeys.length; i++) {
      const k = marsKeys[i];
      const range = SPACECRAFT_RANGES[k];
      if (progress >= range.start && progress < range.end) {
        const nextK = marsKeys[i + 1] || null;

        let sKind: 'meet' | 'mission' | 'discovery1' | 'discovery2' | 'location' | 'exhibition' | 'question' | 'endMoment' = 'meet';
        let sProg = 0;

        if (progress < range.stages.mission[0]) {
          sKind = 'meet';
          sProg = (progress - range.stages.meet[0]) / (range.stages.meet[1] - range.stages.meet[0]);
        } else if (progress < range.stages.discovery1[0]) {
          sKind = 'mission';
          sProg = (progress - range.stages.mission[0]) / (range.stages.mission[1] - range.stages.mission[0]);
        } else if (progress < range.stages.discovery2[0]) {
          sKind = 'discovery1';
          sProg = (progress - range.stages.discovery1[0]) / (range.stages.discovery1[1] - range.stages.discovery1[0]);
        } else if (progress < range.stages.location[0]) {
          sKind = 'discovery2';
          sProg = (progress - range.stages.discovery2[0]) / (range.stages.discovery2[1] - range.stages.discovery2[0]);
        } else if (progress < range.stages.exhibition[0]) {
          sKind = 'location';
          sProg = (progress - range.stages.location[0]) / (range.stages.location[1] - range.stages.location[0]);
        } else if (progress < range.stages.question[0]) {
          sKind = 'exhibition';
          sProg = (progress - range.stages.exhibition[0]) / (range.stages.exhibition[1] - range.stages.exhibition[0]);
        } else if (progress < range.stages.endMoment[0]) {
          sKind = 'question';
          sProg = (progress - range.stages.question[0]) / (range.stages.question[1] - range.stages.question[0]);
        } else {
          sKind = 'endMoment';
          sProg = (progress - range.stages.endMoment[0]) / (range.stages.endMoment[1] - range.stages.endMoment[0]);
        }

        const cardSide: 'left' | 'right' = i % 2 === 0 ? 'left' : 'right';

        return {
          currentStory: SPACECRAFT_STORIES[k],
          nextStory: nextK ? SPACECRAFT_STORIES[nextK] : null,
          stageKind: sKind,
          stageProgress: Math.max(0, Math.min(1, sProg)),
          side: cardSide,
        };
      }
    }

    // Epilogue Voyager 1 (Superseded by dedicated EpilogueStage sequence)
    if (false && progress >= 1.095) {
      return {
        currentStory: SPACECRAFT_STORIES['voyager-1'],
        nextStory: null,
        stageKind: 'meet' as const,
        stageProgress: (progress - 0.995) / 0.005,
        side: 'left' as const,
      };
    }

    return {
      currentStory: null,
      nextStory: null,
      stageKind: 'meet' as const,
      stageProgress: 0,
      side: 'left' as const,
    };
  }, [progress]);

  // Handle user drag rotation
  const handleDragRotate = (dx: number, dy: number) => {
    userVelocity.current.y += dx;
    userVelocity.current.x += dy;
  };

  // 3D Spatial Frame Update (Road travel, depth offsets, scale, opacity)
  useFrame(() => {
    // Inertia decay for user rotation
    userRotation.current.y += userVelocity.current.y;
    userRotation.current.x += userVelocity.current.x;
    userVelocity.current.x *= 0.90;
    userVelocity.current.y *= 0.90;
    userRotation.current.x = Math.max(-0.4, Math.min(0.4, userRotation.current.x));

    if (!currentStory || !activeGroupRef.current) {
      if (activeGroupRef.current) {
        activeGroupRef.current.position.set(0, -999, 0);
      }
      if (nextGroupRef.current) {
        nextGroupRef.current.position.set(0, -999, 0);
      }
      return;
    }

    // Calculate position for active machine
    // On desktop: Opposite X of story card: if card is left, model is right (+1.6); if card is right, model is left (-1.6)
    // On mobile portrait (< 900px): Model is elevated into the upper half (Y ~ 0.75) and centered (X = 0)
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 900;
    const targetModelX = isMobile ? 0 : (side === 'left' ? 1.6 : -1.6);
    const basePosY = isMobile ? 0.72 : -0.15;

    let posX = targetModelX;
    let posY = basePosY;
    let posZ = 0.0;
    let scale = isMobile ? 0.85 : 1.25;

    if (stageKind === 'meet') {
      // Approaching along the space road: Z moves from -12 -> 0.0
      const t = stageProgress;
      posX = THREE.MathUtils.lerp(0.0, targetModelX, t);
      posY = THREE.MathUtils.lerp(0.2, basePosY, t);
      posZ = THREE.MathUtils.lerp(-12.0, 0.0, t);
      scale = THREE.MathUtils.lerp(0.35, isMobile ? 0.85 : 1.25, t);
    } else if (stageKind === 'mission' || stageKind === 'discovery1' || stageKind === 'discovery2') {
      // Settled in exhibition frame
      posX = targetModelX;
      posY = basePosY;
      posZ = 0.0;
      scale = isMobile ? 0.85 : 1.25;
    } else if (stageKind === 'location') {
      // Slightly more centered to ground with terrain
      posX = isMobile ? 0 : THREE.MathUtils.lerp(targetModelX, targetModelX * 0.85, stageProgress);
      posY = basePosY;
      posZ = 0.0;
      scale = isMobile ? 0.9 : 1.3;
    } else if (stageKind === 'exhibition') {
      // Dedicated inspection frame
      posX = isMobile ? 0 : targetModelX * 0.8;
      posY = isMobile ? 0.68 : -0.12;
      posZ = 0.15;
      scale = isMobile ? 0.95 : 1.35;
    } else if (stageKind === 'question') {
      // Wide contemplative pullback
      posX = isMobile ? 0 : targetModelX;
      posY = basePosY;
      posZ = 0.0;
      scale = isMobile ? 0.8 : 1.2;
    } else if (stageKind === 'endMoment') {
      // Accelerated forward flight past camera: Z: 0.0 -> +7.0
      const t = stageProgress;
      posX = THREE.MathUtils.lerp(targetModelX, targetModelX * 1.4, t);
      posY = THREE.MathUtils.lerp(basePosY, basePosY + 0.1, t);
      posZ = THREE.MathUtils.lerp(0.0, 7.5, t);
      scale = THREE.MathUtils.lerp(isMobile ? 0.8 : 1.2, isMobile ? 1.2 : 1.6, t);
    }

    activeGroupRef.current.position.set(posX, posY, posZ);
    activeGroupRef.current.scale.setScalar(scale);

    // Next machine approaching in the deep background
    if (nextStory && nextGroupRef.current) {
      // If active is in question or endMoment, next machine moves forward: Z: -18 -> -12
      let nextZ = -18.0;
      let nextScale = 0.42;
      if (stageKind === 'question' || stageKind === 'endMoment') {
        const factor = stageKind === 'question' ? stageProgress * 0.4 : 0.4 + stageProgress * 0.6;
        nextZ = THREE.MathUtils.lerp(-18.0, -11.0, factor);
        nextScale = THREE.MathUtils.lerp(0.42, 0.65, factor);
      }
      const nextX = side === 'left' ? -1.8 : 1.8; // Opposite side for depth variety
      nextGroupRef.current.position.set(nextX, 0.2, nextZ);
      nextGroupRef.current.scale.setScalar(nextScale);
      nextGroupRef.current.rotation.y = (progress * 10) % (Math.PI * 2);
    } else if (nextGroupRef.current) {
      nextGroupRef.current.position.set(0, -999, 0);
    }
  });

  if (!currentStory) return null;

  const isExhibitionMode = stageKind === 'exhibition';
  const showTerrain = stageKind === 'location' || stageKind === 'exhibition' || stageKind === 'question';
  const terrainProgress =
    stageKind === 'location'
      ? stageProgress
      : stageKind === 'exhibition'
      ? 1
      : stageKind === 'question'
      ? 1 - stageProgress * 0.5
      : 0;

  return (
    <group>
      {/* Lighting Rig tailored for Cinematic Hardware Exhibition */}
      <ambientLight intensity={0.4} />
      <directionalLight position={[6, 9, 8]} intensity={1.8} color="#ffffff" castShadow />
      <directionalLight position={[-6, -2, -4]} intensity={0.5} color="#475569" />

      {/* 1. PRIMARY ACTIVE MACHINE & EXHIBITION */}
      <group ref={activeGroupRef}>
        <InteractiveMachineExhibit
          story={currentStory}
          isExhibitionMode={isExhibitionMode}
          showTerrain={showTerrain}
          terrainProgress={terrainProgress}
          activeHotspotId={activeHotspotId}
          onSelectHotspot={onSelectHotspot}
          userRotation={userRotation.current}
          onDragRotate={handleDragRotate}
        />
      </group>

      {/* 2. NEXT MACHINE APPROACHING IN DEPTH */}
      {nextStory && (
        <group ref={nextGroupRef}>
          <InteractiveMachineExhibit
            story={nextStory}
            isExhibitionMode={false}
            showTerrain={false}
            terrainProgress={0}
            activeHotspotId={null}
            onSelectHotspot={() => {}}
            userRotation={{ x: 0, y: 0 }}
          />
        </group>
      )}
    </group>
  );
}
