import React, { Suspense, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import type { SpacecraftStory, HotspotItem } from '../data/spacecraftStoryData';
import type { ModelKind } from '../data/types';
import { MODELS, GROUND_Y } from './models';
import { NasaModel, ModelBoundary } from './ModelViewer';
import { Terrain } from './Surface';

interface InteractiveMachineExhibitProps {
  story: SpacecraftStory;
  isExhibitionMode: boolean;
  showTerrain: boolean;
  terrainProgress: number; // 0 (hidden below) to 1 (fully docked under machine)
  activeHotspotId: string | null;
  onSelectHotspot: (id: string) => void;
  userRotation: { x: number; y: number };
  onDragRotate?: (deltaX: number, deltaY: number) => void;
}

const BASE = import.meta.env.BASE_URL;

export const InteractiveMachineExhibit: React.FC<InteractiveMachineExhibitProps> = ({
  story,
  isExhibitionMode,
  showTerrain,
  terrainProgress,
  activeHotspotId,
  onSelectHotspot,
  userRotation,
  onDragRotate,
}) => {
  const isDragging = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0 });
  const pointerGesture = useRef({ startX: 0, startY: 0, isTouch: false, resolved: false });
  const modelGroupRef = useRef<THREE.Group>(null);
  const terrainGroupRef = useRef<THREE.Group>(null);

  // Model Component Render
  const kind = story.modelKind as ModelKind;
  const ProceduralModel = MODELS[kind] || MODELS.surveyor;
  const hasGlb = Boolean(story.modelPath);
  const glbPath = `${BASE}${story.modelPath}`;

  // Ground elevation
  const groundOffset = GROUND_Y[kind] ?? -0.65;

  // Pointer drag to orbit the machine (with mobile touch scroll pass-through)
  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (e.button !== 0) return;
    const isTouch = e.pointerType === 'touch';
    lastPointer.current = { x: e.clientX, y: e.clientY };
    pointerGesture.current = {
      startX: e.clientX,
      startY: e.clientY,
      isTouch,
      resolved: !isTouch,
    };
    if (!isTouch) {
      e.stopPropagation();
      isDragging.current = true;
      (e.target as HTMLElement)?.setPointerCapture?.(e.pointerId);
    } else {
      // For touch, defer capture until horizontal intent is confirmed
      isDragging.current = false;
    }
  };

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    const { isTouch, resolved, startX, startY } = pointerGesture.current;

    // Disambiguate touch drag vs document scroll
    if (isTouch && !resolved) {
      const deltaX = Math.abs(e.clientX - startX);
      const deltaY = Math.abs(e.clientY - startY);

      if (deltaX > 8 || deltaY > 8) {
        pointerGesture.current.resolved = true;
        if (deltaX > deltaY * 1.15) {
          // Horizontal intent: engage model rotation
          isDragging.current = true;
          (e.target as HTMLElement)?.setPointerCapture?.(e.pointerId);
        } else {
          // Vertical intent: release and allow normal page scroll
          isDragging.current = false;
          return;
        }
      } else {
        return;
      }
    }

    if (!isDragging.current) return;
    e.stopPropagation();
    const dx = e.clientX - lastPointer.current.x;
    const dy = e.clientY - lastPointer.current.y;
    lastPointer.current = { x: e.clientX, y: e.clientY };
    onDragRotate?.(dx * 0.008, dy * 0.008);
  };

  const handlePointerUp = (e: ThreeEvent<PointerEvent>) => {
    pointerGesture.current.resolved = false;
    if (isDragging.current) {
      isDragging.current = false;
      e.stopPropagation();
      (e.target as HTMLElement)?.releasePointerCapture?.(e.pointerId);
    }
  };

  // Frame update for terrain elevation lerp
  useFrame(() => {
    if (terrainGroupRef.current) {
      // Terrain moves from y = -6 (hidden) to y = groundOffset when visible
      const targetY = showTerrain
        ? THREE.MathUtils.lerp(-5.0, groundOffset, terrainProgress)
        : -999;
      terrainGroupRef.current.position.y = targetY;
    }

    if (modelGroupRef.current) {
      modelGroupRef.current.rotation.y = userRotation.y;
      modelGroupRef.current.rotation.x = userRotation.x;
    }
  });

  return (
    <group>
      {/* 1. TERRAIN BASE (Only for Moon or Mars) */}
      {story.planet !== 'interstellar' && (
        <group ref={terrainGroupRef} position={[0, -999, 0]}>
          <Terrain place={story.planet} y={0} />
        </group>
      )}

      {/* 2. THE MACHINE & USER INTERACTION WRAPPER */}
      <group
        ref={modelGroupRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <Suspense fallback={null}>
          {hasGlb ? (
            <ModelBoundary fallback={<ProceduralModel />}>
              <NasaModel path={glbPath} kind={story.modelKind} />
            </ModelBoundary>
          ) : (
            <ProceduralModel />
          )}
        </Suspense>

        {/* 3. 3D COMPONENT HOTSPOT PINS (Only visible during Stage 05: Exhibition) */}
        {isExhibitionMode &&
          story.hotspots.map((hotspot: HotspotItem) => {
            const isActive = hotspot.id === activeHotspotId;
            return (
              <group key={hotspot.id} position={hotspot.position}>
                <Html
                  center
                  distanceFactor={7.5}
                  zIndexRange={[100, 0]}
                  style={{ pointerEvents: 'auto' }}
                >
                  <button
                    type="button"
                    className={`hotspot-pin-btn ${isActive ? 'hotspot-active' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectHotspot(hotspot.id);
                    }}
                    title={`${hotspot.indexStr} — ${hotspot.label}`}
                  >
                    <span className="pin-badge">{hotspot.indexStr}</span>
                    <span className="pin-label">{hotspot.label}</span>
                  </button>
                </Html>
              </group>
            );
          })}
      </group>
    </group>
  );
};
