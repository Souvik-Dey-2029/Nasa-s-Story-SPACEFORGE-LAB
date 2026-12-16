# SPACEFORGE LAB — Repository Integration Audit

**Audit Date:** 2026-12-15  
**Target Repository:** `The-Lazy-Four/THE_TALE_OF_NASA-s_FORGOTTEN_LEGACY-` (cloned into `d:\Development\Projects\TEAM PROJECTS\NASA\APP`)

---

## 1. Existing Stack & Build System

- **Framework:** React `18.3.1` + TypeScript `5.6.3`
- **Build Tool:** Vite `5.4.10` (`@vitejs/plugin-react` `4.3.3`)
- **3D Rendering:** `three` `0.169.0`, `@react-three/fiber` `8.17.10`, `@react-three/drei` `9.114.0`, `@react-three/postprocessing` `2.16.3`
- **Animation:** `framer-motion` `11.11.9`, `gsap` `3.12.5`, `lenis` `1.1.13`
- **Validation & Build Scripts:**
  - `npm run validate` -> `node scripts/validate-data.mjs`
  - `npm run build` -> `npm run validate && tsc -b && vite build`
- **Deployment:** Vercel (`vercel.json` with `cleanUrls: true`, custom CSP headers, and API functions under `api/`). Also includes `server.mjs` for Node serving.

## 2. Routing & Entry Points

- **Entry:** `index.html` -> `src/main.tsx` -> `src/App.tsx`
- **Router:** No `react-router-dom` is installed. `src/App.tsx` uses lightweight `window.location.pathname` / `window.location.hash` inspection with `popstate` and `hashchange` listeners (currently used to switch between `/` for `ScrollStoryController` and `/sentinel-console` for `SentinelConsole`).
- **Vite Dev & Vercel Rewrites:**
  - `vite.config.ts` includes a custom `sentinelSecurityPlugin` that rewrites `/sentinel-console` to `/index.html`.
  - `vercel.json` has rewrites for `/api/*`.
  - **Integration Point:** We can add `/spaceforge` (and nested `/spaceforge/*` routes) to `src/App.tsx`, `vite.config.ts` dev middleware, and `vercel.json` rewrites so direct page reloads at `/spaceforge` or `/spaceforge/lab` work seamlessly without adding a heavy router dependency or disturbing `ScrollStoryController`.

## 3. Existing 3D Models & Assets

All 3D models are stored locally in `public/models/` as `.glb` files:
- `public/models/lunar-module.glb` (Apollo 11 Eagle)
- `public/models/opportunity.glb` & `opportunity-hf.glb` (Mars Opportunity Rover)
- `public/models/spirit.glb` (Mars Spirit Rover)
- `public/models/kepler.glb` (Kepler Space Telescope)
- `public/models/iss.glb` (International Space Station)
- `public/models/insight.glb` (Mars InSight Lander)
- `public/models/voyager.glb` (Voyager)
- `public/models/pathfinder_airbags.glb` (Mars Pathfinder)
- `public/models/moon-surface.glb`, `moon_surface.glb`, `mars_surface_terrain_model.glb`

**Security Note:** `vite.config.ts` (`sentinelSecurityPlugin`) and `src/security/antiDownload.ts` protect `/models/`, `/textures/`, `.glb`, and `.mp3` assets. SPACEFORGE's Mission Explorer will load these local `.glb` files via standard same-origin `fetch`/Three.js `GLTFLoader` so it respects the existing asset protection.

## 4. Preservation & Isolation Strategy

1. **Zero Story Disruption:** `ScrollStoryController`, `src/cinematic.css`, `src/styles.css`, `src/premium.css`, `src/showcase.css`, `src/narrator/*`, and `src/components/cinematic/*` remain completely untouched.
2. **CSS Isolation:** `SPACEFORGE LAB` will use its own scoped stylesheet (`src/modules/spaceforge/styles/spaceforge.css`) with `.sf-root` CSS variables (`#0A0E14`, `#111925`, `#182230`, `#273446`, `#D6A85F`, `#63A8D8`, etc.) so styles never leak into the NASA story.
3. **Lazy Loading:** `SpaceforgeApp` will be lazy-loaded via `React.lazy()` in `src/App.tsx` when the route matches `/spaceforge`, ensuring zero bundle impact on the main story experience.
4. **Entry Point:** A subtle, non-intrusive "Explore SPACEFORGE LAB" entry link will be accessible from `/spaceforge` directly and via a clean floating/header trigger if desired, without altering the story sequence.

## 5. Shared Core & Mobile Strategy

- **Shared Package:** `packages/spaceforge-core/` containing pure TypeScript engineering formulas, rover power budget simulation, Mission Rescue scenarios, Design Studio component catalog & compatibility rules, Orbital Mechanics calculations, and unit tests (runnable via Node's built-in test runner `node --test` or `tsx`/`vitest`).
- **Mobile App:** `apps/spaceforge-mobile/` as an independent Expo (React Native + TypeScript) project using `expo-router` or tab navigation, importing `spaceforge-core` logic, configured for Expo Go and EAS Build (`eas.json`) for Android APK generation.
