import type { SpacecraftAssemblyConfig } from './ComponentLibrary';

export interface AssemblyEngineeringMetrics {
  componentCount: number;
  totalMassKg: number;
  powerDemandW: number;
  availablePowerW: number;
  payloadCapacityKg: number;
  valid: boolean;
  warnings: string[];
}

export function validateAssembly(config: SpacecraftAssemblyConfig): AssemblyEngineeringMetrics {
  const warnings: string[] = [];

  if (config.spacecraftId === 'opportunity') {
    const d = config.data;
    const wheelMass = d.wheelCount * (2.4 + (d.wheelRadiusM - 0.125) * 18 + (d.wheelWidthM - 0.12) * 12);
    const solarMass = d.solarAreaM2 * 6.8;
    const batteryMass = (d.batteryWh / 100) * 1.15;
    const chassisMass = 128;
    const totalMassKg = chassisMass + wheelMass + solarMass + batteryMass + d.payloadMassKg;
    const availablePowerW = Math.round(d.solarAreaM2 * 115 * Math.cos((d.solarDeployDeg * Math.PI) / 180));
    const powerDemandW = Math.round(48 + d.wheelCount * 8.5 + d.payloadMassKg * 2.2);
    const payloadCapacityKg = 22;

    if (d.payloadMassKg > payloadCapacityKg) {
      warnings.push(`Payload ${d.payloadMassKg.toFixed(1)} kg exceeds 22 kg rover deck limit.`);
    }
    if (availablePowerW < powerDemandW) {
      warnings.push(`Peak demand (${powerDemandW} W) exceeds solar generation (${availablePowerW} W).`);
    }

    return {
      componentCount: d.wheelCount + 5,
      totalMassKg,
      powerDemandW,
      availablePowerW,
      payloadCapacityKg,
      valid: warnings.length === 0,
      warnings,
    };
  }

  if (config.spacecraftId === 'insight') {
    const d = config.data;
    const totalMassKg =
      290 +
      d.solarDiameterM * 18 +
      (d.batteryWh / 100) * 1.2 +
      (d.seismometerInstalled ? 28 : 0) +
      (d.roboticArmInstalled ? 18 : 0) +
      d.payloadMassKg;
    const solarArea = 2 * Math.PI * Math.pow(d.solarDiameterM / 2, 2) * (d.solarDeployDeg / 180);
    const availablePowerW = Math.round(solarArea * 105);
    const powerDemandW = Math.round(
      75 + (d.seismometerInstalled ? 18 : 0) + (d.roboticArmInstalled ? 22 : 0) + (d.commsAntennaType === 'high-gain-dish' ? 16 : 8)
    );
    if (d.solarDeployDeg < 90) {
      warnings.push('Solar arrays partially stowed; available power severely reduced.');
    }
    return {
      componentCount: 4 + (d.seismometerInstalled ? 1 : 0) + (d.roboticArmInstalled ? 1 : 0),
      totalMassKg,
      powerDemandW,
      availablePowerW,
      payloadCapacityKg: 65,
      valid: warnings.length === 0 && availablePowerW >= powerDemandW,
      warnings,
    };
  }

  if (config.spacecraftId === 'apollo-lm') {
    const d = config.data;
    const dryMass =
      (d.descentStageInstalled ? 2150 : 0) +
      (d.ascentStageInstalled ? 2450 : 0) +
      d.legCount * 65 +
      d.equipmentPayloadKg;
    const totalMassKg = dryMass + (d.descentStageInstalled ? d.propellantMassKg : 0);
    const availablePowerW = 2400;
    const powerDemandW = 1450 + (d.antennaType === 'dual-dish' ? 220 : 120);
    if (!d.descentStageInstalled && d.ascentStageInstalled) {
      warnings.push('Ascent stage only: lunar landing gear and descent propulsion unavailable.');
    }
    if (d.legCount === 4 && totalMassKg > 15500) {
      warnings.push('High landing mass on 4-leg footprint; consider 6-leg or reduced propellant.');
    }
    return {
      componentCount: (d.descentStageInstalled ? 2 : 0) + (d.ascentStageInstalled ? 2 : 0) + d.legCount,
      totalMassKg,
      powerDemandW,
      availablePowerW,
      payloadCapacityKg: 450,
      valid: warnings.length === 0,
      warnings,
    };
  }

  // ISS
  const d = config.data;
  const totalMassKg =
    120000 +
    d.trussSegments * 14000 +
    d.solarWingPairs * 11000 +
    d.radiatorPanels * 3200 +
    d.habModules * 19500;
  const availablePowerW = Math.round(d.solarWingPairs * d.solarWingSpanM * 850);
  const powerDemandW = Math.round(28000 + d.habModules * 12000 + (d.commsArrayType === 'laser-optical' ? 4500 : 2200));
  if (d.radiatorPanels < 4 && d.habModules >= 3) {
    warnings.push('Thermal rejection marginal: fewer than 4 radiator panels for 3+ hab modules.');
  }
  return {
    componentCount: d.trussSegments + d.solarWingPairs * 2 + d.radiatorPanels + d.habModules,
    totalMassKg,
    powerDemandW,
    availablePowerW,
    payloadCapacityKg: 25000,
    valid: warnings.length === 0,
    warnings,
  };
}
