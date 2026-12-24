export type SpacecraftAssemblyId = 'opportunity' | 'insight' | 'apollo-lm' | 'iss';

export type AssemblySubsystem =
  | 'mobility'
  | 'power'
  | 'science'
  | 'structure'
  | 'propulsion'
  | 'comms';

export interface OpportunityAssemblyConfig {
  wheelCount: 4 | 6;
  wheelRadiusM: number; // 0.10 - 0.20 m (baseline 0.125 m)
  wheelWidthM: number; // 0.08 - 0.18 m (baseline 0.12 m)
  treadType: 'chevron' | 'cleated' | 'mesh';
  suspensionType: 'rocker-bogie' | 'independent';
  solarAreaM2: number; // 1.0 - 2.4 m2 (baseline 1.3 m2)
  solarDeployDeg: number; // 0 - 35 deg
  batteryWh: number; // 400 - 1400 Wh (baseline 840 Wh)
  mastHeightM: number; // 0.8 - 1.5 m (baseline 1.1 m)
  scienceInstrument: 'pancam-mini-tes' | 'spectrometer-suite' | 'core-drill';
  payloadMassKg: number; // 5 - 20 kg
}

export interface InsightAssemblyConfig {
  solarDeployDeg: number; // 0 - 180 deg (circular fan arrays)
  solarDiameterM: number; // 1.6 - 2.6 m (baseline 2.15 m)
  batteryWh: number; // 600 - 1600 Wh
  seismometerInstalled: boolean;
  roboticArmInstalled: boolean;
  commsAntennaType: 'uhf-helix' | 'high-gain-dish';
  payloadMassKg: number;
}

export interface ApolloLMAssemblyConfig {
  descentStageInstalled: boolean;
  ascentStageInstalled: boolean;
  legCount: 4 | 6;
  footpadDiameterM: number; // 0.6 - 1.2 m (baseline 0.91 m)
  propulsionNozzle: 'dps-standard' | 'dps-throttled-wide';
  propellantMassKg: number; // 4000 - 9500 kg (baseline 8200 kg)
  antennaType: 's-band-steerable' | 'dual-dish';
  equipmentPayloadKg: number; // 100 - 450 kg
}

export interface ISSAssemblyConfig {
  solarWingPairs: 2 | 4; // 2 pairs (4 wings) or 4 pairs (8 wings)
  solarWingSpanM: number; // 24 - 40 m (baseline 35 m)
  trussSegments: 4 | 6 | 8;
  radiatorPanels: 2 | 4 | 6;
  habModules: 2 | 3 | 4;
  commsArrayType: 'ku-band' | 'laser-optical';
}

export type SpacecraftAssemblyConfig =
  | { spacecraftId: 'opportunity'; data: OpportunityAssemblyConfig }
  | { spacecraftId: 'insight'; data: InsightAssemblyConfig }
  | { spacecraftId: 'apollo-lm'; data: ApolloLMAssemblyConfig }
  | { spacecraftId: 'iss'; data: ISSAssemblyConfig };
