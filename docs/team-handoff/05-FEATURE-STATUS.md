# 05 — Feature Status

| Feature | Status | Notes |
|---|---|---|
| Home | Implemented, partial web issue | Header, hero, quick actions verified; `Featured Hardware` carousel cards did not render in web DOM |
| Explore Hardware | Implemented and verified | Search, 5 category filters, 2-column grid with 2D thumbnails |
| Hardware Details | Implemented and verified | 4 tabs (`Overview`, `Systems`, `Specs`, `Mission`) + provenance |
| GLB/GLTF Model Viewer | Implemented, web/native gap | `ModelViewer3D.web.tsx` built with Three.js; showed `3D Model Unavailable` on web test; native Expo Go WebGL unverified |
| Engineering Lab | Implemented and verified | 4-step guided flow (`Select` → `Configure` → `Run` → `Results`) + SOC chart |
| Rover Energy Simulation | Implemented and verified | Deterministic `simulateRoverPower` in `packages/spaceforge-core` |
| Mission Rescue | Implemented and verified | 3 scenarios in `RESCUE_SCENARIOS` |
| Mission Challenges | Implemented and verified | Featured carousel + `All Challenges` list + `Start Challenge →` to Lab |
| Saved Experiments (My Work) | Implemented, web worker 500 | `expo-sqlite` works on native; `expo-sqlite/web/worker.bundle` returns HTTP 500 on web |
| Experiment Comparison | Not implemented | Duplicate and delete are implemented |
| Orbital Lab | Not implemented | Out of current mobile scope |
| Mobile Navigation | Implemented and verified | 5-tab bar with `Ionicons` |
