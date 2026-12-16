export type DataOriginTag =
  | 'documented_fact'
  | 'published_spec'
  | 'user_hypothesis'
  | 'educational_assumption'
  | 'simulated_result';

export interface RoverConfig {
  name: string;
  environment?: 'earth' | 'mars';
  roverMassKg: number;
  solarPanelRatedW: number;
  effectiveSunlightHours: number;
  solarPanelEfficiency: number; // 0.05 to 0.45 (reference cell efficiency; rated W already accounts for STC)
  environmentalFactor: number; // 0.1 to 1.0 (dust/atmosphere attenuation)
  batteryCapacityWh: number;
  initialBatteryPct: number; // 0 to 100
  drivePowerW: number;
  driveHoursPerDay: number;
  sciencePowerW: number;
  scienceHoursPerDay: number;
  commsPowerW: number;
  commsHoursPerDay: number;
  idlePowerW: number;
  missionDurationDays: number;
  minReservePct: number; // e.g. 20%
}

export interface DailyStep {
  day: number;
  generatedWh: number;
  consumedWh: number;
  netWh: number;
  overflowWh: number;
  deficitWh: number;
  batteryEnergyWh: number;
  socPct: number;
  belowReserve: boolean;
}

export interface RoverSimulationResult {
  dailyGenerationWh: number;
  dailyConsumptionWh: number;
  netDailyEnergyWh: number;
  energyMarginPct: number;
  estimatedEnduranceDays: number;
  minSocPct: number;
  finalSocPct: number;
  viable: boolean;
  warnings: string[];
  timeline: DailyStep[];
}

export interface RoverComparisonResult {
  baseline: RoverSimulationResult;
  modified: RoverSimulationResult;
  deltaDailyGenWh: number;
  deltaDailyConsWh: number;
  deltaNetDailyWh: number;
  deltaFinalSocPct: number;
  deltaEnduranceDays: number;
}

export interface RescueFailureInjection {
  solarReductionPct: number; // 0 to 90
  drivePowerMultiplier: number; // 1.0 to 3.0
  batteryCapacityMultiplier: number; // 0.2 to 1.0
  extraScienceHours: number; // 0 to 8
}

export interface RescueDecision {
  driveHoursPerDay: number;
  scienceHoursPerDay: number;
  commsHoursPerDay: number;
  panelUpgradeW: number;
  batteryUpgradeWh: number;
}

export interface RescueScenario {
  id: string;
  title: string;
  subtitle: string;
  briefing: string;
  missionObjective: string;
  constraints: string[];
  symptoms: string[];
  baseConfig: RoverConfig;
  defaultFailure: RescueFailureInjection;
  recommendedDecision: RescueDecision;
  minScienceHoursRequired: number;
  minDriveHoursRequired: number;
  targetDays: number;
}

export interface RescueOutcome {
  scenarioId: string;
  effectiveConfig: RoverConfig;
  simulation: RoverSimulationResult;
  reservesMaintained: boolean;
  criticalSubsystemsOperational: boolean;
  scienceCapSacrificedPct: number;
  mobilityCapSacrificedPct: number;
  daysAchieved: number;
  objectiveCompleted: boolean;
  consequences: string[];
}

export type ComponentCategory =
  | 'chassis'
  | 'solar'
  | 'battery'
  | 'mobility'
  | 'payload'
  | 'comms';

export interface ComponentSpec {
  id: string;
  category: ComponentCategory;
  name: string;
  massKg: number;
  powerW: number; // positive = consumes, negative = generates (for solar rated)
  capacityWh?: number;
  costIndex: number;
  maxPayloadKg?: number;
  requiresMinBatteryWh?: number;
  incompatibleWith?: string[];
  sourceNote: string;
  origin: DataOriginTag;
}

export interface RoverDesign {
  name: string;
  chassisId: string;
  solarId: string;
  batteryId: string;
  mobilityId: string;
  payloadId: string;
  commsId: string;
}

export interface DesignEvaluation {
  designName: string;
  totalMassKg: number;
  peakPowerDrawW: number;
  solarRatedW: number;
  batteryCapacityWh: number;
  totalCostIndex: number;
  compatible: boolean;
  warnings: string[];
  components: ComponentSpec[];
}

export interface OrbitalInput {
  body?: 'earth' | 'mars';
  altitudeKm: number;
  bodyRadiusKm?: number; // default Earth 6371 km, Mars 3389.5 km
  muKm3S2?: number; // default Earth 398600.4418 km^3/s^2, Mars 42828.375214 km^3/s^2
}

export interface OrbitalResult {
  body: 'earth' | 'mars';
  bodyRadiusKm: number;
  muKm3S2: number;
  altitudeKm: number;
  orbitalRadiusKm: number;
  orbitalVelocityKmS: number;
  orbitalVelocityMS: number;
  orbitalPeriodSec: number;
  orbitalPeriodMin: number;
  orbitalPeriodHours: number;
  orbitsPerDay: number;
}

export interface ExperimentRecord {
  id: string;
  title: string;
  module: 'engineering-lab' | 'mission-rescue' | 'design-studio' | 'orbital-lab';
  createdAt: string;
  config: RoverConfig;
  result: RoverSimulationResult;
  notes?: string;
}

export interface MentorContext {
  module: string;
  scenarioTitle?: string;
  config?: RoverConfig;
  result?: RoverSimulationResult;
  rescueOutcome?: RescueOutcome;
  designEvaluation?: DesignEvaluation;
}
