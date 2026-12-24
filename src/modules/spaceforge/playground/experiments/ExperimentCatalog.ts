import type { SpacecraftAssemblyId } from '../assembly/ComponentLibrary';
import type { ExperimentProfile } from './ExperimentTypes';
import { BATCH1_EXPERIMENTS } from './batch1SurfaceMars';
import { BATCH2_EXPERIMENTS } from './batch2OrbitalAndLanding';
import { BATCH3_AND_4_EXPERIMENTS } from './batch3DeepSpaceAndEarth';

export const ALL_EXPERIMENTS: ExperimentProfile[] = [
  ...BATCH1_EXPERIMENTS,
  ...BATCH2_EXPERIMENTS,
  ...BATCH3_AND_4_EXPERIMENTS,
];

export function getExperimentsForSpacecraft(id: SpacecraftAssemblyId): ExperimentProfile[] {
  return ALL_EXPERIMENTS.filter((exp) => exp.spacecraftId === id);
}
