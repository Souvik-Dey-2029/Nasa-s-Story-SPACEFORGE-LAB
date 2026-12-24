# Product Architecture

![Product Ecosystem](./assets/product-ecosystem.svg)

## System Overview
1. **UI & Routing (`src/App.tsx`):**
   - Root `/` renders **The Tale of NASA's Forgotten Legacy** (`HomeEntryPage`, `CinematicCanvas`, `CinematicHUD`, `SpatialStoryStage`).
   - `/spaceforge/*` renders **SPACEFORGE** (`SpaceforgeApp` with `OverviewPage`, `MissionExplorerPage`, `EngineeringPlaygroundPage`, `MissionLabApp`).
   - `/sentinel-console` renders `SentinelConsole` for security telemetry.
2. **3D Rendering Layer (`src/three/`, `src/components/hero/`):**
   - React Three Fiber `<Canvas>` instances (`CinematicCanvas`, `ModelViewer`, `HeroScene`, `GlobeScene`, `HangarScene`, `LandingScene`) plus `AstronautCanvas` (Three.js `GLTFLoader` + `MeshoptDecoder`).
3. **Asset & Lifecycle Manager (`src/lib/threeAssetManager.ts`):**
   - `useManagedGLTF(url)` wraps `useGLTF(url)` with reference counting (`acquireModelRef`, `releaseModelRef`), LRU eviction (`MAX_INACTIVE_MODELS = 3`), and GPU resource disposal (`disposeObject3D`, `ImageBitmap.close()`).
4. **Serverless API Layer (`api/`):**
   - `api/narration/generate.ts` — Narration generation endpoint.
   - `api/security.ts` — Sentinel security telemetry and access control.
5. **Independent Mobile App (`mobile/`):**
   - Separate Expo / React Native application (`expo-router`) with its own `package.json` and bundled assets.

![SpaceForge Architecture](./assets/spaceforge-architecture.svg)
