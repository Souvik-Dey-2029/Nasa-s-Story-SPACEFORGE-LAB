import type { RoverConfig, RoverSimulationResult } from '../../../../packages/spaceforge-core/src/index';

export interface VisualFeedbackState {
  solarHighlightColor: string;
  solarEmissiveIntensity: number;
  energyFlowRate: number; // 0..1
  dustOpacity: number; // 0..0.65
  batteryFillPct: number;
  batteryStatusColor: string;
  mobilityLoadLevel: 'idle' | 'nominal' | 'high';
  commsActive: boolean;
  summaryTag: string;
}

export function computeModelVisualFeedback(
  config: RoverConfig,
  result: RoverSimulationResult,
  options?: { dustFactorOverride?: number; commsDisabled?: boolean }
): VisualFeedbackState {
  const solarRatio = Math.min(1, config.solarPanelRatedW / 250);
  const sunlightRatio = Math.min(1, config.effectiveSunlightHours / 12);
  const dustFactor = options?.dustFactorOverride ?? (config.environment === 'earth' ? 1 : 0.85);
  const energyFlowRate = Math.max(0.05, Math.min(1, solarRatio * sunlightRatio * dustFactor));

  const dustOpacity = Math.max(0, Math.min(0.65, (1 - dustFactor) * 0.9));

  const batteryFillPct = Math.max(0, Math.min(100, result.finalSocPct));
  let batteryStatusColor = '#39C8C0';
  if (!result.viable || batteryFillPct <= config.minReservePct) {
    batteryStatusColor = '#EF4444';
  } else if (batteryFillPct < config.minReservePct + 15) {
    batteryStatusColor = '#E5B96B';
  }

  let mobilityLoadLevel: 'idle' | 'nominal' | 'high' = 'idle';
  if (config.driveHoursPerDay >= 4) mobilityLoadLevel = 'high';
  else if (config.driveHoursPerDay > 0) mobilityLoadLevel = 'nominal';

  return {
    solarHighlightColor: energyFlowRate > 0.45 ? '#E5B96B' : '#D4774E',
    solarEmissiveIntensity: 0.15 + energyFlowRate * 0.55,
    energyFlowRate,
    dustOpacity,
    batteryFillPct,
    batteryStatusColor,
    mobilityLoadLevel,
    commsActive: !options?.commsDisabled && config.commsHoursPerDay > 0,
    summaryTag: result.viable
      ? `Net +${result.netDailyEnergyWh.toFixed(0)} Wh/day · SOC ${batteryFillPct.toFixed(0)}%`
      : `Deficit ${result.netDailyEnergyWh.toFixed(0)} Wh/day · Reserve Breach`,
  };
}
