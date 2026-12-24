# ALL MODELS EXPERIMENT VERIFICATION

| Model ID | Experiments Implemented | Calculation Tested | Deterministic | Original Model Isolated |
| :--- | :--- | :--- | :--- | :--- |
| `opportunity` | `opp-mobility-arch`, `opp-wheel-failure`, `opp-solar-dust` | Yes (`experimentCatalog.test.ts`) | Yes | Yes |
| `spirit` | `spirit-wheel-recovery`, `spirit-winter-solar` | Yes (`experimentCatalog.test.ts`) | Yes | Yes |
| `insight` | `insight-dust-cleaning`, `insight-science-power` | Yes (`experimentCatalog.test.ts`) | Yes | Yes |
| `lunar-module` | `lm-landing-gear`, `lm-descent-propulsion` | Yes (`experimentCatalog.test.ts`) | Yes | Yes |
| `iss` | `iss-solar-power` | Yes (`experimentCatalog.test.ts`) | Yes | Yes |
| `voyager` | `voyager-rtg-decay`, `voyager-deep-space-comms` | Yes (`experimentCatalog.test.ts`) | Yes | Yes |
| `kepler` | `kepler-reaction-wheels` | Yes (`experimentCatalog.test.ts`) | Yes | Yes |
| `aqua` | `aqua-sun-sync-orbit` | Yes (`experimentCatalog.test.ts`) | Yes | Yes |
| `apollo-soyuz` | `astp-docking-alignment` | Yes (`experimentCatalog.test.ts`) | Yes | Yes |
| `dsn-70m-dish` | `dsn-rf-link-budget` | Yes (`experimentCatalog.test.ts`) | Yes | Yes |

## Automated Verification
- `npm run build`: Passed (`validate-data.mjs`, `tsc -b`, `vite build`).
- `npx tsx --test src/modules/spaceforge/playground/engine/simulationEngine.test.ts`: 8/8 passed.
- `npx tsx --test src/modules/spaceforge/playground/experiments/experimentCatalog.test.ts`: 2/2 passed (all 10 spacecraft profiles + deterministic simulation check).
