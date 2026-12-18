# 07 — 3D Assets and Models Inventory

## 1. Repository `.glb` Assets (`public/models/`)
15 `.glb` files are present in `public/models/`:
- `opportunity.glb` (11.9 MB) — **Verified rendering** in browser WebGL `<canvas>` on `/spaceforge/desktop` and `/spaceforge/explore`.
- `opportunity-hf.glb` (41 KB)
- `spirit.glb` (11.9 MB)
- `lunar-module.glb` (740 KB)
- `insight.glb` (1.96 MB)
- `voyager.glb` (297 KB)
- `kepler.glb` (271 KB)
- `iss.glb` (3.50 MB)
- `aqua.glb` (9.11 MB)
- `apollo-soyuz.glb` (953 KB)
- `dsn-70m-dish.glb` (2.22 MB)
- `pathfinder_airbags.glb` (76 KB)
- `moon-surface.glb` (1.81 MB)
- `moon_surface.glb` (60.05 MB)
- `mars_surface_terrain_model.glb` (40.25 MB)

## 2. Web vs Mobile 3D Rendering
- **Web**: Uses `@react-three/fiber` + `@react-three/drei` (`ModelViewer.tsx`) loading from `/models/*.glb`.
- **Mobile**: Has `ModelViewer3D.tsx` and `ModelViewer3D.web.tsx`, but Expo Go / native device runtime has not been verified in this audit.
- **Known Network Issue**: Browser HUD reported `HTTP 403 Forbidden` for some `/models/*.glb` and `/textures/*.jpg` requests when navigating to `/spaceforge/orbital` and `/spaceforge/experiments`.
