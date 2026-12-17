# SPACEFORGE LAB 

An interactive space engineering learning application for students, educators, and robotics clubs. Explore space hardware, run deterministic rover energy simulations, and solve mission-inspired engineering challenges.

*Disclaimer: SPACEFORGE LAB is an independent educational project. It is not affiliated with, endorsed by, or flight-qualified by NASA.*

## Documentation
Start here: **[docs/team-handoff/00-START-HERE.md](docs/team-handoff/00-START-HERE.md)** (full index at [docs/README.md](docs/README.md)).

## Repository Structure
- `mobile/` — Expo SDK 58 / React Native 0.88 mobile application (Industrial Editorial UI)
- `packages/spaceforge-core/` — Shared deterministic rover power & mission rescue calculation engine
- `src/` — Web application source (Vite + React + Three.js)
- `public/models/` — Source `.glb` 3D hardware models
- `docs/team-handoff/` — Team handoff, architecture, setup, and known issues

## Quick Start (Mobile)
```bash
cd mobile
npm install --legacy-peer-deps
npx expo start
```

## Verification
```bash
# TypeScript check
cd mobile && npx tsc --noEmit --incremental false

# Shared core parity tests (from repo root)
node --experimental-strip-types --test mobile/__tests__/parity.test.ts
```
