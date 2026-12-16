import { useMemo } from 'react';
import * as THREE from 'three';
import { useGLTF } from '@react-three/drei';
import { rng } from './noise';

interface MarsLandingEnvironmentProps {
  /** Optional position offset for the environment */
  position?: [number, number, number];
  /** Optional rotation for the environment */
  rotation?: [number, number, number];
  /** Optional random seed for boulder distribution */
  seed?: number;
}

/**
 * MarsLandingEnvironment renders the official high-resolution Mars surface terrain 3D model.
 *
 * Uses the authentic 8K-textured Martian terrain geometry (public/models/mars_surface_terrain_model.glb).
 *
 * It is integrated as the shared Martian ground environment across all three Mars surface experiences:
 * 1. Mars Pathfinder & Sojourner landing at Ares Vallis
 * 2. Spirit rover exploration at Gusev Crater
 * 3. Opportunity rover exploration at Meridiani Planum
 */
export function MarsLandingEnvironment({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  seed = 1997,
}: MarsLandingEnvironmentProps) {
  const BASE = import.meta.env.BASE_URL;

  // Load the official high-resolution Mars Surface 3D model
  const { scene } = useGLTF(`${BASE}models/mars_surface_terrain_model.glb`);

  // Configure high-resolution geometry, 8K texture filtering, and PBR materials
  const terrainModel = useMemo(() => {
    const root = scene.clone(true);

    // Bounding calculation: native span is ~13.7m x 0.73m x 13.76m
    // Scaled by 4.2 to span ~58 meters across the Martian horizon
    const scale = 4.2;
    root.scale.set(scale, scale, scale);

    // Center the model so the landing clearing rests flush at (X=0, Y=0, Z=0)
    // Transformed model center is (6.677, -2.2225, -6.713)
    root.position.set(-6.677 * scale, 2.2225 * scale, 6.713 * scale);
    root.updateMatrixWorld(true);

    // Upgrade unlit material to PBR MeshStandardMaterial to react to directional Martian sunlight and shadows
    root.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.receiveShadow = true;
        mesh.castShadow = true;

        const oldMat = mesh.material as any;
        const baseMap = oldMat?.map;

        if (baseMap) {
          baseMap.generateMipmaps = true;
          baseMap.minFilter = THREE.LinearMipmapLinearFilter;
          baseMap.magFilter = THREE.LinearFilter;
          baseMap.anisotropy = 16;
          baseMap.colorSpace = THREE.SRGBColorSpace;
          baseMap.needsUpdate = true;
        }

        // PBR Standard Material with authentic rusty Martian palette
        const mat = new THREE.MeshStandardMaterial({
          map: baseMap,
          color: new THREE.Color('#d46e3e'),
          roughness: 0.91,
          metalness: 0.05,
          side: THREE.FrontSide,
        });

        mesh.material = mat;
      }
    });

    return root;
  }, [scene]);

  // Scattered surface boulders matching Martian regolith topography
  const rocks = useMemo(() => {
    const r = rng(seed);
    return Array.from({ length: 48 }, () => {
      const angle = r() * Math.PI * 2;
      const distance = 3.6 + r() * 22; // Keep central landing area clear
      const scale = 0.09 + Math.pow(r(), 3) * 0.45;
      return {
        pos: [Math.cos(angle) * distance, scale * 0.32, Math.sin(angle) * distance] as [number, number, number],
        scale,
        rot: [r() * 3, r() * 3, r() * 3] as [number, number, number],
      };
    });
  }, [seed]);

  return (
    <group position={position} rotation={rotation}>
      {/* Official High-Resolution Mars Surface Terrain Model */}
      <primitive object={terrainModel} />

      {/* Scattered Basaltic Boulders with Martian Tone and Vacuum Shadows */}
      {rocks.map((rock, index) => (
        <mesh
          key={index}
          position={rock.pos}
          rotation={rock.rot}
          scale={[rock.scale, rock.scale * 0.72, rock.scale]}
          castShadow
          receiveShadow
        >
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial
            color="#8a3c22"
            roughness={0.93}
            metalness={0.04}
            flatShading
          />
        </mesh>
      ))}
    </group>
  );
}

// Preload the official model for instantaneous rendering during scroll transitions
useGLTF.preload(`${import.meta.env.BASE_URL}models/mars_surface_terrain_model.glb`);
