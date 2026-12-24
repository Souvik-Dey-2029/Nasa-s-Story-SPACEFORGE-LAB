export interface HardwareItem {
  id: string;
  name: string;
  mission: string;
  category: 'Mars' | 'Moon' | 'Orbital' | 'Deep Space';
  year: number;
  organization: string;
  description: string;
  attribution: string;
  specs: { label: string; value: string }[];
  relatedChallengeId?: string;
  modelFile?: string;
}

export const HARDWARE_THUMBNAILS: Record<HardwareItem['category'], any> = {
  Mars: require('../assets/images/mars_rover_landscape.jpg'),
  Moon: require('../assets/images/lunar_lander.jpg'),
  Orbital: require('../assets/images/orbital_diagram.jpg'),
  'Deep Space': require('../assets/images/communications_satellite.jpg'),
};

export function getHardwareThumbnail(item: HardwareItem) {
  if (item.id === 'curiosity') return require('../assets/images/curiosity_style_rover.jpg');
  if (item.id === 'hubble') return require('../assets/images/space_telescope.jpg');
  return HARDWARE_THUMBNAILS[item.category];
}

export const HARDWARE_CATALOG: HardwareItem[] = [
  {
    id: 'opportunity',
    name: 'Mars Exploration Rover — Opportunity',
    mission: 'MER-B',
    category: 'Mars',
    year: 2003,
    organization: 'NASA / JPL',
    description:
      'Designed for a 90-sol primary mission, Opportunity operated on Meridiani Planum for over 14 years until a global dust storm in 2018.',
    attribution: 'Sourced from NASA 3D Resources. NASA does not endorse SPACEFORGE.',
    specs: [
      { label: 'Destination', value: 'Meridiani Planum, Mars' },
      { label: 'Mobility', value: '6-wheel Rocker-Bogie' },
      { label: 'Power', value: 'Triple-junction GaAs Solar Arrays' },
    ],
    relatedChallengeId: 'dust-storm',
    modelFile: 'opportunity.glb',
  },
  {
    id: 'spirit',
    name: 'Mars Exploration Rover — Spirit',
    mission: 'MER-A',
    category: 'Mars',
    year: 2003,
    organization: 'NASA / JPL',
    description:
      'Twin to Opportunity, Spirit explored Gusev Crater and Columbia Hills on Mars, operating until 2010.',
    attribution: 'Sourced from NASA 3D Resources. NASA does not endorse SPACEFORGE.',
    specs: [
      { label: 'Destination', value: 'Gusev Crater, Mars' },
      { label: 'Comms', value: 'High-Gain X-band Antenna' },
    ],
    relatedChallengeId: 'slope-climb',
    modelFile: 'spirit.glb',
  },
  {
    id: 'curiosity',
    name: 'Mars Science Laboratory — Curiosity',
    mission: 'MSL',
    category: 'Mars',
    year: 2011,
    organization: 'NASA / JPL',
    description:
      'Nuclear-powered Mars rover investigating Gale Crater habitability and Martian climate history.',
    attribution: 'Sourced from NASA 3D Resources. NASA does not endorse SPACEFORGE.',
    specs: [
      { label: 'Destination', value: 'Gale Crater, Mars' },
      { label: 'Power', value: 'MMRTG (Plutonium-238)' },
    ],
  },
  {
    id: 'pathfinder',
    name: 'Mars Pathfinder & Sojourner',
    mission: 'Mars Pathfinder',
    category: 'Mars',
    year: 1996,
    organization: 'NASA / JPL',
    description:
      'Demonstrated airbag-cushioned landing and deployed Sojourner, the first wheeled rover to operate on Mars.',
    attribution: 'Sourced from NASA 3D Resources. NASA does not endorse SPACEFORGE.',
    specs: [
      { label: 'Destination', value: 'Ares Vallis, Mars' },
      { label: 'Landing', value: 'Airbag-cushioned' },
    ],
    modelFile: 'pathfinder_airbags.glb',
  },
  {
    id: 'insight',
    name: 'InSight Mars Lander',
    mission: 'InSight',
    category: 'Mars',
    year: 2018,
    organization: 'NASA / JPL',
    description:
      'Stationary geophysical lander that measured Martian seismic activity and interior heat flow.',
    attribution: 'Sourced from NASA 3D Resources. NASA does not endorse SPACEFORGE.',
    specs: [
      { label: 'Destination', value: 'Elysium Planitia, Mars' },
      { label: 'Payload', value: 'SEIS Seismometer & HP3' },
    ],
    modelFile: 'insight.glb',
  },
  {
    id: 'lunar-module',
    name: 'Apollo Lunar Module (Eagle)',
    mission: 'Apollo 11',
    category: 'Moon',
    year: 1969,
    organization: 'NASA / Grumman',
    description:
      'Two-stage crewed lander that carried astronauts to the lunar surface in Mare Tranquillitatis and returned them to lunar orbit.',
    attribution: 'Sourced from NASA 3D Resources. NASA does not endorse SPACEFORGE.',
    specs: [
      { label: 'Destination', value: 'Mare Tranquillitatis, Moon' },
      { label: 'Stages', value: 'Descent & Ascent' },
    ],
    modelFile: 'lunar-module.glb',
  },
  {
    id: 'apollo-csm',
    name: 'Apollo Command & Service Module',
    mission: 'Apollo Program',
    category: 'Moon',
    year: 1968,
    organization: 'NASA / North American Aviation',
    description:
      'Crewed spacecraft that transported astronauts between Earth orbit and lunar orbit.',
    attribution: 'Sourced from NASA 3D Resources. NASA does not endorse SPACEFORGE.',
    specs: [
      { label: 'Role', value: 'Crew habitat & lunar orbit return' },
      { label: 'Power', value: 'Hydrogen-Oxygen Fuel Cells' },
    ],
    modelFile: 'apollo-soyuz.glb',
  },
  {
    id: 'iss',
    name: 'International Space Station',
    mission: 'ISS Program',
    category: 'Orbital',
    year: 1998,
    organization: 'NASA / Roscosmos / ESA / JAXA / CSA',
    description:
      'Modular orbital research laboratory operating in Low Earth Orbit at approximately 400 km altitude.',
    attribution: 'Sourced from NASA 3D Resources. NASA does not endorse SPACEFORGE.',
    specs: [
      { label: 'Orbit', value: 'Low Earth Orbit (~400 km)' },
      { label: 'Power', value: 'Solar Array Wings' },
    ],
    modelFile: 'iss.glb',
  },
  {
    id: 'hubble',
    name: 'Hubble Space Telescope',
    mission: 'HST',
    category: 'Orbital',
    year: 1990,
    organization: 'NASA / ESA',
    description:
      'Space-based optical observatory in Low Earth Orbit, serviced by Space Shuttle crews.',
    attribution: 'Sourced from NASA 3D Resources. NASA does not endorse SPACEFORGE.',
    specs: [
      { label: 'Orbit', value: 'Low Earth Orbit (~540 km)' },
      { label: 'Aperture', value: '2.4 m Primary Mirror' },
    ],
  },
  {
    id: 'voyager',
    name: 'Voyager 1 / 2',
    mission: 'Voyager Interstellar Mission',
    category: 'Deep Space',
    year: 1977,
    organization: 'NASA / JPL',
    description:
      'Outer-planet and interstellar probes powered by radioisotope thermoelectric generators (RTGs).',
    attribution: 'Sourced from NASA 3D Resources. NASA does not endorse SPACEFORGE.',
    specs: [
      { label: 'Power', value: 'MHW-RTG' },
      { label: 'Comms', value: '3.7 m High-Gain Dish' },
    ],
    modelFile: 'voyager.glb',
  },
  {
    id: 'kepler',
    name: 'Kepler Space Telescope',
    mission: 'Discovery 10',
    category: 'Deep Space',
    year: 2009,
    organization: 'NASA / Ames',
    description:
      'Earth-trailing heliocentric exoplanet hunter that surveyed over 530,000 stars using a 0.95m Schmidt photometer.',
    attribution: 'Sourced from NASA 3D Resources. NASA does not endorse SPACEFORGE.',
    specs: [
      { label: 'Orbit', value: 'Earth-trailing Heliocentric' },
      { label: 'Aperture', value: '0.95m Schmidt Telescope' },
      { label: 'Power', value: '1,100W Solar Array' },
    ],
    modelFile: 'kepler.glb',
  },
  {
    id: 'aqua',
    name: 'Aqua Earth Observing Satellite',
    mission: 'EOS PM-1',
    category: 'Orbital',
    year: 2002,
    organization: 'NASA / GSFC',
    description:
      'Sun-synchronous polar-orbiting spacecraft studying Earth’s water cycle, precipitation, and atmospheric temperature.',
    attribution: 'Sourced from NASA 3D Resources. NASA does not endorse SPACEFORGE.',
    specs: [
      { label: 'Orbit', value: '705 km Sun-Synchronous LEO' },
      { label: 'Instruments', value: 'AIRS, AMSU, CERES, MODIS' },
    ],
    modelFile: 'aqua.glb',
  },
  {
    id: 'dsn-70m-dish',
    name: 'Deep Space Network 70m Dish',
    mission: 'DSN-70',
    category: 'Deep Space',
    year: 1966,
    organization: 'NASA / JPL',
    description:
      '70-meter parabolic Cassegrain antenna providing high-gain S/X/Ka-band telemetry and command links to deep-space missions.',
    attribution: 'Sourced from NASA 3D Resources. NASA does not endorse SPACEFORGE.',
    specs: [
      { label: 'Diameter', value: '70 meters' },
      { label: 'Bands', value: 'S, X, Ka-band' },
    ],
    modelFile: 'dsn-70m-dish.glb',
  },
  {
    id: 'cassini',
    name: 'Cassini-Huygens',
    mission: 'Cassini',
    category: 'Deep Space',
    year: 1997,
    organization: 'NASA / ESA / ASI',
    description:
      'Orbiter that studied Saturn, its rings, and its moons for 13 years after deploying the Huygens Titan lander.',
    attribution: 'Sourced from NASA 3D Resources. NASA does not endorse SPACEFORGE.',
    specs: [
      { label: 'Destination', value: 'Saturn System' },
      { label: 'Power', value: '3x RTG' },
    ],
  },
  {
    id: 'juno',
    name: 'Juno Jupiter Orbiter',
    mission: 'Juno',
    category: 'Deep Space',
    year: 2011,
    organization: 'NASA / JPL',
    description:
      'Solar-powered polar orbiter studying Jupiter’s composition, gravity field, and magnetosphere.',
    attribution: 'Sourced from NASA 3D Resources. NASA does not endorse SPACEFORGE.',
    specs: [
      { label: 'Destination', value: 'Jupiter Polar Orbit' },
      { label: 'Power', value: '3x 9 m Solar Array Wings' },
    ],
  },
];
