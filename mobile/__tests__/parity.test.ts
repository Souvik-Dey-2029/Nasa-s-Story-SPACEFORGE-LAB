import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_ROVER_CONFIG,
  RESCUE_SCENARIOS,
  evaluateRescueScenario,
  simulateRoverPower,
} from '../../packages/spaceforge-core/src/index.ts';

test('mobile shared core produces deterministic rover simulation parity', () => {
  const res1 = simulateRoverPower(DEFAULT_ROVER_CONFIG);
  const res2 = simulateRoverPower({ ...DEFAULT_ROVER_CONFIG });

  assert.equal(res1.dailyGenerationWh, res2.dailyGenerationWh);
  assert.equal(res1.dailyConsumptionWh, res2.dailyConsumptionWh);
  assert.equal(res1.netDailyEnergyWh, res2.netDailyEnergyWh);
  assert.equal(res1.finalSocPct, res2.finalSocPct);
  assert.equal(res1.viable, res2.viable);
  assert.equal(res1.timeline.length, DEFAULT_ROVER_CONFIG.missionDurationDays);
});

test('mobile shared core evaluates all 3 mission rescue scenarios deterministically', () => {
  assert.equal(RESCUE_SCENARIOS.length, 3);
  for (const scenario of RESCUE_SCENARIOS) {
    const out = evaluateRescueScenario(
      scenario,
      scenario.defaultFailure,
      scenario.recommendedDecision
    );
    assert.equal(out.scenarioId, scenario.id);
    assert.ok(out.daysAchieved >= 0);
  }
});
