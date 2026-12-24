/**
 * Deterministic Electrical Power System (EPS) Simulation Model.
 * Distinguishes instantaneous power (W) from energy (Wh).
 */

export interface EnergySimInput {
  /** Rated solar array power at 100% illumination & normal incidence (W) */
  solarRatedPowerW: number;
  /** Solar illumination factor (0..1.5, where 1.0 = nominal) */
  illuminationFactor: number;
  /** Cosine of incidence / orientation factor (0..1) */
  orientationFactor: number;
  /** Solar cell & conversion efficiency (0..1) */
  arrayEfficiency: number;
  /** Dust accumulation factor (0 = clean, 1 = 100% occluded) -> DustFactor = 1 - dust */
  dustAccumulation: number;
  /** Effective sunlight hours per day/sol (h) */
  sunlightHours: number;
  /** Battery capacity (Wh) */
  batteryCapacityWh: number;
  /** Initial battery state of charge (%) */
  initialSocPct: number;
  /** Minimum permitted state of charge (%) */
  minSocLimitPct: number;
  /** Charge efficiency (0..1) */
  chargeEfficiency: number;
  /** Discharge efficiency (0..1) */
  dischargeEfficiency: number;
  /** Maximum battery charging power (W) */
  maxChargePowerW: number;
  /** Subsystem power & operating hours per day */
  electronicsPowerW: number;
  electronicsHours: number;
  mobilityPowerW: number;
  mobilityHours: number;
  sciencePowerW: number;
  scienceHours: number;
  commsPowerW: number;
  commsHours: number;
  /** Simulation duration in days/sols */
  durationDays: number;
}

export interface EnergyTimelinePoint {
  day: number;
  generatedWh: number;
  consumedWh: number;
  batteryEnergyWh: number;
  socPct: number;
  deficitWh: number;
}

export interface EnergySimResult {
  instantaneousPowerW: number;
  dailyGeneratedWh: number;
  dailyConsumedWh: number;
  netDailyEnergyWh: number;
  finalBatteryWh: number;
  finalSocPct: number;
  energyMarginPct: number;
  estimatedEnduranceDays: number;
  viable: boolean;
  warnings: string[];
  timeline: EnergyTimelinePoint[];
}

function clamp(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.max(min, Math.min(max, val));
}

