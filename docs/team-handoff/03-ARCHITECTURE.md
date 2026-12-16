# 03 — Architecture

## Folder Structure
```text
APP/
├── mobile/
│   ├── app/
│   │   ├── index.tsx              # Splash / entry redirect
│   │   ├── onboarding.tsx         # 3-slide onboarding
│   │   ├── settings.tsx           # App info & clear local data
│   │   ├── hardware/[id].tsx      # Hardware details + 3D viewer
│   │   └── (tabs)/
│   │       ├── _layout.tsx        # 5-tab bottom navigation
│   │       ├── index.tsx          # Home
│   │       ├── explore.tsx        # Explore Hardware
│   │       ├── lab.tsx            # 4-step Engineering Lab
│   │       ├── challenges.tsx     # Mission Challenges
│   │       └── work.tsx           # My Experiments
│   ├── components/                # Reusable UI, 3D viewer, icons, carousel
│   ├── constants/                 # Industrial Editorial theme & hardware catalog
│   ├── services/storage/          # expo-sqlite experiment persistence
│   ├── assets/images/             # Bundled 2D concept illustrations
│   └── public/models/             # .glb 3D models for web serving
├── packages/spaceforge-core/      # Shared deterministic simulation engine
└── docs/team-handoff/             # Handoff documentation
```

## Data Flow
```mermaid
flowchart LR
  UI["Mobile Screens (Expo Router)"] --> Core["packages/spaceforge-core"]
  UI --> DB["services/storage/experimentsDb.ts (expo-sqlite)"]
  UI --> Catalog["constants/hardwareCatalog.ts"]
  Catalog --> Models["public/models/*.glb & assets/images/*.jpg"]
```
