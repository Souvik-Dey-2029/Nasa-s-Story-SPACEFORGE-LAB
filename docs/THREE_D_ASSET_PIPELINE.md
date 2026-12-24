# 3D Asset Pipeline

## Optimization Architecture
- **Master Assets (`assets-master/`):** Original unmodified GLBs preserved outside production.
- **Production Assets (`public/astronaut.glb`, `public/models/*.glb`):** Optimized with `gltf-transform optimize` (Meshopt geometry compression, dedup, prune, weld, sparse) and `sharp` (WebP texture encoding, max 2048px for terrain, 1024px/512px for spacecraft).
- **Runtime Decoding:**
  - React Three Fiber (`useManagedGLTF` / `useGLTF`) decodes Meshopt automatically.
  - `AstronautCanvas.tsx` configures `GLTFLoader` with `MeshoptDecoder` from `three/examples/jsm/libs/meshopt_decoder.module.js`.

## Asset Scripts (`package.json`)
- `npm run assets:inspect` — Inspects meshes, materials, textures, animations, and extensions.
- `npm run assets:optimize` — Runs Meshopt + WebP optimization from `assets-master/`.
- `npm run assets:verify` — Verifies all 16 production GLBs decode cleanly with `MeshoptDecoder`.
- `npm run assets:report` — Prints the current asset inventory table to the terminal.

## Pending Future Optimization
- KTX2/Basis Universal (`KHR_texture_basisu` + `KTX2Loader.detectSupport(renderer)`) is not yet implemented; textures currently use `EXT_texture_webp`.
