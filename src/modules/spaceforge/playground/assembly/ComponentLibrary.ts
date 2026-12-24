export type SpacecraftAssemblyId =
  | 'opportunity'
  | 'spirit'
  | 'insight'
  | 'lunar-module'
  | 'iss'
  | 'voyager'
  | 'kepler'
  | 'aqua'
  | 'apollo-soyuz'
  | 'dsn-70m-dish';

export type AssemblySubsystem =
  | 'mobility'
  | 'power'
  | 'science'
  | 'structure'
  | 'propulsion'
  | 'comms'
  | 'attitude'
  | 'thermal'
  | 'docking';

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

export interface SpiritAssemblyConfig extends OpportunityAssemblyConfig {
  disabledWheelIndex: number | null; // 0..5 (1 = right-front)
  reverseDriveMode: boolean;
  winterTiltDeg: number; // 0 - 25 deg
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
  shockStrokeM: number; // 0.3 - 1.0 m (baseline 0.65 m)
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

export interface VoyagerAssemblyConfig {
  rtgCount: 3; // 3 MHW-RTGs
  missionYears: number; // 0 - 50 years
  hgaDiameterM: number; // 3.7 m baseline
  hgaPointingErrorDeg: number; // 0 - 2.0 deg
  distanceAU: number; // 1 - 170 AU
  activeInstruments: number; // 1 - 10
}

export interface KeplerAssemblyConfig {
  reactionWheelsTotal: 4;
  failedWheelCount: 0 | 1 | 2;
  solarPressureTorqueNm: number;
  pointingErrorArcsec: number;
  photometerApertureM: number; // 0.95 m baseline
}

export interface AquaAssemblyConfig {
  altitudeKm: number; // 705 km baseline
  inclinationDeg: number; // 98.2 deg baseline
  activeInstruments: number; // 1 - 6 (AIRS, AMSU-A, HSB, AMSR-E, MODIS, CERES)
  solarArrayAreaM2: number;
  downlinkBand: 'x-band' | 'ka-band';
}

export interface ApolloSoyuzAssemblyConfig {
  closingVelocityMS: number; // 0.05 - 0.5 m/s
  lateralOffsetM: number; // 0 - 0.5 m
  angularMisalignmentDeg: number; // 0 - 15 deg
  adapterMode: 'apds-active' | 'apds-passive';
  pressureDiffKPa: number; // 0 - 40 kPa
}

export interface DsnDishAssemblyConfig {
  dishDiameterM: number; // 70 m baseline
  azimuthDeg: number; // 0 - 360 deg
  elevationDeg: number; // 5 - 88 deg
  frequencyBand: 's-band' | 'x-band' | 'ka-band';
  surfaceErrorMm: number; // 0.2 - 3.0 mm
  txPowerKW: number; // 20 - 400 kW
}

export type SpacecraftAssemblyConfig =
  | { spacecraftId: 'opportunity'; data: OpportunityAssemblyConfig }
  | { spacecraftId: 'spirit'; data: SpiritAssemblyConfig }
  | { spacecraftId: 'insight'; data: InsightAssemblyConfig }
  | { spacecraftId: 'lunar-module'; data: ApolloLMAssemblyConfig }
  | { spacecraftId: 'iss'; data: ISSAssemblyConfig }
  | { spacecraftId: 'voyager'; data: VoyagerAssemblyConfig }
  | { spacecraftId: 'kepler'; data: KeplerAssemblyConfig }
  | { spacecraftId: 'aqua'; data: AquaAssemblyConfig }
  | { spacecraftId: 'apollo-soyuz'; data: ApolloSoyuzAssemblyConfig }
  | { spacecraftId: 'dsn-70m-dish'; data: DsnDishAssemblyConfig };
