import {
  COMPONENT_CATALOG,
  DEFAULT_ROVER_CONFIG,
  type ComponentCategory,
  type RoverConfig,
} from '../../../../packages/spaceforge-core/src/index';

export type CustomComponentOption = (typeof COMPONENT_CATALOG)[number];
import type { PlaygroundMode } from '../layouts/SpaceforgeLayout';

export type HardwareType =
  | 'rover'
  | 'lander'
  | 'orbiter'
  | 'deep-space'
  | 'ground-station'
  | 'docking-system';

export interface HardwareProfile {
  id: string;
  hardwareType: HardwareType;
  typeLabel: string;
  supportedModes: PlaygroundMode[];
  incompatibilityReasons: Partial<Record<PlaygroundMode, { reason: string; recommendedCraftId: string }>>;
  energyProfile?: {
    config: RoverConfig;
    isEducationalModel: boolean;
    assumptions: string;
    objectives: { id: string; label: string; description: string }[];
  };
  orbitProfile?: {
    supported: boolean;
    defaultBody: 'earth' | 'mars';
    defaultAltitudeKm: number;
    isEducationalRepresentation: boolean;
  };
  designProfile: {
    supported: boolean;
    designType: 'rover' | 'lander' | 'orbiter' | 'none';
    /** For non-rover spacecraft, custom component options per category */
    customComponents?: Partial<Record<ComponentCategory, CustomComponentOption[]>>;
    supportedCategories: ComponentCategory[];
    assemblyNote: string;
  };
}

const INSIGHT_COMPONENTS: Partial<Record<ComponentCategory, CustomComponentOption[]>> = {
  chassis: [
    {
      id: 'insight-deck-std',
      name: 'InSight Lander Deck & Thermal Enclosure',
      category: 'chassis',
      massKg: 185,
      powerW: 12,
      costIndex: 100,
      sourceNote: 'Educational InSight lander model',
      origin: COMPONENT_CATALOG[0].origin,
    },
    {
      id: 'insight-deck-light',
      name: 'Lightweight Composite Lander Deck',
      category: 'chassis',
      massKg: 155,
      powerW: 14,
      costIndex: 100,
      sourceNote: 'Educational InSight lander model',
      origin: COMPONENT_CATALOG[0].origin,
    },
  ],
  solar: [
    {
      id: 'insight-ultraflex-std',
      name: 'Twin UltraFlex Solar Arrays (2.15 m)',
      category: 'solar',
      massKg: 34,
      powerW: 600,
      costIndex: 100,
      sourceNote: 'Educational InSight lander model',
      origin: COMPONENT_CATALOG[0].origin,
    },
    {
      id: 'insight-ultraflex-dust',
      name: 'High-Margin UltraFlex Arrays',
      category: 'solar',
      massKg: 42,
      powerW: 750,
      costIndex: 100,
      sourceNote: 'Educational InSight lander model',
      origin: COMPONENT_CATALOG[0].origin,
    },
  ],
  battery: [
    {
      id: 'insight-liion-std',
      name: 'Lander Li-Ion Battery Pack (2× 25 Ah)',
      category: 'battery',
      massKg: 24,
      powerW: 4,
      costIndex: 100,
      sourceNote: 'Educational InSight lander model',
      origin: COMPONENT_CATALOG[0].origin,
      capacityWh: 1400,
    },
    {
      id: 'insight-liion-ext',
      name: 'Extended-Endurance Lander Battery',
      category: 'battery',
      massKg: 34,
      powerW: 5,
      costIndex: 100,
      sourceNote: 'Educational InSight lander model',
      origin: COMPONENT_CATALOG[0].origin,
      capacityWh: 2100,
    },
  ],
  payload: [
    {
      id: 'insight-seis-hp3',
      name: 'SEIS Seismometer + HP3 Heat Probe',
      category: 'payload',
      massKg: 38,
      powerW: 28,
      costIndex: 100,
      sourceNote: 'Educational InSight lander model',
      origin: COMPONENT_CATALOG[0].origin,
    },
    {
      id: 'insight-seis-only',
      name: 'SEIS Seismometer (Low-Power Mode)',
      category: 'payload',
      massKg: 26,
      powerW: 16,
      costIndex: 100,
      sourceNote: 'Educational InSight lander model',
      origin: COMPONENT_CATALOG[0].origin,
    },
  ],
  comms: [
    {
      id: 'insight-uhf-xband',
      name: 'UHF Odyssey Relay + X-Band Direct',
      category: 'comms',
      massKg: 14,
      powerW: 32,
      costIndex: 100,
      sourceNote: 'Educational InSight lander model',
      origin: COMPONENT_CATALOG[0].origin,
    },
  ],
};

