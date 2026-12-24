<img src="docs/assets/readme/hero-galaxy.svg" width="100%" alt="Forgotten Legacy x SpaceForge Galaxy Banner" />

# The Tale of NASA's Forgotten Legacy × SPACEFORGE

**Preserve the Past. Experience the Present. Engineer the Future.**

An interactive 3D digital space museum and aerospace engineering laboratory built with React, TypeScript, Vite, Three.js, React Three Fiber, and Expo.

<img src="docs/assets/readme/galaxy-divider.svg" width="100%" alt="Divider" />

## Two Complementary Experiences

<img src="docs/assets/readme/forgotten-legacy-banner.svg" width="100%" alt="The Tale of NASA's Forgotten Legacy" />

### 1. The Tale of NASA's Forgotten Legacy (`/`)
A scroll-driven, cinematic 3D storytelling experience exploring historic spacecraft and rovers left on the Moon, Mars, and in deep space:
- **Apollo 11 Eagle** · **Apollo 15 Lunar Roving Vehicle** · **Surveyor 3**
- **Mars Pathfinder & Sojourner** · **Spirit & Opportunity** · **Kepler Space Telescope** · **Voyager & Earth Epilogue**

<img src="docs/assets/readme/spaceforge-banner.svg" width="100%" alt="SPACEFORGE Aerospace Engineering Lab" />

### 2. SPACEFORGE — Aerospace Engineering Lab (`/spaceforge`)
An interactive aerospace learning platform for students, educators, and enthusiasts:
- **Model Explorer (`/spaceforge/explore`):** Inspect 3D spacecraft models and hardware systems.
- **Engineering Playground (`/spaceforge/playground`):** Experiment with orbital, thermal, propulsion, energy, and rescue simulations.
- **Mission Lab (`/spaceforge/mission-lab`):** Interactive Mars rover mission simulation.

<img src="docs/assets/readme/galaxy-divider.svg" width="100%" alt="Divider" />

## Architecture Overview

<img src="docs/assets/readme/architecture-banner.svg" width="100%" alt="Architecture Overview" />

- **Frontend:** React 18, TypeScript, Vite, Tailwind/CSS, Framer Motion, GSAP, Lenis.
- **3D & Asset Lifecycle:** Three.js (`0.169.0`), React Three Fiber, Drei, Postprocessing, `threeAssetManager` (reference-counted LRU cache + GPU resource disposal), and `MeshoptDecoder` + WebP GLBs.
- **Mobile Companion (`mobile/`):** Independent Expo (`^58.0.0`) / React Native (`0.88.2`) app with `expo-router` and `three`.
- **Deployment:** Vercel static SPA (`dist/`) + Serverless Functions (`api/narration/generate.ts`, `api/security.ts`).

See [docs/README.md](docs/README.md) for full technical, business, and deployment documentation.

<img src="docs/assets/readme/galaxy-divider.svg" width="100%" alt="Divider" />

## Local Development

```bash
npm install             # Install web dependencies
npm run dev             # Start Vite dev server
npm run validate        # Validate mission & object data
npm run assets:verify   # Verify all 16 GLB assets decode cleanly
npm run build           # Validate + TypeScript check + Vite production build
```

For mobile development inside `mobile/`:
```bash
cd mobile && npm install && npm start
```

<img src="docs/assets/readme/galaxy-divider.svg" width="100%" alt="Divider" />

## Attribution & Disclaimer

- 3D spacecraft and planetary terrain assets are sourced from NASA 3D Resources and public-domain planetary datasets for educational visualization. See [docs/ASSET_ATTRIBUTION.md](docs/ASSET_ATTRIBUTION.md).
- **Disclaimer:** This is an independent educational and technology project. It is not affiliated with, endorsed by, or an official product of NASA.
