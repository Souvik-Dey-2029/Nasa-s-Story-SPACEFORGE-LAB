export type SpacecraftId = 'opportunity' | 'voyager-1' | 'insight' | 'apollo-lm';

export interface SourcedSpec {
  label: string;
  value: string;
  unit: string;
  kind: 'verified' | 'assumption';
  source: string;
}

export interface EngineeringSystemSpec {
  id: string;
  name: string;
  category: string;
  whatItDoes: string;
  whyNeeded: string;
  location: string;
  howItWorks: string;
  mainComponents: string[];
  specs: SourcedSpec[];
  dependencies: string[];
  operationalRequirements: string[];
  failureModes: string[];
  monitoringLimitations: string[];
  experimentTitle: string;
  experimentPrompt: string;
}

export interface HardwareComponentNote {
  id: string;
  name: string;
  location: string;
  purpose: string;
}

export interface SpacecraftRegistryItem {
  id: SpacecraftId;
  name: string;
  subtitle: string;
  role: string;
  destination: string;
  modelPath: string;
  status: 'ready' | 'phase-3';
}