export function runEnergySimulation(input: EnergySimInput): EnergySimResult {
  const pRated = Math.max(0, input.solarRatedPowerW);
  const illum = clamp(input.illuminationFactor, 0, 2);
  const orient = clamp(input.orientationFactor, 0, 1);
  const eff = clamp(input.arrayEfficiency, 0.05, 1);
  const dustFactor = clamp(1 - clamp(input.dustAccumulation, 0, 0.98), 0.02, 1);
  const sunHours = clamp(input.sunlightHours, 0, 24);

  const capWh = Math.max(1, input.batteryCapacityWh);
  const minSoc = clamp(input.minSocLimitPct, 0, 95);
  const minEnergyWh = (minSoc / 100) * capWh;
  const chargeEff = clamp(input.chargeEfficiency, 0.1, 1);
  const dischargeEff = clamp(input.dischargeEfficiency, 0.1, 1);
  const maxChargeW = Math.max(1, input.maxChargePowerW);

  // P_generated = P_rated * Illumination * Orientation * Efficiency * DustFactor
  const instantaneousPowerW = pRated * illum * orient * eff * dustFactor;
  const cappedChargePowerW = Math.min(instantaneousPowerW, maxChargeW);
  const dailyGeneratedWh = cappedChargePowerW * sunHours;

  // E_consumed = sum(P_subsystem * OperatingHours)
  const eElec = Math.max(0, input.electronicsPowerW) * clamp(input.electronicsHours, 0, 24);
  const eMob = Math.max(0, input.mobilityPowerW) * clamp(input.mobilityHours, 0, 24);
  const eSci = Math.max(0, input.sciencePowerW) * clamp(input.scienceHours, 0, 24);
  const eComms = Math.max(0, input.commsPowerW) * clamp(input.commsHours, 0, 24);
  const dailyConsumedWh = eElec + eMob + eSci + eComms;

  const days = Math.max(1, Math.min(90, Math.round(input.durationDays)));
  let batteryWh = (clamp(input.initialSocPct, 0, 100) / 100) * capWh;

  const timeline: EnergyTimelinePoint[] = [];
  const warnings: string[] = [];
  let reserveBreached = false;

  for (let d = 1; d <= days; d++) {
    const net = dailyGeneratedWh - dailyConsumedWh;
    let deficitWh = 0;

    if (net >= 0) {
      const eCharged = net * chargeEff;
      batteryWh = Math.min(capWh, batteryWh + eCharged);
    } else {
      const eDischarged = Math.abs(net) / dischargeEff;
      if (batteryWh - eDischarged < 0) {
        deficitWh = eDischarged - batteryWh;
        batteryWh = 0;
      } else {
        batteryWh -= eDischarged;
      }
    }

    const socPct = (batteryWh / capWh) * 100;
    if (socPct < minSoc && !reserveBreached) {
      reserveBreached = true;
      warnings.push(`Day ${d}: Battery SOC (${socPct.toFixed(1)}%) breached minimum reserve (${minSoc}%).`);
    }

    timeline.push({
      day: d,
      generatedWh: Number(dailyGeneratedWh.toFixed(2)),
      consumedWh: Number(dailyConsumedWh.toFixed(2)),
      batteryEnergyWh: Number(batteryWh.toFixed(2)),
      socPct: Number(socPct.toFixed(2)),
      deficitWh: Number(deficitWh.toFixed(2)),
    });
  }

  const netDailyEnergyWh = dailyGeneratedWh - dailyConsumedWh;
  const finalSocPct = (batteryWh / capWh) * 100;
  const energyMarginPct =
    dailyConsumedWh > 0 ? ((dailyGeneratedWh - dailyConsumedWh) / dailyConsumedWh) * 100 : 100;

  let estimatedEnduranceDays = days;
  if (netDailyEnergyWh < 0) {
    const usableWh = Math.max(0, (clamp(input.initialSocPct, 0, 100) / 100) * capWh - minEnergyWh);
    const dailyDrawWh = Math.abs(netDailyEnergyWh) / dischargeEff;
    estimatedEnduranceDays = dailyDrawWh > 0 ? usableWh / dailyDrawWh : days;
  } else {
    estimatedEnduranceDays = 999; // Sustainable
  }

  if (instantaneousPowerW > maxChargeW) {
    warnings.push(
      `Solar output (${instantaneousPowerW.toFixed(0)} W) exceeds max charge power (${maxChargeW.toFixed(0)} W); excess curtailed.`
    );
  }
  if (netDailyEnergyWh < 0) {
    warnings.push(
      `Daily energy deficit of ${Math.abs(netDailyEnergyWh).toFixed(1)} Wh/day. Endurance ~${estimatedEnduranceDays.toFixed(1)} days.`
    );
  }

  return {
    instantaneousPowerW: Number(instantaneousPowerW.toFixed(2)),
    dailyGeneratedWh: Number(dailyGeneratedWh.toFixed(2)),
    dailyConsumedWh: Number(dailyConsumedWh.toFixed(2)),
    netDailyEnergyWh: Number(netDailyEnergyWh.toFixed(2)),
    finalBatteryWh: Number(batteryWh.toFixed(2)),
    finalSocPct: Number(finalSocPct.toFixed(2)),
    energyMarginPct: Number(energyMarginPct.toFixed(2)),
    estimatedEnduranceDays: Number(estimatedEnduranceDays.toFixed(1)),
    viable: !reserveBreached && finalSocPct >= minSoc,
    warnings,
    timeline,
  };
}
