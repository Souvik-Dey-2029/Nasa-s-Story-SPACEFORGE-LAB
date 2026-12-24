import { STANDARD_GRAVITY_MS2 } from '../data/physicalConstants';

export interface PropulsionInput {
  dryMassKg: number;
  propellantMassKg: number;
  payloadMassKg: number;
  specificImpulseS: number;
  thrustN: number;
  localGravityMS2?: number;
}

export interface PropulsionResult {
  totalMassKg: number;
  finalMassKg: number;
  massRatio: number;
  deltaVMS: number;
  initialTWR: number;
  burnTimeS: number;
  warnings: string[];
}

/**
 * Tsiolkovsky rocket equation & mass balance:
 * M_total = M_dry + M_propellant + M_payload
 * Δv = Isp * g0 * ln(m_initial / m_final)
 */
export function runPropulsionSimulation(input: PropulsionInput): PropulsionResult {
  const dry = Math.max(1, input.dryMassKg);
  const prop = Math.max(0, input.propellantMassKg);
  const payload = Math.max(0, input.payloadMassKg);
  const isp = Math.max(1, input.specificImpulseS);
  const thrust = Math.max(0, input.thrustN);
  const gLocal = Math.max(0.1, input.localGravityMS2 ?? STANDARD_GRAVITY_MS2);

  const finalMassKg = dry + payload;
  const totalMassKg = finalMassKg + prop;
  const massRatio = totalMassKg / finalMassKg;

  const deltaVMS = isp * STANDARD_GRAVITY_MS2 * Math.log(massRatio);
  const initialTWR = thrust / (totalMassKg * gLocal);
  const massFlowRate = thrust > 0 ? thrust / (isp * STANDARD_GRAVITY_MS2) : 0;
  const burnTimeS = massFlowRate > 0 ? prop / massFlowRate : 0;

  const warnings: string[] = [];
  if (prop > 0 && thrust <= 0) {
    warnings.push('Propellant loaded but engine thrust is 0 N.');
  }
  if (initialTWR > 0 && initialTWR < 1.0 && gLocal > 1.0) {
    warnings.push(`Initial TWR (${initialTWR.toFixed(2)}) < 1.0; insufficient for vertical liftoff under ${gLocal.toFixed(2)} m/s² gravity.`);
  }

  return {
    totalMassKg: Number(totalMassKg.toFixed(2)),
    finalMassKg: Number(finalMassKg.toFixed(2)),
    massRatio: Number(massRatio.toFixed(3)),
    deltaVMS: Number(deltaVMS.toFixed(1)),
    initialTWR: Number(initialTWR.toFixed(3)),
    burnTimeS: Number(burnTimeS.toFixed(1)),
    warnings,
  };
}
