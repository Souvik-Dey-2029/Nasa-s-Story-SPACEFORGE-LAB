import type { ComponentSpec, DesignEvaluation, RoverDesign } from './types.ts';

export const COMPONENT_CATALOG: ComponentSpec[] = [
  // Chassis
  {
    id: 'chassis-light',
    category: 'chassis',
    name: 'Compact Aluminum-Honeycomb Chassis',
    massKg: 42,
    powerW: 8,
    costIndex: 100,
    maxPayloadKg: 90,
    sourceNote: 'Educational baseline structural frame',
    origin: 'educational_assumption',
  },
  {
    id: 'chassis-heavy',
    category: 'chassis',
    name: 'Reinforced Titanium-Composite Chassis',
    massKg: 78,
    powerW: 12,
    costIndex: 185,
    maxPayloadKg: 180,
    sourceNote: 'Educational heavy-duty structural frame',
    origin: 'educational_assumption',
  },
  // Solar
  {
    id: 'solar-standard',
    category: 'solar',
    name: 'Fixed Triple-Junction GaAs Array (110 W)',
    massKg: 14,
    powerW: -110,
    costIndex: 120,
    sourceNote: 'Educational solar array model',
    origin: 'educational_assumption',
  },
  {
    id: 'solar-deployable',
    category: 'solar',
    name: 'Deployable Dual-Wing Solar Array (185 W)',
    massKg: 24,
    powerW: -185,
    costIndex: 230,
    incompatibleWith: ['chassis-light'],
    sourceNote: 'Requires reinforced chassis mounting',
    origin: 'educational_assumption',
  },
  // Battery
  {
    id: 'bat-li-600',
    category: 'battery',
    name: 'Li-Ion 600 Wh Flight Pack',
    massKg: 11,
    powerW: 0,
    capacityWh: 600,
    costIndex: 110,
    sourceNote: 'Educational battery pack',
    origin: 'educational_assumption',
  },
  {
    id: 'bat-li-1100',
    category: 'battery',
    name: 'Li-Ion 1100 Wh High-Endurance Pack',
    massKg: 19,
    powerW: 0,
    capacityWh: 1100,
    costIndex: 195,
    sourceNote: 'Educational high-capacity battery pack',
    origin: 'educational_assumption',
  },
  // Mobility
  {
    id: 'mob-4wd',
    category: 'mobility',
    name: '4-Wheel Independent Drive',
    massKg: 26,
    powerW: 75,
    costIndex: 95,
    sourceNote: 'Educational 4WD mobility system',
    origin: 'educational_assumption',
  },
  {
    id: 'mob-6wd-rocker',
    category: 'mobility',
    name: '6-Wheel Rocker-Bogie Suspension',
    massKg: 44,
    powerW: 110,
    costIndex: 175,
    requiresMinBatteryWh: 800,
    sourceNote: 'Inspired by JPL rocker-bogie architecture',
    origin: 'educational_assumption',
  },
  // Payload
  {
    id: 'pay-imaging',
    category: 'payload',
    name: 'Mast Stereo Camera + Weather Suite',
    massKg: 12,
    powerW: 25,
    costIndex: 85,
    sourceNote: 'Educational baseline science payload',
    origin: 'educational_assumption',
  },
  {
    id: 'pay-spectrometer',
    category: 'payload',
    name: 'Raman Spectrometer + Core Drill',
    massKg: 34,
    powerW: 65,
    costIndex: 210,
    requiresMinBatteryWh: 900,
    sourceNote: 'High-power analytical payload',
    origin: 'educational_assumption',
  },
  // Comms
  {
    id: 'comms-uhf',
    category: 'comms',
    name: 'UHF Orbiter Relay Transceiver',
    massKg: 6,
    powerW: 22,
    costIndex: 70,
    sourceNote: 'Educational relay transceiver',
    origin: 'educational_assumption',
  },
  {
    id: 'comms-xband',
    category: 'comms',
    name: 'Direct-to-Earth X-Band High-Gain Dish',
    massKg: 15,
    powerW: 52,
    costIndex: 165,
    requiresMinBatteryWh: 800,
    sourceNote: 'High-power direct-to-Earth comms',
    origin: 'educational_assumption',
  },
];

export const DEFAULT_ROVER_DESIGN: RoverDesign = {
  name: 'Meridian Custom-A',
  chassisId: 'chassis-heavy',
  solarId: 'solar-deployable',
  batteryId: 'bat-li-1100',
  mobilityId: 'mob-6wd-rocker',
  payloadId: 'pay-imaging',
  commsId: 'comms-uhf',
};

export function evaluateRoverDesign(design: RoverDesign): DesignEvaluation {
  const ids = [
    design.chassisId,
    design.solarId,
    design.batteryId,
    design.mobilityId,
    design.payloadId,
    design.commsId,
  ];
  const components = ids
    .map((id) => COMPONENT_CATALOG.find((c) => c.id === id))
    .filter((c): c is ComponentSpec => Boolean(c));

  const warnings: string[] = [];
  if (components.length < 6) {
    warnings.push('One or more selected component IDs were not found in the catalog.');
  }

  const totalMassKg = components.reduce((sum, c) => sum + c.massKg, 0);
  const solarRatedW = components
    .filter((c) => c.powerW < 0)
    .reduce((sum, c) => sum + Math.abs(c.powerW), 0);
  const peakPowerDrawW = components
    .filter((c) => c.powerW > 0)
    .reduce((sum, c) => sum + c.powerW, 0);
  const batteryCapacityWh = components.reduce((sum, c) => sum + (c.capacityWh ?? 0), 0);
  const totalCostIndex = components.reduce((sum, c) => sum + c.costIndex, 0);

  const chassis = components.find((c) => c.category === 'chassis');
  const nonChassisMass = totalMassKg - (chassis?.massKg ?? 0);
  if (chassis?.maxPayloadKg && nonChassisMass > chassis.maxPayloadKg) {
    warnings.push(
      `Subsystem mass (${nonChassisMass} kg) exceeds chassis payload limit (${chassis.maxPayloadKg} kg).`
    );
  }

  for (const comp of components) {
    if (comp.incompatibleWith) {
      for (const badId of comp.incompatibleWith) {
        if (ids.includes(badId)) {
          const badComp = components.find((c) => c.id === badId);
          warnings.push(`${comp.name} is incompatible with ${badComp?.name ?? badId}.`);
        }
      }
    }
    if (comp.requiresMinBatteryWh && batteryCapacityWh < comp.requiresMinBatteryWh) {
      warnings.push(
        `${comp.name} requires at least ${comp.requiresMinBatteryWh} Wh battery capacity (current: ${batteryCapacityWh} Wh).`
      );
    }
  }

  if (peakPowerDrawW > solarRatedW * 1.6) {
    warnings.push(
      `Peak subsystem draw (${peakPowerDrawW} W) is high relative to solar array (${solarRatedW} W).`
    );
  }

  return {
    designName: design.name,
    totalMassKg,
    peakPowerDrawW,
    solarRatedW,
    batteryCapacityWh,
    totalCostIndex,
    compatible: warnings.length === 0,
    warnings,
    components,
  };
}
