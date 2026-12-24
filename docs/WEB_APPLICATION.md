# Web Application

The web application is a Vite + React + TypeScript SPA (`src/App.tsx`).

## Key Entry Points
- **Story Mode (`/`):** `HomeEntryPage`, `AstronautCanvas`, `CinematicCanvas`, `CinematicHUD`, `ScrollStoryController`.
- **SPACEFORGE (`/spaceforge/*`):** `SpaceforgeApp` with `SpaceforgeLayout`, `OverviewPage`, `MissionExplorerPage` (`/spaceforge/explore`), `EngineeringPlaygroundPage` (`/spaceforge/playground`), and `MissionLabApp` (`/spaceforge/mission-lab`).
- **Sentinel Console (`/sentinel-console`):** Security telemetry and access monitoring.

## Build Output
`npm run build` runs `npm run validate && tsc -b && vite build`, outputting to `dist/`.
