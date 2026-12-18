# 05 — Technical Architecture

## A. Verified Technology Stack
- **Web Frontend**: React `18.3.1`, TypeScript `5.6.3`, Vite `5.4.10` (`package.json`).
- **3D & Animation**: `three` `0.169.0`, `@react-three/fiber` `8.17.10`, `@react-three/drei` `9.114.0`, `@react-three/postprocessing` `2.16.3`, `framer-motion` `11.11.9`, `gsap` `3.12.5`, `lenis` `1.1.13`.
- **Mobile**: Expo `58.0.0`, React Native `0.88.2`, `expo-router` `58.1.0`, `expo-sqlite` `58.0.19`, `three` `0.187.0` (`mobile/package.json`).
- **Shared Core**: `packages/spaceforge-core/` (pure TypeScript, zero external runtime dependencies).
- **Persistence**: `localStorage` on web (`src/modules/spaceforge/data/storage.ts`); `expo-sqlite` on mobile.
- **Validation & Testing**: `node --experimental-strip-types --test`, `ajv` `8.17.1`, `scripts/validate-data.mjs`.

## B. System Architecture Diagram
```mermaid
flowchart TB
    subgraph Web["Web App (Vite + React 18)"]
        Story["NASA Storytelling (/)"]
        SF["SPACEFORGE Web (/spaceforge/*)"]
        ML["Mission Lab (/spaceforge/mission-lab)"]
    end

    subgraph Mobile["Mobile App (Expo SDK 58 / RN 0.88)"]
        Tabs["Expo Router Tabs (Home, Explore, Lab, Challenges, Work)"]
    end

    subgraph Core["Shared Engine (packages/spaceforge-core)"]
        RP["roverPower.ts"]
        MR["missionRescue.ts"]
        OM["orbitalMechanics.ts"]
        DS["designStudio.ts"]
        MT["mentor.ts"]
    end

    subgraph Assets["3D & Data Assets"]
        GLB["public/models/*.glb (15 models)"]
        JSON["src/data/objects.json & cinematicData.ts"]
    end

    subgraph Storage["Local Persistence"]
        LS["Web localStorage"]
        SQL["Mobile expo-sqlite"]
    end

    SF --> Core
    Tabs --> Core
    Story --> GLB
    Story --> JSON
    SF --> GLB
    SF --> LS
    Tabs --> SQL
```
