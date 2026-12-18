import { SPACECRAFT_PART_1 } from './data/spacecraftPart1';
import { SPACECRAFT_PART_2 } from './data/spacecraftPart2';
import type { SpacecraftCatalogItem } from './data/types';

export type {
  SpacecraftComponentAnnotation,
  KnowledgeCheckQuestion,
  ChallengeApproach,
  ChallengeProblem,
  SpacecraftCatalogItem,
} from './data/types';

export const SPACECRAFT_CATALOG: SpacecraftCatalogItem[] = [
  ...SPACECRAFT_PART_1,
  ...SPACECRAFT_PART_2,
];
