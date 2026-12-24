import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_EXPERIMENTS, getExperimentsForSpacecraft } from './ExperimentCatalog.ts';
import { resolveAssemblyProfile } from '../assembly/AssemblyProfiles.ts';
import type { SpacecraftAssemblyId } from '../assembly/ComponentLibrary.ts';

const ALL_TEN_IDS: SpacecraftAssemblyId[] = [
  'opportunity',
  'spirit',
  'insight',
  'lunar-module',
  'iss',
  'voyager',
  'kepler',
  'aqua',
  'apollo-soyuz',
  'dsn-70m-dish',
];

test('All 10 spacecraft have dedicated experiment profiles', () => {
  for (const id of ALL_TEN_IDS) {
    const exps = getExperimentsForSpacecraft(id);
    assert.ok(exps.length >= 1, `Expected at least 1 experiment for ${id}`);
    const profile = resolveAssemblyProfile(id);
    assert.equal(profile.id, id, `Assembly profile should resolve directly to ${id}`);
  }
});

test('All experiments run deterministically with default parameters', () => {
  for (const exp of ALL_EXPERIMENTS) {
    const profile = resolveAssemblyProfile(exp.spacecraftId);
    const params: Record<string, number | string | boolean> = {};
    for (const p of exp.parameters) {
      params[p.key] = p.defaultValue;
    }
    const res1 = exp.simulate(params, profile.baseline);
    const res2 = exp.simulate(params, profile.baseline);
    assert.deepEqual(res1, res2, `Experiment ${exp.id} must be deterministic`);
    assert.ok(res1.metrics.length > 0, `Experiment ${exp.id} must return metrics`);
    assert.ok(res1.explanation.length > 0, `Experiment ${exp.id} must return explanation`);
  }
});
