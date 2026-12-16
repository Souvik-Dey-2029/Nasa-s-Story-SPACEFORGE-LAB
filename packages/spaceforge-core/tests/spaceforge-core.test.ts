import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_ROVER_CONFIG,
  computeDailyGenerationWh,
  computeDailyConsumptionWh,
  simulateRoverPower,
  compareRoverConfigs,
  RESCUE_SCENARIOS,
  evaluateRescueScenario,
  DEFAULT_ROVER_DESIGN,
  evaluateRoverDesign,
  calculateCircularOrbit,
  generateMentorExplanation,
} from '../src/index.ts';

test('solar energy generation matches formula (no double-counting efficiency)', () => {
  const gen = computeDailyGenerationWh(DEFAULT_ROVER_CONFIG);
  // 140 W * 6.2 h * 0.85 = 737.8 Wh
  assert.ok(Math.abs(gen - 737.8) < 1e-6);
});

test('daily energy consumption sums subsystems + idle for Mars sol and Earth day', () => {
  const marsCons = computeDailyConsumptionWh(DEFAULT_ROVER_CONFIG);
  // drive: 95*2.5=237.5, science: 45*4=180, comms: 35*1.5=52.5, active=4, idle=(24.6597-4)*12=247.9164 => 717.9164
  assert.ok(Math.abs(marsCons - 717.9164) < 1e-6);

  const earthCons = computeDailyConsumptionWh({ ...DEFAULT_ROVER_CONFIG, environment: 'earth' });
  assert.equal(earthCons, 710);
});

test('battery capacity bounds and SOC are enforced', () => {
  const highGen = simulateRoverPower({
    ...DEFAULT_ROVER_CONFIG,
    solarPanelRatedW: 2000,
    initialBatteryPct: 95,
    missionDurationDays: 5,
  });
  assert.ok(highGen.finalSocPct <= 100);
  assert.ok(highGen.timeline[0].overflowWh > 0);

  const zeroGen = simulateRoverPower({
    ...DEFAULT_ROVER_CONFIG,
    solarPanelRatedW: 0,
    initialBatteryPct: 10,
    missionDurationDays: 5,
  });
  assert.equal(zeroGen.finalSocPct, 0);
  assert.equal(zeroGen.viable, false);
  assert.ok(zeroGen.timeline[0].deficitWh > 0);
});

test('baseline vs modified comparison computes deltas', () => {
  const cmp = compareRoverConfigs(DEFAULT_ROVER_CONFIG, {
    ...DEFAULT_ROVER_CONFIG,
    solarPanelRatedW: 500,
  });
  assert.ok(cmp.deltaDailyGenWh > 0);
  assert.equal(cmp.deltaDailyConsWh, 0);
  assert.ok(cmp.deltaNetDailyWh > 0);
});

test('Mission Rescue has 3 deterministic scenarios and evaluates outcomes', () => {
  assert.equal(RESCUE_SCENARIOS.length, 3);
  const scenario = RESCUE_SCENARIOS[0];
  const badOutcome = evaluateRescueScenario(scenario, scenario.defaultFailure, {
    driveHoursPerDay: 2.5,
    scienceHoursPerDay: 4.0,
    commsHoursPerDay: 1.5,
    panelUpgradeW: 0,
    batteryUpgradeWh: 0,
  });
  assert.equal(badOutcome.reservesMaintained, false);
  assert.equal(badOutcome.objectiveCompleted, false);

  const rescuedOutcome = evaluateRescueScenario(scenario, scenario.defaultFailure, {
    driveHoursPerDay: 1.0,
    scienceHoursPerDay: 2.0,
    commsHoursPerDay: 0.5,
    panelUpgradeW: 500,
    batteryUpgradeWh: 400,
  });
  assert.equal(rescuedOutcome.reservesMaintained, true);
  assert.equal(rescuedOutcome.objectiveCompleted, true);
});

test('Design Studio evaluates mass, power, and compatibility rules', () => {
  const ok = evaluateRoverDesign(DEFAULT_ROVER_DESIGN);
  assert.equal(ok.compatible, true);
  assert.ok(ok.totalMassKg > 0);

  const bad = evaluateRoverDesign({
    ...DEFAULT_ROVER_DESIGN,
    chassisId: 'chassis-light',
    solarId: 'solar-deployable',
  });
  assert.equal(bad.compatible, false);
  assert.ok(bad.warnings.length > 0);
});

test('Orbital Mechanics calculates ISS and GEO circular orbits accurately', () => {
  const iss = calculateCircularOrbit({ altitudeKm: 408 });
  assert.ok(iss.orbitalVelocityKmS > 7.6 && iss.orbitalVelocityKmS < 7.75);
  assert.ok(iss.orbitalPeriodMin > 91 && iss.orbitalPeriodMin < 94);

  const geo = calculateCircularOrbit({ altitudeKm: 35786 });
  assert.ok(geo.orbitalPeriodHours > 23.8 && geo.orbitalPeriodHours < 24.0);
});

test('AI Engineering Mentor generates grounded explanation', () => {
  const res = simulateRoverPower(DEFAULT_ROVER_CONFIG);
  const reply = generateMentorExplanation({
    module: 'Engineering Lab',
    config: DEFAULT_ROVER_CONFIG,
    result: res,
  });
  assert.ok(reply.keyFindings.length >= 2);
  assert.ok(reply.groundingNote.includes('simplified educational model'));
});
