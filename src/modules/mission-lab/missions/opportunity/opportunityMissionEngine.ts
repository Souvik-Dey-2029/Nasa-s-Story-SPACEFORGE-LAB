import { clamp, MARS_SOL_HOURS } from '../../../../../packages/spaceforge-core/src/index';
import type {
  ActiveChallengeType,
  FailureRecord,
  HiriseDtmDataset,
  MissionAttemptSummary,
  RedesignParams,
  ScienceTargetSpec,
  ScoreBreakdown,
} from './opportunityMissionTypes';

export const PLAYABLE_SPAN_M = 920; // Width of the local full-area HiRISE crop
export const PLAYABLE_DEPTH_M = 1540; // Depth of the local full-area HiRISE crop

/** Bilinearly sample the DTM's already center-relative height samples. */
export function sampleDtmElevation(dtm: HiriseDtmDataset | null, x: number, z: number): number {
  if (!dtm || dtm.heights.length === 0) return 0;
  const g = dtm.gridSize;
  const spanX = dtm.terrainWidthM ?? dtm.spanMeters ?? PLAYABLE_SPAN_M;
  const spanZ = dtm.terrainDepthM ?? dtm.spanMeters ?? PLAYABLE_DEPTH_M;
  const gridX = dtm.gridSizeX ?? g;
  const gridZ = dtm.gridSizeZ ?? g;
  const u = clamp((x + spanX / 2) / spanX, 0, 1) * (gridX - 1);
  const v = clamp((z + spanZ / 2) / spanZ, 0, 1) * (gridZ - 1);

  const x0 = Math.floor(u);
  const z0 = Math.floor(v);
  const x1 = Math.min(gridX - 1, x0 + 1);
  const z1 = Math.min(gridZ - 1, z0 + 1);
  const fx = u - x0;
  const fz = v - z0;

  const h00 = dtm.heights[z0 * gridX + x0];
  const h10 = dtm.heights[z0 * gridX + x1];
  const h01 = dtm.heights[z1 * gridX + x0];
  const h11 = dtm.heights[z1 * gridX + x1];

  const h0 = h00 + (h10 - h00) * fx;
  const h1 = h01 + (h11 - h01) * fx;
  return h0 + (h1 - h0) * fz;
}

/** Compute terrain pitch, roll, and total slope angle (degrees) at (x, z, yaw) */
export function sampleDtmSlope(
  dtm: HiriseDtmDataset | null,
  x: number,
  z: number,
  yaw: number,
): { pitchRad: number; rollRad: number; slopeDeg: number } {
  const eps = 1.0;
  const hxPos = sampleDtmElevation(dtm, x + eps, z);
  const hxNeg = sampleDtmElevation(dtm, x - eps, z);
  const hzPos = sampleDtmElevation(dtm, x, z + eps);
  const hzNeg = sampleDtmElevation(dtm, x, z - eps);

  const dhdx = (hxPos - hxNeg) / (2 * eps);
  const dhdz = (hzPos - hzNeg) / (2 * eps);

  const forwardX = Math.sin(yaw);
  const forwardZ = Math.cos(yaw);
  const rightX = Math.cos(yaw);
  const rightZ = -Math.sin(yaw);

  const forwardSlope = dhdx * forwardX + dhdz * forwardZ;
  const sideSlope = dhdx * rightX + dhdz * rightZ;

  const pitchRad = clamp(-Math.atan(forwardSlope), -0.45, 0.45);
  const rollRad = clamp(Math.atan(sideSlope), -0.45, 0.45);
  const slopeDeg = Math.round((Math.atan(Math.hypot(dhdx, dhdz)) * 180) / Math.PI * 10) / 10;

  return { pitchRad, rollRad, slopeDeg };
}

/** Compute instantaneous battery drain/recharge per second using spaceforge-core MARS_SOL_HOURS */
export function computeStepEnergyDeltaPct(params: {
  speedMs: number;
  slopeDeg: number;
  solarIrradiance: number;
  drivePowerScale: number;
  dustStorm: boolean;
  dtSec: number;
}): number {
  const effectiveSolar = params.dustStorm ? params.solarIrradiance * 0.35 : params.solarIrradiance;
  const solarRatio = clamp(effectiveSolar / 600, 0, 1);
  // Educational 840 Wh MER-scale baseline normalized over Mars sol
  const solScale = 24 / MARS_SOL_HOURS;
  const genPctPerSec = solarRatio * 0.12 * solScale;
  const isMoving = Math.abs(params.speedMs) > 0.05;
  const slopePenalty = 1 + clamp(params.slopeDeg / 25, 0, 1.2);
  const drainPctPerSec = isMoving ? 0.15 * params.drivePowerScale * slopePenalty : 0.01;
  return (genPctPerSec - drainPctPerSec) * params.dtSec;
}

