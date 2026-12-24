# Features & Modules

## The Tale of NASA's Forgotten Legacy (Story Mode)
- **Cinematic Sequence (`src/data/cinematicData.ts`):** Scroll-driven journey through Earth/ISS, Moon, Apollo 11 Eagle, Apollo 15 LRV, Surveyor 3, Mars Pathfinder / Sojourner, Spirit & Opportunity, Kepler Space Telescope, and Epilogue (Voyager & Earth).
- **Stage Visibility:** `CinematicCanvas.tsx` gates each stage using `TIMELINE_STAGES` constants.
- **Narration & HUD:** `CinematicHUD.tsx`, `ExpeditionTrail.tsx`, `NarrationPlaybackController.ts`, and `SpatialStoryStage.tsx`.

## SPACEFORGE — Aerospace Engineering Lab
- **Overview (`/spaceforge`):** `OverviewPage.tsx` introducing Explore, Playground, and Mission Lab.
- **Model Explorer (`/spaceforge/explore`):** `MissionExplorerPage.tsx` + `ExploreViewport3D.tsx` + `modelCatalog.ts` for inspecting spacecraft models.
- **Engineering Playground (`/spaceforge/playground`):** `EngineeringPlaygroundPage.tsx` with `simulationEngine.ts` (energy, orbital, propulsion, thermal, and rescue models) and `SimulationLabPanel.tsx`.
- **Mission Lab (`/spaceforge/mission-lab`):** `MissionLabApp.tsx` interactive Mars rover simulation.
