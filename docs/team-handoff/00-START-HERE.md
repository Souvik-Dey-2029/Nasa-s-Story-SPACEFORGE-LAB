# 00 — Start Here

## Product Overview
**SPACEFORGE LAB** is an interactive space engineering learning application. It lets students, educators, and robotics clubs explore space hardware, inspect 3D models, run deterministic rover energy simulations, and solve mission-inspired engineering challenges.

*Disclaimer: SPACEFORGE LAB is an independent educational project. It is not affiliated with, endorsed by, or flight-qualified by NASA.*

## Current State
- **Web App (`src/`)**: Vite + React + Three.js web experience.
- **Mobile App (`mobile/`)**: Expo SDK 58 + React Native 0.88 + Expo Router app rebuilt with the **Industrial Editorial** design system (`#F4F2ED` warm mineral canvas, `#202A33` graphite ink, `#315B73` steel blue, `#C36D4B` terracotta).
- **Shared Engine (`packages/spaceforge-core/`)**: Deterministic TypeScript simulation engine shared between web and mobile.

## Repository Structure
- `mobile/` — Expo / React Native mobile application (`app/`, `components/`, `constants/`, `services/`, `assets/`, `public/models/`).
- `packages/spaceforge-core/` — Shared deterministic rover power & mission rescue calculation engine.
- `src/` — Web application source.
- `public/models/` — Source `.glb` 3D hardware models.
- `docs/team-handoff/` — Authoritative developer handoff documentation.

## Quick Links
- **Setup**: [04-DEVELOPMENT-SETUP.md](04-DEVELOPMENT-SETUP.md)
- **Feature Status**: [05-FEATURE-STATUS.md](05-FEATURE-STATUS.md)
- **Known Issues**: [10-KNOWN-ISSUES.md](10-KNOWN-ISSUES.md)
- **Next Steps**: [11-NEXT-STEPS.md](11-NEXT-STEPS.md)

## First Recommended Task
1. Follow [04-DEVELOPMENT-SETUP.md](04-DEVELOPMENT-SETUP.md) to run `mobile` on Expo Go (physical device or Android emulator).
2. Verify `expo-sqlite` persistence on native and resolve the P0 web worker / 3D canvas items in [10-KNOWN-ISSUES.md](10-KNOWN-ISSUES.md).
