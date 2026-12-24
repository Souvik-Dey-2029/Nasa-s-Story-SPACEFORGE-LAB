# PERFORMANCE TEST REPORT (Final Pass)

## 1. Measured Build & Asset Results
- `npm run validate`: **Passed** (7 objects, 0 errors).
- `npm run assets:verify`: **Passed** (16/16 GLB assets decoded cleanly with `MeshoptDecoder`).
- `npm run build` (`tsc -b` + `vite build`): **Passed** (821 modules transformed, 0 errors).
- **`public/models/` size:** `138.36 MB` → **`10.89 MB`** (`-92.1%`).
- **`dist/` size:** `280.89 MB` → **`112.89 MB`** (`-59.8%`).

## 2. Breakdown of Remaining `dist/` (112.89 MB)
| File | Size | Category |
|---|---|---|
| `dist/Space-compressNOAUDIO-YTfullHD.mp4` | 5.77 MB | Background video |
| `dist/solarflex-space-ambient-569588.mp3` | 5.37 MB | Ambient audio |
| `dist/textures/gltf_embedded_4.png` | 4.85 MB | Standalone PNG texture |
| `dist/textures/pathfinder_airbag_normal.jpg` | 4.45 MB | Standalone normal map |
| `dist/textures/gltf_embedded_0.png` | 4.16 MB | Standalone PNG texture |
| `dist/astronaut.glb` | 3.94 MB | Optimized hero GLB |
| `dist/textures/meridiani_victoria_ortho_full.jpg` | 3.26 MB | Mars ortho texture |
| `dist/textures/pathfinder_airbag_lobe_4k.jpg` | 2.89 MB | Pathfinder airbag texture |
| `dist/textures/gltf_embedded_6.png` | 2.62 MB | Standalone PNG texture |
| `dist/models/moon_surface.glb` | 2.38 MB | Optimized terrain GLB |
| `dist/assets/webgl-vendor-WCpBo66x.js` | 1.25 MB (400.34 kB gzip) | Three.js / R3F vendor chunk |

## 3. GPU Disposal & Cache Safety (`src/lib/threeAssetManager.ts`)
- `useManagedGLTF(url)` tracks `refCount` and `scene` per URL.
- When `refCount` reaches `0` and inactive models exceed `MAX_INACTIVE_MODELS = 3`, `evictInactiveModels()` sets `disposed = true` (preventing double disposal), calls `disposeObject3D(entry.scene)` (disposing `BufferGeometry`, `Material`, `Texture`, and closing `ImageBitmap` instances via `tex.image.close()`), and then calls `useGLTF.clear(entry.url)`.

## 4. What Could Not Be Measured in This Environment
- **Live Chrome Task Manager / `performance.memory` / `renderer.info.memory` multi-pass profiling:** Not executed in an interactive Chrome DevTools session in this pass; GPU VRAM and CPU RAM trends across repeated `Story Mode → Model Explorer → Engineering Playground → Mission Lab → Story Mode` cycles should be recorded in Chrome Task Manager + DevTools Memory/Performance tabs.
- **Physical Mobile Device Testing:** Not performed in this environment.
