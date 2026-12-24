export interface ThermalInput {
  ambientTempC: number;
  internalPowerDissipationW: number;
  heaterPowerW: number;
  minOperatingTempC: number;
  maxOperatingTempC: number;
  thermalResistanceKW?: number;
}

export interface ThermalResult {
  estimatedComponentTempC: number;
  status: 'NOMINAL' | 'COLD_WARNING' | 'HOT_WARNING';
  marginToLimitC: number;
  warning: string | null;
}

/**
 * Simplified steady-state lumped-node thermal model:
 * T_comp = T_ambient + (P_internal + P_heater) * R_thermal
 */
export function runThermalSimulation(input: ThermalInput): ThermalResult {
  const rTh = Math.max(0.05, input.thermalResistanceKW ?? 0.25);
  const totalHeatW = Math.max(0, input.internalPowerDissipationW) + Math.max(0, input.heaterPowerW);
  const tempC = input.ambientTempC + totalHeatW * rTh;

  let status: ThermalResult['status'] = 'NOMINAL';
  let warning: string | null = null;
  let marginToLimitC = Math.min(tempC - input.minOperatingTempC, input.maxOperatingTempC - tempC);

  if (tempC < input.minOperatingTempC) {
    status = 'COLD_WARNING';
    marginToLimitC = tempC - input.minOperatingTempC;
    warning = `Component temperature (${tempC.toFixed(1)}°C) is below minimum operating limit (${input.minOperatingTempC}°C).`;
  } else if (tempC > input.maxOperatingTempC) {
    status = 'HOT_WARNING';
    marginToLimitC = input.maxOperatingTempC - tempC;
    warning = `Component temperature (${tempC.toFixed(1)}°C) exceeds maximum operating limit (${input.maxOperatingTempC}°C).`;
  }

  return {
    estimatedComponentTempC: Number(tempC.toFixed(1)),
    status,
    marginToLimitC: Number(marginToLimitC.toFixed(1)),
    warning,
  };
}
