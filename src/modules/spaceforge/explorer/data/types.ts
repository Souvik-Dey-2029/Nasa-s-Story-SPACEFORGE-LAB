export interface SpacecraftComponentAnnotation {
  id: string;
  name: string;
  classification: string;
  whatIsIt: string;
  purpose: string;
  howItWorks: string;
  materialsAndTech: string;
  engineeringProblem: string;
  documentedSolution: string;
  engineeringTradeOff: string;
  source: string;
  /** Normalized 3D position [x, y, z] relative to model bounding box center */
  hotspot: [number, number, number];
  /** Optional camera focus offset [x, y, z] */
  cameraTarget?: [number, number, number];
  /** Optional mesh/node name hints for modular GLB selection */
  meshNodeHints?: string[];
  /** Optional link to the model's experiment */
  relatedSimulation?: string;
}

export interface KnowledgeCheckQuestion {
  id: string;
  category: 'component' | 'mission' | 'reasoning' | 'simulation';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ChallengeApproach {
  id: string;
  label: string;
  description: string;
  /** Parameter adjustments applied when testing this approach */
  paramDeltas: Record<string, number>;
  feasibilityNote: string;
}

export interface ChallengeProblem {
  id: string;
  title: string;
  description: string;
  approaches: ChallengeApproach[];
}

export interface SpacecraftCatalogItem {
  id: string;
  name: string;
  mission: string;
  destination: string;
  launchYear: number;
  organization: string;
  modelPath: string;
  sourceNote: string;
  licenseNote: string;
  mainObjective: string;
  context?: string;
  historicalContext: string;
  featuredProblem: string;
  experimentId: string;
  experimentTitle: string;
  experimentSubtitle: string;
  components: SpacecraftComponentAnnotation[];
  challengeProblems: ChallengeProblem[];
  knowledgeCheck: KnowledgeCheckQuestion[];
}
