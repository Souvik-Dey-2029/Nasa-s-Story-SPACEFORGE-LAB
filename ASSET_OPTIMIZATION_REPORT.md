# ASSET OPTIMIZATION REPORT (Phase One)

## 1. Pipeline Architecture
- **Master Assets (Preserved):** `assets-master/` stores the original unmodified source GLBs (`astronaut.glb` and `public/models/*.glb`).
- **Production Assets:** `public/astronaut.glb` and `public/models/*.glb` contain the optimized runtime assets.
- **Reproducible Scripts (`package.json`):**
  - `npm run assets:inspect` — Inspects all GLB meshes, materials, textures, animations, and extensions.
  - `npm run assets:optimize` — Runs `gltf-transform optimize` (Meshopt + dedup + prune + weld + sparse) followed by `sharp` WebP texture compression.
  - `npm run assets:verify` — Decodes and validates all production GLBs with `MeshoptDecoder`.
  - `npm run assets:report` — Outputs the current asset inventory table.

## 2. Per-Asset Optimization Results
| Asset | Original Size | Optimized Size | Reduction | Compression & Texture Method |
|---|---|---|---|---|
| `public/models/moon_surface.glb` | 57.27 MB | **2.38 MB** | **-95.8%** | Meshopt + WebP (max 2048px, q85) |
| `public/astronaut.glb` | 44.46 MB | **3.94 MB** | **-91.1%** | Meshopt + WebP (max 1024px, q85) |
| `public/models/mars_surface_terrain_model.glb` | 38.38 MB | **1.34 MB** | **-96.5%** | Meshopt + WebP (max 2048px, q85) |
| `public/models/opportunity.glb` | 11.36 MB | **1.08 MB** | **-90.5%** | Meshopt + WebP (max 1024px, q85) |
| `public/models/spirit.glb` | 11.36 MB | **1.08 MB** | **-90.5%** | Meshopt + WebP (max 1024px, q85) |
| `public/models/aqua.glb` | 8.68 MB | **0.25 MB** | **-97.1%** | Meshopt |
| `public/models/iss.glb` | 3.34 MB | **0.89 MB** | **-73.5%** | Meshopt |
| `public/models/dsn-70m-dish.glb` | 2.11 MB | **0.29 MB** | **-86.4%** | Meshopt |
| `public/models/moon-surface.glb` | 1.72 MB | **0.23 MB** | **-86.7%** | Meshopt |
| `public/models/apollo-soyuz.glb` | 0.91 MB | **0.16 MB** | **-82.4%** | Meshopt |
| `public/models/pathfinder_airbags.glb` | 0.07 MB | **0.03 MB** | **-62.6%** | Meshopt |
| `public/models/insight.glb` | 1.87 MB | 1.87 MB | — | Pre-existing Meshopt |
| `public/models/kepler.glb` | 0.26 MB | 0.26 MB | — | Pre-existing Meshopt |
| `public/models/lunar-module.glb` | 0.71 MB | 0.71 MB | — | Pre-existing Meshopt |
| `public/models/opportunity-hf.glb` | 0.04 MB | 0.04 MB | — | Pre-existing Meshopt |
| `public/models/voyager.glb` | 0.28 MB | 0.28 MB | — | Pre-existing Meshopt |

**Total 3D GLB Footprint (`astronaut.glb` + `public/models/*.glb`):** Reduced from **182.82 MB** to **~14.83 MB** (**~91.9% reduction**).