const DEFAULT_OBJECTIVES = [
  { id: 'positive-balance', label: 'Maintain Positive Energy Balance', description: 'Keep net daily Wh ≥ 0 across the mission.' },
  { id: 'preserve-reserve', label: 'Preserve Battery Reserve', description: 'Prevent SOC from dropping below minimum reserve.' },
  { id: 'extend-duration', label: 'Extend Mission Duration', description: 'Sustain operations for 7+ days without reserve breach.' },
];

export const HARDWARE_PROFILES: Record<string, HardwareProfile> = {
  opportunity: {
    id: 'opportunity',
    hardwareType: 'rover',
    typeLabel: 'Mars Surface Rover',
    supportedModes: ['energy', 'rescue', 'design', 'saved'],
    incompatibilityReasons: {
      orbit: {
        reason: 'Opportunity is a Mars surface rover, not an orbital spacecraft. Select an orbital vehicle such as ISS, Aqua, or Kepler for orbital mechanics.',
        recommendedCraftId: 'iss',
      },
    },
    energyProfile: {
      config: { ...DEFAULT_ROVER_CONFIG, name: 'Opportunity (MER-B)', environment: 'mars', solarPanelRatedW: 140, batteryCapacityWh: 800 },
      isEducationalModel: true,
      assumptions: 'Educational MER-class solar/battery model (nominal 140 W peak array, 800 Wh Li-ion).',
      objectives: DEFAULT_OBJECTIVES,
    },
    designProfile: {
      supported: true,
      designType: 'rover',
      supportedCategories: ['chassis', 'solar', 'battery', 'mobility', 'payload', 'comms'],
      assemblyNote: 'Monolithic GLB asset: component selections update the engineering configuration schematic and subsystem highlights.',
    },
  },
  spirit: {
    id: 'spirit',
    hardwareType: 'rover',
    typeLabel: 'Mars Surface Rover',
    supportedModes: ['energy', 'rescue', 'design', 'saved'],
    incompatibilityReasons: {
      orbit: {
        reason: 'Spirit is a Mars surface rover, not an orbital spacecraft. Select an orbital vehicle such as ISS, Aqua, or Kepler for orbital mechanics.',
        recommendedCraftId: 'iss',
      },
    },
    energyProfile: {
      config: { ...DEFAULT_ROVER_CONFIG, name: 'Spirit (MER-A)', environment: 'mars', solarPanelRatedW: 140, batteryCapacityWh: 800, driveHoursPerDay: 2.5 },
      isEducationalModel: true,
      assumptions: 'Educational MER-class solar/battery model (nominal 140 W peak array, 800 Wh Li-ion).',
      objectives: DEFAULT_OBJECTIVES,
    },
    designProfile: {
      supported: true,
      designType: 'rover',
      supportedCategories: ['chassis', 'solar', 'battery', 'mobility', 'payload', 'comms'],
      assemblyNote: 'Monolithic GLB asset: component selections update the engineering configuration schematic and subsystem highlights.',
    },
  },
  insight: {
    id: 'insight',
    hardwareType: 'lander',
    typeLabel: 'Stationary Mars Lander',
    supportedModes: ['energy', 'design', 'saved'],
    incompatibilityReasons: {
      rescue: {
        reason: 'Current Mission Rescue scenarios are designed for mobile Mars rovers (drive/mobility trade-offs). Select Opportunity or Spirit to run rover rescue missions.',
        recommendedCraftId: 'opportunity',
      },
      orbit: {
        reason: 'InSight is a stationary Mars surface lander, not an orbital spacecraft. Select ISS, Aqua, or Kepler for orbital mechanics.',
        recommendedCraftId: 'iss',
      },
    },
    energyProfile: {
      config: {
        ...DEFAULT_ROVER_CONFIG,
        name: 'InSight Mars Lander',
        environment: 'mars',
        solarPanelRatedW: 220,
        effectiveSunlightHours: 6.5,
        batteryCapacityWh: 1400,
        driveHoursPerDay: 0,
        drivePowerW: 0,
        scienceHoursPerDay: 12,
        sciencePowerW: 28,
        commsHoursPerDay: 1.5,
        commsPowerW: 32,
        idlePowerW: 14,
      },
      isEducationalModel: true,
      assumptions: 'Educational stationary lander model: 0 drive hours (fixed three-leg lander), continuous seismic/thermal science.',
      objectives: DEFAULT_OBJECTIVES,
    },
    designProfile: {
      supported: true,
      designType: 'lander',
      customComponents: INSIGHT_COMPONENTS,
      supportedCategories: ['chassis', 'solar', 'battery', 'payload', 'comms'],
      assemblyNote: 'InSight stationary lander configuration (no rover mobility). Selections update the lander mass/power budget.',
    },
  },
  iss: {
    id: 'iss',
    hardwareType: 'orbiter',
    typeLabel: 'Low-Earth-Orbit Station',
    supportedModes: ['energy', 'orbit', 'saved'],
    incompatibilityReasons: {
      rescue: {
        reason: 'Mission Rescue scenarios model Mars surface rover emergencies. Select Opportunity or Spirit for rover rescue.',
        recommendedCraftId: 'opportunity',
      },
      design: {
        reason: 'Design Studio currently supports Mars rover and lander modular configurations. Select Opportunity, Spirit, or InSight.',
        recommendedCraftId: 'opportunity',
      },
    },
    energyProfile: {
      config: {
        ...DEFAULT_ROVER_CONFIG,
        name: 'ISS Power Bus (Educational)',
        environment: 'earth',
        solarPanelRatedW: 240,
        effectiveSunlightHours: 9.5,
        batteryCapacityWh: 1600,
        driveHoursPerDay: 0,
        drivePowerW: 0,
        scienceHoursPerDay: 14,
        sciencePowerW: 45,
        commsHoursPerDay: 4,
        commsPowerW: 25,
        idlePowerW: 20,
      },
      isEducationalModel: true,
      assumptions: 'Scaled educational orbital power model representing orbital sunlit/eclipse cycles.',
      objectives: DEFAULT_OBJECTIVES,
    },
    orbitProfile: {
      supported: true,
      defaultBody: 'earth',
      defaultAltitudeKm: 408,
      isEducationalRepresentation: false,
    },
    designProfile: {
      supported: false,
      designType: 'none',
      supportedCategories: [],
      assemblyNote: 'ISS modular station assembly is not configurable in Design Studio.',
    },
  },
  aqua: {
    id: 'aqua',
    hardwareType: 'orbiter',
    typeLabel: 'Earth Observation Satellite',
    supportedModes: ['energy', 'orbit', 'saved'],
    incompatibilityReasons: {
      rescue: {
        reason: 'Mission Rescue scenarios model Mars surface rover emergencies. Select Opportunity or Spirit.',
        recommendedCraftId: 'opportunity',
      },
      design: {
        reason: 'Design Studio currently supports Mars rover and lander configurations. Select Opportunity, Spirit, or InSight.',
        recommendedCraftId: 'opportunity',
      },
    },
    energyProfile: {
      config: {
        ...DEFAULT_ROVER_CONFIG,
        name: 'Aqua Satellite (Educational)',
        environment: 'earth',
        solarPanelRatedW: 190,
        effectiveSunlightHours: 10,
        batteryCapacityWh: 1100,
        driveHoursPerDay: 0,
        drivePowerW: 0,
        scienceHoursPerDay: 10,
        sciencePowerW: 42,
        commsHoursPerDay: 2,
        commsPowerW: 30,
        idlePowerW: 15,
      },
      isEducationalModel: true,
      assumptions: 'Scaled educational sun-synchronous satellite power model.',
      objectives: DEFAULT_OBJECTIVES,
    },
    orbitProfile: {
      supported: true,
      defaultBody: 'earth',
      defaultAltitudeKm: 705,
      isEducationalRepresentation: false,
    },
    designProfile: {
      supported: false,
      designType: 'none',
      supportedCategories: [],
      assemblyNote: 'Aqua satellite bus is not configurable in Design Studio.',
    },
  },
  kepler: {
    id: 'kepler',
    hardwareType: 'orbiter',
    typeLabel: 'Space Telescope',
    supportedModes: ['orbit', 'saved'],
    incompatibilityReasons: {
      energy: {
        reason: 'Kepler operates in an Earth-trailing heliocentric orbit; use Opportunity, Spirit, InSight, ISS, or Aqua for planetary energy balance experiments.',
        recommendedCraftId: 'opportunity',
      },
      rescue: {
        reason: 'Mission Rescue scenarios model Mars surface rover emergencies. Select Opportunity or Spirit.',
        recommendedCraftId: 'opportunity',
      },
      design: {
        reason: 'Design Studio currently supports Mars rover and lander configurations. Select Opportunity, Spirit, or InSight.',
        recommendedCraftId: 'opportunity',
      },
    },
    orbitProfile: {
      supported: true,
      defaultBody: 'earth',
      defaultAltitudeKm: 35786,
      isEducationalRepresentation: true,
    },
    designProfile: {
      supported: false,
      designType: 'none',
      supportedCategories: [],
      assemblyNote: 'Kepler photometer bus is not configurable in Design Studio.',
    },
  },
  'apollo-soyuz': {
    id: 'apollo-soyuz',
    hardwareType: 'docking-system',
    typeLabel: 'Orbital Docking Spacecraft',
    supportedModes: ['orbit', 'saved'],
    incompatibilityReasons: {
      energy: {
        reason: 'Apollo–Soyuz used fuel cells rather than solar-battery cycles. Select Opportunity, Spirit, InSight, ISS, or Aqua for solar energy experiments.',
        recommendedCraftId: 'iss',
      },
      rescue: {
        reason: 'Mission Rescue scenarios model Mars surface rover emergencies. Select Opportunity or Spirit.',
        recommendedCraftId: 'opportunity',
      },
      design: {
        reason: 'Design Studio currently supports Mars rover and lander configurations. Select Opportunity, Spirit, or InSight.',
        recommendedCraftId: 'opportunity',
      },
    },
    orbitProfile: {
      supported: true,
      defaultBody: 'earth',
      defaultAltitudeKm: 225,
      isEducationalRepresentation: false,
    },
    designProfile: {
      supported: false,
      designType: 'none',
      supportedCategories: [],
      assemblyNote: 'Apollo–Soyuz docking stack is not configurable in Design Studio.',
    },
  },
  'lunar-module': {
    id: 'lunar-module',
    hardwareType: 'lander',
    typeLabel: 'Apollo Lunar Lander',
    supportedModes: ['saved'],
    incompatibilityReasons: {
      energy: {
        reason: 'Apollo Lunar Module used primary silver-zinc batteries & descent/ascent propulsion rather than solar arrays. Select Opportunity, Spirit, InSight, or ISS for solar energy experiments.',
        recommendedCraftId: 'opportunity',
      },
      rescue: {
        reason: 'Mission Rescue scenarios model Mars surface rover emergencies. Select Opportunity or Spirit.',
        recommendedCraftId: 'opportunity',
      },
      orbit: {
        reason: 'Apollo Lunar Module is a lunar lander, not an Earth/Mars orbital satellite. Select ISS, Aqua, or Apollo–Soyuz for orbital mechanics.',
        recommendedCraftId: 'iss',
      },
      design: {
        reason: 'Design Studio currently supports Mars rover and lander configurations. Select Opportunity, Spirit, or InSight.',
        recommendedCraftId: 'insight',
      },
    },
    designProfile: {
      supported: false,
      designType: 'none',
      supportedCategories: [],
      assemblyNote: 'Apollo Lunar Module is not configurable in Design Studio.',
    },
  },
  voyager: {
    id: 'voyager',
    hardwareType: 'deep-space',
    typeLabel: 'Deep-Space Probe (RTG)',
    supportedModes: ['orbit', 'saved'],
    incompatibilityReasons: {
      energy: {
        reason: 'Voyager is powered by plutonium RTGs rather than solar arrays. Select Opportunity, Spirit, InSight, or ISS for solar energy experiments.',
        recommendedCraftId: 'opportunity',
      },
      rescue: {
        reason: 'Mission Rescue scenarios model Mars surface rover emergencies. Select Opportunity or Spirit.',
        recommendedCraftId: 'opportunity',
      },
      design: {
        reason: 'Design Studio currently supports Mars rover and lander configurations. Select Opportunity, Spirit, or InSight.',
        recommendedCraftId: 'opportunity',
      },
    },
    orbitProfile: {
      supported: true,
      defaultBody: 'earth',
      defaultAltitudeKm: 20200,
      isEducationalRepresentation: true,
    },
    designProfile: {
      supported: false,
      designType: 'none',
      supportedCategories: [],
      assemblyNote: 'Voyager RTG bus is not configurable in Design Studio.',
    },
  },
  'dsn-70m-dish': {
    id: 'dsn-70m-dish',
    hardwareType: 'ground-station',
    typeLabel: 'Deep Space Ground Antenna',
    supportedModes: ['saved'],
    incompatibilityReasons: {
      energy: {
        reason: 'DSN 70m Dish is an Earth-based ground station powered by the terrestrial grid. Select Opportunity, Spirit, InSight, or ISS for spacecraft energy experiments.',
        recommendedCraftId: 'opportunity',
      },
      rescue: {
        reason: 'Mission Rescue scenarios model Mars surface rover emergencies. Select Opportunity or Spirit.',
        recommendedCraftId: 'opportunity',
      },
      orbit: {
        reason: 'DSN 70m Dish is a ground-based radio antenna, not an orbiting spacecraft. Select ISS, Aqua, or Kepler.',
        recommendedCraftId: 'iss',
      },
      design: {
        reason: 'Design Studio currently supports Mars rover and lander configurations. Select Opportunity, Spirit, or InSight.',
        recommendedCraftId: 'opportunity',
      },
    },
    designProfile: {
      supported: false,
      designType: 'none',
      supportedCategories: [],
      assemblyNote: 'Ground station antenna is not configurable in Design Studio.',
    },
  },
};

export function getHardwareProfile(craftId: string): HardwareProfile {
  return HARDWARE_PROFILES[craftId] ?? HARDWARE_PROFILES.opportunity;
}

