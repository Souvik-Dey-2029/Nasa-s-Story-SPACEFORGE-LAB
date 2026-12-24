import React, { useEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { clone as skeletonClone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import type { RoverDesign } from '../../../../../packages/spaceforge-core/src/index';
import type { PlaygroundMode } from '../../layouts/SpaceforgeLayout';
import type { VisualFeedbackState } from '../modelInteractionMap';

export interface PlaygroundModelInstanceProps {
  path: string;
  wireframe: boolean;
  mode: PlaygroundMode;
  visualFeedback: VisualFeedbackState;
  activeDesignCategory: string | null;
  design?: RoverDesign;
  dustPct?: number;
  driveHours?: number;
  /** Optional mapped component names for targeted highlighting/articulation */
  solarComponentNames?: string[];
  mobilityComponentNames?: string[];
  commsComponentNames?: string[];
  /** Simulation-driven articulation values */
  solarTiltRad?: number;
  wheelSpinRate?: number;
  isSimulating?: boolean;
}

interface OriginalMaterialSnapshot {
  emissiveHex: number;
  emissiveIntensity: number;
  colorHex: number;
  opacity: number;
  transparent: boolean;
}

/**
 * Isolated 3D model instance for Engineering Playground.
 * Uses SkeletonUtils.clone and deep-clones all materials so that
 * playground visual effects never mutate the shared useGLTF cache.
 */
export const PlaygroundModelInstance: React.FC<PlaygroundModelInstanceProps> = ({
  path,
  wireframe,
  mode,
  visualFeedback,
  activeDesignCategory,
  design,
  dustPct = 15,
  driveHours = 0,
  solarComponentNames = [],
  mobilityComponentNames = [],
  commsComponentNames = [],
  solarTiltRad = 0,
  wheelSpinRate = 0,
  isSimulating = false,
}) => {
  const { scene } = useGLTF(path);
  const origSnapshots = useRef<Map<string, OriginalMaterialSnapshot>>(new Map());
  const clonedMaterials = useRef<THREE.Material[]>([]);
  const wheelGroupRef = useRef<THREE.Group>(null);

  const clonedScene = useMemo(() => {
    const clone = skeletonClone(scene);
    origSnapshots.current.clear();
    clonedMaterials.current = [];

    clone.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.isMesh && mesh.material) {
        if (Array.isArray(mesh.material)) {
          mesh.material = mesh.material.map((mat) => {
            const clonedMat = mat.clone();
            clonedMaterials.current.push(clonedMat);
            return clonedMat;
          });
          const first = mesh.material[0] as THREE.MeshStandardMaterial | undefined;
          if (first) {
            origSnapshots.current.set(mesh.uuid, {
              emissiveHex: first.emissive ? first.emissive.getHex() : 0x000000,
              emissiveIntensity: first.emissiveIntensity ?? 0,
              colorHex: first.color ? first.color.getHex() : 0xffffff,
              opacity: first.opacity ?? 1,
              transparent: first.transparent ?? false,
            });
          }
        } else {
          const clonedMat = mesh.material.clone();
          clonedMaterials.current.push(clonedMat);
          mesh.material = clonedMat;
          const std = clonedMat as THREE.MeshStandardMaterial;
          origSnapshots.current.set(mesh.uuid, {
            emissiveHex: std.emissive ? std.emissive.getHex() : 0x000000,
            emissiveIntensity: std.emissiveIntensity ?? 0,
            colorHex: std.color ? std.color.getHex() : 0xffffff,
            opacity: std.opacity ?? 1,
            transparent: std.transparent ?? false,
          });
        }
      }
    });

    return clone;
  }, [scene]);

  // Dispose cloned materials on unmount or model change
  useEffect(() => {
    return () => {
      clonedMaterials.current.forEach((m) => m.dispose());
      clonedMaterials.current = [];
    };
  }, [clonedScene]);

  // Apply wireframe & targeted component visual feedback strictly to the cloned instance
  useEffect(() => {
    const solarSet = new Set(solarComponentNames.map((n) => n.toLowerCase()));
    const mobilitySet = new Set(mobilityComponentNames.map((n) => n.toLowerCase()));
    const commsSet = new Set(commsComponentNames.map((n) => n.toLowerCase()));

    clonedScene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh || !mesh.material) return;

      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      const snap = origSnapshots.current.get(mesh.uuid);
      const nameLower = (mesh.name || '').toLowerCase();

      const isSolar = solarSet.has(nameLower) || nameLower.includes('panel') || nameLower.includes('solar');
      const isMobility = mobilitySet.has(nameLower) || nameLower.includes('wheel');
      const isComms = commsSet.has(nameLower) || nameLower.includes('dish') || nameLower.includes('antenna');

      mats.forEach((mat) => {
        const std = mat as THREE.MeshStandardMaterial;
        std.wireframe = wireframe;

        // Restore baseline before applying targeted mode effects
        if (snap && std.emissive) {
          std.emissive.setHex(snap.emissiveHex);
          std.emissiveIntensity = snap.emissiveIntensity;
        }

        if (mode === 'energy' && isSolar && std.emissive) {
          std.emissive.set(visualFeedback.solarHighlightColor);
          std.emissiveIntensity = visualFeedback.solarEmissiveIntensity;
        } else if (mode === 'rescue') {
          if (visualFeedback.dustOpacity > 0.15 && isSolar && std.emissive) {
            std.emissive.set('#D4774E');
            std.emissiveIntensity = Math.min(0.6, visualFeedback.dustOpacity);
          }
          if (!visualFeedback.commsActive && isComms && std.emissive) {
            std.emissive.set('#EF4444');
            std.emissiveIntensity = 0.5;
          }
        } else if (mode === 'design' && activeDesignCategory && std.emissive) {
          const match =
            (activeDesignCategory === 'solar' && isSolar) ||
            (activeDesignCategory === 'wheels' && isMobility) ||
            (activeDesignCategory === 'comms' && isComms);
          if (match) {
            std.emissive.set('#E5B96B');
            std.emissiveIntensity = 0.45;
          }
        }
      });
    });
  }, [
    clonedScene,
    wireframe,
    mode,
    visualFeedback,
    activeDesignCategory,
    solarComponentNames,
    mobilityComponentNames,
    commsComponentNames,
  ]);

  const bounds = useMemo(() => {
    const box = new THREE.Box3().setFromObject(clonedScene);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    return {
      minY: box.min.y,
      maxY: box.max.y,
      w: Math.max(0.6, size.x),
      h: Math.max(0.6, size.y),
      d: Math.max(0.6, size.z),
      cx: center.x,
      cy: center.y,
      cz: center.z,
    };
  }, [clonedScene]);

  // Subtle simulation-driven articulation for mapped components & added wheels
  useFrame((_, delta) => {
    if (wheelGroupRef.current && driveHours > 0) {
      wheelGroupRef.current.children.forEach((wheel) => {
        wheel.rotation.x += delta * Math.min(3.5, 0.6 + driveHours * 0.4);
      });
    }
    if (!isSimulating) return;
    const solarSet = new Set(solarComponentNames.map((n) => n.toLowerCase()));
    const mobilitySet = new Set(mobilityComponentNames.map((n) => n.toLowerCase()));

    clonedScene.traverse((obj) => {
      const nameLower = (obj.name || '').toLowerCase();
      if (solarSet.has(nameLower) && solarTiltRad !== 0) {
        obj.rotation.x = THREE.MathUtils.lerp(obj.rotation.x, solarTiltRad, 0.1);
      }
      if (mobilitySet.has(nameLower) && wheelSpinRate !== 0) {
        obj.rotation.z += delta * wheelSpinRate;
      }
    });
  });

  // Determine procedural hardware additions based on Design selections
  const mobilityId = design?.mobilityId ?? '';
  const extraWheelPairs =
    mobilityId.includes('rocker') || mobilityId.includes('6') || mobilityId.includes('six')
      ? 2 // +2 wheels (going from 4 to 6)
      : mobilityId.includes('heavy') || mobilityId.includes('8')
        ? 4 // +4 wheels
        : mode === 'design' && activeDesignCategory === 'mobility'
          ? 2
          : 0;

  const hasSolarUpgrade =
    Boolean(design?.solarId) && !design?.solarId.includes('std') && !design?.solarId.includes('basic');
  const hasBatteryUpgrade =
    Boolean(design?.batteryId) && !design?.batteryId.includes('std') && !design?.batteryId.includes('basic');
  const hasCommsUpgrade =
    Boolean(design?.commsId) && !design?.commsId.includes('std') && !design?.commsId.includes('basic');
  const hasPayloadUpgrade =
    Boolean(design?.payloadId) && !design?.payloadId.includes('std') && !design?.payloadId.includes('basic');

  const wheelRadius = Math.min(0.18, bounds.w * 0.11);
  const wheelY = bounds.minY + wheelRadius;

  return (
    <group>
      <primitive object={clonedScene} />

      {/* Virtual Martian / Lunar Testbed Ground & Dust Haze */}
      <mesh position={[bounds.cx, bounds.minY - 0.02, bounds.cz]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[Math.max(bounds.w, bounds.d) * 1.15, 48]} />
        <meshStandardMaterial
          color="#C5B9A5"
          roughness={0.95}
          metalness={0.05}
          transparent
          opacity={0.45 + Math.min(0.4, (dustPct / 100) * 0.45)}
        />
      </mesh>

      {/* Added Mobility Wheels (e.g. 4 -> 6 wheels adds 2 physical wheels) */}
      {extraWheelPairs > 0 && (
        <group ref={wheelGroupRef}>
          {Array.from({ length: extraWheelPairs }).map((_, idx) => {
            const side = idx % 2 === 0 ? -1 : 1;
            const pairIndex = Math.floor(idx / 2);
            const zOffset = pairIndex === 0 ? 0 : bounds.d * 0.36 * (pairIndex % 2 === 0 ? 1 : -1);
            return (
              <mesh
                key={`extra-wheel-${idx}`}
                position={[bounds.cx + side * (bounds.w * 0.48), wheelY, bounds.cz + zOffset]}
                rotation={[0, 0, Math.PI / 2]}
              >
                <cylinderGeometry args={[wheelRadius, wheelRadius, wheelRadius * 0.75, 20]} />
                <meshStandardMaterial color="#3A3834" roughness={0.7} metalness={0.45} />
              </mesh>
            );
          })}
        </group>
      )}

      {/* Upgraded Deployable Solar Wing Extensions */}
      {hasSolarUpgrade && (
        <group>
          {[-1, 1].map((side) => (
            <mesh
              key={`solar-wing-${side}`}
              position={[bounds.cx + side * (bounds.w * 0.62), bounds.cy + bounds.h * 0.12, bounds.cz]}
            >
              <boxGeometry args={[bounds.w * 0.36, 0.025, bounds.d * 0.48]} />
              <meshStandardMaterial
                color="#2E4057"
                roughness={0.25}
                metalness={0.7}
                emissive={visualFeedback.solarHighlightColor}
                emissiveIntensity={visualFeedback.solarEmissiveIntensity * 0.6}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* Upgraded External Battery Pack */}
      {hasBatteryUpgrade && (
        <mesh position={[bounds.cx, bounds.cy, bounds.cz - bounds.d * 0.46]}>
          <boxGeometry args={[bounds.w * 0.28, bounds.h * 0.2, bounds.d * 0.16]} />
          <meshStandardMaterial color="#B89453" roughness={0.35} metalness={0.6} />
        </mesh>
      )}

      {/* Upgraded High-Gain Comms Dish */}
      {hasCommsUpgrade && (
        <mesh position={[bounds.cx + bounds.w * 0.2, bounds.maxY + 0.08, bounds.cz - bounds.d * 0.15]} rotation={[0.45, 0, 0]}>
          <coneGeometry args={[bounds.w * 0.14, bounds.h * 0.14, 24, 1, true]} />
          <meshStandardMaterial color="#F5F2EB" roughness={0.3} metalness={0.5} side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* Upgraded Science Payload Pod */}
      {hasPayloadUpgrade && (
        <mesh position={[bounds.cx - bounds.w * 0.18, bounds.maxY + 0.06, bounds.cz + bounds.d * 0.2]}>
          <boxGeometry args={[bounds.w * 0.16, bounds.h * 0.14, bounds.d * 0.16]} />
          <meshStandardMaterial color="#C76A3B" roughness={0.4} metalness={0.5} />
        </mesh>
      )}
    </group>
  );
};