export const AUTHORED_TARGETS: ScienceTargetSpec[] = [
  {
    id: 'hematite-ridge',
    name: 'Hematite Concretion Ridge',
    targetType: 'Mineral Surface',
    x: 9.5,
    z: -10.0,
    recommendedInstrument: 'mossbauer',
    instrumentName: 'Mössbauer Spectrometer',
    instrumentPurpose: 'Identifies iron-bearing minerals and oxidation states in rocks and soils.',
    authoredFinding:
      'Authored Scenario Result: High iron-oxide (hematite) signature detected, consistent with mineral formation in ancient liquid water.',
    terrainDifficulty: 'Moderate',
  },
  {
    id: 'sulfate-outcrop',
    name: 'Layered Sulfate Outcrop',
    targetType: 'Rock Outcrop',
    x: -11.0,
    z: -6.5,
    recommendedInstrument: 'apxs',
    instrumentName: 'Alpha Particle X-Ray Spectrometer (APXS)',
    instrumentPurpose: 'Measures elemental chemical composition of Martian rocks and soil.',
    authoredFinding:
      'Authored Scenario Result: Elevated sulfur and magnesium concentrations recorded, indicating past acidic groundwater evaporation.',
    terrainDifficulty: 'Low',
  },
  {
    id: 'micro-soil',
    name: 'Fine Regolith Soil Patch',
    targetType: 'Soil Region',
    x: -4.0,
    z: 11.0,
    recommendedInstrument: 'mi',
    instrumentName: 'Microscopic Imager (MI)',
    instrumentPurpose: 'Captures close-up, high-resolution images of soil grains and rock micro-textures.',
    authoredFinding:
      'Authored Scenario Result: Rounded millimeter-scale spherules and fine basaltic dust grains documented.',
    terrainDifficulty: 'Low',
  },
  {
    id: 'crater-bedrock',
    name: 'Crater Rim Bedrock',
    targetType: 'Geological Formation',
    x: 8.0,
    z: 12.5,
    recommendedInstrument: 'rat',
    instrumentName: 'Rock Abrasion Tool (RAT)',
    instrumentPurpose: 'Grinds away weathered outer rock rinds to expose fresh interior surfaces.',
    authoredFinding:
      'Authored Scenario Result: Fresh interior cross-bedding exposed beneath dust rind, preserving ancient ripple geometry.',
    terrainDifficulty: 'High',
  },
];

export const TERRAIN_OBSTACLES = [
  { id: 'boulder-1', x: 4.5, z: -4.5, radius: 1.6 },
  { id: 'boulder-2', x: -5.5, z: 3.5, radius: 1.8 },
  { id: 'boulder-3', x: 1.0, z: -13.5, radius: 2.0 },
  { id: 'boulder-4', x: -8.0, z: -12.0, radius: 1.5 },
  { id: 'boulder-5', x: 13.0, z: 4.0, radius: 1.9 },
];

export const SOFT_SAND_ZONES = [
  { id: 'sand-1', x: 5.5, z: 5.5, radius: 3.0, label: 'Soft Drift Sand' },
  { id: 'sand-2', x: -11.5, z: 2.5, radius: 2.8, label: 'Loose Regolith Ripple' },
];

/** Deterministic Mars terrain height function shared by 3D mesh and rover physics */
export function getMarsTerrainHeight(x: number, z: number): number {
  const wave1 = Math.sin(x * 0.14) * Math.cos(z * 0.14) * 0.45;
  const wave2 = Math.sin(x * 0.35 + z * 0.25) * 0.14;
  return wave1 + wave2;
}

export interface HistoricalCaseStudy {
  id: string;
  title: string;
  spacecraft: string;
  verifiedContext: string;
  engineeringLesson: string[];
  source: string;
}

export const HISTORICAL_CASE_STUDIES: HistoricalCaseStudy[] = [
  {
    id: 'spirit-troy',
    title: 'CASE STUDY 01 — Spirit Rover at Troy',
    spacecraft: 'Spirit (MER-A) — Separate from Opportunity',
    verifiedContext:
      'In 2009, Spirit’s wheels broke through a thin surface crust into soft sulfate-rich sand at "Troy" in Gusev Crater. Despite months of Earth testbed recovery trials, Spirit remained embedded and transitioned to a stationary science platform until contact ended in 2010.',
    engineeringLesson: [
      'Wheel slip in loose regolith increases power draw without forward progress.',
      'Alternative science operations can still deliver value when mobility is lost.',
    ],
    source: 'NASA/JPL Mars Exploration Rover Mission Archive',
  },
  {
    id: 'insight-hp3',
    title: 'CASE STUDY 02 — InSight HP3 Soil Interaction',
    spacecraft: 'InSight Lander — Separate from Opportunity',
    verifiedContext:
      'InSight’s Heat Flow and Physical Properties Package (HP3 "Mole") relied on surrounding soil friction to recoil downward. Unexpectedly cohesive duricrust at Elysium Planitia prevented friction buildup, stopping penetration near ~40 cm.',
    engineeringLesson: [
      'Uncertainties in planetary regolith mechanics can defeat mechanical design assumptions.',
      'Robotic arm pinning and scooping were tested as engineering interventions.',
    ],
    source: 'NASA/JPL & DLR InSight Mission Reports',
  },
  {
    id: 'opportunity-2018',
    title: 'CASE STUDY 03 — Opportunity 2018 Global Dust Storm',
    spacecraft: 'Opportunity (MER-B)',
    verifiedContext:
      'In June 2018, a planet-encircling dust storm severely reduced Martian sunlight over Meridiani Planum. Opportunity’s solar arrays could no longer recharge its batteries, triggering a low-power fault and ending 14+ years of operations.',
    engineeringLesson: [
      'Solar-powered surface missions require strict energy reserve margins.',
      'Suspending mobility and science loads early extends survival during dust events.',
    ],
    source: 'NASA/JPL MER End-of-Mission Report (Feb 2019)',
  },
];

