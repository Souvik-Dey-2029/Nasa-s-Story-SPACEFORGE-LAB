# 06 — Engineering Engine and Simulations

All core engineering calculations live in `packages/spaceforge-core/src/` and are shared between Web and Mobile.

## 1. Rover Power Simulation (`roverPower.ts`)
- **Inputs (`RoverConfig`)**: `solarPanelRatedW`, `effectiveSunlightHours`, `environmentalFactor` (0–1), `batteryCapacityWh`, `initialBatteryPct`, `drivePowerW`, `driveHoursPerDay`, `sciencePowerW`, `scienceHoursPerDay`, `commsPowerW`, `commsHoursPerDay`, `idlePowerW`, `missionDurationDays`, `minReservePct`, `environment` (`'mars' | 'earth'`).
- **Exact Formulas (Verified in Source)**:
  - Day length: `24.6597` hours (Mars sol) or `24` hours (Earth day).
  - Daily Generation: `E_gen = max(0, solarPanelRatedW) * clamp(effectiveSunlightHours, 0, dayHours) * clamp(environmentalFactor, 0, 1)` (efficiency is NOT double-counted).
  - Daily Consumption: `E_cons = drive + science + comms + idle`, where `idleHours = max(0, dayHours - max(driveHours, scienceHours, commsHours))`.
  - Daily Battery Step: `rawNext = batteryEnergyWh + E_gen - E_cons`, clamped to `[0, batteryCapacityWh]`, tracking `overflowWh`, `deficitWh`, `minSocPct`, `depletedDay`, and `reserveBreached`.
- **Verification**: 4/4 unit tests pass in `spaceforge-core.test.ts`; 1/1 parity test passes in `mobile/__tests__/parity.test.ts`.

## 2. Mars Rover Energy Rescue (`missionRescue.ts`)
- **Scenarios**: 3 deterministic scenarios with constrained decision sliders.
- **Evaluation**: Runs `simulateRoverPower()` against scenario-specific constraints and evaluates pass/fail outcome + SOC timeline.
- **Verification**: 1/1 unit test in `spaceforge-core.test.ts`; 1/1 parity test in `mobile/__tests__/parity.test.ts`.

## 3. Orbital Mechanics (`orbitalMechanics.ts`)
- **Purpose**: Circular orbit calculations around Earth, Moon, or Mars.
- **Outputs**: Orbital velocity, orbital period, and verified presets (ISS LEO, Hubble, GPS MEO, GEO).
- **Verification**: 1/1 unit test passes in `spaceforge-core.test.ts`.

## 4. Design Studio (`designStudio.ts`) & AI Mentor (`mentor.ts`)
- **Design Studio**: Evaluates subsystem mass, power, and compatibility rules (1/1 unit test passes).
- **Mentor**: Generates deterministic, grounded engineering explanations from simulation outputs (1/1 unit test passes).
