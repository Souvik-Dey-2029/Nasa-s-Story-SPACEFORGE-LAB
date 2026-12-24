# Performance Engineering

## Measured Improvements
- **3D Model Directory (`public/models/`):** `138.36 MB` → **`10.89 MB`** (`-92.1%`).
- **Production Build (`dist/`):** `280.89 MB` → **`112.89 MB`** (`-59.8%`).
- **GLB Verification:** `16/16` assets passed `npm run assets:verify`.

## Runtime Architecture
- **On-Demand Loading:** Removed eager top-level `useGLTF.preload(...)` calls from Story Mode stages so models load only when their stage mounts.
- **Reference-Aware LRU & GPU Disposal (`src/lib/threeAssetManager.ts`):** `useManagedGLTF(url)` tracks `refCount` and `scene` per URL. When `refCount === 0` and inactive models exceed `MAX_INACTIVE_MODELS = 3`, `evictInactiveModels()` disposes geometries, materials, textures, closes owned `ImageBitmap`s, and clears `useGLTF` cache.
- **Tab-Visibility Render Pausing (`src/lib/usePageVisibility.ts`):** `CinematicCanvas.tsx` and `ModelViewer.tsx` switch `frameloop` to `'never'` when `document.hidden` is true.

## Unverified / Pending
- Physical mobile device profiling and multi-pass live Chrome Task Manager / DevTools heap profiling were not executed in this environment.
