# 08 — Assets and 3D Models

## 2D Concept Artwork (`mobile/assets/images/`)
Generated concept illustrations (not official NASA photography):
- `mars_rover_landscape.jpg`, `curiosity_style_rover.jpg`, `lunar_lander.jpg`, `communications_satellite.jpg`, `space_telescope.jpg`, `orbital_diagram.jpg`, `onboarding_mars.jpg`, `asset_contact_sheet.jpg`.

## 3D Models (`mobile/public/models/*.glb`)
Sourced from NASA 3D Resources / `public/models/` and `dist/models/`:

| Hardware ID | File | Format | Local Path | Loader |
|---|---|---|---|---|
| `opportunity` | `opportunity.glb` | GLB | `mobile/public/models/opportunity.glb` | Three.js `GLTFLoader` |
| `spirit` | `spirit.glb` | GLB | `mobile/public/models/spirit.glb` | Three.js `GLTFLoader` |
| `pathfinder` | `pathfinder_airbags.glb` | GLB | `mobile/public/models/pathfinder_airbags.glb` | Three.js `GLTFLoader` |
| `insight` | `insight.glb` | GLB | `mobile/public/models/insight.glb` | Three.js `GLTFLoader` |
| `lunar-module` | `lunar-module.glb` | GLB | `mobile/public/models/lunar-module.glb` | Three.js `GLTFLoader` |
| `iss` | `iss.glb` | GLB | `mobile/public/models/iss.glb` | Three.js `GLTFLoader` |
| `voyager` | `voyager.glb` | GLB | `mobile/public/models/voyager.glb` | Three.js `GLTFLoader` |

Additional recovered models in `mobile/public/models/`: `apollo-soyuz.glb`, `aqua.glb`, `dsn-70m-dish.glb`.
Items without a bundled `.glb` (`curiosity`, `apollo-csm`, `hubble`, `cassini`, `juno`) display an honest `3D Model Unavailable` state.
