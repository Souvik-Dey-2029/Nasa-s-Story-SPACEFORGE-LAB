export type MissionStage =
  | 'briefing'
  | 'simulation'
  | 'failure_recovery'
  | 'debrief_report';

export type ControlMode = 'manual' | 'planning';

export type CommandQueueStatus =
  | 'Draft'
  | 'Ready for Review'
  | 'Approved'
  | 'Executing'
  | 'Completed'
  | 'Interrupted'
  | 'Failed';

export type CameraPreset = 'first_person' | 'third_person' | 'top_down' | 'closeup';

export type WheelHealthStatus = 'NOMINAL' | 'SLIP' | 'LOAD_HIGH' | 'HALTED';

export interface HiriseDtmDataset {
  datasetId: string;
  orthoId: string;
  pdsDataset: string;
  location: string;
  source: string;
  pixelScaleM: number;
  spanMeters: number;
  terrainWidthM?: number;
  terrainDepthM?: number;
  gridSizeX?: number;
  gridSizeZ?: number;
  gridSize: number;
  minElevationM: number;
  maxElevationM: number;
  centerElevationM: number;
  heights: ArrayLike<number>;
}

export type InstrumentId = 'pancam' | 'mi' | 'apxs' | 'mossbauer' | 'rat';

export interface ScienceTargetSpec {
  id: string;
  name: string;
  targetType: 'Rock Outcrop' | 'Soil Region' | 'Mineral Surface' | 'Geological Formation';
  x: number;
  z: number;
  recommendedInstrument: InstrumentId;
  instrumentName: string;
  instrumentPurpose: string;
  authoredFinding: string;
  terrainDifficulty: 'Low' | 'Moderate' | 'High';
}

export interface WaypointItem {
  id: string;
  x: number;
  z: number;
  label: string;
  targetId?: string;
}

export type ActiveChallengeType =
  | 'none'
  | 'low_energy'
  | 'dust_storm'
  | 'terrain_obstacle'
  | 'mobility_slip'
  | 'comms_blackout';

export interface FailureRecord {
  id: string;
  type: ActiveChallengeType;
  title: string;
  subsystem: string;
  occurredAtSec: number;
  whatHappened: string;
  consequences: string;
  evidence: string[];
  possibleCauses: string[];
  correctCauseIndex: number;
}

export interface RedesignParams {
  solarIrradiance: number; // W/m²
  batteryReserveFloorPct: number; // %
  maxDrivePowerScale: number; // 0.5 - 1.0
  commsStrategy: 'orbiter_relay' | 'direct_xband';
}

export interface ReplaySnapshot {
  sec: number;
  x: number;
  z: number;
  yaw: number;
  batterySoc: number;
  eventText: string;
}

export interface MissionEventItem {
  id: number;
  sec: number;
  timeStr: string;
  text: string;
  kind: 'info' | 'warn' | 'success' | 'failure';
}

export interface ScoreBreakdown {
  sciencePoints: number;
  engineeringPoints: number;
  resourcePoints: number;
  safetyPoints: number;
  diagnosisPoints: number;
  total: number;
  notes: string[];
}

export interface MissionAttemptSummary {
  attemptNumber: number;
  timestamp: string;
  outcome: 'Completed' | 'Recovered' | 'Failed';
  distanceM: number;
  targetsInspected: number;
  finalBatterySoc: number;
  score: ScoreBreakdown;
  redesignUsed: RedesignParams;
}
