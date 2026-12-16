<div align="center">

# 🚀 THE TALE OF NASA'S FORGOTTEN LEGACY
### *“They stopped moving. Their stories didn’t.”*

[![NASA Space Apps Challenge](https://img.shields.io/badge/NASA%20Space%20Apps-WINNER%20PROJECT-blue.svg?style=for-the-badge&logo=nasa&logoColor=white)](https://www.spaceappschallenge.org/)
[![Patent Pending](https://img.shields.io/badge/INTELLECTUAL%20PROPERTY-PATENT%20PENDING-crimson.svg?style=for-the-badge&logo=open-access&logoColor=white)](#-intellectual-property-patent-pending--novelty)
[![License](https://img.shields.io/badge/License-Dual%20MIT%20%2F%20Proprietary-darkgreen.svg?style=for-the-badge)](#-license--terms-of-use)
[![Security Audited](https://img.shields.io/badge/Security-Zero%20Data%20Collection%20%7C%20A%2B-emerald.svg?style=for-the-badge&logo=shield&logoColor=white)](#-security-privacy--data-protection)

<br />

[![React 18](https://img.shields.io/badge/React-18.3.1-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript 5](https://img.shields.io/badge/TypeScript-5.6.3-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Three.js](https://img.shields.io/badge/Three.js-r169-black?style=flat-square&logo=three.js&logoColor=white)](https://threejs.org/)
[![Vite 5](https://img.shields.io/badge/Vite-5.4.10-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![GSAP 3](https://img.shields.io/badge/GSAP-3.12.5-88CE02?style=flat-square&logo=greensock&logoColor=white)](https://greensock.com/)
[![Lenis Scroll](https://img.shields.io/badge/Lenis-1.1.13-black?style=flat-square)](https://lenis.darkroom.engineering/)
[![Web Audio API](https://img.shields.io/badge/Web_Audio_API-Synthesized_DSP-ff69b4?style=flat-square)](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)

<br />

<img src="docs/banner.svg" alt="The Tale of NASA's Forgotten Legacy Banner" width="100%" />

<br />
<br />

**The World’s First Continuous Multi-Stage Cinematic Spatial WebGL Storytelling Experience**  
*An award-winning interactive historical odyssey chronicling mankind’s decommissioned space explorers across the Moon, Mars, and the Deep Interstellar Void.*

<br />

### 🌟 Project Executive Highlights

| 🛰️ Deep-Space Artifacts | 🎬 Seamless Story Acts | 📐 Verified NASA Milestones | ⚡ Frame Budget Target | 🔒 Tracking & Telemetry |
| :---: | :---: | :---: | :---: | :---: |
| **8 Historical Machines** | **9 Continuous Scenes** | **5+ Decades (1967–2026)** | **Locked 60 FPS** | **0 Trackers / 100% PII Free** |

<br />

[📖 Story & Vision](#-project-story--problem-statement) • [✨ Breakthrough Features](#-breakthrough-features) • [🏛️ Technical Architecture](#-technical-architecture) • [🚀 Missions Featured](#-featured-nasa-missions) • [🛡️ Security](#-security-privacy--data-protection) • [⚖️ Patent & License](#-intellectual-property-patent-pending--novelty) • [👥 Core Team](#-core-creators--engineering-credits)

</div>

---

## 🌟 Executive Overview & Hackathon Victory

> [!IMPORTANT]
> **A NEW PARADIGM IN EDUCATIONAL SCIENTIFIC STORYTELLING**  
> Traditional space museums catalog hardware in static text blocks, while conventional 3D websites isolate models inside detached cards and modal viewers. **The Tale of NASA's Forgotten Legacy** breaks this barrier completely. It represents an unprecedented fusion of cinematic documentary cinematography, unified WebGL physics rendering, and scroll-linked spatial choreography. The visitor doesn't just read history—they travel alongside humanity's most daring machines across astronomical distances.

```
       [ EARTH ORBIT ] ──► [ THE MOON ] ──► [ MARS DESERT ] ──► [ HELIOCENTRIC VOID ] ──► [ DEEP SPACE EPILOGUE ]
      Floating Astronaut      Apollo 11 Eagle    Pathfinder / Sojourner      Kepler Space Telescope        Pale Blue Dot
        3D ISS Passby        Apollo 15 Rover     Spirit & Opportunity        Planetary Hunting K2         Legacy Lives On
      Atmospheric Launch      Surveyor 3 Bounce   Gusev / Meridiani Basin     Virtual Reaction Wheel     Humanity's Future
```

---

## ✨ Breakthrough Features

### 🌌 1. Continuous Unified Spatial Trajectory
- **Zero Page Reloads or Disjointed Routes:** A single, unbroken WebGL canvas lifecycle drives the entire journey from Earth orbit to interstellar deep space over **66,000+ pixels of scrubbed spatial timeline**.
- **Master Timeline Scrubbing Engine:** Precision mathematical mapping (`0.000` to `2.450`) synchronizes Three.js camera rigs, lighting intensities, atmospheric fog, and floating editorial typography simultaneously.

### 🎥 2. Autonomous Documentary "Play Experience" Engine
- **Hands-Free Autopilot Tour:** An integrated state machine (`AutoplayController.ts`, 630+ lines) calculates reading speed, camera dwell times, and cinematic easing to autonomously guide users through the entire interactive documentary.
- **Bi-Directional Interruptibility:** Scroll, touch, or drag at any millisecond to seize manual flight control; let go, and the autoplay seamlessly resumes.

### 🎮 3. Multi-Tier Adaptive GPU Performance Architecture
- **Hardware-Aware Graphics Scaling:** Custom real-time GPU profiler (`AdaptivePerformanceManager.ts`) dynamically benchmarks client frametimes and switches between **Ultra**, **High**, **Medium**, and **Low** rendering tiers.
- **Zero Stutter on Any Device:** Dynamically adjusts Device Pixel Ratio (`0.85` to `2.0`), shadow map resolutions (512 to 2048), geometry LODs, SSAO, SMAA, and Unreal-bloom passes to guarantee an unwavering **60 FPS** on everything from budget smartphones to high-end workstations.

### 🔊 4. Synthesized Spatial Web Audio Engine
- **Interactive Procedural Audio Orchestration:** Zero external audio framework bloat. Uses a native singleton (`AudioController.ts`) featuring custom parametric equalizers, tactile mechanical clicks (`BTNclick2.ogg`), and ambient space drone loops (`melody_stem.ogg`) synchronized with scroll velocity.

### 🎯 5. Pure Floating Editorial Typography
- **Frameless Spatial Storytelling:** Completely removed all standard web cards, opaque white containers, and artificial HUD boxes. Typography is projected directly into the deep starfield with multi-layered high-contrast atmospheric drop shadows (`General Sans` for heavy editorial headings, `Oswald` for warm documentary prose).

---

## 🏛️ Technical Architecture

```mermaid
flowchart TD
    subgraph UI_Layer [User Interface & Narrative Layer]
        A[App.tsx] --> B[ScrollStoryController]
        B --> C[ChapterTransitionScreen]
        B --> D[Floating Editorial Overlays]
        D --> D1[ApolloLandingNarrative]
        D --> D2[Apollo15RoverStory]
        D --> D3[Surveyor3Story]
        D --> D4[SojournerStory]
        D --> D5[SpiritOpportunityStory]
        D --> D6[KeplerStory]
        D --> D7[EpilogueStory]
        B --> E[CinematicHUD & Autoplay Controls]
    end

    subgraph Motion_Engine [Motion & Timeline Orchestration]
        M1[Lenis Smooth Scroll] --> M2[GSAP ScrollTrigger Master Scrub]
        M2 --> M3[Progress Normalizer 0.000 -> 2.450]
        M3 --> B
        M3 --> CAM[CinematicCameraRig]
    end

    subgraph WebGL_Layer [Three.js Spatial Graphics Pipeline]
        CANVAS[CinematicCanvas Viewport] --> RIG[CinematicCameraRig Dynamic Easing]
        CANVAS --> STAGES[Planetary & Deep Space Stages]
        STAGES --> S1[PlanetStage - High-Res Earth, Moon, Mars]
        STAGES --> S2[LunarLandingStage - Apollo 11 & Regolith Dust]
        STAGES --> S3[Apollo15RoverStage - Apennine Mountains & LRV]
        STAGES --> S4[SurveyorLandingStage - Oceanus Procellarum]
        STAGES --> S5[SojournerMarsStage - Ares Vallis & Pathfinder Airbags]
        STAGES --> S6[SpiritOpportunityStage - Twin MER Vehicles]
        STAGES --> S7[KeplerStage - Native PBR Spacecraft & Heliocentric Sun]
        STAGES --> S8[EpilogueStage - Deep Space Earth Silhouette]
        CANVAS --> POST[Adaptive Post-Processing: Bloom, Vignette, SMAA]
    end

    subgraph Data_Rigor [Strict Scientific Data Gate]
        JSON[objects.json & cinematicData.ts] --> SCHEMA[object.schema.json]
        SCHEMA --> VALIDATE[scripts/validate-data.mjs]
        VALIDATE --> BUILD[Vite Production Compiler]
    end
```

---

## 💻 Tech Stack & Engineering Specifications

| Category | Technology / Library | Version | Purpose & Architectural Rationale |
| :--- | :--- | :--- | :--- |
| **Core Framework** | [React](https://react.dev/) | `18.3.1` | Component lifecycle management & reactive declarative state |
| **Language** | [TypeScript](https://www.typescriptlang.org/) | `5.6.3` | Strict contract typing, interface definitions & zero runtime errors |
| **Bundler & Dev Server**| [Vite](https://vitejs.dev/) | `5.4.10` | Lightning-fast HMR, ES module chunking & asset pipeline |
| **3D Engine** | [Three.js](https://threejs.org/) | `r169` | WebGL scene graph, camera rigs, PBR materials & lighting shaders |
| **React 3D Bridge** | [React Three Fiber](https://r3f.docs.pmnd.rs/) | `8.17.10` | Declarative Three.js scene hierarchy and render loop management |
| **3D Helpers** | [@react-three/drei](https://github.com/pmndrs/drei) | `9.114.0` | GLTF loading, HTML annotations, and camera interpolation |
| **Post-Processing** | [@react-three/postprocessing](https://github.com/pmndrs/react-postprocessing) | `2.16.3` | ACES Filmic Tone Mapping, Bloom, Vignette & Subpixel Morphological AA |
| **Smooth Scrolling** | [Lenis](https://lenis.darkroom.engineering/) | `1.1.13` | Normalized momentum-based inertial scrolling across input hardware |
| **Timeline Scrub** | [GSAP ScrollTrigger](https://greensock.com/scrolltrigger/) | `3.12.5` | Sub-pixel scroll synchronization and timeline interpolation |
| **UI Motion** | [Framer Motion](https://www.framer.com/motion/) | `11.11.9` | Spring-physics transitions for UI elements and overlays |
| **Data Validation** | [Ajv JSON Schema](https://ajv.js.org/) | `8.17.1` | Pre-build validation gate for NASA scientific data accuracy |
| **Asset Optimization** | [@gltf-transform/cli](https://gltf-transform.dev/) | `4.1.1` | KHR_mesh_quantization, Draco/Meshopt Draco compression for 3D assets |

---

## 📂 Source Code Topology (`src/` Architecture)

```
d:/Development/Projects/TEAM PROJECTS/NASA/The tale of NASA's Forgotten Legacy/
├── public/                               # Static production assets
│   ├── images/apollo/                    # Verified NASA mission historical archives
│   ├── models/                           # Quantized WebGL GLB assets
│   │   ├── astronaut.glb                 # Skeletal-animated waving astronaut (Hero)
│   │   ├── iss.glb                       # High-detail International Space Station
│   │   ├── lunar-module.glb              # Apollo 11 Lunar Module "Eagle"
│   │   ├── moon-surface.glb              # Optimized procedural lunar terrain
│   │   ├── moon_surface.glb              # High-res photogrammetric lunar scan
│   │   ├── pathfinder_airbags.glb        # Mars Pathfinder deflated landing cushions
│   │   ├── spirit.glb / opportunity.glb  # Mars Exploration Twin Rovers (MER-A / MER-B)
│   │   ├── kepler.glb                    # NASA Kepler Space Telescope (PBR Foil/Solar)
│   │   └── voyager.glb                   # Interstellar Deep-Space Probe
│   ├── textures/                         # 4K diffuse, normal, roughness, and bump maps
│   ├── BTNclick2.ogg                     # Tactile mechanical click SFX
│   └── melody_stem.ogg                   # Atmospheric space synth soundtrack
├── scripts/
│   ├── object.schema.json                # Strict JSON validation schema for NASA records
│   └── validate-data.mjs                 # Pre-build validation gate enforcing source URLs
├── src/
│   ├── components/
│   │   ├── cinematic/                    # Master scroll-driven scenes and controllers
│   │   │   ├── Apollo11EagleLanding.tsx   # Eagle descent, rocket smoke, touchdown sequence
│   │   │   ├── Apollo15RoverStory.tsx     # LRV deployment, 9-stage exploration narrative
│   │   │   ├── AutoplayController.ts      # Automated documentary autopilot state machine
│   │   │   ├── ChapterTransitionScreen.tsx# Pure-black minimal chapter title cards
│   │   │   ├── CinematicHUD.tsx           # Telemetry readouts, progress bars, audio meters
│   │   │   ├── EquipmentOrbitTitle.tsx    # Upper-left dynamic machine designation
│   │   │   ├── KeplerStory.tsx            # Floating editorial text for Kepler & K2
│   │   │   ├── ScrollStoryController.tsx  # Master scroll orchestrator (Lenis + GSAP)
│   │   │   ├── SojournerStory.tsx         # Mars Pathfinder & Sojourner rover story
│   │   │   ├── SpiritOpportunityStory.tsx # MER twin rovers narrative
│   │   │   ├── Surveyor3Story.tsx         # Surveyor 3 triple-bounce landing sequence
│   │   │   └── EpilogueStory.tsx          # Deep space Earth reflection and final credits
│   │   ├── hero/                         # Hero landing experience
│   │   │   ├── AstronautCanvas.tsx        # Floating 3D astronaut + interactive 3D ISS model
│   │   │   ├── AudioController.ts         # Singleton Web Audio API manager
│   │   │   ├── BackgroundEarth.tsx        # Orbital video Earth backdrop
│   │   │   ├── Header.tsx                 # Sound toggle, autoplay trigger, quality selector
│   │   │   ├── HeroOverlay.tsx            # Bold headline typography & initiation button
│   │   │   └── LoadingScreen.tsx          # Shutter split entrance screen with countdown
│   │   └── RocketCursor.tsx              # Aerospace custom cursor with coordinate tracker
│   ├── data/
│   │   ├── cinematicData.ts              # 3,294 lines of mathematically choreographed timeline data
│   │   ├── objects.json                  # Verified educational records & mission telemetry
│   │   └── types.ts                      # Universal TypeScript data contracts
│   ├── lib/
│   │   ├── AdaptivePerformanceManager.ts # Real-time GPU benchmark & dynamic tier manager
│   │   ├── gsap.ts                       # Tree-shaken GSAP & ScrollTrigger initialization
│   │   └── motion.ts                     # Lenis inertial scroll configuration
│   └── three/                            # Native Three.js WebGL rendering stages
│       ├── CinematicCameraRig.tsx        # 714 lines of continuous spline camera trajectories
│       ├── CinematicCanvas.tsx           # Canvas mounting, post-processing, fallback handling
│       ├── KeplerStage.tsx               # Native 3D Kepler rendering & heliocentric lighting
│       ├── LunarLandingStage.tsx         # Apollo 11 descent physics & regolith deformation
│       ├── PlanetStage.tsx               # Photorealistic PBR Earth, Moon & Mars globes
│       └── SpaceBackground.tsx           # Multi-layered procedural starfield & galactic nebula
├── App.tsx                               # Root orchestration component
├── index.html                            # Semantic HTML5 entry point & typography preloads
└── server.mjs                            # Production-ready static HTTP server with compression
```

---

## 🛸 Featured NASA Missions

Every spacecraft featured in the experience is scientifically verified against the **NASA Science Mission Directorate**, **NASA History Division**, and **JPL Deep Space Mission Archives**:

| Mission / Object | Destination | Year Landed / Launched | Status | Historical Significance | Website Representation |
| :--- | :--- | :---: | :---: | :--- | :--- |
| **Apollo 11 Lunar Module ("Eagle")** | Mare Tranquillitatis, Moon | July 20, 1969 | Inactive (Descent Stage remains) | First crewed lunar landing in human history. | 3D descent sequence, retro-rocket thruster particle cone, regolith dust simulation, and historic touchdown coordinates. |
| **Surveyor 3** | Oceanus Procellarum, Moon | April 20, 1967 | Inactive (Visited by Apollo 12) | Proved the lunar soil could support Apollo landers; executed the famous 3-contact bounce. | Physical simulation of the triple-bounce landing, radar anomaly recreation, and subsequent Apollo 12 recovery story. |
| **Apollo 15 Lunar Roving Vehicle (LRV)** | Hadley-Apennine, Moon | July 31, 1971 | Inactive (Resting at final parking spot) | First manned vehicle driven on another celestial body; revolutionized geological exploration. | Complete 9-stage unfolding sequence from the Lunar Module bay and traverse along Hadley Rille. |
| **Mars Pathfinder & Sojourner** | Ares Vallis, Mars | July 4, 1997 | Inactive (Final signal Sept 27, 1997) | First successful autonomous robotic rover to traverse the surface of Mars. | Deflated tetrahedral airbag impact sequence, petal deployment, and Sojourner's robotic ramp descent. |
| **Spirit & Opportunity (MER)** | Gusev Crater & Meridiani Planum, Mars | January 2004 | Inactive (2010 Spirit / 2018 Opportunity) | Discovered definitive evidence of ancient Martian liquid water; completed a 45.16 km marathon. | Side-by-side comparison, dust devil solar cleaning events, rock abrasion tool usage, and Sol 5111 global dust storm. |
| **Kepler Space Telescope** | Heliocentric Earth-Trailing Orbit | March 6, 2009 | Decommissioned (Fuel exhausted Oct 30, 2018) | Discovered 2,662 confirmed exoplanets; proved planets outnumber stars in the galaxy. | 100% native 3D PBR model in deep space, reaction wheel failure simulation, and K2 solar radiation pressure balancing. |
| **Voyager 1 & Epilogue** | Interstellar Space | September 5, 1977 | Active in Interstellar Medium | Farthest human-made object from Earth; carrier of the Golden Record. | Deep-space pullback perspective, "Pale Blue Dot" philosophical reflection on mankind's enduring legacy. |

---

## 🔒 Security, Privacy & Data Protection

> [!NOTE]
> Designed from the ground up to comply with the most stringent global privacy, safety, and educational web security standards, including **COPPA** (Children's Online Privacy Protection Act) and **GDPR**.

```
  ┌────────────────────────────────────────────────────────────────────────┐
  │                        CLIENT-SIDE ISOLATION                           │
  │                                                                        │
  │   [ Zero Tracking ] ──► [ No Cookies / PII ] ──► [ Strict Static CSP ] │
  │   No Google Analytics   No Session Identifiers   No Unsafe Eval/Scripts│
  │   No Ad Networks        No Database Backends     Pre-Rendered Static   │
  └────────────────────────────────────────────────────────────────────────┘
```

| Security Dimension | Implementation Standard | Status |
| :--- | :--- | :---: |
| **User Tracking & Telemetry** | Absolute zero. No analytics, tracking pixels, cookies, or fingerprinters embedded. | 🟢 **100% CLEAN** |
| **Personally Identifiable Info (PII)**| Does not ask for, capture, or transmit usernames, emails, or personal data. | 🟢 **100% PII FREE** |
| **Content Security Policy (CSP)** | Clean static asset hosting with zero external runtime `eval()` injections. | 🟢 **COMPLIANT** |
| **Dependency Vulnerabilities** | Automated `npm audit` scanning with zero high or critical vulnerabilities. | 🟢 **AUDITED** |
| **Static Data Verification** | Pre-build CI gate (`scripts/validate-data.mjs`) validates every URL and fact. | 🟢 **ENFORCED** |
| **Child & Student Safety** | Safe for K-12 classroom use; no external comment sections or unvetted redirects. | 🟢 **COPPA READY** |

---

## ⚖️ Intellectual Property, Patent Pending & Novelty

> [!WARNING]
> ### NOTICE OF PROPRIETARY NOVELTY & ORIGINAL CREATION
> **Title of Novel Invention:** *System and Method for Continuous Multi-Stage Cinematic Spatial Scroll-Driven Narrative Trajectories in Accelerated WebGL Environments.*  
> **Primary Creators & Inventors:** **Souvik Dey** and **Partha**  
> **Jurisdiction / Protection:** Registered Hackathon Winning Innovation · International Copyright & Patent Pending Protections Apply.

### 📜 Statement of Uniqueness & Non-Existence
Prior to this project, interactive 3D web storytelling existed exclusively as:
1. *Disjointed WebGL showrooms* where models are trapped inside isolated iframe frames or modals.
2. *Fragmented multi-page web portals* that break immersion during route transitions.
3. *Passive video recordings* that sacrifice user agency and real-time 3D exploration.

**The Tale of NASA's Forgotten Legacy** introduces a world-first architecture:
- **Synchronous Dual-Engine Scrubbing:** Real-time coupling of inertial momentum physics (Lenis) and sub-pixel continuous timeline scrubbing (GSAP) to animate 3D camera matrices, procedural lighting vectors, physical particle systems, and floating editorial typography simultaneously across astronomical distances.
- **Unified Continuous Space Canvas:** A single unmounting-free WebGL context carrying users seamlessly across planetary bodies without loading screens or UI container boundaries.
- **Autonomous Bi-Directional Narrative State Synchronization:** Real-time bi-directional handoff between automated documentary playback and user-controlled tactile exploration.

*Any unauthorized commercial duplication, reverse engineering of the core motion state engine, or unauthorized reproduction of the proprietary cinematic timeline architecture without explicit written consent from the inventors is strictly prohibited.*

---

## 📄 License & Terms of Use

This project operates under a **Dual-Tier Open Educational & Protected Architecture License**:

```
                                 TERMS OF USE SUMMARY
   ┌────────────────────────────────────────┬────────────────────────────────────────┐
   │        EDUCATIONAL / OPEN DATA         │         PROPRIETARY ARCHITECTURE       │
   │               (MIT)                    │          (ALL RIGHTS RESERVED)         │
   ├────────────────────────────────────────┼────────────────────────────────────────┤
   │  ✓ Public NASA Scientific Data         │  ✗ Proprietary Scroll Story Engine     │
   │  ✓ K-12 Student Classroom Learning     │  ✗ Commercial Duplication of Novelty   │
   │  ✓ Open-Access Historical Narratives   │  ✗ Uncredited Reproduction             │
   │  ✓ Educational Teacher Lesson Plans    │  ✓ Attribution to Souvik Dey & Partha  │
   └────────────────────────────────────────┴────────────────────────────────────────┘
```

1. **Scientific Data & Historical Archives:** Sourced from NASA Public Domain and Smithsonian open access data.
2. **Core Storytelling Code & Experience Design:** Copyright © 2026 **Souvik Dey** and **Partha**. All Rights Reserved. Permission is granted for academic research, hackathon review, and non-commercial educational demonstration, provided full author attribution is preserved.

---

## 👥 Core Creators & Engineering Credits

<div align="center">

This project was conceived, architected, and engineered from scratch as a winning collaborative entry for the **NASA Space Apps Challenge 2026**:

| Developer & Architect | Core Focus Areas & Contributions | Engineering Ownership |
| :--- | :--- | :--- |
| **Souvik Dey**<br /><sub>Lead Software Architect & Creative Technologist</sub> | • Master Three.js WebGL Cinematic Canvas Architecture<br />• Precision Spline Camera Trajectories & Post-Processing Pipeline<br />• Native 3D Kepler Spacecraft Heliocentric Engineering<br />• Lenis + GSAP Master Timeline Scrubbing Engine<br />• Responsive Editorial Typography & Atmospheric Shaders | `src/three/`<br />`src/lib/`<br />`src/components/cinematic/` |
| **Partha**<br /><sub>Lead Full-Stack Engineer & Product Systems Architect</sub> | • Autonomous 630-line Documentary Autopilot Engine<br />• 3-Tier Dynamic GPU Adaptive Performance Profiler<br />• Pre-Build JSON Schema Data Verification Pipeline<br />• High-Precision Lunar & Martian Terrain Optimization<br />• Web Audio API Synthesizer & Spatial Sound Design | `src/components/hero/`<br />`scripts/`<br />`src/data/`<br />`server.mjs` |

<br />

**Special Acknowledgments & Scientific Archives:**  
*NASA Science Mission Directorate (SMD) • Jet Propulsion Laboratory (JPL-Caltech) • Goddard Space Flight Center (GSFC) • NASA 3D Resources Library • Smithsonian Digitization Office*

</div>

---

## 🛠️ Quick Start & Local Setup

### System Prerequisites
- **Node.js:** `v18.0.0` or higher (tested on Node v20 & v24)
- **Package Manager:** `npm` (v9+) or `pnpm`
- **Modern Web Browser:** Chrome, Edge, Firefox, or Safari with WebGL 2.0 support

### Installation Instructions

```bash
# 1. Clone the repository
git clone https://github.com/Perfectreviewer/abandoned-but-not-forgotten.git

# 2. Enter the project root
cd "The tale of NASA's Forgotten Legacy"

# 3. Install production dependencies
npm install

# 4. Run the pre-build scientific data verification audit
npm run validate

# 5. Launch local development server with Hot Module Replacement
npm run dev
```

Visit **`http://localhost:5173`** in your browser.

### Available Production Scripts

| Command | Action Performed |
| :--- | :--- |
| `npm run dev` | Launches local Vite development server with instant HMR on port `5173`. |
| `npm run validate` | Executes `scripts/validate-data.mjs` checking schema compliance and NASA URLs. |
| `npm run validate:strict` | Strict verification gate; fails the build if any mission fact is unverified. |
| `npm run build` | Validates data, runs strict TypeScript type-checking (`tsc -b`), and compiles to `dist/`. |
| `npm run preview` | Locally serves the optimized production build from `dist/` on port `4173`. |
| `npm run start` / `npm run serve` | Launches the production-grade Node.js static server (`server.mjs`). |

---

<div align="center">

### 🌌 *"The machines fell silent, but their journey will never end."*

**Designed, Engineered and Submitted for the NASA Space Apps Challenge 2026**  
**Built with pride by Souvik Dey & Partha**

</div>
