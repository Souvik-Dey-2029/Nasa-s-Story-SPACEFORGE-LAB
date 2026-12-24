import { useEffect } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

interface CacheEntry {
  url: string;
  refCount: number;
  lastUsed: number;
  scene?: THREE.Object3D;
  disposed?: boolean;
}

const MAX_INACTIVE_MODELS = 3;
const registry = new Map<string, CacheEntry>();

/**
 * Reference-aware LRU manager for GLTF/GLB assets.
 * Ensures active models are never disposed while in use, and evicts
 * least-recently-used inactive models via `useGLTF.clear(url)`.
 */
export function acquireModelRef(url: string, scene?: THREE.Object3D): void {
  const existing = registry.get(url);
  if (existing) {
    existing.refCount += 1;
    existing.lastUsed = Date.now();
    existing.disposed = false;
    if (scene && !existing.scene) existing.scene = scene;
  } else {
    registry.set(url, { url, refCount: 1, lastUsed: Date.now(), scene, disposed: false });
  }
}

export function releaseModelRef(url: string): void {
  const existing = registry.get(url);
  if (!existing) return;
  existing.refCount = Math.max(0, existing.refCount - 1);
  existing.lastUsed = Date.now();
  evictInactiveModels();
}

export function evictInactiveModels(): void {
  const inactive = Array.from(registry.values())
    .filter((e) => e.refCount === 0)
    .sort((a, b) => a.lastUsed - b.lastUsed);

  while (inactive.length > MAX_INACTIVE_MODELS) {
    const oldest = inactive.shift();
    if (!oldest || oldest.disposed) break;
    oldest.disposed = true;
    registry.delete(oldest.url);
    if (oldest.scene) {
      disposeObject3D(oldest.scene);
    }
    try {
      useGLTF.clear(oldest.url);
    } catch {
      // Ignore if already cleared
    }
  }
}

/**
 * Reference-tracked wrapper around drei's `useGLTF`.
 * Automatically acquires a model reference on mount and releases it on unmount,
 * triggering LRU eviction when inactive models exceed `MAX_INACTIVE_MODELS`.
 */
export function useManagedGLTF(url: string) {
  const gltf = useGLTF(url);
  useEffect(() => {
    acquireModelRef(url, gltf?.scene);
    return () => releaseModelRef(url);
  }, [url, gltf?.scene]);
  return gltf;
}

export function getActiveModelStats(): { totalTracked: number; activeRefs: number } {
  let activeRefs = 0;
  for (const entry of registry.values()) {
    if (entry.refCount > 0) activeRefs += 1;
  }
  return { totalTracked: registry.size, activeRefs };
}

/**
 * Safely disposes geometries, materials, and textures owned by an Object3D subtree.
 * Only call on procedural or non-shared cloned subtrees.
 */
export function disposeObject3D(root: THREE.Object3D | null | undefined): void {
  if (!root) return;
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    const mat = mesh.material;
    if (Array.isArray(mat)) {
      mat.forEach(disposeMaterial);
    } else if (mat) {
      disposeMaterial(mat);
    }
  });
}

function disposeMaterial(mat: THREE.Material): void {
  for (const value of Object.values(mat)) {
    if (value && typeof value === 'object' && 'isTexture' in value && (value as THREE.Texture).isTexture) {
      const tex = value as THREE.Texture;
      if (typeof ImageBitmap !== 'undefined' && tex.image instanceof ImageBitmap) {
        tex.image.close();
      }
      tex.dispose();
    }
  }
  mat.dispose();
}
