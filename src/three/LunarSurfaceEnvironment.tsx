import { useMemo, Suspense, Component } from 'react';
import * as THREE from 'three';
import { useTexture } from '@react-three/drei';
import { useManagedGLTF } from '../lib/threeAssetManager';
import { rng } from './noise';
import { useAdaptiveQuality } from '../lib/useAdaptiveQuality';

interface LunarSurfaceEnvironmentProps {
  /** Optional position offset for the environment */
  position?: [number, number, number];
  /** Optional rotation for the environment */
  rotation?: [number, number, number];
}

/**
 * BalancedLunarSurface renders the lightweight 1.72MB Moon Surface 3D model with 2K PBR textures.
 * Ideal for Low and Medium quality tiers, mobile devices, and integrated graphics.
 */
function BalancedLunarSurface() {
  const BASE = import.meta.env.BASE_URL;
  const { scene } = useManagedGLTF(`${BASE}models/moon-surface.glb`);
  const [diffuseMap, normalMap, roughnessMap] = useTexture([
    `${BASE}diffuse.jpg`,
    `${BASE}normal.jpg`,
    `${BASE}roughness.jpg`,
  ]);

  useMemo(() => {
    diffuseMap.colorSpace = THREE.SRGBColorSpace;
    diffuseMap.wrapS = THREE.RepeatWrapping;
    diffuseMap.wrapT = THREE.RepeatWrapping;
    diffuseMap.anisotropy = 4;

    normalMap.wrapS = THREE.RepeatWrapping;
    normalMap.wrapT = THREE.RepeatWrapping;
    normalMap.anisotropy = 4;

    roughnessMap.wrapS = THREE.RepeatWrapping;
    roughnessMap.wrapT = THREE.RepeatWrapping;
    roughnessMap.anisotropy = 4;
  }, [diffuseMap, normalMap, roughnessMap]);

  const terrainModel = useMemo(() => {
    const root = scene.clone(true);
    root.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.receiveShadow = true;
        mesh.material = new THREE.MeshStandardMaterial({
          map: diffuseMap,
          normalMap: normalMap,
          normalScale: new THREE.Vector2(1.15, 1.15),
          roughnessMap: roughnessMap,
          roughness: 0.94,
          metalness: 0.02,
          color: new THREE.Color('#dcd9cf'),
        });
      }
    });
    return root;
  }, [scene, diffuseMap, normalMap, roughnessMap]);

  return <primitive object={terrainModel} />;
}

/**
 * HighQualityLunarSurface renders the 124.74MB Giorgi Samukashvili Moon Surface 3D model with 8K PBR textures.
 * Reserved for High quality tier on systems with dedicated GPUs and high VRAM.
 */
function HighQualityLunarSurface() {
  const BASE = import.meta.env.BASE_URL;
  const { scene } = useManagedGLTF(`${BASE}models/moon_surface.glb`);

  const terrainModel = useMemo(() => {
    const root = scene.clone(true);
    const box = new THREE.Box3().setFromObject(root);
    const center = box.getCenter(new THREE.Vector3());
    const scale = 0.01;
    root.scale.set(scale, scale, scale);
    root.position.set(-center.x * scale, 2.3807, -center.z * scale);
    root.updateMatrixWorld(true);

    root.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.receiveShadow = true;
        mesh.castShadow = true;

        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (mat) {
          mat.side = THREE.FrontSide;
          mat.color = new THREE.Color('#dcd9cf');
          mat.roughness = 0.94;
          mat.metalness = 0.02;

          if (mat.map) {
            mat.map.generateMipmaps = true;
            mat.map.minFilter = THREE.LinearMipmapLinearFilter;
            mat.map.magFilter = THREE.LinearFilter;
            mat.map.anisotropy = 16;
            mat.map.colorSpace = THREE.SRGBColorSpace;
            mat.map.needsUpdate = true;
          }

          if (mat.normalMap) {
            mat.normalMap.generateMipmaps = true;
            mat.normalMap.minFilter = THREE.LinearMipmapLinearFilter;
            mat.normalMap.magFilter = THREE.LinearFilter;
            mat.normalMap.anisotropy = 16;
            mat.normalScale = new THREE.Vector2(1.15, 1.15);
            mat.normalMap.needsUpdate = true;
          }

          if (mat.roughnessMap) {
            mat.roughnessMap.generateMipmaps = true;
            mat.roughnessMap.minFilter = THREE.LinearMipmapLinearFilter;
            mat.roughnessMap.magFilter = THREE.LinearFilter;
            mat.roughnessMap.anisotropy = 16;
            mat.roughnessMap.needsUpdate = true;
          }

          mat.needsUpdate = true;
        }
      }
    });

    return root;
  }, [scene]);

  return <primitive object={terrainModel} />;
}

class SafeHighQualityLunarSurface extends Component<object, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(err: any) {
    console.warn('High-resolution Moon surface encountered an issue; smoothly falling back to balanced lunar terrain:', err);
  }
  render() {
    return this.state.hasError ? <BalancedLunarSurface /> : <HighQualityLunarSurface />;
  }
}

/**
 * LunarSurfaceEnvironment renders the lunar surface with adaptive Level of Detail (LOD):
 * - Low & Medium Tiers: Balanced 1.72MB model + 2K maps.
 * - High Tier: Master 57.27MB model with 8K textures and 16x anisotropic filtering.
 */
export function LunarSurfaceEnvironment({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: LunarSurfaceEnvironmentProps) {
  const { config } = useAdaptiveQuality();

  // Scattered surface boulders matching the crater topography and regolith color
  const rocks = useMemo(() => {
    const r = rng(42);
    const count = Math.round(36 * config.particleDensity);
    return Array.from({ length: count }, () => {
      const angle = r() * Math.PI * 2;
      const distance = 4.2 + r() * 20; // Keep landing center clear
      const scale = 0.08 + Math.pow(r(), 3) * 0.38;
      return {
        pos: [Math.cos(angle) * distance, scale * 0.35, Math.sin(angle) * distance] as [number, number, number],
        scale,
        rot: [r() * 3, r() * 3, r() * 3] as [number, number, number],
      };
    });
  }, [config.particleDensity]);

  return (
    <group position={position} rotation={rotation}>
      {/* Adaptive Terrain Model (LOD: Low/Medium 1.72MB vs High 57.27MB) */}
      <Suspense fallback={null}>
        {config.terrainLod === 'high' ? (
          <SafeHighQualityLunarSurface />
        ) : (
          <BalancedLunarSurface />
        )}
      </Suspense>

      {/* Scattered Regolith Boulders with Tier-Based Density */}
      {rocks.map((rock, index) => (
        <mesh
          key={index}
          position={rock.pos}
          rotation={rock.rot}
          scale={[rock.scale, rock.scale * 0.75, rock.scale]}
          castShadow={config.enableRealtimeShadows}
          receiveShadow={config.enableRealtimeShadows}
        >
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial
            color="#8c8982"
            roughness={0.94}
            metalness={0.02}
            flatShading
          />
        </mesh>
      ))}
    </group>
  );
}

// Preload the lightweight 1.72MB model for fast scene startup
// Model loaded on-demand when LunarSurfaceEnvironment mounts