export function buildFailureRecord(
  type: ActiveChallengeType,
  occurredAtSec: number,
  batterySoc: number,
): FailureRecord {
  if (type === 'mobility_slip') {
    return {
      id: `fail-${Date.now()}`,
      type,
      title: 'Mobility Fault: Excessive Wheel Slip in Soft Sand',
      subsystem: 'Rocker-Bogie Mobility & Drive Motors',
      occurredAtSec,
      whatHappened: 'Rover entered a soft regolith drift zone at high drive power, causing wheel sinkage and motor current spike.',
      consequences: 'Drive motors halted to protect actuators; forward progress blocked.',
      evidence: [
        'Rover position inside Soft Regolith Drift Zone.',
        'Drive power scale was set above 70% during loose-sand traverse.',
      ],
      possibleCauses: [
        'High drive torque in loose Martian sand caused wheel sinkage.',
        'Solar panels disconnected from the Warm Electronics Box.',
        'Orbiter UHF antenna rotated away from Mars.',
      ],
      correctCauseIndex: 0,
    };
  }

  return {
    id: `fail-${Date.now()}`,
    type: 'low_energy',
    title: 'Critical Power Fault: Battery Below Survival Threshold',
    subsystem: 'Solar Power & Li-Ion Battery',
    occurredAtSec,
    whatHappened: `Battery State of Charge dropped to ${Math.round(batterySoc)}%, below the safe educational reserve.`,
    consequences: 'Rover entered emergency Low-Power Hold; driving and science instruments disabled.',
    evidence: [
      `Battery SoC fell to ${Math.round(batterySoc)}% during active operations.`,
      'Continuous driving/science exceeded net solar recharge.',
    ],
    possibleCauses: [
      'Energy consumption from driving/science exceeded solar generation.',
      'Landing radar failed to lock onto lunar surface.',
      'RTG Plutonium-238 fuel decayed instantaneously.',
    ],
    correctCauseIndex: 0,
  };
}

export function computeDeterministicScore(params: {
  targetsInspected: number;
  transmittedCount: number;
  batterySoc: number;
  reserveFloorPct: number;
  challengesResolved: number;
  diagnosisCorrect: boolean;
  redesignApplied: boolean;
}): ScoreBreakdown {
  const notes: string[] = [];
  const sciencePoints = params.targetsInspected * 150 + params.transmittedCount * 50;
  notes.push(`Science: +${sciencePoints} pts (${params.targetsInspected} inspected, ${params.transmittedCount} transmitted).`);

  const resourcePoints = params.batterySoc >= params.reserveFloorPct ? 150 : 40;
  notes.push(
    params.batterySoc >= params.reserveFloorPct
      ? `Resource Management: +150 pts (ended above ${params.reserveFloorPct}% reserve floor).`
      : `Resource Management: +40 pts (dipped below ${params.reserveFloorPct}% reserve floor).`,
  );

  const engineeringPoints = params.challengesResolved * 100;
  notes.push(`Challenge Response: +${engineeringPoints} pts (${params.challengesResolved} handled).`);

  const diagnosisPoints = (params.diagnosisCorrect ? 100 : 0) + (params.redesignApplied ? 100 : 0);
  if (diagnosisPoints > 0) {
    notes.push(`Failure Diagnosis & Redesign: +${diagnosisPoints} pts.`);
  }

  const safetyPoints = params.batterySoc >= 25 ? 100 : 0;
  notes.push(`Safety Margin: +${safetyPoints} pts.`);

  return {
    sciencePoints,
    engineeringPoints,
    resourcePoints,
    safetyPoints,
    diagnosisPoints,
    total: sciencePoints + engineeringPoints + resourcePoints + safetyPoints + diagnosisPoints,
    notes,
  };
}

const ATTEMPTS_KEY = 'ml_opportunity_attempts_v1';

export function loadAttempts(): MissionAttemptSummary[] {
  try {
    const raw = localStorage.getItem(ATTEMPTS_KEY);
    return raw ? (JSON.parse(raw) as MissionAttemptSummary[]) : [];
  } catch {
    return [];
  }
}

export function saveAttempt(attempt: MissionAttemptSummary): MissionAttemptSummary[] {
  const next = [attempt, ...loadAttempts()].slice(0, 10);
  try {
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  return next;
}

export const DEFAULT_REDESIGN: RedesignParams = {
  solarIrradiance: 320,
  batteryReserveFloorPct: 25,
  maxDrivePowerScale: 0.85,
  commsStrategy: 'orbiter_relay',
};
