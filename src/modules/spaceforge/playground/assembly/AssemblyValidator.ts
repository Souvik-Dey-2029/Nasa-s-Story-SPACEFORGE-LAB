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

  if (config.spacecraftId === 'opportunity' || config.spacecraftId === 'spirit') {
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
    if (config.spacecraftId === 'spirit' && 'disabledWheelIndex' in d && d.disabledWheelIndex !== null) {
      warnings.push(`Wheel ${d.disabledWheelIndex + 1} actuator disabled; asymmetric drag active.`);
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

  if (config.spacecraftId === 'lunar-module') {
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

  if (config.spacecraftId === 'iss') {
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

  if (config.spacecraftId === 'voyager') {
    const d = config.data;
    const availablePowerW = Math.round(470 * Math.pow(2, -d.missionYears / 87.7) * Math.pow(0.992, d.missionYears));
    const powerDemandW = Math.round(145 + d.activeInstruments * 18);
    if (powerDemandW > availablePowerW) {
      warnings.push(`RTG output (${availablePowerW} W) below instrument + bus demand (${powerDemandW} W).`);
    }
    return {
      componentCount: 3 + 1 + d.activeInstruments,
      totalMassKg: 721.9,
      powerDemandW,
      availablePowerW,
      payloadCapacityKg: 105,
      valid: warnings.length === 0,
      warnings,
    };
  }

  if (config.spacecraftId === 'kepler') {
    const d = config.data;
    const activeWheels = d.reactionWheelsTotal - d.failedWheelCount;
    if (activeWheels < 3) {
      warnings.push(`Only ${activeWheels} reaction wheels active; 3-axis precision pointing lost.`);
    }
    return {
      componentCount: activeWheels + 3,
      totalMassKg: 1039,
      powerDemandW: 780,
      availablePowerW: 1100,
      payloadCapacityKg: 478,
      valid: warnings.length === 0,
      warnings,
    };
  }

  if (config.spacecraftId === 'aqua') {
    const d = config.data;
    const availablePowerW = Math.round(d.solarArrayAreaM2 * 255);
    const powerDemandW = Math.round(1150 + d.activeInstruments * 240);
    if (powerDemandW > availablePowerW) {
      warnings.push(`Instrument load (${powerDemandW} W) exceeds solar array (${availablePowerW} W).`);
    }
    return {
      componentCount: 2 + d.activeInstruments,
      totalMassKg: 2934,
      powerDemandW,
      availablePowerW,
      payloadCapacityKg: 1080,
      valid: warnings.length === 0,
      warnings,
    };
  }

  if (config.spacecraftId === 'apollo-soyuz') {
    const d = config.data;
    if (d.lateralOffsetM > 0.3 || d.angularMisalignmentDeg > 7) {
      warnings.push('Docking alignment outside APDS capture envelope.');
    }
    return {
      componentCount: 3,
      totalMassKg: 21500,
      powerDemandW: 2100,
      availablePowerW: 3200,
      payloadCapacityKg: 500,
      valid: warnings.length === 0,
      warnings,
    };
  }

  // dsn-70m-dish
  const d = config.data;
  if (d.elevationDeg < 6) {
    warnings.push('Elevation below 6° horizon mask; atmospheric attenuation high.');
  }
  return {
    componentCount: 4,
    totalMassKg: 2900000,
    powerDemandW: d.txPowerKW * 1000 + 45000,
    availablePowerW: 500000,
    payloadCapacityKg: 0,
    valid: warnings.length === 0,
    warnings,
  };
}
