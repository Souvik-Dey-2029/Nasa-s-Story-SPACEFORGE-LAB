# PERFORMANCE AUDIT (Phase Zero Baseline)

## 1. Repository & Build Footprint Baseline
| Metric | Measured Size |
|---|---|
| `dist/` (Production Build Output) | **280.89 MB** |
| `public/` (Static Assets copied to `dist/`) | **278.65 MB** |
| `public/models/` (GLB 3D Assets) | **138.36 MB** |
| `mobile/` (Separate Expo/React Native App) | **954.45 MB** |

## 2. Largest Individual Assets in `public/`
| File Path | Size (MB) | Notes |
|---|---|---|
| `public/models/moon_surface.glb` | 57.27 MB | Uncompressed geometry + 3× 8192×8192 textures (~768 MB GPU VRAM) |
| `public/astronaut.glb` | 44.46 MB | Uncompressed geometry + 8× PNG textures (2048×2048 / 1024×1024), `KHR_materials_pbrSpecularGlossiness` |
| `public/models/mars_surface_terrain_model.glb` | 38.38 MB | Uncompressed geometry + 1× 8192×8192 JPEG texture (~256 MB GPU VRAM) |
| `public/models/opportunity.glb` | 11.36 MB | Uncompressed geometry + 12× 1024×1024 PNG textures |
| `public/models/spirit.glb` | 11.36 MB | Uncompressed geometry + 12× 1024×1024 PNG textures (byte-identical to `opportunity.glb`) |
| `public/models/aqua.glb` | 8.68 MB | Uncompressed geometry, 28 meshes, 23 materials |
| `public/Space-compressNOAUDIO-YTfullHD.mp4` | 5.77 MB | Background video |
| `public/solarflex-space-ambient-569588.mp3` | 5.37 MB | Ambient audio |
| `public/textures/gltf_embedded_4.png` | 4.85 MB | Uncompressed PNG texture |
| `public/textures/pathfinder_airbag_normal.jpg` | 4.45 MB | 4K JPEG normal map |
| `public/textures/gltf_embedded_0.png` | 4.16 MB | Uncompressed PNG texture |
| `public/models/iss.glb` | 3.34 MB | Uncompressed geometry, 105 meshes, 39 PNG textures |

## 3. 3D Asset Inventory (`scripts/assets-inspect.mjs`)
- **Already Meshopt-compressed:** `insight.glb` (1.87 MB), `kepler.glb` (0.26 MB), `lunar-module.glb` (0.71 MB), `opportunity-hf.glb` (0.04 MB), `voyager.glb` (0.28 MB).
- **Uncompressed / Heavy:** `astronaut.glb` (44.46 MB), `moon_surface.glb` (57.27 MB), `mars_surface_terrain_model.glb` (38.38 MB), `opportunity.glb` (11.36 MB), `spirit.glb` (11.36 MB), `aqua.glb` (8.68 MB), `iss.glb` (3.34 MB), `dsn-70m-dish.glb` (2.11 MB), `moon-surface.glb` (1.72 MB), `apollo-soyuz.glb` (0.91 MB), `pathfinder_airbags.glb` (0.07 MB).

## 4. JavaScript Bundle Baseline (`vite build`)
| Chunk | Size | Gzip |
|---|---|---|
| `dist/assets/webgl-vendor-WCpBo66x.js` | 1,311.17 kB | 400.34 kB |
| `dist/assets/index-lnAFSz3A.js` | 459.92 kB | 126.07 kB |
| `dist/assets/MissionLabApp-D56vDWq6.js` | 178.50 kB | 44.17 kB |
| `dist/assets/animation-vendor-CnVUfoQ8.js` | 82.96 kB | 31.16 kB |
| `dist/assets/modelCatalog-GCTHoBxE.js` | 82.41 kB | 26.49 kB |
| `dist/assets/EngineeringPlaygroundPage-3y6FlGmJ.js` | 52.63 kB | 14.11 kB |

## 5. Root Causes Identified
1. **Uncompressed 3D Assets & 8K Textures:** `moon_surface.glb` (57.27 MB), `astronaut.glb` (44.46 MB), `mars_surface_terrain_model.glb` (38.38 MB), `opportunity.glb` (11.36 MB), `spirit.glb` (11.36 MB), and `aqua.glb` (8.68 MB) ship uncompressed geometry and oversized PNG/8K textures, driving >1 GB of GPU VRAM and CPU RAM.
2. **Continuous 60fps Rendering (`frameloop="always"`):** R3F `<Canvas>` instances render continuously even when idle or off-screen, causing sustained GPU/CPU load and laptop fan spin-up.
3. **Lack of Reference-Aware Disposal & Context Cleanup:** Three.js geometries, materials, and textures are not systematically disposed when scenes unmount, and `useGLTF` caches accumulate across routes.
4. **No `.vercelignore`:** Without `.vercelignore`, `mobile/` (954.45 MB) and raw/dev artifacts risk being uploaded during Vercel builds.
