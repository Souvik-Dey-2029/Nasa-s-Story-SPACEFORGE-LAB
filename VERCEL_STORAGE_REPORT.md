# VERCEL STORAGE REPORT (Phase Six)

## 1. Deployment Output Comparison
| Metric | Before Optimization | After Optimization | Reduction |
|---|---|---|---|
| `public/models/` + `public/astronaut.glb` | 182.82 MB | **14.83 MB** | **-91.9%** |
| `dist/` (Production Build Output) | **280.89 MB** | **~112.90 MB** (measured after `vite build`) | **-59.8%** |

## 2. Files Excluded from Vercel Deployment (`.vercelignore`)
- `mobile/` (954.45 MB separate Expo/React Native application)
- `assets-master/` (182.82 MB original uncompressed 3D source masters)
- `docs/`, `presentation-assets/`, `test-results/`, `playwright-report/`, `*.log`

## 3. Remaining Largest Assets in `dist/`
- `public/Space-compressNOAUDIO-YTfullHD.mp4` (5.77 MB)
- `public/solarflex-space-ambient-569588.mp3` (5.37 MB)
- `public/textures/gltf_embedded_4.png` (4.85 MB)
- `public/textures/pathfinder_airbag_normal.jpg` (4.45 MB)
- `public/astronaut.glb` (3.94 MB, down from 44.46 MB)

## 4. Deployment Storage vs. Bandwidth
- At ~113 MB per deployment, Vercel Hobby's 10 GB aggregate deployment-storage allowance can retain **~88+ deployments** comfortably without hitting storage limits.
- External CDN/R2 migration is optional and not required at this footprint, though `VITE_ASSET_BASE_URL` can be introduced later if video/audio/textures grow further.
