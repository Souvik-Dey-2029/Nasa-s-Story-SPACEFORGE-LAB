import type {
  DailyStep,
  RoverComparisonResult,
  RoverConfig,
  RoverSimulationResult,
} from './types.ts';

export const DEFAULT_ROVER_CONFIG: RoverConfig = {
  name: 'Meridian-1 Baseline Rover',
  roverMassKg: 185,
  solarPanelRatedW: 140,
  effectiveSunlightHours: 6.2,
  solarPanelEfficiency: 0.28,
  environmentalFactor: 0.85,
  batteryCapacityWh: 840,
  initialBatteryPct: 80,
  drivePowerW: 95,
  driveHoursPerDay: 2.5,
  sciencePowerW: 45,
  scienceHoursPerDay: 4.0,
  commsPowerW: 35,
  commsHoursPerDay: 1.5,
  idlePowerW: 12,
  missionDurationDays: 14,
  minReservePct: 20,
};

export const EARTH_DAY_HOURS = 24;
export const MARS_SOL_HOURS = 24.6597;

export function getDayLengthHours(config: RoverConfig): number {
  return config.environment === 'earth' ? EARTH_DAY_HOURS : MARS_SOL_HOURS;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

/**
 * Solar energy generated per day/sol (Wh):
 * E_generated = P_rated * H_equivalent * F_environment
 * Note: solarPanelRatedW is already rated electrical output under STC,
 * so cell conversion efficiency is NOT multiplied a second time.
 */
export function computeDailyGenerationWh(config: RoverConfig): number {
  const dayHours = getDayLengthHours(config);
  const rated = Math.max(0, config.solarPanelRatedW);
  const sun = clamp(config.effectiveSunlightHours, 0, dayHours);
  const env = clamp(config.environmentalFactor, 0, 1);
  return rated * sun * env;
}

export function computeDailyConsumptionWh(config: RoverConfig): number {
  const dayHours = getDayLengthHours(config);
  const drive = Math.max(0, config.drivePowerW) * clamp(config.driveHoursPerDay, 0, dayHours);
  const science = Math.max(0, config.sciencePowerW) * clamp(config.scienceHoursPerDay, 0, dayHours);
  const comms = Math.max(0, config.commsPowerW) * clamp(config.commsHoursPerDay, 0, dayHours);
  const activeHours = Math.min(
    dayHours,
    Math.max(config.driveHoursPerDay, config.scienceHoursPerDay, config.commsHoursPerDay)
  );
  const idleHours = Math.max(0, dayHours - activeHours);
  const idle = Math.max(0, config.idlePowerW) * idleHours;
  return drive + science + comms + idle;
}

export function simulateRoverPower(config: RoverConfig): RoverSimulationResult {
  const capacity = Math.max(1, config.batteryCapacityWh);
  const days = Math.max(1, Math.round(config.missionDurationDays));
  const dailyGenerationWh = computeDailyGenerationWh(config);
  const dailyConsumptionWh = computeDailyConsumptionWh(config);
  const netDailyEnergyWh = dailyGenerationWh - dailyConsumptionWh;

  let batteryEnergyWh = clamp(config.initialBatteryPct / 100, 0, 1) * capacity;
  const timeline: DailyStep[] = [];
  let minSocPct = (batteryEnergyWh / capacity) * 100;
  let depletedDay: number | null = null;
  let reserveBreached = false;

  for (let day = 1; day <= days; day++) {
    const rawNext = batteryEnergyWh + dailyGenerationWh - dailyConsumptionWh;
    const overflowWh = rawNext > capacity ? rawNext - capacity : 0;
    const deficitWh = rawNext < 0 ? Math.abs(rawNext) : 0;
    batteryEnergyWh = clamp(rawNext, 0, capacity);

    const socPct = (batteryEnergyWh / capacity) * 100;
    const belowReserve = socPct < config.minReservePct;

    if (socPct < minSocPct) minSocPct = socPct;
    if (belowReserve) reserveBreached = true;
    if (batteryEnergyWh <= 0 && depletedDay === null) {
      depletedDay = day;
    }

    timeline.push({
      day,
      generatedWh: round2(dailyGenerationWh),
      consumedWh: round2(dailyConsumptionWh),
      netWh: round2(netDailyEnergyWh),
      overflowWh: round2(overflowWh),
      deficitWh: round2(deficitWh),
      batteryEnergyWh: round2(batteryEnergyWh),
      socPct: round2(socPct),
      belowReserve,
    });
  }

  const finalSocPct = timeline[timeline.length - 1]?.socPct ?? 0;
  const energyMarginPct =
    dailyConsumptionWh > 0
      ? ((dailyGenerationWh - dailyConsumptionWh) / dailyConsumptionWh) * 100
      : 100;

  let estimatedEnduranceDays = days;
  if (netDailyEnergyWh < 0) {
    const initialWh = clamp(config.initialBatteryPct / 100, 0, 1) * capacity;
    const reserveWh = (clamp(config.minReservePct, 0, 100) / 100) * capacity;
    const usableWh = Math.max(0, initialWh - reserveWh);
    estimatedEnduranceDays = Math.max(0, usableWh / Math.abs(netDailyEnergyWh));
  }

  const warnings: string[] = [];
  if (netDailyEnergyWh < 0) {
    warnings.push(
      `Negative daily energy balance (${round2(netDailyEnergyWh)} Wh/day). Battery will drain over time.`
    );
  }
  if (reserveBreached) {
    warnings.push(
      `Battery SOC dropped below minimum reserve threshold (${config.minReservePct}%).`
    );
  }
  if (depletedDay !== null) {
    warnings.push(`Battery fully depleted on Sol/Day ${depletedDay}.`);
  }
  if (config.roverMassKg > 300 && config.drivePowerW < 100) {
    warnings.push(
      'High rover mass (>300 kg) with low drive power (<100 W) may limit steep-slope mobility.'
    );
  }

  const viable = depletedDay === null && !reserveBreached && finalSocPct >= config.minReservePct;

  return {
    dailyGenerationWh: round2(dailyGenerationWh),
    dailyConsumptionWh: round2(dailyConsumptionWh),
    netDailyEnergyWh: round2(netDailyEnergyWh),
    energyMarginPct: round2(energyMarginPct),
    estimatedEnduranceDays: round2(estimatedEnduranceDays),
    minSocPct: round2(minSocPct),
    finalSocPct: round2(finalSocPct),
    viable,
    warnings,
    timeline,
  };
}

export function compareRoverConfigs(
  baselineConfig: RoverConfig,
  modifiedConfig: RoverConfig
): RoverComparisonResult {
  const baseline = simulateRoverPower(baselineConfig);
  const modified = simulateRoverPower(modifiedConfig);

  return {
    baseline,
    modified,
    deltaDailyGenWh: round2(modified.dailyGenerationWh - baseline.dailyGenerationWh),
    deltaDailyConsWh: round2(modified.dailyConsumptionWh - baseline.dailyConsumptionWh),
    deltaNetDailyWh: round2(modified.netDailyEnergyWh - baseline.netDailyEnergyWh),
    deltaFinalSocPct: round2(modified.finalSocPct - baseline.finalSocPct),
    deltaEnduranceDays: round2(modified.estimatedEnduranceDays - baseline.estimatedEnduranceDays),
  };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
