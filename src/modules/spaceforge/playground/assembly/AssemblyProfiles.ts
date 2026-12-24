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
    catalogMatchIds: ['opportunity', 'sojourner'],
    title: 'Mars Exploration Rover — Opportunity (MER-B)',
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
  spirit: {
    id: 'spirit',
    catalogMatchIds: ['spirit'],
    title: 'Mars Exploration Rover — Spirit (MER-A)',
    monolithicSource: true,
    conceptualNote:
      'Source GLB is a unified mesh. Spirit assembly models right-front wheel fault recovery and winter slope tilt.',
    baseline: {
      spacecraftId: 'spirit',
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
        disabledWheelIndex: 1,
        reverseDriveMode: true,
        winterTiltDeg: 15,
      },
    },
  },
  insight: {
    id: 'insight',
    catalogMatchIds: ['insight'],
    title: 'InSight Mars Lander',
    monolithicSource: false,
    conceptualNote:
      'Calibrated parametric lander assembly models circular UltraFlex solar arrays, SEIS seismometer, and robotic arm.',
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
  'lunar-module': {
    id: 'lunar-module',
    catalogMatchIds: ['lunar-module', 'apollo-11-retroreflector', 'surveyor-3'],
    title: 'Apollo Lunar Module (LM)',
    monolithicSource: true,
    conceptualNote:
      'Experimental lunar lander assembly models descent/ascent stages, 4-leg landing gear footprint, footpads, and DPS nozzle.',
    baseline: {
      spacecraftId: 'lunar-module',
      data: {
        descentStageInstalled: true,
        ascentStageInstalled: true,
        legCount: 4,
        footpadDiameterM: 0.91,
        shockStrokeM: 0.65,
        propulsionNozzle: 'dps-standard',
        propellantMassKg: 8200,
        antennaType: 's-band-steerable',
        equipmentPayloadKg: 240,
      },
    },
  },
  iss: {
    id: 'iss',
    catalogMatchIds: ['iss'],
    title: 'International Space Station (ISS)',
    monolithicSource: false,
    conceptualNote:
      'Orbital station assembly models 8 solar array wings (4 pairs), integrated truss segments, radiators, and pressurized modules.',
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
  voyager: {
    id: 'voyager',
    catalogMatchIds: ['voyager', 'voyager-1'],
    title: 'Voyager Interstellar Probe',
    monolithicSource: false,
    conceptualNote:
      'Deep-space probe assembly models 3 MHW-RTGs on boom, 3.7 m High-Gain Antenna, and science scan platform.',
    baseline: {
      spacecraftId: 'voyager',
      data: {
        rtgCount: 3,
        missionYears: 47,
        hgaDiameterM: 3.7,
        hgaPointingErrorDeg: 0.1,
        distanceAU: 165,
        activeInstruments: 4,
      },
    },
  },
  kepler: {
    id: 'kepler',
    catalogMatchIds: ['kepler'],
    title: 'Kepler Space Telescope',
    monolithicSource: true,
    conceptualNote:
      'Photometer spacecraft assembly models 0.95 m Schmidt telescope, sunshield, and 4-reaction-wheel attitude control.',
    baseline: {
      spacecraftId: 'kepler',
      data: {
        reactionWheelsTotal: 4,
        failedWheelCount: 0,
        solarPressureTorqueNm: 0.000018,
        pointingErrorArcsec: 0.05,
        photometerApertureM: 0.95,
      },
    },
  },
  aqua: {
    id: 'aqua',
    catalogMatchIds: ['aqua'],
    title: 'Aqua Earth Observation Satellite',
    monolithicSource: true,
    conceptualNote:
      'Sun-synchronous EOS spacecraft assembly models 705 km / 98.2° orbit and 6-instrument science payload.',
    baseline: {
      spacecraftId: 'aqua',
      data: {
        altitudeKm: 705,
        inclinationDeg: 98.2,
        activeInstruments: 6,
        solarArrayAreaM2: 18.0,
        downlinkBand: 'x-band',
      },
    },
  },
  'apollo-soyuz': {
    id: 'apollo-soyuz',
    catalogMatchIds: ['apollo-soyuz'],
    title: 'Apollo–Soyuz Test Project (ASTP)',
    monolithicSource: true,
    conceptualNote:
      'Rendezvous & docking assembly models Apollo CSM, Docking Module (APDS), and Soyuz 7K-TM interface alignment.',
    baseline: {
      spacecraftId: 'apollo-soyuz',
      data: {
        closingVelocityMS: 0.15,
        lateralOffsetM: 0.05,
        angularMisalignmentDeg: 1.5,
        adapterMode: 'apds-active',
        pressureDiffKPa: 0,
      },
    },
  },
  'dsn-70m-dish': {
    id: 'dsn-70m-dish',
    catalogMatchIds: ['dsn-70m-dish'],
    title: 'Deep Space Network 70-Metre Antenna',
    monolithicSource: false,
    conceptualNote:
      'Ground-based Cassegrain parabolic antenna assembly models 70 m main reflector, subreflector, and azimuth/elevation tracking.',
    baseline: {
      spacecraftId: 'dsn-70m-dish',
      data: {
        dishDiameterM: 70,
        azimuthDeg: 180,
        elevationDeg: 45,
        frequencyBand: 'x-band',
        surfaceErrorMm: 0.5,
        txPowerKW: 20,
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
