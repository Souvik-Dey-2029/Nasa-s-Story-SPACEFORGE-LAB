import { runEnergySimulation, type EnergySimInput, type EnergySimResult } from './energyModel';

export * from './energyModel';
export * from './orbitalModel';
export * from './propulsionModel';
export * from './thermalModel';
export * from './validationEngine';

export interface SweepPoint {
  paramValue: number;
  enduranceDays: number;
  finalSocPct: number;
  netDailyEnergyWh: number;
  viable: boolean;
}

/**
 * Parameter Sweep: evaluates a range of values for a chosen EnergySimInput key.
 */
export function runEnergyParameterSweep(
  baseInput: EnergySimInput,
  paramKey: keyof EnergySimInput,
  minVal: number,
  maxVal: number,
  steps = 8
): SweepPoint[] {
  const count = Math.max(2, Math.min(25, steps));
  const points: SweepPoint[] = [];
  for (let i = 0; i < count; i++) {
    const val = minVal + ((maxVal - minVal) * i) / (count - 1);
    const modified = { ...baseInput, [paramKey]: val };
    const res = runEnergySimulation(modified);
    points.push({
      paramValue: Number(val.toFixed(2)),
      enduranceDays: res.estimatedEnduranceDays,
      finalSocPct: res.finalSocPct,
      netDailyEnergyWh: res.netDailyEnergyWh,
      viable: res.viable,
    });
  }
  return points;
}

export interface SensitivityItem {
  parameter: string;
  label: string;
  impactOnSocPct: number;
  impactOnNetWh: number;
}

/**
 * Sensitivity Analysis: perturbs key parameters by ±20% to rank their impact on final SOC & net energy.
 */
export function runEnergySensitivityAnalysis(baseInput: EnergySimInput): SensitivityItem[] {
  const candidates: { key: keyof EnergySimInput; label: string }[] = [
    { key: 'solarRatedPowerW', label: 'Solar Array Rated Power' },
    { key: 'batteryCapacityWh', label: 'Battery Capacity' },
    { key: 'dustAccumulation', label: 'Dust Accumulation' },
    { key: 'mobilityHours', label: 'Mobility / Drive Hours' },
    { key: 'sunlightHours', label: 'Sunlight Duration' },
  ];

  const items: SensitivityItem[] = candidates.map(({ key, label }) => {
    const baseVal = Number(baseInput[key]);
    const lowVal = key === 'dustAccumulation' ? Math.max(0, baseVal - 0.15) : baseVal * 0.8;
    const highVal = key === 'dustAccumulation' ? Math.min(0.95, baseVal + 0.15) : baseVal * 1.2;

    const resLow = runEnergySimulation({ ...baseInput, [key]: lowVal });
    const resHigh = runEnergySimulation({ ...baseInput, [key]: highVal });

    return {
      parameter: String(key),
      label,
      impactOnSocPct: Number(Math.abs(resHigh.finalSocPct - resLow.finalSocPct).toFixed(2)),
      impactOnNetWh: Number(Math.abs(resHigh.netDailyEnergyWh - resLow.netDailyEnergyWh).toFixed(2)),
    };
  });

  return items.sort((a, b) => b.impactOnSocPct - a.impactOnSocPct || b.impactOnNetWh - a.impactOnNetWh);
}

export interface MonteCarloResult {
  trials: number;
  bestCaseSocPct: number;
  medianSocPct: number;
  worstCaseSocPct: number;
  viableProbabilityPct: number;
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Probabilistic Monte Carlo experiment (explicitly separated from deterministic runs).
 * Applies bounded uncertainty (±15% illumination, ±10% dust) across N trials.
 */
export function runMonteCarloEnergy(
  baseInput: EnergySimInput,
  trials = 50,
  seed = 42
): MonteCarloResult {
  const rand = mulberry32(seed);
  const n = Math.max(10, Math.min(200, trials));
  const socs: number[] = [];
  let viableCount = 0;

  for (let i = 0; i < n; i++) {
    const illumJitter = 0.85 + rand() * 0.3; // 0.85..1.15
    const dustJitter = Math.max(0, Math.min(0.95, baseInput.dustAccumulation + (rand() - 0.5) * 0.2));
    const res: EnergySimResult = runEnergySimulation({
      ...baseInput,
      illuminationFactor: baseInput.illuminationFactor * illumJitter,
      dustAccumulation: dustJitter,
    });
    socs.push(res.finalSocPct);
    if (res.viable) viableCount++;
  }

  socs.sort((a, b) => a - b);
  const mid = Math.floor(socs.length / 2);
  const median = socs.length % 2 !== 0 ? socs[mid] : (socs[mid - 1] + socs[mid]) / 2;

  return {
    trials: n,
    bestCaseSocPct: Number(socs[socs.length - 1].toFixed(1)),
    medianSocPct: Number(median.toFixed(1)),
    worstCaseSocPct: Number(socs[0].toFixed(1)),
    viableProbabilityPct: Number(((viableCount / n) * 100).toFixed(1)),
  };
}
