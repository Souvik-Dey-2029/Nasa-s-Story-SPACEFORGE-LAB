# 01 — Project Overview

## 1. Dual-Destination Identity
Verified in `src/App.tsx`, the application is structured around two connected experiences:
- **Destination 1: The Tale of NASA's Forgotten Legacy (`/`)**
  - Entry component: `ScrollStoryController` (`src/components/cinematic/ScrollStoryController.tsx`).
  - Central narrative: Interactive 3D chronicle of overlooked or enduring NASA hardware across the Moon, Mars, and deep space.
  - Hardware & chapters (`src/data/cinematicData.ts`):
    - **Moon**: Tranquility Base (`apollo-11-retroreflector`), Hadley-Apennine (`apollo-lunar-roving-vehicle`), Ocean of Storms (`surveyor-3`).
    - **Mars**: Ares Vallis (`sojourner`), Gusev Crater (`spirit`), Meridiani Planum (`opportunity`).
    - **Deep Space / Epilogue**: Kepler (`KeplerStory.tsx`), Epilogue (`EpilogueStory.tsx`).
  - Features: 3D Earth/ISS/Astronaut hero, 11-milestone Expedition Trail, autoplay (`AutoplayController.ts`), narration playback (`NarrationPlaybackController.ts`), and two primary hero CTAs: **"EXPLORE THE STORY"** and **"EXPLORE THE DESKTOP"**.
- **Destination 2: SPACEFORGE LAB (`/spaceforge` & `/spaceforge/desktop`)**
  - Landing page: `SpaceforgeLandingPage.tsx` ("UNDERSTAND SPACE. EXPERIMENT WITH ENGINEERING.").
  - Desktop workspace: `SpaceforgeApp.tsx` with `SpaceforgeLayout.tsx` providing navigation across Overview, Explore, Engineering Lab, Mission Rescue, Design Studio, Orbital Lab, Experiments, and Mission Lab.

## 2. Repository Structure
- `src/` — Vite + React + Three.js web application (storytelling + SPACEFORGE web).
- `packages/spaceforge-core/` — Shared deterministic TypeScript engineering engine.
- `mobile/` — Expo SDK 58 / React Native 0.88 mobile application.
- `apps/spaceforge-mobile/` — Legacy/earlier mobile app scaffold (`App.tsx`, `app.json`, `eas.json`).
- `public/models/` — 15 `.glb` 3D hardware and terrain models.
- `api/narration/` & `server.mjs` — Express/Node server & narration endpoint.
- `docs/team-handoff/` & `docs/design-system/` — Existing project documentation.
