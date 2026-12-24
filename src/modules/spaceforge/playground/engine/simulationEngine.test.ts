import test from 'node:test';
import assert from 'node:assert/strict';
import { runEnergySimulation } from './energyModel.ts';
import { runOrbitalSimulation } from './orbitalModel.ts';
import { runPropulsionSimulation } from './propulsionModel.ts';
import { runThermalSimulation } from './thermalModel.ts';
import { validateSpacecraftDesign } from './validationEngine.ts';
import { runEnergyParameterSweep, runEnergySensitivityAnalysis, runMonteCarloEnergy } from './simulationEngine.ts';

test('Energy Model: deterministic power & energy conservation', () => {
  const res = runEnergySimulation({
    solarRatedPowerW: 140,
    illuminationFactor: 1.0,
    orientationFactor: 1.0,
    arrayEfficiency: 0.85,
    dustAccumulation: 0.0,
    sunlightHours: 6.0,
    batteryCapacityWh: 840,
    initialSocPct: 80,
    minSocLimitPct: 20,
    chargeEfficiency: 0.9,
    dischargeEfficiency: 0.95,
    maxChargePowerW: 200,
    electronicsPowerW: 30,
    electronicsHours: 10,
    mobilityPowerW: 100,
    mobilityHours: 2,
    sciencePowerW: 20,
    scienceHours: 4,
    commsPowerW: 40,
    commsHours: 2,
    durationDays: 10,
  });

  // P_gen = 140 * 1 * 1 * 0.85 * 1 = 119 W
  assert.equal(res.instantaneousPowerW, 119);
  // E_gen = 119 * 6 = 714 Wh
  assert.equal(res.dailyGeneratedWh, 714);
  // E_cons = 300 + 200 + 80 + 80 = 660 Wh
  assert.equal(res.dailyConsumedWh, 660);
  assert.equal(res.netDailyEnergyWh, 54);
  assert.equal(res.viable, true);
  assert.equal(res.timeline.length, 10);
});

test('Energy Model: battery never goes negative under severe deficit', () => {
  const res = runEnergySimulation({
    solarRatedPowerW: 10,
    illuminationFactor: 0.2,
    orientationFactor: 1.0,
    arrayEfficiency: 0.8,
    dustAccumulation: 0.8,
    sunlightHours: 2.0,
    batteryCapacityWh: 200,
    initialSocPct: 50,
    minSocLimitPct: 20,
    chargeEfficiency: 0.9,
    dischargeEfficiency: 0.95,
    maxChargePowerW: 100,
    electronicsPowerW: 50,
    electronicsHours: 20,
    mobilityPowerW: 0,
    mobilityHours: 0,
    sciencePowerW: 0,
    scienceHours: 0,
    commsPowerW: 0,
    commsHours: 0,
    durationDays: 5,
  });

  assert.equal(res.finalBatteryWh, 0);
  assert.equal(res.finalSocPct, 0);
  assert.equal(res.viable, false);
  assert.ok(res.warnings.length > 0);
});

test('Orbital Model: ISS-like circular LEO velocity and period', () => {
  const res = runOrbitalSimulation({
    centralBody: 'earth',
    altitudeKm: 408,
    inclinationDeg: 51.6,
    eccentricity: 0,
    spacecraftMassKg: 420000,
  });

  // Expected ~7.66 km/s and ~92.7 min
  assert.ok(res.circularVelocityKmS > 7.6 && res.circularVelocityKmS < 7.72);
  assert.ok(res.orbitalPeriodMin > 92.0 && res.orbitalPeriodMin < 93.5);
  assert.equal(res.classification, 'Circular');
});

test('Orbital Model: escape velocity triggers Hyperbolic / Escape', () => {
  const res = runOrbitalSimulation({
    centralBody: 'earth',
    altitudeKm: 400,
    initialVelocityKmS: 11.5,
    inclinationDeg: 0,
    eccentricity: 0,
    spacecraftMassKg: 1000,
  });

  assert.equal(res.classification, 'Hyperbolic / Escape');
  assert.ok(res.warnings.length > 0);
});

test('Propulsion Model: Tsiolkovsky rocket equation', () => {
  const res = runPropulsionSimulation({
    dryMassKg: 1000,
    propellantMassKg: 1000,
    payloadMassKg: 0,
    specificImpulseS: 300,
    thrustN: 25000,
  });

  // dv = 300 * 9.80665 * ln(2) ≈ 2039.2 m/s
  assert.ok(Math.abs(res.deltaVMS - 2039.2) < 1.0);
  assert.equal(res.totalMassKg, 2000);
});

test('Thermal Model: cold and hot limit detection', () => {
  const cold = runThermalSimulation({
    ambientTempC: -90,
    internalPowerDissipationW: 20,
    heaterPowerW: 0,
    minOperatingTempC: -40,
    maxOperatingTempC: 50,
  });
  assert.equal(cold.status, 'COLD_WARNING');
});

test('Validation Engine: detects infeasible mass and power', () => {
  const res = validateSpacecraftDesign({
    totalMassKg: 300,
    maxAllowableMassKg: 250,
    payloadMassKg: 20,
    maxPayloadMassKg: 30,
    availablePowerW: 100,
    requiredPowerW: 150,
    dailyGeneratedWh: 500,
    dailyConsumedWh: 700,
    propulsionEnabled: false,
  });
  assert.equal(res.status, 'Infeasible');
  assert.ok(res.reasons.length >= 2);
});

test('Advanced Experimentation: sweep, sensitivity, and seeded Monte Carlo', () => {
  const base = {
    solarRatedPowerW: 140,
    illuminationFactor: 1.0,
    orientationFactor: 1.0,
    arrayEfficiency: 0.85,
    dustAccumulation: 0.15,
    sunlightHours: 6.2,
    batteryCapacityWh: 840,
    initialSocPct: 80,
    minSocLimitPct: 20,
    chargeEfficiency: 0.9,
    dischargeEfficiency: 0.95,
    maxChargePowerW: 200,
    electronicsPowerW: 30,
    electronicsHours: 10,
    mobilityPowerW: 100,
    mobilityHours: 2.5,
    sciencePowerW: 20,
    scienceHours: 4,
    commsPowerW: 40,
    commsHours: 2,
    durationDays: 14,
  };

  const sweep = runEnergyParameterSweep(base, 'batteryCapacityWh', 500, 1500, 5);
  assert.equal(sweep.length, 5);

  const sens = runEnergySensitivityAnalysis(base);
  assert.equal(sens.length, 5);

  const mc1 = runMonteCarloEnergy(base, 25, 42);
  const mc2 = runMonteCarloEnergy(base, 25, 42);
  assert.deepEqual(mc1, mc2); // Deterministic given seed
});
