export type FeasibilityStatus = 'Feasible' | 'Feasible with constraints' | 'Infeasible';

export interface DesignValidationInput {
  totalMassKg: number;
  maxAllowableMassKg: number;
  payloadMassKg: number;
  maxPayloadMassKg: number;
  availablePowerW: number;
  requiredPowerW: number;
  dailyGeneratedWh: number;
  dailyConsumedWh: number;
  propulsionEnabled: boolean;
  deltaVMS?: number;
  requiredDeltaVMS?: number;
}

export interface DesignValidationResult {
  status: FeasibilityStatus;
  massMarginKg: number;
  powerMarginW: number;
  energyMarginWh: number;
  reasons: string[];
}

export function validateSpacecraftDesign(input: DesignValidationInput): DesignValidationResult {
  const massMarginKg = input.maxAllowableMassKg - input.totalMassKg;
  const powerMarginW = input.availablePowerW - input.requiredPowerW;
  const energyMarginWh = input.dailyGeneratedWh - input.dailyConsumedWh;
  const reasons: string[] = [];

  let infeasible = false;
  let constrained = false;

  if (massMarginKg < 0) {
    infeasible = true;
    reasons.push(`Total mass (${input.totalMassKg.toFixed(1)} kg) exceeds maximum allowable (${input.maxAllowableMassKg.toFixed(1)} kg) by ${Math.abs(massMarginKg).toFixed(1)} kg.`);
  } else if (massMarginKg < input.maxAllowableMassKg * 0.05) {
    constrained = true;
    reasons.push(`Tight mass margin (${massMarginKg.toFixed(1)} kg < 5% of limit).`);
  }

  if (input.payloadMassKg > input.maxPayloadMassKg) {
    infeasible = true;
    reasons.push(`Payload mass (${input.payloadMassKg.toFixed(1)} kg) exceeds structural payload capacity (${input.maxPayloadMassKg.toFixed(1)} kg).`);
  }

  if (powerMarginW < 0) {
    infeasible = true;
    reasons.push(`Required power (${input.requiredPowerW.toFixed(1)} W) exceeds available power (${input.availablePowerW.toFixed(1)} W).`);
  } else if (powerMarginW < input.requiredPowerW * 0.1) {
    constrained = true;
    reasons.push(`Low power margin (+${powerMarginW.toFixed(1)} W < 10% reserve).`);
  }

  if (energyMarginWh < 0) {
    constrained = true;
    reasons.push(`Daily energy deficit (${energyMarginWh.toFixed(1)} Wh/day) will deplete batteries over multi-day operations.`);
  }

  if (input.propulsionEnabled && input.requiredDeltaVMS !== undefined && input.deltaVMS !== undefined) {
    if (input.deltaVMS < input.requiredDeltaVMS) {
      infeasible = true;
      reasons.push(`Available Δv (${input.deltaVMS.toFixed(0)} m/s) is below mission requirement (${input.requiredDeltaVMS.toFixed(0)} m/s).`);
    }
  }

  if (reasons.length === 0) {
    reasons.push('All mass, power, payload, and energy constraints satisfied with nominal margin.');
  }

  const status: FeasibilityStatus = infeasible
    ? 'Infeasible'
    : constrained
    ? 'Feasible with constraints'
    : 'Feasible';

  return {
    status,
    massMarginKg: Number(massMarginKg.toFixed(2)),
    powerMarginW: Number(powerMarginW.toFixed(2)),
    energyMarginWh: Number(energyMarginWh.toFixed(2)),
    reasons,
  };
}
