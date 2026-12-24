import type { ApolloLMAssemblyConfig, OpportunityAssemblyConfig } from './ComponentLibrary';
import type { AssemblyEngineeringMetrics } from './AssemblyValidator';

export interface MobilityTestInput {
  slopeDeg: number; // 0 - 30 deg
  crr: number; // rolling resistance coefficient (e.g. 0.08 firm regolith, 0.18 loose sand)
  accelMS2?: number; // default 0.05 m/s^2
}

export interface MobilityTestResult {
  fGradeN: number;
  fRollN: number;
  fRequiredN: number;
  availableTractionN: number;
  groundPressureKPa: number;
  totalContactAreaM2: number;
  marginPct: number;
  passed: boolean;
  tradeoffNote: string;
}

/**
 * Simplified Mars rover mobility model:
 * F_grade = m * g * sin(theta)
 * F_roll  = Crr * m * g * cos(theta)
 * F_req   = F_grade + F_roll + m * a
 * P_ground = NormalLoad / TotalContactArea
 */
export function runOpportunityMobilityTest(
  config: OpportunityAssemblyConfig,
  metrics: AssemblyEngineeringMetrics,
  input: MobilityTestInput
): MobilityTestResult {
  const gMars = 3.721; // m/s^2
  const m = metrics.totalMassKg;
  const theta = (input.slopeDeg * Math.PI) / 180;
  const accel = input.accelMS2 ?? 0.05;

  const normalLoadN = m * gMars * Math.cos(theta);
  const fGradeN = m * gMars * Math.sin(theta);
  const fRollN = input.crr * normalLoadN;
  const fRequiredN = fGradeN + fRollN + m * accel;

  // Contact patch per wheel scales with radius & width; more wheels distribute load & reduce sinkage
  const patchLengthM = Math.min(0.14, config.wheelRadiusM * 0.48);
  const totalContactAreaM2 = config.wheelCount * patchLengthM * config.wheelWidthM;
  const groundPressureKPa = normalLoadN / totalContactAreaM2 / 1000;

  // Available traction depends on normal load & soil-wheel friction (mu), NOT wheel count alone,
  // though lower ground pressure reduces sinkage penalty in loose regolith.
  const muBase = config.treadType === 'cleated' ? 0.58 : config.treadType === 'chevron' ? 0.54 : 0.48;
  const sinkagePenalty = Math.min(0.25, Math.max(0, (groundPressureKPa - 6.5) * 0.02));
  const muEffective = Math.max(0.25, muBase - sinkagePenalty);
  const availableTractionN = muEffective * normalLoadN;

  const marginPct = ((availableTractionN - fRequiredN) / Math.max(1, fRequiredN)) * 100;
  const passed = availableTractionN >= fRequiredN;

  const tradeoffNote =
    config.wheelCount === 6
      ? `6 wheels distribute ${m.toFixed(0)} kg over ${totalContactAreaM2.toFixed(3)} m² (${groundPressureKPa.toFixed(1)} kPa), reducing sinkage in loose regolith.`
      : `4 wheels save mass but concentrate ${m.toFixed(0)} kg onto ${totalContactAreaM2.toFixed(3)} m² (${groundPressureKPa.toFixed(1)} kPa), increasing sinkage risk.`;

  return {
    fGradeN,
    fRollN,
    fRequiredN,
    availableTractionN,
    groundPressureKPa,
    totalContactAreaM2,
    marginPct,
    passed,
    tradeoffNote,
  };
}

export interface LandingTestResult {
  impactEnergyKJ: number;
  maxLegLoadKN: number;
  stabilityMargin: string;
  passed: boolean;
}

export function runApolloLandingTest(
  config: ApolloLMAssemblyConfig,
  metrics: AssemblyEngineeringMetrics,
  descentVelocityMS = 1.8
): LandingTestResult {
  const m = metrics.totalMassKg;
  const impactEnergyKJ = (0.5 * m * descentVelocityMS * descentVelocityMS) / 1000;
  const maxLegLoadKN = (m * 1.62 + (impactEnergyKJ * 1000) / 0.35) / Math.max(1, config.legCount) / 1000;
  const passed = config.descentStageInstalled && maxLegLoadKN < 42;
  const stabilityMargin =
    config.legCount === 6 ? 'High (6-point polygonal footprint)' : 'Nominal (4-point Apollo footprint)';
  return {
    impactEnergyKJ,
    maxLegLoadKN,
    stabilityMargin,
    passed,
  };
}
