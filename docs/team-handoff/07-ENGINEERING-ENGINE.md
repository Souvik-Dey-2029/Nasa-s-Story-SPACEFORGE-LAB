# 07 — Engineering Engine

## Location
`packages/spaceforge-core/src/`

## Key Modules & Functions
- `simulateRoverPower(config: RoverConfig): RoverSimulationResult`
  - Inputs: `solarPanelRatedW` (W), `effectiveSunlightHours` (hrs/day), `driveHoursPerDay` (hrs/day), `batteryCapacityWh` (Wh), `missionDurationDays` (sols), `environmentalFactor` (0.1–1.0), `drivePowerW`, `idlePowerW`, `sciencePowerW`.
  - Outputs: `dailyGenerationWh`, `dailyConsumptionWh`, `netDailyEnergyWh`, `finalSocPct`, `viable`, `warnings[]`, `timeline[]`.
- `evaluateRescueScenario(scenario, failure, decision): RescueOutcome`
  - Evaluates the 3 deterministic scenarios in `RESCUE_SCENARIOS`.

## Tests
- `mobile/__tests__/parity.test.ts` — verifies deterministic rover simulation and all 3 rescue scenarios.
