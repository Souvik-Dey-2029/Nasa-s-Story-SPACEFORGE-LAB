import type { SpacecraftAssemblyConfig, SpacecraftAssemblyId } from '../assembly/ComponentLibrary';

export type ExperimentCategory =
  | 'mobility'
  | 'fault-recovery'
  | 'power-thermal'
  | 'landing-propulsion'
  | 'orbital-mechanics'
  | 'attitude-control'
  | 'communications'
  | 'docking-interfaces'
  | 'science-operations';

export interface ExperimentParameter {
  key: string;
  label: string;
  unit: string;
  type: 'number' | 'select' | 'boolean';
  min?: number;
  max?: number;
  step?: number;
  options?: { value: string; label: string }[];
  defaultValue: number | string | boolean;
  description?: string;
}

export interface ExperimentMetric {
  label: string;
  value: string;
  unit?: string;
  baselineValue?: string;
  status?: 'nominal' | 'warning' | 'critical';
}

export interface ExperimentVisualState {
  /** Highlighted subsystem or component */
  activeSubsystem?: string;
  /** Disabled wheel indices (0..5) for rovers */
  disabledWheels?: number[];
  /** Reverse driving mode for rovers */
  reverseDrive?: boolean;
  /** Yaw / path deviation in degrees */
  yawDeviationDeg?: number;
  /** Dust opacity 0..1 on solar panels */
  dustOpacity?: number;
  /** Disabled solar wing indices for ISS */
  disabledSolarWings?: number[];
  /** Attitude pitch/roll/yaw offset in degrees (e.g. Kepler, DSN) */
  attitudeOffsetDeg?: [number, number, number];
  /** Disabled reaction wheel indices (0..3) for Kepler */
  disabledReactionWheels?: number[];
  /** Docking offset [x, y, z] in meters and angle deg for Apollo-Soyuz */
  dockingOffsetM?: [number, number, number];
  dockingAngleDeg?: number;
  dockingCaptured?: boolean;
  /** Dish azimuth & elevation in degrees for DSN 70m */
  dishAzimuthDeg?: number;
  dishElevationDeg?: number;
  /** Orbital inclination deg for Aqua */
  orbitInclinationDeg?: number;
  /** Whether current config is a hypothetical concept */
  isConceptConfig?: boolean;
}

export interface ExperimentResult {
  status: 'nominal' | 'degraded' | 'failed';
  statusLabel: string;
  metrics: ExperimentMetric[];
  explanation: string;
  recoveryStrategy?: string;
  visualState: ExperimentVisualState;
}

export interface ExperimentSourceRef {
  title: string;
  url: string;
}

export interface ExperimentProfile {
  id: string;
  spacecraftId: SpacecraftAssemblyId;
  title: string;
  category: ExperimentCategory;
  baselineConfiguration: string;
  historicalContext: string;
  engineeringQuestion: string;
  parameters: ExperimentParameter[];
  equations: string[];
  assumptions: string[];
  constraints: string[];
  visualComponentMappings: string[];
  sourceReferences: ExperimentSourceRef[];
  simulate: (
    params: Record<string, number | string | boolean>,
    assemblyConfig: SpacecraftAssemblyConfig
  ) => ExperimentResult;
}
