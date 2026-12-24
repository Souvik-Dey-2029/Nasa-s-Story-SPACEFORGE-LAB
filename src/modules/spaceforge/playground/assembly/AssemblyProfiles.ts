import type { SpacecraftAssemblyConfig, SpacecraftAssemblyId } from './ComponentLibrary';

export interface AssemblyProfile {
  id: SpacecraftAssemblyId;
  catalogMatchIds: string[];
  title: string;
  monolithicSource: boolean;
  conceptualNote: string;
  baseline: SpacecraftAssemblyConfig;
}

export const ASSEMBLY_PROFILES: Record<SpacecraftAssemblyId, AssemblyProfile> = {
  opportunity: {
    id: 'opportunity',
    catalogMatchIds: ['opportunity', 'spirit', 'sojourner'],
    title: 'Mars Exploration Rover (MER-B)',
    monolithicSource: true,
    conceptualNote:
      'Source GLB is a unified mesh. Experimental configurations use a calibrated parametric Playground assembly.',
    baseline: {
      spacecraftId: 'opportunity',
      data: {
        wheelCount: 6,
        wheelRadiusM: 0.125,
        wheelWidthM: 0.12,
        treadType: 'cleated',
        suspensionType: 'rocker-bogie',
        solarAreaM2: 1.3,
        solarDeployDeg: 5,
        batteryWh: 840,
        mastHeightM: 1.1,
        scienceInstrument: 'pancam-mini-tes',
        payloadMassKg: 9.5,
      },
    },
  },
  insight: {
    id: 'insight',
    catalogMatchIds: ['insight'],
    title: 'InSight Mars Lander',
    monolithicSource: true,
    conceptualNote:
      'Source GLB is a unified mesh. Experimental configurations use a calibrated parametric lander assembly.',
    baseline: {
      spacecraftId: 'insight',
      data: {
        solarDeployDeg: 180,
        solarDiameterM: 2.15,
        batteryWh: 960,
        seismometerInstalled: true,
        roboticArmInstalled: true,
        commsAntennaType: 'uhf-helix',
        payloadMassKg: 50,
      },
    },
  },
  'apollo-lm': {
    id: 'apollo-lm',
    catalogMatchIds: ['apollo-soyuz', 'apollo-11-retroreflector', 'surveyor-3'],
    title: 'Apollo Lunar Module',
    monolithicSource: true,
    conceptualNote:
      'Experimental lunar lander assembly models descent/ascent stages, landing gear footprint, and DPS nozzle.',
    baseline: {
      spacecraftId: 'apollo-lm',
      data: {
        descentStageInstalled: true,
        ascentStageInstalled: true,
        legCount: 4,
        footpadDiameterM: 0.91,
        propulsionNozzle: 'dps-standard',
        propellantMassKg: 8200,
        antennaType: 's-band-steerable',
        equipmentPayloadKg: 240,
      },
    },
  },
  iss: {
    id: 'iss',
    catalogMatchIds: ['iss', 'aqua', 'kepler'],
    title: 'International Space Station',
    monolithicSource: true,
    conceptualNote:
      'Experimental orbital station assembly models truss segments, solar array wings, radiators, and pressurized modules.',
    baseline: {
      spacecraftId: 'iss',
      data: {
        solarWingPairs: 4,
        solarWingSpanM: 35,
        trussSegments: 6,
        radiatorPanels: 4,
        habModules: 3,
        commsArrayType: 'ku-band',
      },
    },
  },
};

export function resolveAssemblyProfile(catalogId: string): AssemblyProfile {
  const lower = catalogId.toLowerCase();
  for (const profile of Object.values(ASSEMBLY_PROFILES)) {
    if (profile.id === lower || profile.catalogMatchIds.includes(lower)) {
      return profile;
    }
  }
  return ASSEMBLY_PROFILES.opportunity;
}
