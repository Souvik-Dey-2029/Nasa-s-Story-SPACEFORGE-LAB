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

  return <primitive object={clonedScene} />;
};
