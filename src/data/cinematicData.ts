/**
 * A Tale of NASA's Forgotten Legacy
 * Centralized, Data-Driven Story, Machine, Carousel & Timeline Configuration
 * Grounded in verified NASA historical mission records.
 */

export interface TechnicalStoryPoint {
  id: string;
  stepNumber: string; // "01", "02", "03", "04"
  title: string;
  badge: string; // e.g. "OPTICAL PHYSICS", "THERMAL RESISTANCE", "MOBILITY SYSTEM"
  explanation: string;
  scienceImpact: string;
  cameraPositionOffset: [number, number, number];
  cameraTargetOffset: [number, number, number];
  hotspotPosition: [number, number, number]; // 3D coordinate on the machine
}

export interface CinematicEndingDef {
  badge: string;
  title: string;
  passage: string;
  stats: { label: string; value: string }[];
}

export interface MachineDef {
  id: string;
  name: string;
  shortName: string;
  designation: string;
  planet: 'moon' | 'mars' | 'interstellar';
  landingSite: string;
  coordinates: {
    lat: number;
    lon: number;
    formatted: string;
  } | null;
  launchDate: string;
  landingDate: string;
  missionDuration: string;
  status: 'still-working' | 'retired';
  statusLabel: string;
  summary: string;
  scientificObjective: string;
  introPassage: string;
  expenditure?: string;
  modelKind: 'retroreflector' | 'lrv' | 'surveyor' | 'sojourner' | 'opportunity' | 'insight' | 'voyager' | 'kepler';
  modelPath: string | null;
  baseCameraDistance: number;
  points: [TechnicalStoryPoint, TechnicalStoryPoint, TechnicalStoryPoint, TechnicalStoryPoint];
  ending: CinematicEndingDef;
  historicalTrivia: string;
  unansweredQuestion: string;
}

export interface PlanetaryLocation {
  id: string;
  name: string;
  machineId: string;
  machineName: string;
  planet: 'moon' | 'mars';
  lat: number;
  lon: number;
  formattedCoords: string;
  brief: string;
}

/** Exact Apollo 11 Lunar Module Landing Site (Mare Tranquillitatis) */
export const APOLLO_11_LM_SITE = {
  lat: 0.67416,
  lon: 23.47314,
  formattedCoords: '0.67416° N, 23.47314° E',
};

/** Exact Apollo 15 Lunar Module Landing Site & Rover Deployment Area (Mare Imbrium / Apennine Mountains) */
export const APOLLO_15_LRV_SITE = {
  lat: 26.13239,
  lon: 3.63330,
  formattedCoords: '26.13239° N, 3.63330° E',
  region: 'Mare Imbrium, at the foot of the Apennine Mountains',
};

/** Exact Surveyor 3 Lunar Landing Site (Southeastern region of Oceanus Procellarum) */
export const SURVEYOR_3_SITE = {
  lat: -3.00,
  lon: -23.41,
  formattedCoords: '3° S, 23.41° W',
  region: 'Southeastern region of Oceanus Procellarum',
};

/** Verified Planetary Coordinates & Landing Locations */
export const MOON_LOCATIONS: PlanetaryLocation[] = [
  {
    id: 'tranquility-base',
    name: 'Tranquility Base (Mare Tranquillitatis)',
    machineId: 'apollo-11-retroreflector',
    machineName: 'Apollo 11 Retroreflector',
    planet: 'moon',
    lat: 0.67345,
    lon: 23.47307,
    formattedCoords: '0.67345° N, 23.47307° E',
    brief: 'First human lunar landing site where Neil Armstrong and Buzz Aldrin set down the passive laser ranging retroreflector.'
  },
  {
    id: 'hadley-apennine',
    name: 'Mare Imbrium (Hadley–Apennine)',
    machineId: 'apollo-lunar-roving-vehicle',
    machineName: 'Apollo 15 Lunar Roving Vehicle',
    planet: 'moon',
    lat: 26.13239,
    lon: 3.63330,
    formattedCoords: '26.13239° N, 3.63330° E',
    brief: 'Apollo 15 landing site at the foot of the Apennine Mountains where LRV-001 was deployed on 31 July 1971.'
  },
  {
    id: 'ocean-of-storms',
    name: 'Ocean of Storms (Oceanus Procellarum)',
    machineId: 'surveyor-3',
    machineName: 'Surveyor 3',
    planet: 'moon',
    lat: -3.00,
    lon: -23.41,
    formattedCoords: '3° S, 23.41° W',
    brief: 'Landed on 20 April 1967 in southeastern Oceanus Procellarum. Proved lunar soil bearing strength for Apollo with robotic surface sampler and TV survey.'
  }
];

export const GUSEV_CRATER_SITE = {
  lat: -14.5684,
  lon: 175.4726,
  formatted: '14.5684° S, 175.4726° E',
};

export const MERIDIANI_PLANUM_SITE = {
  lat: -1.9483,
  lon: -5.5258,
  formatted: '1.9483° S, 5.5258° W',
};

export const MARS_LOCATIONS: PlanetaryLocation[] = [
  {
    id: 'ares-vallis',
    name: 'Ares Vallis (Chryse Planitia)',
    machineId: 'sojourner',
    machineName: 'Sojourner Rover',
    planet: 'mars',
    lat: 19.33,
    lon: -33.55,
    formattedCoords: '19.33° N, 33.55° W',
    brief: 'An ancient Martian outflow flood channel where the first mobile planetary rover rolled onto the red surface in July 1997.'
  },
  {
    id: 'gusev-crater',
    name: 'Gusev Crater',
    machineId: 'spirit',
    machineName: 'Spirit Rover (MER-A)',
    planet: 'mars',
    lat: -14.5684,
    lon: 175.4726,
    formattedCoords: '14.5684° S, 175.4726° E',
    brief: 'A gigantic 166-km ancient impact crater suspected of once holding a paleolake, explored by Spirit.'
  },
  {
    id: 'meridiani-planum',
    name: 'Meridiani Planum',
    machineId: 'opportunity',
    machineName: 'Opportunity Rover (MER-B)',
    planet: 'mars',
    lat: -1.9483,
    lon: -5.5258,
    formattedCoords: '1.9483° S, 5.5258° W',
    brief: 'An expansive sulfate and hematite plain where Opportunity confirmed acidic liquid water once soaked the surface.'
  }
];

/** The 6 Primary Machines + Voyager Epilogue */
export const MACHINES: Record<string, MachineDef> = {
  'apollo-11-retroreflector': {
    id: 'apollo-11-retroreflector',
    name: 'Apollo 11 Laser Ranging Retroreflector',
    shortName: 'Laser Retroreflector',
    designation: 'EASEP / LRRR-11',
    planet: 'moon',
    landingSite: 'Tranquility Base',
    coordinates: { lat: 0.67345, lon: 23.47307, formatted: '0.67345° N, 23.47307° E' },
    launchDate: 'July 16, 1969',
    landingDate: 'July 20, 1969',
    missionDuration: 'Operational (55+ Years Active)',
    status: 'still-working',
    statusLabel: 'Active · Zero Power Required',
    summary: 'A 100-mirror silica reflector panel that has bounced laser pulses from Earth for over half a century without requiring a single battery or circuit.',
    scientificObjective: 'Measure Earth-Moon distance down to millimeter precision, verify gravitational laws, and calculate lunar orbital recession rate.',
    introPassage: 'On July 21, 1969, Buzz Aldrin deployed a modest 46-centimeter aluminium tray on the powdery dust of Tranquility Base. Containing no batteries, wires, or computers, it became the only Apollo scientific experiment that continues operating to this very day.',
    expenditure: '$1.5 Million (1969 USD)',
    modelKind: 'retroreflector',
    modelPath: null,
    baseCameraDistance: 3.6,
    points: [
      {
        id: 'cubes',
        stepNumber: '01',
        title: '100-Corner-Cube Silica Matrix',
        badge: 'OPTICAL PHYSICS',
        explanation: 'One hundred fused silica corner cubes, each 3.8 cm in diameter, engineered with total internal reflection to bounce light back precisely parallel to its arrival angle.',
        scienceImpact: 'Reflects laser pulses fired from Earth observatories, timing round-trip flight down to picoseconds.',
        cameraPositionOffset: [0.1, 0.45, 0.8],
        cameraTargetOffset: [-0.05, 0.05, 0.15],
        hotspotPosition: [0.0, 0.2, 0.1]
      },
      {
        id: 'frame',
        stepNumber: '02',
        title: 'Beryllium-Aluminium Thermal Shield',
        badge: 'THERMAL RESISTANCE',
        explanation: 'A deeply pocketed aerospace aluminium housing with sun-baffle hoods designed to isolate the optics from scorching solar heat and frigid lunar nights.',
        scienceImpact: 'Prevents thermal gradient expansion between lunar daytime (+120°C) and nighttime (-170°C).',
        cameraPositionOffset: [0.7, 0.25, 0.5],
        cameraTargetOffset: [0.4, 0.0, 0.1],
        hotspotPosition: [0.35, 0.05, 0.0]
      },
      {
        id: 'stand',
        stepNumber: '03',
        title: 'Sun Compass & Orientation Alignment Leg',
        badge: 'MECHANICAL ALIGNMENT',
        explanation: 'A manually adjustable rear support strut deployed by the crew using a sun shadow compass to tilt the mirror face toward Earth\'s mean libration center.',
        scienceImpact: 'Because the Moon is tidally locked to Earth, this one-time mechanical alignment never requires re-pointing.',
        cameraPositionOffset: [0.5, -0.15, -0.6],
        cameraTargetOffset: [0.35, -0.15, -0.3],
        hotspotPosition: [0.25, -0.2, -0.35]
      },
      {
        id: 'legacy',
        stepNumber: '04',
        title: 'Millimeter Orbital Recession Tracking',
        badge: 'ASTRONOMICAL RECORD',
        explanation: 'Over 55 years of continuous laser ranging proven that the Moon is steadily spiraling away from Earth at an exact rate of 3.8 centimeters per year.',
        scienceImpact: 'Validated Einstein\'s General Theory of Relativity and verified that the gravitational constant G is invariant over cosmological time.',
        cameraPositionOffset: [0.0, 0.65, 1.2],
        cameraTargetOffset: [0.0, 0.0, 0.0],
        hotspotPosition: [0.0, 0.1, 0.0]
      }
    ],
    ending: {
      badge: 'MISSION LOG ARCHIVED // APOLLO 11 EASEP',
      title: 'The Mirror That Never Sleeps',
      passage: 'Fifty-five years after the footprints at Tranquility Base were pressed into the grey regolith, laser pulses still strike this silica array tonight. Silent, unpowered, and timeless.',
      stats: [
        { label: 'Active Service', value: '55+ Years' },
        { label: 'Distance Precision', value: '±1 Millimeter' },
        { label: 'Orbital Recession', value: '3.8 cm / year' }
      ]
    },
    historicalTrivia: 'Lick Observatory in California caught the first returned laser photons on August 1, 1969, less than two weeks after landing.',
    unansweredQuestion: 'How many centuries will these passive prisms endure micro-meteorite impacts and cosmic ray sputtering?'
  },

  'apollo-lunar-roving-vehicle': {
    id: 'apollo-lunar-roving-vehicle',
    name: 'Apollo Lunar Roving Vehicle',
    shortName: 'Lunar Roving Vehicle',
    designation: 'LRV-001 (Apollo 15)',
    planet: 'moon',
    landingSite: 'Hadley–Apennine',
    coordinates: { lat: 26.1322, lon: 3.6339, formatted: '26.1322° N, 3.6339° E' },
    launchDate: 'July 26, 1971',
    landingDate: 'July 30, 1971',
    missionDuration: 'Stationed Permanently',
    status: 'retired',
    statusLabel: 'Parked in Hadley Highlands',
    summary: 'The electric car that transformed human lunar exploration, allowing astronauts to travel ten times farther across boulder fields and rilles than on foot.',
    scientificObjective: 'Provide surface mobility for 2 EVA astronauts, 490 kg of scientific gear, and retrieve 77 kg of pristine geological highland samples.',
    introPassage: 'Before the Lunar Roving Vehicle, Apollo astronauts were tethered to a walking radius of a few hundred meters. The LRV turned the Moon into an open wilderness, carrying crews over mountains, canyons, and ancient impact craters.',
    expenditure: '$38 Million (1971 USD)',
    modelKind: 'lrv',
    modelPath: null,
    baseCameraDistance: 4.4,
    points: [
      {
        id: 'wheels',
        stepNumber: '01',
        title: 'Woven Zinc-Mesh Tires & Chevron Cleats',
        badge: 'MOBILITY SYSTEM',
        explanation: 'Spun zinc-coated steel piano wire mesh with titanium chevron cleats, delivering exceptional traction across fine 1-micron regolith powder.',
        scienceImpact: 'Eliminated the risk of catastrophic pneumatic tire blowout in the hard lunar vacuum while conquering 25-degree highland slopes.',
        cameraPositionOffset: [1.3, -0.1, 1.1],
        cameraTargetOffset: [0.95, -0.3, 0.9],
        hotspotPosition: [0.95, -0.28, 0.9]
      },
      {
        id: 'motors',
        stepNumber: '02',
        title: 'Four Independent Harmonic Hub Motors',
        badge: 'DRIVETRAIN REDUNDANCY',
        explanation: 'Each wheel was powered by its own 0.25-horsepower DC series-wound electric motor coupled to an 80:1 harmonic drive reduction gearbox.',
        scienceImpact: 'Delivered true 4-wheel drive and double-Ackermann steering, allowing a 3-meter turning radius and total redundancy if any motor failed.',
        cameraPositionOffset: [1.1, -0.2, -0.6],
        cameraTargetOffset: [0.85, -0.3, -0.5],
        hotspotPosition: [0.85, -0.25, -0.5]
      },
      {
        id: 'power',
        stepNumber: '03',
        title: '36V Non-Rechargeable Silver-Zinc Cells',
        badge: 'ENERGY ARCHITECTURE',
        explanation: 'Two 36-volt silver-zinc battery packs in the forward chassis provided 121 amp-hours under thermal dust blankets, powering drives and gyros.',
        scienceImpact: 'Supplied uninterrupted electrical power across all three traverses without requiring solar panels or recharge cycles.',
        cameraPositionOffset: [0.9, 0.5, 0.2],
        cameraTargetOffset: [0.75, 0.15, -0.05],
        hotspotPosition: [0.7, 0.12, 0.0]
      },
      {
        id: 'comm',
        stepNumber: '04',
        title: 'High-Gain Dish & Remote Color TV',
        badge: 'TELEVISION TELEMETRY',
        explanation: 'A high-gain parabolic umbrella mesh antenna paired with an RCA color camera remotely controlled from Mission Control in Houston.',
        scienceImpact: 'Captured the first live broadcast of the Apollo 15 ascent stage blasting off the lunar surface back toward orbit.',
        cameraPositionOffset: [0.95, 1.1, 0.6],
        cameraTargetOffset: [0.9, 0.75, 0.3],
        hotspotPosition: [0.88, 0.78, 0.32]
      }
    ],
    ending: {
      badge: 'MISSION LOG ARCHIVED // APOLLO 15 LRV-001',
      title: 'The Grand Tour Car of Hadley',
      passage: 'Left parked 90 meters from the descent stage so its camera could film the astronauts departure, LRV-001 stands silent against the backdrop of Mount Hadley.',
      stats: [
        { label: 'Total Distance', value: '27.8 km' },
        { label: 'Samples Recovered', value: '77 kg' },
        { label: 'Top Speed', value: '18.0 km/h' }
      ]
    },
    historicalTrivia: 'On Apollo 17, when a fender cracked from a hammer impact, astronauts taped together paper maps and clamps to stop regolith dust rain.',
    unansweredQuestion: 'When humanity returns, will the rubberized seals and steel wire mesh have withstood fifty years of extreme solar radiation?'
  },

  'surveyor-3': {
    id: 'surveyor-3',
    name: 'Surveyor 3 Lander',
    shortName: 'Surveyor 3',
    designation: 'Surveyor-C',
    planet: 'moon',
    landingSite: 'Ocean of Storms',
    coordinates: { lat: -3.0163, lon: -23.4180, formatted: '3.0163° S, 23.4180° W' },
    launchDate: 'April 17, 1967',
    landingDate: 'April 20, 1967',
    missionDuration: 'Active 8 Months · Retrieved 1969',
    status: 'retired',
    statusLabel: 'Historic Lunar Artifact',
    summary: 'The robotic scout that dug the first trenches in lunar soil to prove human boots and landers would not sink, later visited and retrieved by Apollo 12.',
    scientificObjective: 'Verify lunar regolith load-bearing capacity, examine surface texture, and return multi-spectral panoramic television frames.',
    introPassage: 'In 1967, scientists feared the Moon was covered in a fathomless ocean of quicksand-like dust that would swallow any spacecraft whole. Surveyor 3 was sent alone into the Ocean of Storms to touch the soil first.',
    expenditure: '$40 Million (1967 USD)',
    modelKind: 'surveyor',
    modelPath: null,
    baseCameraDistance: 5.4,
    points: [
      {
        id: 'sampler',
        stepNumber: '01',
        title: 'Electric Pantograph Soil Sampler',
        badge: 'MECHANICAL EXCAVATION',
        explanation: 'An articulated pantograph arm with a motorized scoop bucket capable of scraping, trenching, and bearing-pressure testing.',
        scienceImpact: 'Dug trenches up to 18 cm deep, empirically proving lunar soil had bearing strength equivalent to damp terrestrial clay.',
        cameraPositionOffset: [1.1, -0.1, 0.8],
        cameraTargetOffset: [0.72, -0.3, 0.55],
        hotspotPosition: [0.75, -0.28, 0.52]
      },
      {
        id: 'camera',
        stepNumber: '02',
        title: 'Steerable Vidicon Television Camera',
        badge: 'OPTICAL RECONNAISSANCE',
        explanation: 'A 600-line resolution camera with rotating optical color filters and a motorized 360-degree azimuth mirror.',
        scienceImpact: 'Returned 6,315 television pictures proving surface visibility and terrain roughness were safe for human landings.',
        cameraPositionOffset: [0.1, 1.3, -0.1],
        cameraTargetOffset: [0.0, 0.95, -0.3],
        hotspotPosition: [0.0, 0.92, -0.3]
      },
      {
        id: 'legs',
        stepNumber: '03',
        title: 'Hydraulic Struts & Honeycomb Pads',
        badge: 'LANDING IMPACT ABSORPTION',
        explanation: 'Three tubular aluminium landing legs equipped with hydraulic shock absorbers and crushable aluminium honeycomb landing pads.',
        scienceImpact: 'Safely cushioned three successive bounces down a 10-degree crater slope when retro-rockets fired longer than planned.',
        cameraPositionOffset: [1.0, -0.5, 0.7],
        cameraTargetOffset: [0.75, -0.65, 0.45],
        hotspotPosition: [0.72, -0.6, 0.48]
      },
      {
        id: 'rendezvous',
        stepNumber: '04',
        title: 'Apollo 12 Historic Astronaut Rendezvous',
        badge: 'ARCHAEOLOGICAL SALVAGE',
        explanation: 'In November 1969, Apollo 12 astronauts Pete Conrad and Alan Bean landed within walking distance and inspected the robotic craft.',
        scienceImpact: 'Retrieved the TV camera and soil scoop to bring back to Earth, conducting humanity\'s first interplanetary material aging study.',
        cameraPositionOffset: [0.0, 0.5, 1.8],
        cameraTargetOffset: [0.0, 0.0, 0.0],
        hotspotPosition: [0.1, 0.2, 0.1]
      }
    ],
    ending: {
      badge: 'MISSION LOG ARCHIVED // SURVEYOR 3',
      title: 'The Scout Visited by Men',
      passage: 'Resting quietly inside a gentle crater, Surveyor 3 achieved what no other unmanned probe has ever witnessed: the gloved touch of human hands two and a half years after it ceased talking.',
      stats: [
        { label: 'Photos Returned', value: '6,315 Frames' },
        { label: 'Trenches Dug', value: '4 Excavations' },
        { label: 'Recovered Parts', value: '10 kg of Hardware' }
      ]
    },
    historicalTrivia: 'Apollo 12 astronauts Pete Conrad and Alan Bean walked over to Surveyor 3 in November 1969 and detached its camera to bring back to Earth.',
    unansweredQuestion: 'How will hardware left on celestial bodies endure centuries of cosmic radiation, extreme thermal cycles, and solar wind erosion?'
  },

  'sojourner': {
    id: 'sojourner',
    name: 'Sojourner Rover (Mars Pathfinder)',
    shortName: 'Sojourner Rover',
    designation: 'MESUR Pathfinder Microrover',
    planet: 'mars',
    landingSite: 'Ares Vallis',
    coordinates: { lat: 19.33, lon: -33.55, formatted: '19.33° N, 33.55° W' },
    launchDate: 'December 4, 1996',
    landingDate: 'July 4, 1997',
    missionDuration: '83 Sols (Planned for 7)',
    status: 'retired',
    statusLabel: 'Silent on Ares Vallis',
    summary: 'The microwave-sized trailblazer that proved a small, autonomous wheeled robot could land, drive, and conduct science on the Martian surface.',
    scientificObjective: 'Evaluate robotic mobility, autonomous obstacle negotiation, Martian soil mechanics, and rock elemental chemistry.',
    introPassage: 'On Independence Day 1997, a 10.6-kilogram rover the size of a microwave rolled down a fabric ramp onto Ares Vallis. Named after abolitionist Sojourner Truth, it opened the modern era of planetary rover exploration.',
    expenditure: '$25 Million (Rover Portion)',
    modelKind: 'sojourner',
    modelPath: null,
    baseCameraDistance: 3.2,
    points: [
      {
        id: 'apxs',
        stepNumber: '01',
        title: 'Alpha Particle X-Ray Spectrometer (APXS)',
        badge: 'ELEMENTAL SPECTROMETRY',
        explanation: 'A compact sensor head containing a Curium-244 radioactive source mounted on a rear deployable pantograph mechanism.',
        scienceImpact: 'Analyzed volcanic Martian rocks "Barnacle Bill" and "Yogi", proving the crust was silica-rich and had evolved volcanically.',
        cameraPositionOffset: [-0.65, 0.2, -0.3],
        cameraTargetOffset: [-0.42, 0.05, -0.1],
        hotspotPosition: [-0.4, 0.05, -0.1]
      },
      {
        id: 'suspension',
        stepNumber: '02',
        title: 'Rocker-Bogie Articulated Mobility System',
        badge: 'CHASSIS SUSPENSION',
        explanation: 'A six-wheel independent suspension with cleats and differential pivot, allowing the rover to climb rocks larger than its wheel diameter.',
        scienceImpact: 'Established the gold standard mobility architecture subsequently adopted for Spirit, Opportunity, Curiosity, and Perseverance.',
        cameraPositionOffset: [0.55, -0.1, 0.5],
        cameraTargetOffset: [0.3, -0.22, 0.25],
        hotspotPosition: [0.32, -0.2, 0.28]
      },
      {
        id: 'solar',
        stepNumber: '03',
        title: 'Gallium Arsenide Solar Flat Array',
        badge: 'ENERGY ARCHITECTURE',
        explanation: 'A 0.22-square-meter flat solar array of high-efficiency GaAs cells generating 16 peak watts under Martian sunlight.',
        scienceImpact: 'Supplied operational energy for microcomputer calculations, communications, and motorized actuators for nearly three months.',
        cameraPositionOffset: [0.05, 0.55, 0.3],
        cameraTargetOffset: [0.0, 0.22, 0.0],
        hotspotPosition: [0.0, 0.24, 0.0]
      },
      {
        id: 'navigation',
        stepNumber: '04',
        title: 'Laser Striper Hazard Autonomous Avoidance',
        badge: 'ROBOTIC AUTONOMY',
        explanation: 'Five infrared laser diodes projected light stripes onto the path ahead while forward stereo cameras measured ground deformations.',
        scienceImpact: 'Allowed Sojourner to detect boulders and drop-offs autonomously, navigating independently without real-time Earth steering.',
        cameraPositionOffset: [0.45, 0.25, 0.65],
        cameraTargetOffset: [0.2, 0.05, 0.3],
        hotspotPosition: [0.22, 0.05, 0.32]
      }
    ],
    ending: {
      badge: 'MISSION LOG ARCHIVED // SOJOURNER MARS PATHFINDER',
      title: 'The Great Trailblazer',
      passage: 'Planned for just seven days of survival, Sojourner endured 83 Sols until the Pathfinder base station battery failed. Somewhere in Ares Vallis, it still circles its mothership in silent vigil.',
      stats: [
        { label: 'Surface Sols', value: '83 Sols' },
        { label: 'Distance Driven', value: '100+ Meters' },
        { label: 'Spectra Gathered', value: '16 Chemical Analyses' }
      ]
    },
    historicalTrivia: 'Pathfinder arrived at Mars inside a cluster of giant airbags, bouncing 15 times up to 15 meters high across the rocky terrain.',
    unansweredQuestion: 'How small and agile can next-generation autonomous micro-probes become to explore caves and canyon cliff walls?'
  },

  'opportunity': {
    id: 'opportunity',
    name: 'Opportunity Rover (MER-B)',
    shortName: 'Opportunity Rover',
    designation: 'MER-B / Sol 5111',
    planet: 'mars',
    landingSite: 'Meridiani Planum',
    coordinates: { lat: -1.9483, lon: -5.5258, formatted: '1.9483° S, 5.5258° W' },
    launchDate: 'July 7, 2003',
    landingDate: 'January 25, 2004',
    missionDuration: '14 Years, 138 Days (5,111 Sols)',
    status: 'retired',
    statusLabel: 'Silent in Perseverance Valley',
    summary: 'Designed for a 90-sol sprint, this resilient geologist drove a marathon 45.16 kilometers across Mars, discovering indisputable proof of ancient water.',
    scientificObjective: 'Search for geological indicators of ancient wet environments, characterize mineralogy, and verify habitability.',
    introPassage: 'Opportunity dropped onto Mars in 2004 for a planned 90-day mission. Defying all expectations, the rover explored the red planet for nearly 15 years, journeying through craters, storms, and endurance trials to rewrite our understanding of water on Mars.',
    expenditure: '$400 Million (MER Program Share)',
    modelKind: 'opportunity',
    modelPath: 'models/opportunity.glb',
    baseCameraDistance: 4.8,
    points: [
      {
        id: 'pancam',
        stepNumber: '01',
        title: 'Pancam High-Resolution Stereoscopic Mast',
        badge: 'OPTICAL SURVEY',
        explanation: 'An elevated 1.5-meter periscope mast housing dual high-resolution multispectral stereo cameras matching human eye height.',
        scienceImpact: 'Provided scientists with thousands of 360-degree panoramic color landscapes of craters, dunes, and ancient sedimentary outcrops.',
        cameraPositionOffset: [0.65, 1.45, 0.4],
        cameraTargetOffset: [0.45, 1.15, 0.1],
        hotspotPosition: [0.45, 1.15, 0.1]
      },
      {
        id: 'arm',
        stepNumber: '02',
        title: 'Rock Abrasion Tool (RAT) & Instrument Arm',
        badge: 'GEOLOGICAL ANALYSIS',
        explanation: 'A 5-degree-of-freedom robotic arm carrying the Rock Abrasion Tool (RAT), microscopic imager, and Mössbauer spectrometer.',
        scienceImpact: 'Ground into Martian rocks to expose unweathered interiors, discovering hematite "blueberries" and gypsum veins formed in groundwater.',
        cameraPositionOffset: [1.25, 0.05, 0.65],
        cameraTargetOffset: [1.0, -0.15, 0.3],
        hotspotPosition: [0.95, -0.12, 0.3]
      },
      {
        id: 'wings',
        stepNumber: '03',
        title: 'Multi-Panel Triple-Junction Solar Wings',
        badge: 'DUST DEVIL SURVIVOR',
        explanation: 'Triple-winged solar panel layout generating 140 watts, miraculously kept alive for over 14 years by Martian dust-cleaning vortexes.',
        scienceImpact: 'Enabled the rover to survive dozens of brutal Martian winters and travel further than any wheeled vehicle on another planet.',
        cameraPositionOffset: [-0.7, 0.75, 1.1],
        cameraTargetOffset: [-0.4, 0.22, 0.6],
        hotspotPosition: [-0.4, 0.25, 0.55]
      },
      {
        id: 'storm',
        stepNumber: '04',
        title: 'Sol 5111 Planet-Encircling Dust Storm',
        badge: 'FINAL TRANSMISSION',
        explanation: 'In June 2018, a catastrophic global dust storm darkened the sky above Perseverance Valley, blocking solar rays and depleting batteries.',
        scienceImpact: 'Sent its historic final telemetry indicating critical low voltage. Over a thousand wake-up signals were transmitted from Earth before mission close.',
        cameraPositionOffset: [0.0, 0.9, 1.5],
        cameraTargetOffset: [0.0, 0.2, 0.0],
        hotspotPosition: [0.0, 0.4, 0.0]
      }
    ],
    ending: {
      badge: 'MISSION LOG ARCHIVED // MER-B OPPORTUNITY',
      title: 'The Marathon Runner of Mars',
      passage: 'Opportunity finished a full marathon on another world: 45.16 kilometers traversed over 5,111 Sols. Its final resting place in Perseverance Valley overlooks the ancient Endeavour Crater.',
      stats: [
        { label: 'Total Distance', value: '45.16 km' },
        { label: 'Mission Duration', value: '5,111 Sols (14.5 Yrs)' },
        { label: 'Raw Images Returned', value: '217,594 Photos' }
      ]
    },
    historicalTrivia: 'Opportunity sent its final transmission on Sol 5111 (June 10, 2018) as a planet-encircling dust storm blotted out the Martian sun.',
    unansweredQuestion: 'Did the ancient warm lakes and mineral springs of Meridiani Planum ever harbor early single-celled Martian microbes?'
  },

  'kepler': {
    id: 'kepler',
    name: 'Kepler Space Telescope',
    shortName: 'Kepler',
    designation: 'Discovery 10 / Kepler & K2',
    planet: 'interstellar',
    landingSite: 'Heliocentric Earth-Trailing Orbit',
    coordinates: null,
    launchDate: 'March 6, 2009',
    landingDate: 'March 6, 2009 (In Orbit)',
    missionDuration: '9 Years, 7 Months, 24 Days',
    status: 'retired',
    statusLabel: 'Silent in Heliocentric Orbit',
    summary: 'NASA\'s premier planet hunter, using an ultra-precise 0.95m Schmidt photometer to discover 2,600+ alien worlds by the transit method.',
    scientificObjective: 'Survey the Milky Way galaxy to determine how many planets exist in or near habitable zones around distant stars.',
    introPassage: 'It never landed on another world. Instead, it helped humanity discover thousands of them. Pointing into the stars of Cygnus and Lyra, Kepler watched for the subtle flickers of hidden worlds.',
    expenditure: '$692 Million',
    modelKind: 'kepler',
    modelPath: 'models/kepler.glb',
    baseCameraDistance: 5.2,
    points: [
      {
        id: 'aperture',
        stepNumber: '01',
        title: '0.95-Meter Telescope Aperture & Sunshade',
        badge: 'OPTICAL APERTURE',
        explanation: 'A specialized Schmidt telescope front aperture with an integrated sunshade and baffle ring that shielded the delicate optics from direct solar glare.',
        scienceImpact: 'Collected pristine stellar photons from over 150,000 target stars simultaneously in a 115-square-degree field of view.',
        cameraPositionOffset: [0.0, 1.2, 2.2],
        cameraTargetOffset: [0.0, 0.8, 0.5],
        hotspotPosition: [0.0, 0.85, 0.6]
      },
      {
        id: 'mirror',
        stepNumber: '02',
        title: '1.4-Meter Primary Collector Mirror',
        badge: 'PRIMARY OPTICS',
        explanation: 'An ultralightweight 1.4-meter honeycomb primary mirror positioned at the base of the photometer to gather and focus light onto the focal plane.',
        scienceImpact: 'Achieved extraordinary photometric precision, capable of detecting a 20-parts-per-million brightness dip when an Earth-size world transited its star.',
        cameraPositionOffset: [0.8, -0.6, -1.8],
        cameraTargetOffset: [0.0, -0.3, -0.8],
        hotspotPosition: [0.0, -0.35, -0.8]
      },
      {
        id: 'focal-plane',
        stepNumber: '03',
        title: '95-Megapixel CCD Photometer Array',
        badge: 'IMAGE SENSOR ARRAY',
        explanation: 'A curved mosaic of 42 charge-coupled devices (CCDs) that continuously registered minute brightness variations across 100,000+ stars every 30 minutes.',
        scienceImpact: 'Delivered the photometric data stream that enabled astronomers to discover 2,600+ confirmed exoplanets, including Earth-size worlds in habitable zones.',
        cameraPositionOffset: [0.0, 0.5, 0.8],
        cameraTargetOffset: [0.0, 0.2, 0.0],
        hotspotPosition: [0.0, 0.2, 0.0]
      },
      {
        id: 'pointing-k2',
        stepNumber: '04',
        title: 'Reaction Wheels & The K2 Solar Pressure Innovation',
        badge: 'SPACECRAFT STABILIZATION',
        explanation: 'After two of four reaction wheels failed in 2013, engineers utilized balanced solar radiation pressure as a virtual third reaction wheel.',
        scienceImpact: 'Resurrected the telescope for five additional years of K2 operations across 19 observation campaigns, cataloging more than 500,000 stars.',
        cameraPositionOffset: [-1.8, 0.3, 0.5],
        cameraTargetOffset: [-0.6, 0.0, 0.0],
        hotspotPosition: [-0.7, 0.0, 0.0]
      }
    ],
    ending: {
      badge: 'MISSION LOG ARCHIVED // KEPLER SPACE TELESCOPE',
      title: 'The Hunter of Distant Worlds',
      passage: 'On October 30, 2018, having exhausted its propellant after nine years in space, Kepler was officially retired. It drifts peacefully in Earth-trailing orbit around the Sun.',
      stats: [
        { label: 'Exoplanets Discovered', value: '2,662 Planets' },
        { label: 'Stars Surveyed', value: '530,506 Stars' },
        { label: 'K2 Campaigns Completed', value: '19 Campaigns' }
      ]
    },
    historicalTrivia: 'Kepler proved mathematically that there are more planets than stars in our galaxy, forever changing humanity\'s place in the cosmos.',
    unansweredQuestion: 'How many of Kepler\'s confirmed rocky habitable-zone exoplanets possess atmospheres capable of sustaining liquid oceans?'
  },

  'voyager-1': {
    id: 'voyager-1',
    name: 'Voyager 1 Interstellar Probe',
    shortName: 'Voyager 1',
    designation: 'Mariner Jupiter/Saturn 1977',
    planet: 'interstellar',
    landingSite: 'Interstellar Space (Outer Heliopause)',
    coordinates: null,
    launchDate: 'September 5, 1977',
    landingDate: 'August 25, 2012 (Entered Interstellar Space)',
    missionDuration: 'Active (49+ Years)',
    status: 'still-working',
    statusLabel: 'Cruising the Interstellar Void',
    summary: 'The farthest human-made object from Earth, traveling through the pristine interstellar medium beyond the boundary of the Suns magnetic bubble.',
    scientificObjective: 'Conduct close flyby surveys of Jupiter and Saturn, then measure the interstellar cosmic ray environment and magnetic fields.',
    introPassage: 'Launched in 1977, Voyager 1 crossed into interstellar space in August 2012. It carries the Golden Record—a time capsule of Earth—into the cosmic dark, over 24 billion kilometers from home.',
    modelKind: 'voyager',
    modelPath: 'models/voyager.glb',
    baseCameraDistance: 5.4,
    points: [
      {
        id: 'antenna',
        stepNumber: '01',
        title: '3.7-Meter High-Gain Cassegrain Dish',
        badge: 'DEEP-SPACE COMM',
        explanation: 'A parabolic composite antenna that continuously points toward Earth, transmitting data across 24 billion kilometers of space.',
        scienceImpact: 'Allows signals traveling at the speed of light to reach Earth over 22 hours later with a radio power of just 20 watts.',
        cameraPositionOffset: [-0.3, 1.1, -0.9],
        cameraTargetOffset: [-0.15, 0.55, -0.45],
        hotspotPosition: [-0.15, 0.55, -0.45]
      },
      {
        id: 'record',
        stepNumber: '02',
        title: 'The Golden Record (Earth\'s Time Capsule)',
        badge: 'CULTURAL TIME CAPSULE',
        explanation: 'A 12-inch gold-plated copper phonograph record containing 115 images, natural sounds, languages, and music of Earth.',
        scienceImpact: 'Serves as an interstellar cultural greeting card for any extraterrestrial civilization that might intercept the spacecraft in deep space.',
        cameraPositionOffset: [0.8, 0.15, 0.75],
        cameraTargetOffset: [0.42, 0.02, 0.45],
        hotspotPosition: [0.42, 0.02, 0.45]
      },
      {
        id: 'rtg',
        stepNumber: '03',
        title: 'Radioisotope Thermoelectric Generators (RTG)',
        badge: 'NUCLEAR POWER BOOM',
        explanation: 'Three plutonium-238 heat-decay power generators mounted on an extended boom far from sensitive science instruments.',
        scienceImpact: 'Has supplied continuous electrical power for over 49 years in the cold blackness where solar panels are completely useless.',
        cameraPositionOffset: [0.35, -0.1, 3.2],
        cameraTargetOffset: [0.15, -0.05, 2.4],
        hotspotPosition: [0.15, -0.05, 2.4]
      },
      {
        id: 'paleblue',
        stepNumber: '04',
        title: 'The Pale Blue Dot & Heliopause Crossing',
        badge: 'INTERSTELLAR FRONTIER',
        explanation: 'Crossed the heliopause in 2012, directly measuring Galactic Cosmic Rays uncontaminated by the solar wind.',
        scienceImpact: 'Humanity\'s first physical instrument operating inside the local interstellar medium between the stars.',
        cameraPositionOffset: [0.0, 0.5, 3.8],
        cameraTargetOffset: [0.0, 0.0, 0.0],
        hotspotPosition: [0.0, 0.0, 0.0]
      }
    ],
    ending: {
      badge: 'MISSION LOG PERPETUAL // VOYAGER 1',
      title: 'The Loneliest Messenger',
      passage: 'Traveling at 61,000 km/h toward the constellation Ophiuchus, Voyager 1 will outlive our civilizations, our sun, and our oceans.',
      stats: [
        { label: 'Distance from Earth', value: '24.3 Billion km' },
        { label: 'One-Way Light Time', value: '22.5 Hours' },
        { label: 'Flight Duration', value: '49+ Years' }
      ]
    },
    historicalTrivia: 'On February 14, 1990, Voyager 1 turned its camera back toward home from 6 billion km away to capture the iconic Pale Blue Dot photograph.',
    unansweredQuestion: 'Where will Voyager 1 wander in hundreds of thousands of years as it drifts endlessly across the spiral arms of the Milky Way?'
  }
};

/**
 * MASTER CONTINUOUS TIMELINE STAGES (0.0 to 1.0)
 * Paced for the 3D Carousel -> Full Exhibition -> Return to Carousel loop
 */
export const TIMELINE_STAGES = {
  // Sequence 01: Prologue & Astronaut Hero
  INTRO_START: 0.00,
  INTRO_END: 0.035,

  // Minimalist Cinematic Editorial Titles (Pure Black Screen)
  STAGE_CHAPTER_01_START: 0.035,
  STAGE_CHAPTER_01_PEAK: 0.048,
  STAGE_CHAPTER_01_END: 0.062,

  STAGE_MOON_TITLE_START: 0.065,
  STAGE_MOON_TITLE_PEAK: 0.078,
  STAGE_MOON_TITLE_END: 0.092,

  // Sequence 02: 3D Moon Reveal, Scene 1 Welcome & Alternating Narration, and Landing Sites
  MOON_CHAPTER_START: 0.094,

  // Welcome to the Moon (Upper Left)
  MOON_WELCOME_START: 0.096,
  MOON_WELCOME_PEAK_START: 0.100,
  MOON_WELCOME_PEAK_END: 0.106,
  MOON_WELCOME_END: 0.110,

  // Narration 1 (Lower Right)
  // Somewhere across this silent world, machines sent from Earth still remain.
  MOON_NARRATION_1_START: 0.111,
  MOON_NARRATION_1_PEAK_START: 0.115,
  MOON_NARRATION_1_PEAK_END: 0.120,
  MOON_NARRATION_1_END: 0.123,

  // Narration 2 (Upper Left)
  // They came here to explore, to experiment, and to help humanity take its first steps beyond Earth.
  MOON_NARRATION_2_START: 0.124,
  MOON_NARRATION_2_PEAK_START: 0.128,
  MOON_NARRATION_2_PEAK_END: 0.133,
  MOON_NARRATION_2_END: 0.136,

  // Narration 3 (Lower Left)
  // Their journeys would test the unknown, uncover scientific secrets, and change what humanity understood about our nearest neighbour.
  MOON_NARRATION_3_START: 0.137,
  MOON_NARRATION_3_PEAK_START: 0.141,
  MOON_NARRATION_3_PEAK_END: 0.146,
  MOON_NARRATION_3_END: 0.149,

  // Narration 4 (Upper Right)
  // And even today, their silent presence reminds us of the extraordinary things we can achieve when we dare to explore.
  MOON_NARRATION_4_START: 0.150,
  MOON_NARRATION_4_PEAK_START: 0.154,
  MOON_NARRATION_4_PEAK_END: 0.159,
  MOON_NARRATION_4_END: 0.162,

  // Landing Site Reconnaissance
  MOON_CHAPTER_END: 0.162,

  // Sequence 02b: Apollo 11 Lunar Module Landing Site (Mare Tranquillitatis) Story Sequence
  APOLLO11_SITE_START: 0.164,

  // Stage 01: Lower Right
  // 20 July 1969. Humanity was about to take its first steps onto another world.
  APOLLO11_STAGE_1_START: 0.165,
  APOLLO11_STAGE_1_PEAK_START: 0.169,
  APOLLO11_STAGE_1_PEAK_END: 0.174,
  APOLLO11_STAGE_1_END: 0.177,

  // Stage 02: Upper Left
  // After separating from the spacecraft orbiting above, a small lunar vehicle began its descent towards the Sea of Tranquility.
  APOLLO11_STAGE_2_START: 0.178,
  APOLLO11_STAGE_2_PEAK_START: 0.182,
  APOLLO11_STAGE_2_PEAK_END: 0.187,
  APOLLO11_STAGE_2_END: 0.190,

  // Stage 03: Lower Left
  // At 20:17:40 UTC, it touched the lunar surface. Commander Neil Armstrong's words travelled across millions of kilometres, announcing that humanity had finally arrived.
  APOLLO11_STAGE_3_START: 0.191,
  APOLLO11_STAGE_3_PEAK_START: 0.195,
  APOLLO11_STAGE_3_PEAK_END: 0.200,
  APOLLO11_STAGE_3_END: 0.203,

  // Stage 04: Upper Right
  // Inside were Neil Armstrong and Buzz Aldrin. They would become the first two human beings to walk upon the Moon.
  APOLLO11_STAGE_4_START: 0.204,
  APOLLO11_STAGE_4_PEAK_START: 0.208,
  APOLLO11_STAGE_4_PEAK_END: 0.213,
  APOLLO11_STAGE_4_END: 0.216,

  // Stage 05: Lower Right
  // They stepped outside, collected lunar soil and rocks, photographed the unfamiliar landscape, and travelled approximately 250 metres across the surface.
  APOLLO11_STAGE_5_START: 0.217,
  APOLLO11_STAGE_5_PEAK_START: 0.221,
  APOLLO11_STAGE_5_PEAK_END: 0.226,
  APOLLO11_STAGE_5_END: 0.229,

  // Stage 06: Upper Left
  // Their visit lasted just 21 hours and 36 minutes. But before leaving, they deployed scientific instruments designed to continue studying the Moon long after their departure.
  APOLLO11_STAGE_6_START: 0.230,
  APOLLO11_STAGE_6_PEAK_START: 0.234,
  APOLLO11_STAGE_6_PEAK_END: 0.239,
  APOLLO11_STAGE_6_END: 0.242,

  // Stage 07: Lower Left
  // When the astronauts departed, the descent stage remained behind. Their ascent stage carried them back towards Michael Collins and the spacecraft waiting in lunar orbit.
  APOLLO11_STAGE_7_START: 0.243,
  APOLLO11_STAGE_7_PEAK_START: 0.247,
  APOLLO11_STAGE_7_PEAK_END: 0.252,
  APOLLO11_STAGE_7_END: 0.255,

  // Stage 08: Upper Right
  // The ascent stage was later jettisoned into lunar orbit. Its eventual fate is unknown, although it is believed to have crashed onto the Moon sometime within the following one to four months.
  APOLLO11_STAGE_8_START: 0.256,
  APOLLO11_STAGE_8_PEAK_START: 0.260,
  APOLLO11_STAGE_8_PEAK_END: 0.266,
  APOLLO11_STAGE_8_END: 0.270,

  APOLLO11_SITE_END: 0.272,

  // Sequence 02c: Cinematic Transition to Pure Black Screen (0.274 -> 0.298)
  EAGLE_TRANSITION_BLACK_START: 0.274,
  EAGLE_TRANSITION_BLACK_SOLID: 0.282,
  EAGLE_TRANSITION_BLACK_END: 0.298,

  // Sequence 02d: Apollo 11 Eagle — Lunar Landing Animation (0.298 -> 0.355)
  EAGLE_LANDING_START: 0.298,
  // Stage 01: Appearance — Lunar landscape emerges from darkness, Eagle appears high above horizon
  EAGLE_STAGE_1_START: 0.298,
  EAGLE_STAGE_1_END: 0.312,

  // Stage 02: Descent — Eagle descends towards lunar surface, engine exhaust illumination
  EAGLE_STAGE_2_START: 0.312,
  EAGLE_STAGE_2_END: 0.328,

  // Stage 03: Approach — Descent slows, landing legs clearly visible, restrained vacuum dust expands
  EAGLE_STAGE_3_START: 0.328,
  EAGLE_STAGE_3_END: 0.344,

  // Stage 04: Touchdown — Eagle settles gently on regolith, dust disperses, stationary
  EAGLE_STAGE_4_START: 0.344,
  EAGLE_STAGE_4_END: 0.355,

  EAGLE_LANDING_TOUCHDOWN: 0.355,
  EAGLE_LANDING_END: 0.355,

  // Sequence 02e: Apollo 11 Eagle — A Closer Look at History (Camera Orbit & 7 Narration Stages) (0.355 -> 0.462)
  EAGLE_ORBIT_START: 0.355,

  // Stage 01 — Lower Right
  EAGLE_ORBIT_STAGE_1_START: 0.357,
  EAGLE_ORBIT_STAGE_1_PEAK_START: 0.360,
  EAGLE_ORBIT_STAGE_1_PEAK_END: 0.368,
  EAGLE_ORBIT_STAGE_1_END: 0.371,

  // Stage 02 — Upper Left
  EAGLE_ORBIT_STAGE_2_START: 0.372,
  EAGLE_ORBIT_STAGE_2_PEAK_START: 0.375,
  EAGLE_ORBIT_STAGE_2_PEAK_END: 0.383,
  EAGLE_ORBIT_STAGE_2_END: 0.386,

  // Stage 03 — Lower Left
  EAGLE_ORBIT_STAGE_3_START: 0.387,
  EAGLE_ORBIT_STAGE_3_PEAK_START: 0.390,
  EAGLE_ORBIT_STAGE_3_PEAK_END: 0.398,
  EAGLE_ORBIT_STAGE_3_END: 0.401,

  // Stage 04 — Upper Right
  EAGLE_ORBIT_STAGE_4_START: 0.402,
  EAGLE_ORBIT_STAGE_4_PEAK_START: 0.405,
  EAGLE_ORBIT_STAGE_4_PEAK_END: 0.413,
  EAGLE_ORBIT_STAGE_4_END: 0.416,

  // Stage 05 — Lower Right
  EAGLE_ORBIT_STAGE_5_START: 0.417,
  EAGLE_ORBIT_STAGE_5_PEAK_START: 0.420,
  EAGLE_ORBIT_STAGE_5_PEAK_END: 0.428,
  EAGLE_ORBIT_STAGE_5_END: 0.431,

  // Stage 06 — Upper Left
  EAGLE_ORBIT_STAGE_6_START: 0.432,
  EAGLE_ORBIT_STAGE_6_PEAK_START: 0.435,
  EAGLE_ORBIT_STAGE_6_PEAK_END: 0.443,
  EAGLE_ORBIT_STAGE_6_END: 0.446,

  // Stage 07 — Lower Left
  EAGLE_ORBIT_STAGE_7_START: 0.447,
  EAGLE_ORBIT_STAGE_7_PEAK_START: 0.450,
  EAGLE_ORBIT_STAGE_7_PEAK_END: 0.457,
  EAGLE_ORBIT_STAGE_7_END: 0.460,

  EAGLE_ORBIT_END: 0.462,

  // Sequence 02f: Transition Back to the Moon (Fade Eagle scene to black -> Reveal original 3D Moon) (0.462 -> 0.560)
  EAGLE_EXIT_BLACK_START: 0.462,
  EAGLE_EXIT_BLACK_SOLID: 0.472,
  EAGLE_EXIT_BLACK_END: 0.485,

  // Original 3D Moon Revelation
  MOON_RETURN_START: 0.485,
  MOON_RETURN_FULL: 0.510,
  MOON_LOC_1: 0.871,
  MOON_LOC_2: 0.872,
  MOON_LOC_3: 0.873,

  // Moon Machine Carousel legacy keys preserved for type compatibility
  MOON_M1_CAROUSEL_START: 0.874,
  MOON_M1_SELECT_TRANSITION: 0.874,
  MOON_M1_INTRO: 0.874,
  MOON_M1_POINT_1: 0.874,
  MOON_M1_POINT_2: 0.874,
  MOON_M1_POINT_3: 0.874,
  MOON_M1_POINT_4: 0.874,
  MOON_M1_ENDING: 0.874,
  MOON_M1_RETURN_CAROUSEL: 0.874,

  MOON_M2_CAROUSEL_START: 0.874,
  MOON_M2_SELECT_TRANSITION: 0.874,
  MOON_M2_INTRO: 0.874,
  MOON_M2_POINT_1: 0.874,
  MOON_M2_POINT_2: 0.874,
  MOON_M2_POINT_3: 0.874,
  MOON_M2_POINT_4: 0.874,
  MOON_M2_ENDING: 0.874,
  MOON_M2_RETURN_CAROUSEL: 0.874,

  MOON_M3_CAROUSEL_START: 0.874,
  MOON_M3_SELECT_TRANSITION: 0.874,
  MOON_M3_INTRO: 0.874,
  MOON_M3_POINT_1: 0.874,
  MOON_M3_POINT_2: 0.874,
  MOON_M3_POINT_3: 0.874,
  MOON_M3_POINT_4: 0.874,
  MOON_M3_ENDING: 0.874,
  MOON_M3_RETURN_CAROUSEL: 0.874,

  // =========================================================================
  // SCENE: APOLLO 15 LUNAR ROVING VEHICLE (LRV)
  // =========================================================================
  // Phase 1: Discover the Rover's Location (Mare Imbrium, Apennines) (0.510 -> 0.612)
  APOLLO15_SITE_START: 0.510,
  APOLLO15_SITE_ZOOM_END: 0.535,

  // 4 Introductory Narration Stages (alternating diagonally between corners)
  APOLLO15_INTRO_1_START: 0.535,
  APOLLO15_INTRO_1_PEAK_START: 0.538,
  APOLLO15_INTRO_1_PEAK_END: 0.548,
  APOLLO15_INTRO_1_END: 0.552,

  APOLLO15_INTRO_2_START: 0.554,
  APOLLO15_INTRO_2_PEAK_START: 0.557,
  APOLLO15_INTRO_2_PEAK_END: 0.567,
  APOLLO15_INTRO_2_END: 0.570,

  APOLLO15_INTRO_3_START: 0.572,
  APOLLO15_INTRO_3_PEAK_START: 0.575,
  APOLLO15_INTRO_3_PEAK_END: 0.585,
  APOLLO15_INTRO_3_END: 0.588,

  APOLLO15_INTRO_4_START: 0.590,
  APOLLO15_INTRO_4_PEAK_START: 0.593,
  APOLLO15_INTRO_4_PEAK_END: 0.605,
  APOLLO15_INTRO_4_END: 0.610,

  APOLLO15_SITE_END: 0.612,

  // Phase 2: Cinematic Transition to Black (0.612 -> 0.635)
  LRV_TRANSITION_BLACK_START: 0.612,
  LRV_TRANSITION_BLACK_SOLID: 0.620,
  LRV_TRANSITION_BLACK_END: 0.635,

  // Phase 3: Lunar Rover Deployment Sequence (0.635 -> 0.700)
  LRV_DEPLOY_START: 0.635,
  LRV_DEPLOY_STAGE1_END: 0.655, // First appearance (compact/stowed position)
  LRV_DEPLOY_STAGE2_END: 0.680, // Deployment & unfolding
  LRV_DEPLOY_STAGE3_END: 0.700, // Ready for exploration
  LRV_DEPLOY_END: 0.700,

  // Phase 4 & 5: Camera Orbit Around the Rover + 9 Narration Stages (0.700 -> 0.835)
  LRV_ORBIT_START: 0.700,

  // Stage 01 — Lower Right
  LRV_ORBIT_STAGE_1_START: 0.702,
  LRV_ORBIT_STAGE_1_PEAK_START: 0.705,
  LRV_ORBIT_STAGE_1_PEAK_END: 0.712,
  LRV_ORBIT_STAGE_1_END: 0.715,

  // Stage 02 — Upper Left
  LRV_ORBIT_STAGE_2_START: 0.717,
  LRV_ORBIT_STAGE_2_PEAK_START: 0.720,
  LRV_ORBIT_STAGE_2_PEAK_END: 0.726,
  LRV_ORBIT_STAGE_2_END: 0.729,

  // Stage 03 — Lower Left
  LRV_ORBIT_STAGE_3_START: 0.731,
  LRV_ORBIT_STAGE_3_PEAK_START: 0.734,
  LRV_ORBIT_STAGE_3_PEAK_END: 0.740,
  LRV_ORBIT_STAGE_3_END: 0.743,

  // Stage 04 — Upper Right
  LRV_ORBIT_STAGE_4_START: 0.745,
  LRV_ORBIT_STAGE_4_PEAK_START: 0.748,
  LRV_ORBIT_STAGE_4_PEAK_END: 0.754,
  LRV_ORBIT_STAGE_4_END: 0.757,

  // Stage 05 — Lower Right
  LRV_ORBIT_STAGE_5_START: 0.759,
  LRV_ORBIT_STAGE_5_PEAK_START: 0.762,
  LRV_ORBIT_STAGE_5_PEAK_END: 0.768,
  LRV_ORBIT_STAGE_5_END: 0.771,

  // Stage 06 — Upper Left
  LRV_ORBIT_STAGE_6_START: 0.773,
  LRV_ORBIT_STAGE_6_PEAK_START: 0.776,
  LRV_ORBIT_STAGE_6_PEAK_END: 0.782,
  LRV_ORBIT_STAGE_6_END: 0.785,

  // Stage 07 — Lower Left
  LRV_ORBIT_STAGE_7_START: 0.787,
  LRV_ORBIT_STAGE_7_PEAK_START: 0.790,
  LRV_ORBIT_STAGE_7_PEAK_END: 0.796,
  LRV_ORBIT_STAGE_7_END: 0.799,

  // Stage 08 — Upper Right
  LRV_ORBIT_STAGE_8_START: 0.801,
  LRV_ORBIT_STAGE_8_PEAK_START: 0.804,
  LRV_ORBIT_STAGE_8_PEAK_END: 0.810,
  LRV_ORBIT_STAGE_8_END: 0.813,

  // Stage 09 — Lower Right
  LRV_ORBIT_STAGE_9_START: 0.815,
  LRV_ORBIT_STAGE_9_PEAK_START: 0.818,
  LRV_ORBIT_STAGE_9_PEAK_END: 0.825,
  LRV_ORBIT_STAGE_9_END: 0.828,

  LRV_ORBIT_END: 0.835,

  // Phase 7: Transition Back to the Original Moon (0.835 -> 0.875)
  LRV_EXIT_BLACK_START: 0.835,
  LRV_EXIT_BLACK_SOLID: 0.845,
  LRV_EXIT_BLACK_END: 0.858,

  MOON_RETURN_2_START: 0.858,
  MOON_RETURN_2_FULL: 0.870,

  // =========================================================================
  // SCENE: SURVEYOR 3 — THE LITTLE LANDER (0.870 -> 0.998)
  // =========================================================================
  // Phase 1: Journey to the Surveyor 3 Landing Site (Oceanus Procellarum) (0.870 -> 0.904)
  SURVEYOR3_SITE_START: 0.870,
  SURVEYOR3_SITE_ZOOM_END: 0.880,

  // 4 Introductory Narration Stages (alternating diagonally between corners)
  SURVEYOR3_INTRO_1_START: 0.874,
  SURVEYOR3_INTRO_1_PEAK_START: 0.876,
  SURVEYOR3_INTRO_1_PEAK_END: 0.880,
  SURVEYOR3_INTRO_1_END: 0.882,

  SURVEYOR3_INTRO_2_START: 0.882,
  SURVEYOR3_INTRO_2_PEAK_START: 0.884,
  SURVEYOR3_INTRO_2_PEAK_END: 0.887,
  SURVEYOR3_INTRO_2_END: 0.889,

  SURVEYOR3_INTRO_3_START: 0.889,
  SURVEYOR3_INTRO_3_PEAK_START: 0.891,
  SURVEYOR3_INTRO_3_PEAK_END: 0.894,
  SURVEYOR3_INTRO_3_END: 0.896,

  SURVEYOR3_INTRO_4_START: 0.896,
  SURVEYOR3_INTRO_4_PEAK_START: 0.898,
  SURVEYOR3_INTRO_4_PEAK_END: 0.901,
  SURVEYOR3_INTRO_4_END: 0.903,

  SURVEYOR3_SITE_END: 0.904,

  // Phase 2: Cinematic Transition to Pure Black Screen (0.904 -> 0.916)
  SURVEYOR3_TRANSITION_BLACK_START: 0.904,
  SURVEYOR3_TRANSITION_BLACK_SOLID: 0.909,
  SURVEYOR3_TRANSITION_BLACK_END: 0.916,

  // Phase 3: Surveyor 3 Landing Animation (The Defining Bouncing Landing) (0.916 -> 0.942)
  SURVEYOR3_LANDING_START: 0.916,
  SURVEYOR3_LANDING_STAGE1_END: 0.922, // Scroll Stage 01: Descent
  SURVEYOR3_LANDING_STAGE2_END: 0.928, // Scroll Stage 02: First Bounce (~10m)
  SURVEYOR3_LANDING_STAGE3_END: 0.935, // Scroll Stage 03: Second Bounce (~3m)
  SURVEYOR3_LANDING_STAGE4_END: 0.942, // Scroll Stage 04: Final Touchdown & Settle
  SURVEYOR3_LANDING_TOUCHDOWN: 0.942,
  SURVEYOR3_LANDING_END: 0.942,

  // Phase 4 & 5: Camera Orbit Around Surveyor 3 + 12 Narration Stages (0.942 -> 0.988)
  SURVEYOR3_ORBIT_START: 0.942,

  // 12 Narration Stages (alternating diagonally between corners)
  SURVEYOR3_ORBIT_STAGE_1_START: 0.942,
  SURVEYOR3_ORBIT_STAGE_1_PEAK_START: 0.943,
  SURVEYOR3_ORBIT_STAGE_1_PEAK_END: 0.945,
  SURVEYOR3_ORBIT_STAGE_1_END: 0.946,

  SURVEYOR3_ORBIT_STAGE_2_START: 0.946,
  SURVEYOR3_ORBIT_STAGE_2_PEAK_START: 0.947,
  SURVEYOR3_ORBIT_STAGE_2_PEAK_END: 0.949,
  SURVEYOR3_ORBIT_STAGE_2_END: 0.950,

  SURVEYOR3_ORBIT_STAGE_3_START: 0.950,
  SURVEYOR3_ORBIT_STAGE_3_PEAK_START: 0.951,
  SURVEYOR3_ORBIT_STAGE_3_PEAK_END: 0.953,
  SURVEYOR3_ORBIT_STAGE_3_END: 0.954,

  SURVEYOR3_ORBIT_STAGE_4_START: 0.954,
  SURVEYOR3_ORBIT_STAGE_4_PEAK_START: 0.955,
  SURVEYOR3_ORBIT_STAGE_4_PEAK_END: 0.957,
  SURVEYOR3_ORBIT_STAGE_4_END: 0.958,

  SURVEYOR3_ORBIT_STAGE_5_START: 0.958,
  SURVEYOR3_ORBIT_STAGE_5_PEAK_START: 0.959,
  SURVEYOR3_ORBIT_STAGE_5_PEAK_END: 0.961,
  SURVEYOR3_ORBIT_STAGE_5_END: 0.962,

  SURVEYOR3_ORBIT_STAGE_6_START: 0.962,
  SURVEYOR3_ORBIT_STAGE_6_PEAK_START: 0.963,
  SURVEYOR3_ORBIT_STAGE_6_PEAK_END: 0.965,
  SURVEYOR3_ORBIT_STAGE_6_END: 0.966,

  SURVEYOR3_ORBIT_STAGE_7_START: 0.966,
  SURVEYOR3_ORBIT_STAGE_7_PEAK_START: 0.967,
  SURVEYOR3_ORBIT_STAGE_7_PEAK_END: 0.969,
  SURVEYOR3_ORBIT_STAGE_7_END: 0.970,

  SURVEYOR3_ORBIT_STAGE_8_START: 0.970,
  SURVEYOR3_ORBIT_STAGE_8_PEAK_START: 0.971,
  SURVEYOR3_ORBIT_STAGE_8_PEAK_END: 0.973,
  SURVEYOR3_ORBIT_STAGE_8_END: 0.974,

  SURVEYOR3_ORBIT_STAGE_9_START: 0.974,
  SURVEYOR3_ORBIT_STAGE_9_PEAK_START: 0.975,
  SURVEYOR3_ORBIT_STAGE_9_PEAK_END: 0.977,
  SURVEYOR3_ORBIT_STAGE_9_END: 0.978,

  SURVEYOR3_ORBIT_STAGE_10_START: 0.978,
  SURVEYOR3_ORBIT_STAGE_10_PEAK_START: 0.979,
  SURVEYOR3_ORBIT_STAGE_10_PEAK_END: 0.980,
  SURVEYOR3_ORBIT_STAGE_10_END: 0.981,

  SURVEYOR3_ORBIT_STAGE_11_START: 0.981,
  SURVEYOR3_ORBIT_STAGE_11_PEAK_START: 0.982,
  SURVEYOR3_ORBIT_STAGE_11_PEAK_END: 0.983,
  SURVEYOR3_ORBIT_STAGE_11_END: 0.984,

  SURVEYOR3_ORBIT_STAGE_12_START: 0.984,
  SURVEYOR3_ORBIT_STAGE_12_PEAK_START: 0.985,
  SURVEYOR3_ORBIT_STAGE_12_PEAK_END: 0.987,
  SURVEYOR3_ORBIT_STAGE_12_END: 0.988,

  SURVEYOR3_ORBIT_END: 0.988,

  // Phase 7: Transition to Complete Black & Return to Original 3D Moon (0.988 -> 1.00)
  SURVEYOR3_EXIT_BLACK_START: 0.988,
  SURVEYOR3_EXIT_BLACK_SOLID: 0.992,
  SURVEYOR3_EXIT_BLACK_END: 0.995,

  MOON_RETURN_3_START: 0.995,
  MOON_RETURN_3_FULL: 0.998,
  MOON_GLOBE_START: 0.998,
  MOON_GLOBE_END: 1.005,

  // =========================================================================
  // CHAPTER TRANSITION: THE MOON TO MARS (1.005 -> 1.085)
  // =========================================================================
  // Stage 01: The Moon Recedes & CHAPTER 02 Title Card (1.005 -> 1.045)
  STAGE_MOON_RECEDE_START: 1.005,
  STAGE_CHAPTER_02_TITLE_START: 1.010,
  STAGE_CHAPTER_02_TITLE_PEAK_START: 1.016,
  STAGE_CHAPTER_02_TITLE_PEAK_END: 1.028,
  STAGE_CHAPTER_02_TITLE_END: 1.036,
  STAGE_MOON_RECEDE_END: 1.045,

  // Stage 02: Introducing Mars & THE MARS Title Card (1.038 -> 1.085)
  STAGE_MARS_EMERGE_START: 1.038,
  STAGE_THE_MARS_TITLE_START: 1.044,
  STAGE_THE_MARS_TITLE_PEAK_START: 1.050,
  STAGE_THE_MARS_TITLE_PEAK_END: 1.066,
  STAGE_THE_MARS_TITLE_END: 1.076,
  STAGE_MOON_DISAPPEAR: 1.080,

  // Stage 03: Mars Arrival & Natural Exploration Takeover (1.085 -> 1.150)
  STAGE_MARS_ARRIVAL_START: 1.076,
  STAGE_MARS_ARRIVAL_FULL: 1.085,
  MARS_GLOBE_START: 1.085,

  // Sequence 06: Mars Chapter Exploration & Landing Sites
  MARS_CHAPTER_START: 1.085,
  MARS_CHAPTER_END: 1.100,

  // =========================================================================
  // SCENE: SOJOURNER — THE LITTLE EXPLORER OF MARS (1.100 -> 1.330)
  // =========================================================================
  // Phase 1: Journey to Ares Vallis (1.100 -> 1.144)
  SOJOURNER_SITE_START: 1.100,

  SOJOURNER_INTRO_1_START: 1.104,
  SOJOURNER_INTRO_1_PEAK_START: 1.106,
  SOJOURNER_INTRO_1_PEAK_END: 1.111,
  SOJOURNER_INTRO_1_END: 1.113,

  SOJOURNER_INTRO_2_START: 1.113,
  SOJOURNER_INTRO_2_PEAK_START: 1.115,
  SOJOURNER_INTRO_2_PEAK_END: 1.120,
  SOJOURNER_INTRO_2_END: 1.122,

  SOJOURNER_INTRO_3_START: 1.122,
  SOJOURNER_INTRO_3_PEAK_START: 1.124,
  SOJOURNER_INTRO_3_PEAK_END: 1.129,
  SOJOURNER_INTRO_3_END: 1.131,

  SOJOURNER_INTRO_4_START: 1.131,
  SOJOURNER_INTRO_4_PEAK_START: 1.133,
  SOJOURNER_INTRO_4_PEAK_END: 1.138,
  SOJOURNER_INTRO_4_END: 1.140,

  SOJOURNER_SITE_END: 1.142,

  // Phase 2: Fade to Complete Black Screen (1.142 -> 1.154)
  SOJOURNER_TRANSITION_BLACK_START: 1.142,
  SOJOURNER_TRANSITION_BLACK_SOLID: 1.146,
  SOJOURNER_TRANSITION_BLACK_END: 1.154,

  // Phase 3: Mars Pathfinder Airbag Landing & Sojourner Deployment (1.154 -> 1.212)
  SOJOURNER_LANDING_START: 1.154,
  SOJOURNER_PATHFINDER_BOUNCE_START: 1.158,
  SOJOURNER_PATHFINDER_BOUNCE_PEAK: 1.166,
  SOJOURNER_PATHFINDER_SETTLE: 1.174,
  SOJOURNER_AIRBAG_DEFLATE: 1.180,
  SOJOURNER_LANDER_OPEN: 1.186,

  // Sojourner Deployment:
  SOJOURNER_DEPLOY_STAGE1_END: 1.192,
  SOJOURNER_DEPLOY_STAGE2_END: 1.198,
  SOJOURNER_DEPLOY_STAGE3_END: 1.206,
  SOJOURNER_DEPLOY_STAGE4_END: 1.212,
  SOJOURNER_LANDING_END: 1.212,

  // Phase 4 & 5: Camera Orbit Around Sojourner & 11 Story Narration Stages (1.212 -> 1.302)
  SOJOURNER_ORBIT_START: 1.212,

  // Stage 01 — Lower Right
  SOJOURNER_ORBIT_STAGE_1_START: 1.213,
  SOJOURNER_ORBIT_STAGE_1_PEAK_START: 1.214,
  SOJOURNER_ORBIT_STAGE_1_PEAK_END: 1.219,
  SOJOURNER_ORBIT_STAGE_1_END: 1.220,

  // Stage 02 — Upper Left
  SOJOURNER_ORBIT_STAGE_2_START: 1.221,
  SOJOURNER_ORBIT_STAGE_2_PEAK_START: 1.222,
  SOJOURNER_ORBIT_STAGE_2_PEAK_END: 1.227,
  SOJOURNER_ORBIT_STAGE_2_END: 1.228,

  // Stage 03 — Lower Left
  SOJOURNER_ORBIT_STAGE_3_START: 1.229,
  SOJOURNER_ORBIT_STAGE_3_PEAK_START: 1.230,
  SOJOURNER_ORBIT_STAGE_3_PEAK_END: 1.235,
  SOJOURNER_ORBIT_STAGE_3_END: 1.236,

  // Stage 04 — Upper Right
  SOJOURNER_ORBIT_STAGE_4_START: 1.237,
  SOJOURNER_ORBIT_STAGE_4_PEAK_START: 1.238,
  SOJOURNER_ORBIT_STAGE_4_PEAK_END: 1.243,
  SOJOURNER_ORBIT_STAGE_4_END: 1.244,

  // Stage 05 — Lower Right
  SOJOURNER_ORBIT_STAGE_5_START: 1.245,
  SOJOURNER_ORBIT_STAGE_5_PEAK_START: 1.246,
  SOJOURNER_ORBIT_STAGE_5_PEAK_END: 1.251,
  SOJOURNER_ORBIT_STAGE_5_END: 1.252,

  // Stage 06 — Upper Left
  SOJOURNER_ORBIT_STAGE_6_START: 1.253,
  SOJOURNER_ORBIT_STAGE_6_PEAK_START: 1.254,
  SOJOURNER_ORBIT_STAGE_6_PEAK_END: 1.259,
  SOJOURNER_ORBIT_STAGE_6_END: 1.260,

  // Stage 07 — Lower Left
  SOJOURNER_ORBIT_STAGE_7_START: 1.261,
  SOJOURNER_ORBIT_STAGE_7_PEAK_START: 1.262,
  SOJOURNER_ORBIT_STAGE_7_PEAK_END: 1.267,
  SOJOURNER_ORBIT_STAGE_7_END: 1.268,

  // Stage 08 — Upper Right
  SOJOURNER_ORBIT_STAGE_8_START: 1.269,
  SOJOURNER_ORBIT_STAGE_8_PEAK_START: 1.270,
  SOJOURNER_ORBIT_STAGE_8_PEAK_END: 1.275,
  SOJOURNER_ORBIT_STAGE_8_END: 1.276,

  // Stage 09 — Lower Right
  SOJOURNER_ORBIT_STAGE_9_START: 1.277,
  SOJOURNER_ORBIT_STAGE_9_PEAK_START: 1.278,
  SOJOURNER_ORBIT_STAGE_9_PEAK_END: 1.283,
  SOJOURNER_ORBIT_STAGE_9_END: 1.284,

  // Stage 10 — Upper Left
  SOJOURNER_ORBIT_STAGE_10_START: 1.285,
  SOJOURNER_ORBIT_STAGE_10_PEAK_START: 1.286,
  SOJOURNER_ORBIT_STAGE_10_PEAK_END: 1.291,
  SOJOURNER_ORBIT_STAGE_10_END: 1.292,

  // Stage 11 — Lower Left
  SOJOURNER_ORBIT_STAGE_11_START: 1.293,
  SOJOURNER_ORBIT_STAGE_11_PEAK_START: 1.294,
  SOJOURNER_ORBIT_STAGE_11_PEAK_END: 1.299,
  SOJOURNER_ORBIT_STAGE_11_END: 1.300,

  SOJOURNER_ORBIT_END: 1.302,

  // Phase 7: Transition Back to the Original Mars (1.302 -> 1.330)
  SOJOURNER_EXIT_BLACK_START: 1.302,
  SOJOURNER_EXIT_BLACK_SOLID: 1.306,
  SOJOURNER_EXIT_BLACK_END: 1.314,

  MARS_RETURN_START: 1.314,
  MARS_RETURN_FULL: 1.320,

  // ==========================================
  // SPIRIT & OPPORTUNITY: THE TWIN EXPLORERS
  // ==========================================
  // Phase 1: Introducing the Twin Explorers (1.320 -> 1.350)
  TWINS_INTRO_START: 1.320,
  TWINS_INTRO_STAGE_1_START: 1.320,
  TWINS_INTRO_STAGE_1_PEAK_START: 1.321,
  TWINS_INTRO_STAGE_1_PEAK_END: 1.326,
  TWINS_INTRO_STAGE_1_END: 1.327,

  TWINS_INTRO_STAGE_2_START: 1.328,
  TWINS_INTRO_STAGE_2_PEAK_START: 1.329,
  TWINS_INTRO_STAGE_2_PEAK_END: 1.334,
  TWINS_INTRO_STAGE_2_END: 1.335,

  TWINS_INTRO_STAGE_3_START: 1.336,
  TWINS_INTRO_STAGE_3_PEAK_START: 1.337,
  TWINS_INTRO_STAGE_3_PEAK_END: 1.342,
  TWINS_INTRO_STAGE_3_END: 1.343,

  TWINS_INTRO_STAGE_4_START: 1.344,
  TWINS_INTRO_STAGE_4_PEAK_START: 1.345,
  TWINS_INTRO_STAGE_4_PEAK_END: 1.349,
  TWINS_INTRO_STAGE_4_END: 1.350,
  TWINS_INTRO_END: 1.350,

  // Phase 2: Spirit: The First Twin — Journey to Gusev Crater (1.350 -> 1.380)
  SPIRIT_APPROACH_START: 1.350,
  SPIRIT_MARKER_APPEAR: 1.352,
  SPIRIT_MARKER_FADE_START: 1.378,
  SPIRIT_MARKER_FADE_END: 1.380,

  SPIRIT_INTRO_STAGE_1_START: 1.351,
  SPIRIT_INTRO_STAGE_1_PEAK_START: 1.352,
  SPIRIT_INTRO_STAGE_1_PEAK_END: 1.357,
  SPIRIT_INTRO_STAGE_1_END: 1.358,

  SPIRIT_INTRO_STAGE_2_START: 1.358,
  SPIRIT_INTRO_STAGE_2_PEAK_START: 1.359,
  SPIRIT_INTRO_STAGE_2_PEAK_END: 1.364,
  SPIRIT_INTRO_STAGE_2_END: 1.365,

  SPIRIT_INTRO_STAGE_3_START: 1.365,
  SPIRIT_INTRO_STAGE_3_PEAK_START: 1.366,
  SPIRIT_INTRO_STAGE_3_PEAK_END: 1.371,
  SPIRIT_INTRO_STAGE_3_END: 1.372,

  SPIRIT_INTRO_STAGE_4_START: 1.372,
  SPIRIT_INTRO_STAGE_4_PEAK_START: 1.373,
  SPIRIT_INTRO_STAGE_4_PEAK_END: 1.378,
  SPIRIT_INTRO_STAGE_4_END: 1.380,
  SPIRIT_APPROACH_END: 1.380,

  // Spirit Transition to Black (1.380 -> 1.390)
  SPIRIT_TRANSITION_BLACK_START: 1.380,
  SPIRIT_TRANSITION_BLACK_SOLID: 1.383,
  SPIRIT_TRANSITION_BLACK_END: 1.390,

  // Spirit Landing and Deployment (1.390 -> 1.414)
  SPIRIT_DEPLOY_START: 1.390,
  SPIRIT_DEPLOY_AIRBAG: 1.396,
  SPIRIT_DEPLOY_PETALS: 1.404,
  SPIRIT_DEPLOY_READY: 1.414,

  // Spirit 4-Stage Camera Orbit & 7 Story Stages (1.414 -> 1.474)
  SPIRIT_ORBIT_START: 1.414,
  SPIRIT_ORBIT_STAGE_1_START: 1.414,
  SPIRIT_ORBIT_STAGE_1_PEAK_START: 1.415,
  SPIRIT_ORBIT_STAGE_1_PEAK_END: 1.421,
  SPIRIT_ORBIT_STAGE_1_END: 1.422,

  SPIRIT_ORBIT_STAGE_2_START: 1.423,
  SPIRIT_ORBIT_STAGE_2_PEAK_START: 1.424,
  SPIRIT_ORBIT_STAGE_2_PEAK_END: 1.429,
  SPIRIT_ORBIT_STAGE_2_END: 1.430,

  SPIRIT_ORBIT_STAGE_3_START: 1.431,
  SPIRIT_ORBIT_STAGE_3_PEAK_START: 1.432,
  SPIRIT_ORBIT_STAGE_3_PEAK_END: 1.438,
  SPIRIT_ORBIT_STAGE_3_END: 1.439,

  SPIRIT_ORBIT_STAGE_4_START: 1.440,
  SPIRIT_ORBIT_STAGE_4_PEAK_START: 1.441,
  SPIRIT_ORBIT_STAGE_4_PEAK_END: 1.447,
  SPIRIT_ORBIT_STAGE_4_END: 1.448,

  SPIRIT_ORBIT_STAGE_5_START: 1.449,
  SPIRIT_ORBIT_STAGE_5_PEAK_START: 1.450,
  SPIRIT_ORBIT_STAGE_5_PEAK_END: 1.455,
  SPIRIT_ORBIT_STAGE_5_END: 1.456,

  SPIRIT_ORBIT_STAGE_6_START: 1.457,
  SPIRIT_ORBIT_STAGE_6_PEAK_START: 1.458,
  SPIRIT_ORBIT_STAGE_6_PEAK_END: 1.464,
  SPIRIT_ORBIT_STAGE_6_END: 1.465,

  SPIRIT_ORBIT_STAGE_7_START: 1.466,
  SPIRIT_ORBIT_STAGE_7_PEAK_START: 1.467,
  SPIRIT_ORBIT_STAGE_7_PEAK_END: 1.473,
  SPIRIT_ORBIT_STAGE_7_END: 1.474,
  SPIRIT_ORBIT_END: 1.474,

  // Spirit Transition to Black & Return to Mars Globe (1.474 -> 1.492)
  SPIRIT_EXIT_BLACK_START: 1.474,
  SPIRIT_EXIT_BLACK_SOLID: 1.477,
  SPIRIT_EXIT_BLACK_END: 1.485,
  MARS_SPIRIT_RETURN_START: 1.485,
  MARS_SPIRIT_RETURN_FULL: 1.492,

  // Phase 4: Opportunity: The Second Twin — Journey to Meridiani Planum (1.492 -> 1.522)
  OPPORTUNITY_APPROACH_START: 1.492,
  OPPORTUNITY_MARKER_APPEAR: 1.494,
  OPPORTUNITY_MARKER_FADE_START: 1.520,
  OPPORTUNITY_MARKER_FADE_END: 1.522,

  OPPORTUNITY_INTRO_STAGE_1_START: 1.493,
  OPPORTUNITY_INTRO_STAGE_1_PEAK_START: 1.494,
  OPPORTUNITY_INTRO_STAGE_1_PEAK_END: 1.499,
  OPPORTUNITY_INTRO_STAGE_1_END: 1.500,

  OPPORTUNITY_INTRO_STAGE_2_START: 1.500,
  OPPORTUNITY_INTRO_STAGE_2_PEAK_START: 1.501,
  OPPORTUNITY_INTRO_STAGE_2_PEAK_END: 1.506,
  OPPORTUNITY_INTRO_STAGE_2_END: 1.507,

  OPPORTUNITY_INTRO_STAGE_3_START: 1.507,
  OPPORTUNITY_INTRO_STAGE_3_PEAK_START: 1.508,
  OPPORTUNITY_INTRO_STAGE_3_PEAK_END: 1.513,
  OPPORTUNITY_INTRO_STAGE_3_END: 1.514,

  OPPORTUNITY_INTRO_STAGE_4_START: 1.514,
  OPPORTUNITY_INTRO_STAGE_4_PEAK_START: 1.515,
  OPPORTUNITY_INTRO_STAGE_4_PEAK_END: 1.520,
  OPPORTUNITY_INTRO_STAGE_4_END: 1.522,
  OPPORTUNITY_APPROACH_END: 1.522,

  // Opportunity Transition to Black (1.522 -> 1.532)
  OPPORTUNITY_TRANSITION_BLACK_START: 1.522,
  OPPORTUNITY_TRANSITION_BLACK_SOLID: 1.525,
  OPPORTUNITY_TRANSITION_BLACK_END: 1.532,

  // Opportunity Landing and Deployment (1.532 -> 1.554)
  OPPORTUNITY_DEPLOY_START: 1.532,
  OPPORTUNITY_DEPLOY_AIRBAG: 1.538,
  OPPORTUNITY_DEPLOY_PETALS: 1.546,
  OPPORTUNITY_DEPLOY_READY: 1.554,

  // Opportunity 4-Stage Camera Orbit & 10 Story Stages (1.554 -> 1.636)
  OPPORTUNITY_ORBIT_START: 1.554,
  OPPORTUNITY_ORBIT_STAGE_1_START: 1.554,
  OPPORTUNITY_ORBIT_STAGE_1_PEAK_START: 1.555,
  OPPORTUNITY_ORBIT_STAGE_1_PEAK_END: 1.561,
  OPPORTUNITY_ORBIT_STAGE_1_END: 1.562,

  OPPORTUNITY_ORBIT_STAGE_2_START: 1.562,
  OPPORTUNITY_ORBIT_STAGE_2_PEAK_START: 1.563,
  OPPORTUNITY_ORBIT_STAGE_2_PEAK_END: 1.569,
  OPPORTUNITY_ORBIT_STAGE_2_END: 1.570,

  OPPORTUNITY_ORBIT_STAGE_3_START: 1.570,
  OPPORTUNITY_ORBIT_STAGE_3_PEAK_START: 1.571,
  OPPORTUNITY_ORBIT_STAGE_3_PEAK_END: 1.577,
  OPPORTUNITY_ORBIT_STAGE_3_END: 1.578,

  OPPORTUNITY_ORBIT_STAGE_4_START: 1.578,
  OPPORTUNITY_ORBIT_STAGE_4_PEAK_START: 1.579,
  OPPORTUNITY_ORBIT_STAGE_4_PEAK_END: 1.585,
  OPPORTUNITY_ORBIT_STAGE_4_END: 1.586,

  OPPORTUNITY_ORBIT_STAGE_5_START: 1.586,
  OPPORTUNITY_ORBIT_STAGE_5_PEAK_START: 1.587,
  OPPORTUNITY_ORBIT_STAGE_5_PEAK_END: 1.593,
  OPPORTUNITY_ORBIT_STAGE_5_END: 1.594,

  OPPORTUNITY_ORBIT_STAGE_6_START: 1.594,
  OPPORTUNITY_ORBIT_STAGE_6_PEAK_START: 1.595,
  OPPORTUNITY_ORBIT_STAGE_6_PEAK_END: 1.601,
  OPPORTUNITY_ORBIT_STAGE_6_END: 1.602,

  OPPORTUNITY_ORBIT_STAGE_7_START: 1.602,
  OPPORTUNITY_ORBIT_STAGE_7_PEAK_START: 1.603,
  OPPORTUNITY_ORBIT_STAGE_7_PEAK_END: 1.609,
  OPPORTUNITY_ORBIT_STAGE_7_END: 1.610,

  OPPORTUNITY_ORBIT_STAGE_8_START: 1.610,
  OPPORTUNITY_ORBIT_STAGE_8_PEAK_START: 1.611,
  OPPORTUNITY_ORBIT_STAGE_8_PEAK_END: 1.617,
  OPPORTUNITY_ORBIT_STAGE_8_END: 1.618,

  OPPORTUNITY_ORBIT_STAGE_9_START: 1.618,
  OPPORTUNITY_ORBIT_STAGE_9_PEAK_START: 1.619,
  OPPORTUNITY_ORBIT_STAGE_9_PEAK_END: 1.625,
  OPPORTUNITY_ORBIT_STAGE_9_END: 1.626,

  OPPORTUNITY_ORBIT_STAGE_10_START: 1.626,
  OPPORTUNITY_ORBIT_STAGE_10_PEAK_START: 1.627,
  OPPORTUNITY_ORBIT_STAGE_10_PEAK_END: 1.634,
  OPPORTUNITY_ORBIT_STAGE_10_END: 1.636,
  OPPORTUNITY_ORBIT_END: 1.636,

  // Phase 6: The Two Explorers: Comparing Their Journeys (1.636 -> 1.680)
  TWINS_COMPARISON_START: 1.636,
  TWINS_COMPARISON_STATS_START: 1.638,
  TWINS_COMPARISON_STATS_PEAK_START: 1.640,
  TWINS_COMPARISON_STATS_PEAK_END: 1.654,
  TWINS_COMPARISON_STATS_END: 1.657,

  TWINS_COMPARISON_CLOSING_START: 1.658,
  TWINS_COMPARISON_CLOSING_PEAK_START: 1.6585,
  TWINS_COMPARISON_CLOSING_PEAK_END: 1.6795,
  TWINS_COMPARISON_CLOSING_END: 1.680,
  TWINS_COMPARISON_END: 1.680,

  // Phase 7: Transition to Black & Return to Original Mars Globe (1.680 -> 1.700)
  TWINS_EXIT_BLACK_START: 1.680,
  TWINS_EXIT_BLACK_SOLID: 1.683,
  TWINS_EXIT_BLACK_END: 1.690,

  MARS_FINAL_RETURN_START: 1.690,
  MARS_FINAL_RETURN_FULL: 1.700,

  // ==========================================
  // KEPLER: THE HUNTER OF DISTANT WORLDS
  // ==========================================
  // Phase 1 & 2: Leave Mars & Enter Deep Space / Heliocentric Orbit (1.700 -> 1.740)
  KEPLER_DEEP_SPACE_START: 1.700,
  KEPLER_INTRO_STAGE_1_START: 1.700,
  KEPLER_INTRO_STAGE_1_PEAK_START: 1.701,
  KEPLER_INTRO_STAGE_1_PEAK_END: 1.707,
  KEPLER_INTRO_STAGE_1_END: 1.708,

  KEPLER_INTRO_STAGE_2_START: 1.709,
  KEPLER_INTRO_STAGE_2_PEAK_START: 1.710,
  KEPLER_INTRO_STAGE_2_PEAK_END: 1.716,
  KEPLER_INTRO_STAGE_2_END: 1.717,

  KEPLER_INTRO_STAGE_3_START: 1.718,
  KEPLER_INTRO_STAGE_3_PEAK_START: 1.719,
  KEPLER_INTRO_STAGE_3_PEAK_END: 1.725,
  KEPLER_INTRO_STAGE_3_END: 1.726,

  KEPLER_INTRO_STAGE_4_START: 1.727,
  KEPLER_INTRO_STAGE_4_PEAK_START: 1.728,
  KEPLER_INTRO_STAGE_4_PEAK_END: 1.737,
  KEPLER_INTRO_STAGE_4_END: 1.738,

  KEPLER_ORBIT_LABEL_START: 1.718,
  KEPLER_ORBIT_LABEL_PEAK_START: 1.720,
  KEPLER_ORBIT_LABEL_PEAK_END: 1.736,
  KEPLER_ORBIT_LABEL_END: 1.738,

  // Phase 3: Transition to Black & Kepler Spacecraft Reveal (1.738 -> 1.765)
  KEPLER_TRANSITION_BLACK_START: 1.738,
  KEPLER_TRANSITION_BLACK_SOLID: 1.740,
  KEPLER_TRANSITION_BLACK_END: 1.744,
  KEPLER_REVEAL_START: 1.744,
  KEPLER_REVEAL_ORBITAL_ESTABLISH: 1.754,
  KEPLER_REVEAL_OPERATIONAL: 1.765,

  // Phase 4 & 5: Camera Orbit & 8 Concise Storytelling Moments (1.765 -> 1.885)
  KEPLER_ORBIT_START: 1.765,
  KEPLER_ORBIT_STAGE_1_START: 1.765,
  KEPLER_ORBIT_STAGE_1_PEAK_START: 1.7665,
  KEPLER_ORBIT_STAGE_1_PEAK_END: 1.7785,
  KEPLER_ORBIT_STAGE_1_END: 1.780,

  KEPLER_ORBIT_STAGE_2_START: 1.780,
  KEPLER_ORBIT_STAGE_2_PEAK_START: 1.7815,
  KEPLER_ORBIT_STAGE_2_PEAK_END: 1.7935,
  KEPLER_ORBIT_STAGE_2_END: 1.795,

  KEPLER_ORBIT_STAGE_3_START: 1.795,
  KEPLER_ORBIT_STAGE_3_PEAK_START: 1.7965,
  KEPLER_ORBIT_STAGE_3_PEAK_END: 1.8085,
  KEPLER_ORBIT_STAGE_3_END: 1.810,

  KEPLER_ORBIT_STAGE_4_START: 1.810,
  KEPLER_ORBIT_STAGE_4_PEAK_START: 1.8115,
  KEPLER_ORBIT_STAGE_4_PEAK_END: 1.8235,
  KEPLER_ORBIT_STAGE_4_END: 1.825,

  KEPLER_ORBIT_STAGE_5_START: 1.825,
  KEPLER_ORBIT_STAGE_5_PEAK_START: 1.8265,
  KEPLER_ORBIT_STAGE_5_PEAK_END: 1.8385,
  KEPLER_ORBIT_STAGE_5_END: 1.840,

  KEPLER_ORBIT_STAGE_6_START: 1.840,
  KEPLER_ORBIT_STAGE_6_PEAK_START: 1.8415,
  KEPLER_ORBIT_STAGE_6_PEAK_END: 1.8535,
  KEPLER_ORBIT_STAGE_6_END: 1.855,

  KEPLER_ORBIT_STAGE_7_START: 1.855,
  KEPLER_ORBIT_STAGE_7_PEAK_START: 1.8565,
  KEPLER_ORBIT_STAGE_7_PEAK_END: 1.8685,
  KEPLER_ORBIT_STAGE_7_END: 1.870,

  KEPLER_ORBIT_STAGE_8_START: 1.870,
  KEPLER_ORBIT_STAGE_8_PEAK_START: 1.8715,
  KEPLER_ORBIT_STAGE_8_PEAK_END: 1.8835,
  KEPLER_ORBIT_STAGE_8_END: 1.885,
  KEPLER_ORBIT_END: 1.885,

  // Phase 6: Explore the Engineering (5 focal points, 1.885 -> 1.935)
  KEPLER_ENGINEERING_START: 1.885,
  KEPLER_ENG_1_START: 1.885,
  KEPLER_ENG_1_PEAK_START: 1.8865,
  KEPLER_ENG_1_PEAK_END: 1.8935,
  KEPLER_ENG_1_END: 1.895,

  KEPLER_ENG_2_START: 1.895,
  KEPLER_ENG_2_PEAK_START: 1.8965,
  KEPLER_ENG_2_PEAK_END: 1.9035,
  KEPLER_ENG_2_END: 1.905,

  KEPLER_ENG_3_START: 1.905,
  KEPLER_ENG_3_PEAK_START: 1.9065,
  KEPLER_ENG_3_PEAK_END: 1.9135,
  KEPLER_ENG_3_END: 1.915,

  KEPLER_ENG_4_START: 1.915,
  KEPLER_ENG_4_PEAK_START: 1.9165,
  KEPLER_ENG_4_PEAK_END: 1.9235,
  KEPLER_ENG_4_END: 1.925,

  KEPLER_ENG_5_START: 1.925,
  KEPLER_ENG_5_PEAK_START: 1.9265,
  KEPLER_ENG_5_PEAK_END: 1.9335,
  KEPLER_ENG_5_END: 1.935,
  KEPLER_ENGINEERING_END: 1.935,

  // Phase 7: Kepler's Legacy (1.935 -> 1.975)
  KEPLER_LEGACY_START: 1.935,
  KEPLER_LEGACY_STAGE_1_START: 1.935,
  KEPLER_LEGACY_STAGE_1_PEAK_START: 1.936,
  KEPLER_LEGACY_STAGE_1_PEAK_END: 1.942,
  KEPLER_LEGACY_STAGE_1_END: 1.943,

  KEPLER_LEGACY_STAGE_2_START: 1.944,
  KEPLER_LEGACY_STAGE_2_PEAK_START: 1.945,
  KEPLER_LEGACY_STAGE_2_PEAK_END: 1.950,
  KEPLER_LEGACY_STAGE_2_END: 1.951,

  KEPLER_LEGACY_STAGE_3_START: 1.952,
  KEPLER_LEGACY_STAGE_3_PEAK_START: 1.953,
  KEPLER_LEGACY_STAGE_3_PEAK_END: 1.958,
  KEPLER_LEGACY_STAGE_3_END: 1.959,

  KEPLER_LEGACY_STAGE_4_START: 1.960,
  KEPLER_LEGACY_STAGE_4_PEAK_START: 1.961,
  KEPLER_LEGACY_STAGE_4_PEAK_END: 1.967,
  KEPLER_LEGACY_STAGE_4_END: 1.968,

  KEPLER_TITLE_START: 1.968,
  KEPLER_TITLE_PEAK_START: 1.969,
  KEPLER_TITLE_PEAK_END: 1.974,
  KEPLER_TITLE_END: 1.975,
  KEPLER_LEGACY_END: 1.975,

  // =========================================================================
  // SCENE: THE EPILOGUE — THEIR LEGACY LIVES ON (1.975 -> 2.450)
  // =========================================================================
  // Phase 1: Leaving Kepler Behind (1.975 -> 2.035)
  EPILOGUE_START: 1.975,
  EPILOGUE_KEPLER_PULLBACK_START: 1.975,
  EPILOGUE_P1_NARRATION_START: 1.985,
  EPILOGUE_P1_NARRATION_PEAK_START: 1.992,
  EPILOGUE_P1_NARRATION_PEAK_END: 2.025,
  EPILOGUE_P1_NARRATION_END: 2.032,
  EPILOGUE_P1_END: 2.035,

  // Phase 2: Remembering the Journey — Symbolic Visual Montage (2.035 -> 2.125)
  // Visual Sequence 01 — The Moon (2.035 -> 2.065)
  EPILOGUE_P2_MOON_START: 2.035,
  EPILOGUE_P2_MOON_NARRATION_START: 2.038,
  EPILOGUE_P2_MOON_NARRATION_PEAK_START: 2.043,
  EPILOGUE_P2_MOON_NARRATION_PEAK_END: 2.057,
  EPILOGUE_P2_MOON_NARRATION_END: 2.062,
  EPILOGUE_P2_MOON_END: 2.065,

  // Visual Sequence 02 — Mars (2.065 -> 2.095)
  EPILOGUE_P2_MARS_START: 2.065,
  EPILOGUE_P2_MARS_NARRATION_START: 2.068,
  EPILOGUE_P2_MARS_NARRATION_PEAK_START: 2.073,
  EPILOGUE_P2_MARS_NARRATION_PEAK_END: 2.087,
  EPILOGUE_P2_MARS_NARRATION_END: 2.092,
  EPILOGUE_P2_MARS_END: 2.095,

  // Visual Sequence 03 — The Stars (2.095 -> 2.125)
  EPILOGUE_P2_STARS_START: 2.095,
  EPILOGUE_P2_STARS_NARRATION_START: 2.098,
  EPILOGUE_P2_STARS_NARRATION_PEAK_START: 2.103,
  EPILOGUE_P2_STARS_NARRATION_PEAK_END: 2.117,
  EPILOGUE_P2_STARS_NARRATION_END: 2.122,
  EPILOGUE_P2_STARS_END: 2.125,

  // Phase 3: The Final Reflection — Earth in Deep Space (2.125 -> 2.290)
  EPILOGUE_P3_EARTH_START: 2.125,
  
  // Stage 01: Lower Right
  EPILOGUE_P3_STAGE_1_START: 2.130,
  EPILOGUE_P3_STAGE_1_PEAK_START: 2.134,
  EPILOGUE_P3_STAGE_1_PEAK_END: 2.146,
  EPILOGUE_P3_STAGE_1_END: 2.150,

  // Stage 02: Upper Left
  EPILOGUE_P3_STAGE_2_START: 2.152,
  EPILOGUE_P3_STAGE_2_PEAK_START: 2.156,
  EPILOGUE_P3_STAGE_2_PEAK_END: 2.168,
  EPILOGUE_P3_STAGE_2_END: 2.172,

  // Stage 03: Lower Left
  EPILOGUE_P3_STAGE_3_START: 2.174,
  EPILOGUE_P3_STAGE_3_PEAK_START: 2.178,
  EPILOGUE_P3_STAGE_3_PEAK_END: 2.190,
  EPILOGUE_P3_STAGE_3_END: 2.194,

  // Stage 04: Upper Right
  EPILOGUE_P3_STAGE_4_START: 2.196,
  EPILOGUE_P3_STAGE_4_PEAK_START: 2.200,
  EPILOGUE_P3_STAGE_4_PEAK_END: 2.212,
  EPILOGUE_P3_STAGE_4_END: 2.216,

  // Stage 05: Lower Right
  EPILOGUE_P3_STAGE_5_START: 2.218,
  EPILOGUE_P3_STAGE_5_PEAK_START: 2.222,
  EPILOGUE_P3_STAGE_5_PEAK_END: 2.234,
  EPILOGUE_P3_STAGE_5_END: 2.238,

  // Stage 06: Upper Left
  EPILOGUE_P3_STAGE_6_START: 2.240,
  EPILOGUE_P3_STAGE_6_PEAK_START: 2.244,
  EPILOGUE_P3_STAGE_6_PEAK_END: 2.256,
  EPILOGUE_P3_STAGE_6_END: 2.260,

  // Stage 07: Lower Left
  EPILOGUE_P3_STAGE_7_START: 2.262,
  EPILOGUE_P3_STAGE_7_PEAK_START: 2.266,
  EPILOGUE_P3_STAGE_7_PEAK_END: 2.278,
  EPILOGUE_P3_STAGE_7_END: 2.282,

  EPILOGUE_P3_EARTH_LINGER_END: 2.290,

  // Phase 4: The Final Title (2.290 -> 2.380)
  EPILOGUE_BLACK_START: 2.290,
  EPILOGUE_BLACK_SOLID: 2.298,

  // Title 1: THEIR MISSIONS ENDED. (2.310 -> 2.340)
  EPILOGUE_TITLE_1_START: 2.310,
  EPILOGUE_TITLE_1_PEAK_START: 2.318,
  EPILOGUE_TITLE_1_PEAK_END: 2.332,
  EPILOGUE_TITLE_1_END: 2.340,

  // Title 2: THEIR LEGACY LIVES ON. (2.342 -> 2.378)
  EPILOGUE_TITLE_2_START: 2.342,
  EPILOGUE_TITLE_2_PEAK_START: 2.350,
  EPILOGUE_TITLE_2_PEAK_END: 2.368,
  EPILOGUE_TITLE_2_END: 2.378,

  // Phase 5: Final End Screen (2.380 -> 2.450)
  EPILOGUE_END_SCREEN_START: 2.380,
  EPILOGUE_END_SCREEN_FULL: 2.395,
  EPILOGUE_TOTAL_END: 2.450,
  MARS_EXPLORATION_START: 1.320,
  MARS_LOC_1: 1.320, // Ares Vallis (Sojourner Rover archived)
  MARS_LOC_2: 1.330, // Meridiani Planum (Opportunity Rover)
  MARS_LOC_3: 1.350, // Elysium Planitia (InSight Lander)
  MARS_GLOBE_END: 1.370,

  // Legacy compatibility keys
  INTERPLANETARY_START: 1.005,
  INTERPLANETARY_END: 1.085,
  MARS_M1_CAROUSEL_START: 1.07,
  MARS_M1_SELECT_TRANSITION: 1.08,
  MARS_M1_INTRO: 1.09,
  MARS_M1_POINT_1: 1.10,
  MARS_M1_POINT_2: 1.11,
  MARS_M1_POINT_3: 1.12,
  MARS_M1_POINT_4: 1.13,
  MARS_M1_ENDING: 1.14,
  MARS_M1_RETURN_CAROUSEL: 1.15,
  MARS_M2_CAROUSEL_START: 1.15,
  MARS_M2_SELECT_TRANSITION: 1.16,
  MARS_M2_INTRO: 1.17,
  MARS_M2_POINT_1: 1.18,
  MARS_M2_POINT_2: 1.19,
  MARS_M2_POINT_3: 1.20,
  MARS_M2_POINT_4: 1.21,
  MARS_M2_ENDING: 1.22,
  MARS_M2_RETURN_CAROUSEL: 1.23,
  MARS_M3_CAROUSEL_START: 1.23,
  MARS_M3_SELECT_TRANSITION: 1.24,
  MARS_M3_INTRO: 1.25,
  MARS_M3_POINT_1: 1.26,
  MARS_M3_POINT_2: 1.27,
  MARS_M3_POINT_3: 1.28,
  MARS_M3_POINT_4: 1.29,
  MARS_M3_ENDING: 1.30,
  MARS_M3_RETURN_CAROUSEL: 1.30,
  EPILOGUE_VOYAGER: 1.30,
  CONCLUSION_END: 1.00
} as const;

export interface Apollo11OrbitNarrationItem {
  stage: number;
  corner: 'lower-right' | 'upper-left' | 'lower-left' | 'upper-right';
  text: string;
  start: number;
  peakStart: number;
  peakEnd: number;
  end: number;
}

/** 4 Editorial Narration Stages introducing the Moon across alternating corners */
export const MOON_INTRO_NARRATIONS: Apollo11OrbitNarrationItem[] = [
  {
    stage: 1,
    corner: 'lower-right',
    text: 'Somewhere across this silent world, machines sent from Earth still remain.',
    start: TIMELINE_STAGES.MOON_NARRATION_1_START,
    peakStart: TIMELINE_STAGES.MOON_NARRATION_1_PEAK_START,
    peakEnd: TIMELINE_STAGES.MOON_NARRATION_1_PEAK_END,
    end: TIMELINE_STAGES.MOON_NARRATION_1_END,
  },
  {
    stage: 2,
    corner: 'upper-left',
    text: 'They came here to explore, to experiment, and to help humanity take its first steps beyond Earth.',
    start: TIMELINE_STAGES.MOON_NARRATION_2_START,
    peakStart: TIMELINE_STAGES.MOON_NARRATION_2_PEAK_START,
    peakEnd: TIMELINE_STAGES.MOON_NARRATION_2_PEAK_END,
    end: TIMELINE_STAGES.MOON_NARRATION_2_END,
  },
  {
    stage: 3,
    corner: 'lower-left',
    text: 'Their journeys would test the unknown, uncover scientific secrets, and change what humanity understood about our nearest neighbour.',
    start: TIMELINE_STAGES.MOON_NARRATION_3_START,
    peakStart: TIMELINE_STAGES.MOON_NARRATION_3_PEAK_START,
    peakEnd: TIMELINE_STAGES.MOON_NARRATION_3_PEAK_END,
    end: TIMELINE_STAGES.MOON_NARRATION_3_END,
  },
  {
    stage: 4,
    corner: 'upper-right',
    text: 'And even today, their silent presence reminds us of the extraordinary things we can achieve when we dare to explore.',
    start: TIMELINE_STAGES.MOON_NARRATION_4_START,
    peakStart: TIMELINE_STAGES.MOON_NARRATION_4_PEAK_START,
    peakEnd: TIMELINE_STAGES.MOON_NARRATION_4_PEAK_END,
    end: TIMELINE_STAGES.MOON_NARRATION_4_END,
  },
];

/** 8 Historical Narration Stages approaching Tranquility Base */
export const APOLLO11_SITE_NARRATIONS: Apollo11OrbitNarrationItem[] = [
  {
    stage: 1,
    corner: 'lower-right',
    text: '20 July 1969. Humanity was about to take its first steps onto another world.',
    start: TIMELINE_STAGES.APOLLO11_STAGE_1_START,
    peakStart: TIMELINE_STAGES.APOLLO11_STAGE_1_PEAK_START,
    peakEnd: TIMELINE_STAGES.APOLLO11_STAGE_1_PEAK_END,
    end: TIMELINE_STAGES.APOLLO11_STAGE_1_END,
  },
  {
    stage: 2,
    corner: 'upper-left',
    text: 'After separating from the spacecraft orbiting above, a small lunar vehicle began its descent towards the Sea of Tranquility.',
    start: TIMELINE_STAGES.APOLLO11_STAGE_2_START,
    peakStart: TIMELINE_STAGES.APOLLO11_STAGE_2_PEAK_START,
    peakEnd: TIMELINE_STAGES.APOLLO11_STAGE_2_PEAK_END,
    end: TIMELINE_STAGES.APOLLO11_STAGE_2_END,
  },
  {
    stage: 3,
    corner: 'lower-left',
    text: "At 20:17:40 UTC, it touched the lunar surface. Commander Neil Armstrong's words travelled across millions of kilometres, announcing that humanity had finally arrived.",
    start: TIMELINE_STAGES.APOLLO11_STAGE_3_START,
    peakStart: TIMELINE_STAGES.APOLLO11_STAGE_3_PEAK_START,
    peakEnd: TIMELINE_STAGES.APOLLO11_STAGE_3_PEAK_END,
    end: TIMELINE_STAGES.APOLLO11_STAGE_3_END,
  },
  {
    stage: 4,
    corner: 'upper-right',
    text: 'Inside were Neil Armstrong and Buzz Aldrin. They would become the first two human beings to walk upon the Moon.',
    start: TIMELINE_STAGES.APOLLO11_STAGE_4_START,
    peakStart: TIMELINE_STAGES.APOLLO11_STAGE_4_PEAK_START,
    peakEnd: TIMELINE_STAGES.APOLLO11_STAGE_4_PEAK_END,
    end: TIMELINE_STAGES.APOLLO11_STAGE_4_END,
  },
  {
    stage: 5,
    corner: 'lower-right',
    text: 'They stepped outside, collected lunar soil and rocks, photographed the unfamiliar landscape, and travelled approximately 250 metres across the surface.',
    start: TIMELINE_STAGES.APOLLO11_STAGE_5_START,
    peakStart: TIMELINE_STAGES.APOLLO11_STAGE_5_PEAK_START,
    peakEnd: TIMELINE_STAGES.APOLLO11_STAGE_5_PEAK_END,
    end: TIMELINE_STAGES.APOLLO11_STAGE_5_END,
  },
  {
    stage: 6,
    corner: 'upper-left',
    text: 'Their visit lasted just 21 hours and 36 minutes. But before leaving, they deployed scientific instruments designed to continue studying the Moon long after their departure.',
    start: TIMELINE_STAGES.APOLLO11_STAGE_6_START,
    peakStart: TIMELINE_STAGES.APOLLO11_STAGE_6_PEAK_START,
    peakEnd: TIMELINE_STAGES.APOLLO11_STAGE_6_PEAK_END,
    end: TIMELINE_STAGES.APOLLO11_STAGE_6_END,
  },
  {
    stage: 7,
    corner: 'lower-left',
    text: 'When the astronauts departed, the descent stage remained behind. Their ascent stage carried them back towards Michael Collins and the spacecraft waiting in lunar orbit.',
    start: TIMELINE_STAGES.APOLLO11_STAGE_7_START,
    peakStart: TIMELINE_STAGES.APOLLO11_STAGE_7_PEAK_START,
    peakEnd: TIMELINE_STAGES.APOLLO11_STAGE_7_PEAK_END,
    end: TIMELINE_STAGES.APOLLO11_STAGE_7_END,
  },
  {
    stage: 8,
    corner: 'upper-right',
    text: 'The ascent stage was later jettisoned into lunar orbit. Its eventual fate is unknown, although it is believed to have crashed onto the Moon sometime within the following one to four months.',
    start: TIMELINE_STAGES.APOLLO11_STAGE_8_START,
    peakStart: TIMELINE_STAGES.APOLLO11_STAGE_8_PEAK_START,
    peakEnd: TIMELINE_STAGES.APOLLO11_STAGE_8_PEAK_END,
    end: TIMELINE_STAGES.APOLLO11_STAGE_8_END,
  },
];

/** 7 Narration Stages during the Apollo 11 Eagle Camera Orbit */
export const APOLLO11_ORBIT_NARRATIONS: Apollo11OrbitNarrationItem[] = [
  {
    stage: 1,
    corner: 'lower-right',
    text: 'The Eagle was more than a spacecraft. It was a two-part vehicle specially designed to land astronauts on the Moon and bring them back.',
    start: TIMELINE_STAGES.EAGLE_ORBIT_STAGE_1_START,
    peakStart: TIMELINE_STAGES.EAGLE_ORBIT_STAGE_1_PEAK_START,
    peakEnd: TIMELINE_STAGES.EAGLE_ORBIT_STAGE_1_PEAK_END,
    end: TIMELINE_STAGES.EAGLE_ORBIT_STAGE_1_END,
  },
  {
    stage: 2,
    corner: 'upper-left',
    text: 'Its lower section, the descent stage, carried the engines, fuel tanks, landing legs and equipment needed to reach the lunar surface.',
    start: TIMELINE_STAGES.EAGLE_ORBIT_STAGE_2_START,
    peakStart: TIMELINE_STAGES.EAGLE_ORBIT_STAGE_2_PEAK_START,
    peakEnd: TIMELINE_STAGES.EAGLE_ORBIT_STAGE_2_PEAK_END,
    end: TIMELINE_STAGES.EAGLE_ORBIT_STAGE_2_END,
  },
  {
    stage: 3,
    corner: 'lower-left',
    text: 'Once the astronauts were ready to leave, the upper section became their ride home. Its ascent engine lifted Armstrong and Aldrin away from the Moon.',
    start: TIMELINE_STAGES.EAGLE_ORBIT_STAGE_3_START,
    peakStart: TIMELINE_STAGES.EAGLE_ORBIT_STAGE_3_PEAK_START,
    peakEnd: TIMELINE_STAGES.EAGLE_ORBIT_STAGE_3_PEAK_END,
    end: TIMELINE_STAGES.EAGLE_ORBIT_STAGE_3_END,
  },
  {
    stage: 4,
    corner: 'upper-right',
    text: 'Inside the small pressurized cabin, the astronauts operated their spacecraft using navigation equipment, computers, communication systems and control panels.',
    start: TIMELINE_STAGES.EAGLE_ORBIT_STAGE_4_START,
    peakStart: TIMELINE_STAGES.EAGLE_ORBIT_STAGE_4_PEAK_START,
    peakEnd: TIMELINE_STAGES.EAGLE_ORBIT_STAGE_4_PEAK_END,
    end: TIMELINE_STAGES.EAGLE_ORBIT_STAGE_4_END,
  },
  {
    stage: 5,
    corner: 'lower-right',
    text: 'Four landing legs helped the Eagle settle onto the lunar ground. A ladder connected the spacecraft to a small platform where the astronauts could climb down to the surface.',
    start: TIMELINE_STAGES.EAGLE_ORBIT_STAGE_5_START,
    peakStart: TIMELINE_STAGES.EAGLE_ORBIT_STAGE_5_PEAK_START,
    peakEnd: TIMELINE_STAGES.EAGLE_ORBIT_STAGE_5_PEAK_END,
    end: TIMELINE_STAGES.EAGLE_ORBIT_STAGE_5_END,
  },
  {
    stage: 6,
    corner: 'upper-left',
    text: 'After approximately 21 hours and 36 minutes on the Moon, Armstrong and Aldrin prepared for departure. The ascent stage separated from the descent stage and carried them back into lunar orbit.',
    start: TIMELINE_STAGES.EAGLE_ORBIT_STAGE_6_START,
    peakStart: TIMELINE_STAGES.EAGLE_ORBIT_STAGE_6_PEAK_START,
    peakEnd: TIMELINE_STAGES.EAGLE_ORBIT_STAGE_6_PEAK_END,
    end: TIMELINE_STAGES.EAGLE_ORBIT_STAGE_6_END,
  },
  {
    stage: 7,
    corner: 'lower-left',
    text: 'The descent stage remained behind at Tranquility Base. The ascent stage later separated from the spacecraft in lunar orbit, and its ultimate fate remains uncertain.',
    start: TIMELINE_STAGES.EAGLE_ORBIT_STAGE_7_START,
    peakStart: TIMELINE_STAGES.EAGLE_ORBIT_STAGE_7_PEAK_START,
    peakEnd: TIMELINE_STAGES.EAGLE_ORBIT_STAGE_7_PEAK_END,
    end: TIMELINE_STAGES.EAGLE_ORBIT_STAGE_7_END,
  },
];

/** 4 Introductory Narration Stages during Apollo 15 Approach (Mare Imbrium) */
export const APOLLO15_INTRO_NARRATIONS: Apollo11OrbitNarrationItem[] = [
  {
    stage: 1,
    corner: 'lower-right',
    text: 'On 30 July 1971, another pair of explorers arrived on the Moon. This time, they had something extraordinary with them.',
    start: TIMELINE_STAGES.APOLLO15_INTRO_1_START,
    peakStart: TIMELINE_STAGES.APOLLO15_INTRO_1_PEAK_START,
    peakEnd: TIMELINE_STAGES.APOLLO15_INTRO_1_PEAK_END,
    end: TIMELINE_STAGES.APOLLO15_INTRO_1_END,
  },
  {
    stage: 2,
    corner: 'upper-left',
    text: 'Commander David Scott and astronaut James Irwin had landed near the foot of the towering Apennine Mountains, in a region known as Mare Imbrium.',
    start: TIMELINE_STAGES.APOLLO15_INTRO_2_START,
    peakStart: TIMELINE_STAGES.APOLLO15_INTRO_2_PEAK_START,
    peakEnd: TIMELINE_STAGES.APOLLO15_INTRO_2_PEAK_END,
    end: TIMELINE_STAGES.APOLLO15_INTRO_2_END,
  },
  {
    stage: 3,
    corner: 'lower-left',
    text: 'For the first time, astronauts had brought a special vehicle to help them travel farther across the lunar surface.',
    start: TIMELINE_STAGES.APOLLO15_INTRO_3_START,
    peakStart: TIMELINE_STAGES.APOLLO15_INTRO_3_PEAK_START,
    peakEnd: TIMELINE_STAGES.APOLLO15_INTRO_3_PEAK_END,
    end: TIMELINE_STAGES.APOLLO15_INTRO_3_END,
  },
  {
    stage: 4,
    corner: 'upper-right',
    text: 'It had travelled folded inside their Lunar Module. The next day, the astronauts would carefully unload it, unfold it and prepare it for its first journey.',
    start: TIMELINE_STAGES.APOLLO15_INTRO_4_START,
    peakStart: TIMELINE_STAGES.APOLLO15_INTRO_4_PEAK_START,
    peakEnd: TIMELINE_STAGES.APOLLO15_INTRO_4_PEAK_END,
    end: TIMELINE_STAGES.APOLLO15_INTRO_4_END,
  },
];

/** 9 Story Narration Stages during Apollo 15 LRV Camera Orbit */
export const APOLLO15_ROVER_NARRATIONS: Apollo11OrbitNarrationItem[] = [
  {
    stage: 1,
    corner: 'lower-right',
    text: 'For the first time in history, astronauts had a vehicle they could drive across another world. The Lunar Roving Vehicle allowed Scott and Irwin to explore places much farther from their landing site.',
    start: TIMELINE_STAGES.LRV_ORBIT_STAGE_1_START,
    peakStart: TIMELINE_STAGES.LRV_ORBIT_STAGE_1_PEAK_START,
    peakEnd: TIMELINE_STAGES.LRV_ORBIT_STAGE_1_PEAK_END,
    end: TIMELINE_STAGES.LRV_ORBIT_STAGE_1_END,
  },
  {
    stage: 2,
    corner: 'upper-left',
    text: 'On their first Moonwalk, on 31 July 1971, the astronauts unloaded and deployed the rover before beginning their journey across the lunar landscape.',
    start: TIMELINE_STAGES.LRV_ORBIT_STAGE_2_START,
    peakStart: TIMELINE_STAGES.LRV_ORBIT_STAGE_2_PEAK_START,
    peakEnd: TIMELINE_STAGES.LRV_ORBIT_STAGE_2_PEAK_END,
    end: TIMELINE_STAGES.LRV_ORBIT_STAGE_2_END,
  },
  {
    stage: 3,
    corner: 'lower-left',
    text: 'Their journey took them towards Hadley Rille, Elbow Crater and the area near St. George Crater. Their first traverse covered approximately 10.3 kilometres.',
    start: TIMELINE_STAGES.LRV_ORBIT_STAGE_3_START,
    peakStart: TIMELINE_STAGES.LRV_ORBIT_STAGE_3_PEAK_START,
    peakEnd: TIMELINE_STAGES.LRV_ORBIT_STAGE_3_PEAK_END,
    end: TIMELINE_STAGES.LRV_ORBIT_STAGE_3_END,
  },
  {
    stage: 4,
    corner: 'upper-right',
    text: 'On their second expedition, they travelled 12.5 kilometres southeast along the base of the Apennine Mountains, passing near Index, Arbeit, Crescent, Dune and Spur Craters.',
    start: TIMELINE_STAGES.LRV_ORBIT_STAGE_4_START,
    peakStart: TIMELINE_STAGES.LRV_ORBIT_STAGE_4_PEAK_START,
    peakEnd: TIMELINE_STAGES.LRV_ORBIT_STAGE_4_PEAK_END,
    end: TIMELINE_STAGES.LRV_ORBIT_STAGE_4_END,
  },
  {
    stage: 5,
    corner: 'lower-right',
    text: 'Their final expedition took them 5.1 kilometres west towards Scarp Crater and along the edge of Hadley Rille before returning across the lunar plains.',
    start: TIMELINE_STAGES.LRV_ORBIT_STAGE_5_START,
    peakStart: TIMELINE_STAGES.LRV_ORBIT_STAGE_5_PEAK_START,
    peakEnd: TIMELINE_STAGES.LRV_ORBIT_STAGE_5_PEAK_END,
    end: TIMELINE_STAGES.LRV_ORBIT_STAGE_5_END,
  },
  {
    stage: 6,
    corner: 'upper-left',
    text: 'Across three Moonwalks, the astronauts travelled a total of 27.9 kilometres and spent 18 hours and 35 minutes exploring the lunar surface.',
    start: TIMELINE_STAGES.LRV_ORBIT_STAGE_6_START,
    peakStart: TIMELINE_STAGES.LRV_ORBIT_STAGE_6_PEAK_START,
    peakEnd: TIMELINE_STAGES.LRV_ORBIT_STAGE_6_PEAK_END,
    end: TIMELINE_STAGES.LRV_ORBIT_STAGE_6_END,
  },
  {
    stage: 7,
    corner: 'lower-left',
    text: 'They collected 77.31 kilograms of lunar rocks and soil. These samples helped scientists understand the Moon\'s geological history.',
    start: TIMELINE_STAGES.LRV_ORBIT_STAGE_7_START,
    peakStart: TIMELINE_STAGES.LRV_ORBIT_STAGE_7_PEAK_START,
    peakEnd: TIMELINE_STAGES.LRV_ORBIT_STAGE_7_PEAK_END,
    end: TIMELINE_STAGES.LRV_ORBIT_STAGE_7_END,
  },
  {
    stage: 8,
    corner: 'upper-right',
    text: 'The rover had transformed lunar exploration. Instead of remaining close to their landing vehicle, astronauts could now travel across a wider region and investigate places they could never have reached on foot in the same time.',
    start: TIMELINE_STAGES.LRV_ORBIT_STAGE_8_START,
    peakStart: TIMELINE_STAGES.LRV_ORBIT_STAGE_8_PEAK_START,
    peakEnd: TIMELINE_STAGES.LRV_ORBIT_STAGE_8_PEAK_END,
    end: TIMELINE_STAGES.LRV_ORBIT_STAGE_8_END,
  },
  {
    stage: 9,
    corner: 'lower-right',
    text: 'Its mission eventually came to an end. The rover remained behind on the Moon, at the place where its final journey stopped.',
    start: TIMELINE_STAGES.LRV_ORBIT_STAGE_9_START,
    peakStart: TIMELINE_STAGES.LRV_ORBIT_STAGE_9_PEAK_START,
    peakEnd: TIMELINE_STAGES.LRV_ORBIT_STAGE_9_PEAK_END,
    end: TIMELINE_STAGES.LRV_ORBIT_STAGE_9_END,
  },
];

/** 4 Introductory Narration Stages during Surveyor 3 Landing Site Approach */
export const SURVEYOR3_INTRO_NARRATIONS: Apollo11OrbitNarrationItem[] = [
  {
    stage: 1,
    corner: 'lower-right',
    text: "In April 1967, a small robotic explorer left Earth with a simple but important mission: to find out what the Moon's surface was really like.",
    start: TIMELINE_STAGES.SURVEYOR3_INTRO_1_START,
    peakStart: TIMELINE_STAGES.SURVEYOR3_INTRO_1_PEAK_START,
    peakEnd: TIMELINE_STAGES.SURVEYOR3_INTRO_1_PEAK_END,
    end: TIMELINE_STAGES.SURVEYOR3_INTRO_1_END,
  },
  {
    stage: 2,
    corner: 'upper-left',
    text: 'Its name was Surveyor 3. It carried a television camera and a special instrument designed to reach down and examine the lunar soil.',
    start: TIMELINE_STAGES.SURVEYOR3_INTRO_2_START,
    peakStart: TIMELINE_STAGES.SURVEYOR3_INTRO_2_PEAK_START,
    peakEnd: TIMELINE_STAGES.SURVEYOR3_INTRO_2_PEAK_END,
    end: TIMELINE_STAGES.SURVEYOR3_INTRO_2_END,
  },
  {
    stage: 3,
    corner: 'lower-left',
    text: 'Scientists needed to know something important. Was the lunar ground solid enough to support the weight of a spacecraft carrying astronauts?',
    start: TIMELINE_STAGES.SURVEYOR3_INTRO_3_START,
    peakStart: TIMELINE_STAGES.SURVEYOR3_INTRO_3_PEAK_START,
    peakEnd: TIMELINE_STAGES.SURVEYOR3_INTRO_3_PEAK_END,
    end: TIMELINE_STAGES.SURVEYOR3_INTRO_3_END,
  },
  {
    stage: 4,
    corner: 'upper-right',
    text: 'Nobody could simply walk onto the Moon and find out. First, a little machine had to go and investigate.',
    start: TIMELINE_STAGES.SURVEYOR3_INTRO_4_START,
    peakStart: TIMELINE_STAGES.SURVEYOR3_INTRO_4_PEAK_START,
    peakEnd: TIMELINE_STAGES.SURVEYOR3_INTRO_4_PEAK_END,
    end: TIMELINE_STAGES.SURVEYOR3_INTRO_4_END,
  },
];

/** 12 Story Narration Stages during Surveyor 3 Camera Orbit */
export const SURVEYOR3_STORY_NARRATIONS: Apollo11OrbitNarrationItem[] = [
  {
    stage: 1,
    corner: 'lower-right',
    text: 'Surveyor 3 launched on 17 April 1967 aboard an Atlas-Centaur rocket. After travelling towards the Moon, it reached its destination three days later, on 20 April.',
    start: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_1_START,
    peakStart: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_1_PEAK_START,
    peakEnd: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_1_PEAK_END,
    end: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_1_END,
  },
  {
    stage: 2,
    corner: 'upper-left',
    text: 'Its landing did not go exactly as planned. Reflective rocks confused its descent radar, and its main engine did not stop when it was supposed to.',
    start: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_2_START,
    peakStart: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_2_PEAK_START,
    peakEnd: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_2_PEAK_END,
    end: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_2_END,
  },
  {
    stage: 3,
    corner: 'lower-left',
    text: 'The little spacecraft bounced! Its first bounce carried it about 10 metres into the air. Then it bounced again, rising another 3 metres before finally settling onto the lunar surface.',
    start: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_3_START,
    peakStart: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_3_PEAK_START,
    peakEnd: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_3_PEAK_END,
    end: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_3_END,
  },
  {
    stage: 4,
    corner: 'upper-right',
    text: 'Less than an hour after landing, Surveyor 3 began sending pictures back to Earth. During its mission, it transmitted an astonishing 6,326 television images of the lunar surroundings.',
    start: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_4_START,
    peakStart: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_4_PEAK_START,
    peakEnd: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_4_PEAK_END,
    end: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_4_END,
  },
  {
    stage: 5,
    corner: 'lower-right',
    text: 'But taking pictures was not its only job. Surveyor 3 carried a special surface sampler that could reach about 1.5 metres from the spacecraft and dig approximately 18 centimetres into the ground.',
    start: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_5_START,
    peakStart: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_5_PEAK_START,
    peakEnd: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_5_PEAK_END,
    end: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_5_END,
  },
  {
    stage: 6,
    corner: 'upper-left',
    text: 'Scientists on Earth commanded this little robotic arm to dig four trenches, perform four bearing tests and carry out thirteen impact tests on the lunar soil.',
    start: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_6_START,
    peakStart: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_6_PEAK_START,
    peakEnd: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_6_PEAK_END,
    end: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_6_END,
  },
  {
    stage: 7,
    corner: 'lower-left',
    text: "The experiments revealed something important. The lunar surface had a consistency similar to wet sand, with enough strength to support the weight of an Apollo Lunar Module.\n\nSurveyor 3 had helped answer one of humanity's most important questions before astronauts landed and explored the Moon.",
    start: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_7_START,
    peakStart: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_7_PEAK_START,
    peakEnd: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_7_PEAK_END,
    end: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_7_END,
  },
  {
    stage: 8,
    corner: 'upper-right',
    text: 'Its television camera had two different lenses, allowing scientists to photograph the landscape at different levels of detail. A movable mirror helped it look in different directions.',
    start: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_8_START,
    peakStart: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_8_PEAK_START,
    peakEnd: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_8_PEAK_END,
    end: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_8_END,
  },
  {
    stage: 9,
    corner: 'lower-right',
    text: 'On 4 May 1967, two days after the lunar night began, Surveyor 3 stopped responding to commands from Earth. Its mission had come to an end.',
    start: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_9_START,
    peakStart: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_9_PEAK_START,
    peakEnd: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_9_PEAK_END,
    end: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_9_END,
  },
  {
    stage: 10,
    corner: 'upper-left',
    text: 'More than two years later, another spacecraft arrived nearby. On 19 November 1969, Apollo 12 astronauts Charles Conrad and Alan Bean walked to Surveyor 3.',
    start: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_10_START,
    peakStart: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_10_PEAK_START,
    peakEnd: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_10_PEAK_END,
    end: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_10_END,
  },
  {
    stage: 11,
    corner: 'lower-left',
    text: 'They were only about 180 metres away when they landed the day before. During their second Moonwalk, they visited the little lander and recovered some of its parts, including its camera system and soil scoop.',
    start: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_11_START,
    peakStart: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_11_PEAK_START,
    peakEnd: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_11_PEAK_END,
    end: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_11_END,
  },
  {
    stage: 12,
    corner: 'upper-right',
    text: 'Those pieces travelled back to Earth so scientists could study what nearly two and a half years on the Moon had done to them.\n\nSurveyor 3 had finished its mission, but it still had one more scientific story to tell.',
    start: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_12_START,
    peakStart: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_12_PEAK_START,
    peakEnd: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_12_PEAK_END,
    end: TIMELINE_STAGES.SURVEYOR3_ORBIT_STAGE_12_END,
  },
];

// =============================================================================
// SOJOURNER ROVER (MARS PATHFINDER) — CINEMATIC STORYTELLING NARRATIONS
// =============================================================================

export const SOJOURNER_INTRO_NARRATIONS: Apollo11OrbitNarrationItem[] = [
  {
    stage: 1,
    corner: 'lower-right',
    text: 'On 4 December 1996, a new robotic explorer began its journey from Earth. It was heading towards a planet that was still full of unanswered questions.',
    start: TIMELINE_STAGES.SOJOURNER_INTRO_1_START,
    peakStart: TIMELINE_STAGES.SOJOURNER_INTRO_1_PEAK_START,
    peakEnd: TIMELINE_STAGES.SOJOURNER_INTRO_1_PEAK_END,
    end: TIMELINE_STAGES.SOJOURNER_INTRO_1_END,
  },
  {
    stage: 2,
    corner: 'upper-left',
    text: "Its destination was Mars. Scientists had chosen a place called Ares Vallis, an ancient floodplain filled with rocks that might hold clues to the planet's past.",
    start: TIMELINE_STAGES.SOJOURNER_INTRO_2_START,
    peakStart: TIMELINE_STAGES.SOJOURNER_INTRO_2_PEAK_START,
    peakEnd: TIMELINE_STAGES.SOJOURNER_INTRO_2_PEAK_END,
    end: TIMELINE_STAGES.SOJOURNER_INTRO_2_END,
  },
  {
    stage: 3,
    corner: 'lower-left',
    text: 'On 4 July 1997, the spacecraft arrived. But it carried something special: a tiny robotic explorer that would soon become the first rover to explore the surface of Mars.',
    start: TIMELINE_STAGES.SOJOURNER_INTRO_3_START,
    peakStart: TIMELINE_STAGES.SOJOURNER_INTRO_3_PEAK_START,
    peakEnd: TIMELINE_STAGES.SOJOURNER_INTRO_3_PEAK_END,
    end: TIMELINE_STAGES.SOJOURNER_INTRO_3_END,
  },
  {
    stage: 4,
    corner: 'upper-right',
    text: 'Its name was Sojourner. It weighed just 10.6 kilograms, but it was about to make history.',
    start: TIMELINE_STAGES.SOJOURNER_INTRO_4_START,
    peakStart: TIMELINE_STAGES.SOJOURNER_INTRO_4_PEAK_START,
    peakEnd: TIMELINE_STAGES.SOJOURNER_INTRO_4_PEAK_END,
    end: TIMELINE_STAGES.SOJOURNER_INTRO_4_END,
  },
];

export const SOJOURNER_STORY_NARRATIONS: Apollo11OrbitNarrationItem[] = [
  {
    stage: 1,
    corner: 'lower-right',
    text: 'Sojourner was named after Sojourner Truth, an American civil-rights campaigner. It was a tiny explorer, standing just 30 centimetres tall and weighing only 10.6 kilograms.',
    start: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_1_START,
    peakStart: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_1_PEAK_START,
    peakEnd: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_1_PEAK_END,
    end: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_1_END,
  },
  {
    stage: 2,
    corner: 'upper-left',
    text: 'Its journey began inside the Mars Pathfinder lander. After the spacecraft safely settled on Mars, its companion rover was ready to begin an adventure of its own.',
    start: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_2_START,
    peakStart: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_2_PEAK_START,
    peakEnd: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_2_PEAK_END,
    end: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_2_END,
  },
  {
    stage: 3,
    corner: 'lower-left',
    text: "On the night of 5 July 1997, during the second Martian day, Sojourner stood up to its full height and carefully rolled down the lander's rear ramp onto the Martian surface.",
    start: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_3_START,
    peakStart: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_3_PEAK_START,
    peakEnd: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_3_PEAK_END,
    end: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_3_END,
  },
  {
    stage: 4,
    corner: 'upper-right',
    text: 'For the first time, a robotic rover was exploring the surface of Mars. It could move between rocks, examine different locations and investigate the mysterious landscape.',
    start: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_4_START,
    peakStart: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_4_PEAK_START,
    peakEnd: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_4_PEAK_END,
    end: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_4_END,
  },
  {
    stage: 5,
    corner: 'lower-right',
    text: 'Sojourner carried an instrument called the Alpha Proton X-ray Spectrometer. Scientists used it to study the chemical elements present in Martian rocks and soil.',
    start: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_5_START,
    peakStart: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_5_PEAK_START,
    peakEnd: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_5_PEAK_END,
    end: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_5_END,
  },
  {
    stage: 6,
    corner: 'upper-left',
    text: 'Its cameras and scientific instruments worked together with the Pathfinder lander. They helped scientists photograph the landscape, study rocks and understand the Martian environment.',
    start: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_6_START,
    peakStart: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_6_PEAK_START,
    peakEnd: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_6_PEAK_END,
    end: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_6_END,
  },
  {
    stage: 7,
    corner: 'lower-left',
    text: 'During the mission, Pathfinder returned more than 16,500 lander images, 550 rover images and over 15 chemical analyses of rocks and soil.',
    start: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_7_START,
    peakStart: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_7_PEAK_START,
    peakEnd: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_7_PEAK_END,
    end: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_7_END,
  },
  {
    stage: 8,
    corner: 'upper-right',
    text: 'The rocks and rounded pebbles discovered at Ares Vallis suggested something extraordinary: Mars may once have been much warmer and wetter, with flowing water shaping its surface.',
    start: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_8_START,
    peakStart: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_8_PEAK_START,
    peakEnd: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_8_PEAK_END,
    end: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_8_END,
  },
  {
    stage: 9,
    corner: 'lower-right',
    text: 'Scientists also studied Martian winds, dust, temperature changes and dust devils. They even observed clouds of water ice in the early morning sky.',
    start: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_9_START,
    peakStart: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_9_PEAK_START,
    peakEnd: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_9_PEAK_END,
    end: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_9_END,
  },
  {
    stage: 10,
    corner: 'upper-left',
    text: 'The mission continued returning information until 27 September 1997, when the final communication from Pathfinder was received.\n\nSojourner had completed a remarkable journey, helping humanity understand a world millions of kilometres away.',
    start: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_10_START,
    peakStart: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_10_PEAK_START,
    peakEnd: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_10_PEAK_END,
    end: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_10_END,
  },
  {
    stage: 11,
    corner: 'lower-left',
    text: 'It was only the beginning. What this tiny rover demonstrated would help inspire the much larger Mars rovers that followed.\n\nThe little explorer had changed the way humanity explored another planet.',
    start: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_11_START,
    peakStart: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_11_PEAK_START,
    peakEnd: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_11_PEAK_END,
    end: TIMELINE_STAGES.SOJOURNER_ORBIT_STAGE_11_END,
  },
];

/** Phase 1: Introducing the Twin Explorers (Mars Globe Overview) */
export const TWINS_INTRO_NARRATIONS: Apollo11OrbitNarrationItem[] = [
  {
    stage: 1,
    corner: 'lower-right',
    text: 'In 2004, two remarkable robotic explorers began a journey across Mars. They looked almost exactly alike, but each would write a different story.',
    start: TIMELINE_STAGES.TWINS_INTRO_STAGE_1_START,
    peakStart: TIMELINE_STAGES.TWINS_INTRO_STAGE_1_PEAK_START,
    peakEnd: TIMELINE_STAGES.TWINS_INTRO_STAGE_1_PEAK_END,
    end: TIMELINE_STAGES.TWINS_INTRO_STAGE_1_END,
  },
  {
    stage: 2,
    corner: 'upper-left',
    text: 'They were twins named Spirit and Opportunity. Their mission was to investigate the rocks and soil of Mars and search for clues that water had once existed there.',
    start: TIMELINE_STAGES.TWINS_INTRO_STAGE_2_START,
    peakStart: TIMELINE_STAGES.TWINS_INTRO_STAGE_2_PEAK_START,
    peakEnd: TIMELINE_STAGES.TWINS_INTRO_STAGE_2_PEAK_END,
    end: TIMELINE_STAGES.TWINS_INTRO_STAGE_2_END,
  },
  {
    stage: 3,
    corner: 'lower-left',
    text: 'But they were not going to the same place. Scientists sent them to two different regions, on opposite sides of the planet.',
    start: TIMELINE_STAGES.TWINS_INTRO_STAGE_3_START,
    peakStart: TIMELINE_STAGES.TWINS_INTRO_STAGE_3_PEAK_START,
    peakEnd: TIMELINE_STAGES.TWINS_INTRO_STAGE_3_PEAK_END,
    end: TIMELINE_STAGES.TWINS_INTRO_STAGE_3_END,
  },
  {
    stage: 4,
    corner: 'upper-right',
    text: 'One would explore a crater that might once have held a lake. The other would investigate a plain containing minerals that hinted at a wetter past.',
    start: TIMELINE_STAGES.TWINS_INTRO_STAGE_4_START,
    peakStart: TIMELINE_STAGES.TWINS_INTRO_STAGE_4_PEAK_START,
    peakEnd: TIMELINE_STAGES.TWINS_INTRO_STAGE_4_PEAK_END,
    end: TIMELINE_STAGES.TWINS_INTRO_STAGE_4_END,
  },
];

/** Phase 2: Spirit — Journey to Gusev Crater (Introductory Narrations) */
export const SPIRIT_INTRO_NARRATIONS: Apollo11OrbitNarrationItem[] = [
  {
    stage: 1,
    corner: 'lower-right',
    text: 'On 3 January 2004, the first of the two robotic twins reached the surface of Mars.',
    start: TIMELINE_STAGES.SPIRIT_INTRO_STAGE_1_START,
    peakStart: TIMELINE_STAGES.SPIRIT_INTRO_STAGE_1_PEAK_START,
    peakEnd: TIMELINE_STAGES.SPIRIT_INTRO_STAGE_1_PEAK_END,
    end: TIMELINE_STAGES.SPIRIT_INTRO_STAGE_1_END,
  },
  {
    stage: 2,
    corner: 'upper-left',
    text: 'Its destination was Gusev Crater, a gigantic impact crater that scientists believed might once have contained a lake.',
    start: TIMELINE_STAGES.SPIRIT_INTRO_STAGE_2_START,
    peakStart: TIMELINE_STAGES.SPIRIT_INTRO_STAGE_2_PEAK_START,
    peakEnd: TIMELINE_STAGES.SPIRIT_INTRO_STAGE_2_PEAK_END,
    end: TIMELINE_STAGES.SPIRIT_INTRO_STAGE_2_END,
  },
  {
    stage: 3,
    corner: 'lower-left',
    text: 'If water had once flowed here, the rocks scattered across the crater might preserve clues about an ancient Martian world.',
    start: TIMELINE_STAGES.SPIRIT_INTRO_STAGE_3_START,
    peakStart: TIMELINE_STAGES.SPIRIT_INTRO_STAGE_3_PEAK_START,
    peakEnd: TIMELINE_STAGES.SPIRIT_INTRO_STAGE_3_PEAK_END,
    end: TIMELINE_STAGES.SPIRIT_INTRO_STAGE_3_END,
  },
  {
    stage: 4,
    corner: 'upper-right',
    text: 'The little explorer was about to become a robotic geologist, examining rocks and soil on a planet millions of kilometres from Earth.',
    start: TIMELINE_STAGES.SPIRIT_INTRO_STAGE_4_START,
    peakStart: TIMELINE_STAGES.SPIRIT_INTRO_STAGE_4_PEAK_START,
    peakEnd: TIMELINE_STAGES.SPIRIT_INTRO_STAGE_4_PEAK_END,
    end: TIMELINE_STAGES.SPIRIT_INTRO_STAGE_4_END,
  },
];

/** Phase 3: Spirit's Story (Camera Orbit Narrations) */
export const SPIRIT_STORY_NARRATIONS: Apollo11OrbitNarrationItem[] = [
  {
    stage: 1,
    corner: 'lower-right',
    text: 'Spirit was designed to investigate the rocks and soil of Mars. It carried scientific instruments that helped scientists study the planet\'s geology and search for signs of ancient water.',
    start: TIMELINE_STAGES.SPIRIT_ORBIT_STAGE_1_START,
    peakStart: TIMELINE_STAGES.SPIRIT_ORBIT_STAGE_1_PEAK_START,
    peakEnd: TIMELINE_STAGES.SPIRIT_ORBIT_STAGE_1_PEAK_END,
    end: TIMELINE_STAGES.SPIRIT_ORBIT_STAGE_1_END,
  },
  {
    stage: 2,
    corner: 'upper-left',
    text: 'The rover explored Gusev Crater, examining rocks and geological formations that could reveal what Mars was like billions of years ago.',
    start: TIMELINE_STAGES.SPIRIT_ORBIT_STAGE_2_START,
    peakStart: TIMELINE_STAGES.SPIRIT_ORBIT_STAGE_2_PEAK_START,
    peakEnd: TIMELINE_STAGES.SPIRIT_ORBIT_STAGE_2_PEAK_END,
    end: TIMELINE_STAGES.SPIRIT_ORBIT_STAGE_2_END,
  },
  {
    stage: 3,
    corner: 'lower-left',
    text: 'As Spirit travelled across the Martian landscape, it investigated different rocks and soils, helping scientists understand the planet\'s geological history.',
    start: TIMELINE_STAGES.SPIRIT_ORBIT_STAGE_3_START,
    peakStart: TIMELINE_STAGES.SPIRIT_ORBIT_STAGE_3_PEAK_START,
    peakEnd: TIMELINE_STAGES.SPIRIT_ORBIT_STAGE_3_PEAK_END,
    end: TIMELINE_STAGES.SPIRIT_ORBIT_STAGE_3_END,
  },
  {
    stage: 4,
    corner: 'upper-right',
    text: 'Its observations contributed to an extraordinary discovery. Evidence from the twin rover mission showed that water had existed on the surface of Mars for long periods in the ancient past.',
    start: TIMELINE_STAGES.SPIRIT_ORBIT_STAGE_4_START,
    peakStart: TIMELINE_STAGES.SPIRIT_ORBIT_STAGE_4_PEAK_START,
    peakEnd: TIMELINE_STAGES.SPIRIT_ORBIT_STAGE_4_PEAK_END,
    end: TIMELINE_STAGES.SPIRIT_ORBIT_STAGE_4_END,
  },
  {
    stage: 5,
    corner: 'lower-right',
    text: 'Spirit travelled approximately 7.7 kilometres, or 4.8 miles, across Mars during its mission.',
    start: TIMELINE_STAGES.SPIRIT_ORBIT_STAGE_5_START,
    peakStart: TIMELINE_STAGES.SPIRIT_ORBIT_STAGE_5_PEAK_START,
    peakEnd: TIMELINE_STAGES.SPIRIT_ORBIT_STAGE_5_PEAK_END,
    end: TIMELINE_STAGES.SPIRIT_ORBIT_STAGE_5_END,
  },
  {
    stage: 6,
    corner: 'upper-left',
    text: 'But eventually, Spirit\'s journey came to an end. Its mission concluded in 2010, after years of exploration and discoveries.',
    start: TIMELINE_STAGES.SPIRIT_ORBIT_STAGE_6_START,
    peakStart: TIMELINE_STAGES.SPIRIT_ORBIT_STAGE_6_PEAK_START,
    peakEnd: TIMELINE_STAGES.SPIRIT_ORBIT_STAGE_6_PEAK_END,
    end: TIMELINE_STAGES.SPIRIT_ORBIT_STAGE_6_END,
  },
  {
    stage: 7,
    corner: 'lower-left',
    text: 'The little explorer could no longer continue its journey, but the scientific knowledge it had collected would continue helping future generations of Mars explorers.',
    start: TIMELINE_STAGES.SPIRIT_ORBIT_STAGE_7_START,
    peakStart: TIMELINE_STAGES.SPIRIT_ORBIT_STAGE_7_PEAK_START,
    peakEnd: TIMELINE_STAGES.SPIRIT_ORBIT_STAGE_7_PEAK_END,
    end: TIMELINE_STAGES.SPIRIT_ORBIT_STAGE_7_END,
  },
];

/** Phase 4: Opportunity — Journey to Meridiani Planum (Introductory Narrations) */
export const OPPORTUNITY_INTRO_NARRATIONS: Apollo11OrbitNarrationItem[] = [
  {
    stage: 1,
    corner: 'lower-right',
    text: 'Just three weeks after Spirit arrived, its twin Opportunity reached the other side of Mars.',
    start: TIMELINE_STAGES.OPPORTUNITY_INTRO_STAGE_1_START,
    peakStart: TIMELINE_STAGES.OPPORTUNITY_INTRO_STAGE_1_PEAK_START,
    peakEnd: TIMELINE_STAGES.OPPORTUNITY_INTRO_STAGE_1_PEAK_END,
    end: TIMELINE_STAGES.OPPORTUNITY_INTRO_STAGE_1_END,
  },
  {
    stage: 2,
    corner: 'upper-left',
    text: 'Its landing destination was Meridiani Planum, a wide Martian plain containing minerals that suggested a history involving water.',
    start: TIMELINE_STAGES.OPPORTUNITY_INTRO_STAGE_2_START,
    peakStart: TIMELINE_STAGES.OPPORTUNITY_INTRO_STAGE_2_PEAK_START,
    peakEnd: TIMELINE_STAGES.OPPORTUNITY_INTRO_STAGE_2_PEAK_END,
    end: TIMELINE_STAGES.OPPORTUNITY_INTRO_STAGE_2_END,
  },
  {
    stage: 3,
    corner: 'lower-left',
    text: 'Scientists hoped that the rocks and soil here would preserve evidence of a very different chapter in Mars\' ancient past.',
    start: TIMELINE_STAGES.OPPORTUNITY_INTRO_STAGE_3_START,
    peakStart: TIMELINE_STAGES.OPPORTUNITY_INTRO_STAGE_3_PEAK_START,
    peakEnd: TIMELINE_STAGES.OPPORTUNITY_INTRO_STAGE_3_PEAK_END,
    end: TIMELINE_STAGES.OPPORTUNITY_INTRO_STAGE_3_END,
  },
  {
    stage: 4,
    corner: 'upper-right',
    text: 'Two identical explorers had arrived in two different places. Now the second twin was ready to begin its extraordinary journey.',
    start: TIMELINE_STAGES.OPPORTUNITY_INTRO_STAGE_4_START,
    peakStart: TIMELINE_STAGES.OPPORTUNITY_INTRO_STAGE_4_PEAK_START,
    peakEnd: TIMELINE_STAGES.OPPORTUNITY_INTRO_STAGE_4_PEAK_END,
    end: TIMELINE_STAGES.OPPORTUNITY_INTRO_STAGE_4_END,
  },
];

/** Phase 5: Opportunity's Story (Camera Orbit Narrations) */
export const OPPORTUNITY_STORY_NARRATIONS: Apollo11OrbitNarrationItem[] = [
  {
    stage: 1,
    corner: 'lower-right',
    text: 'Opportunity was built to search for evidence that water had once flowed across Mars. Its mission began with a simple question: what secrets were hidden inside the rocks of this ancient plain?',
    start: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_1_START,
    peakStart: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_1_PEAK_START,
    peakEnd: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_1_PEAK_END,
    end: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_1_END,
  },
  {
    stage: 2,
    corner: 'upper-left',
    text: 'At Meridiani Planum, the rover discovered geological evidence that water had once changed the rocks and minerals of the Martian landscape.',
    start: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_2_START,
    peakStart: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_2_PEAK_START,
    peakEnd: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_2_PEAK_END,
    end: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_2_END,
  },
  {
    stage: 3,
    corner: 'lower-left',
    text: 'Its cameras captured thousands of photographs, allowing scientists on Earth to examine places they could never visit themselves.',
    start: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_3_START,
    peakStart: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_3_PEAK_START,
    peakEnd: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_3_PEAK_END,
    end: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_3_END,
  },
  {
    stage: 4,
    corner: 'upper-right',
    text: 'Opportunity\'s solar panels needed sunlight to generate electricity. Sometimes Martian winds helped by sweeping dust away from the panels, allowing the rover to collect more energy.',
    start: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_4_START,
    peakStart: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_4_PEAK_START,
    peakEnd: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_4_PEAK_END,
    end: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_4_END,
  },
  {
    stage: 5,
    corner: 'lower-right',
    text: 'Its journey became extraordinary. Opportunity travelled approximately 45.16 kilometres, or 28.06 miles, across the Martian surface.',
    start: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_5_START,
    peakStart: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_5_PEAK_START,
    peakEnd: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_5_PEAK_END,
    end: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_5_END,
  },
  {
    stage: 6,
    corner: 'upper-left',
    text: 'Its original mission was intended to last far less time than the journey it eventually completed. For more than fourteen years, Opportunity continued exploring a world far beyond Earth.',
    start: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_6_START,
    peakStart: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_6_PEAK_START,
    peakEnd: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_6_PEAK_END,
    end: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_6_END,
  },
  {
    stage: 7,
    corner: 'lower-left',
    text: 'On 10 June 2018, Opportunity sent its final communication. A planet-wide dust storm had covered its location, preventing the solar-powered rover from receiving enough sunlight.',
    start: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_7_START,
    peakStart: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_7_PEAK_START,
    peakEnd: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_7_PEAK_END,
    end: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_7_END,
  },
  {
    stage: 8,
    corner: 'upper-right',
    text: 'NASA continued trying to establish contact, but the little explorer never answered again. Its mission was officially concluded in February 2019.',
    start: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_8_START,
    peakStart: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_8_PEAK_START,
    peakEnd: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_8_PEAK_END,
    end: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_8_END,
  },
  {
    stage: 9,
    corner: 'lower-right',
    text: 'Opportunity may have fallen silent, but the evidence it discovered helped scientists understand that ancient Mars was once a much wetter world.',
    start: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_9_START,
    peakStart: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_9_PEAK_START,
    peakEnd: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_9_PEAK_END,
    end: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_9_END,
  },
  {
    stage: 10,
    corner: 'upper-left',
    text: 'For many years, Opportunity held the record for the greatest distance travelled by a human-made vehicle on another world.\n\nOn 11 October 2026, its successor Perseverance passed that record, reaching more than 45.22 kilometres.\n\nOpportunity had helped make that achievement possible.',
    start: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_10_START,
    peakStart: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_10_PEAK_START,
    peakEnd: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_10_PEAK_END,
    end: TIMELINE_STAGES.OPPORTUNITY_ORBIT_STAGE_10_END,
  },
];

export interface TwinRoverStats {
  name: string;
  location: string;
  landingDate: string;
  distance: string;
  conclusion: string;
}

export const TWINS_COMPARISON_DATA = {
  spirit: {
    name: 'SPIRIT',
    location: 'Gusev Crater',
    landingDate: '3 January 2004',
    distance: '7.7 km',
    conclusion: 'Mission concluded: 2010',
  } as TwinRoverStats,
  opportunity: {
    name: 'OPPORTUNITY',
    location: 'Meridiani Planum',
    landingDate: '24 January 2004',
    distance: '45.16 km',
    conclusion: 'Final communication: 10 June 2018',
  } as TwinRoverStats,
};

export interface TwinClosingNarrationItem {
  stage: number;
  corner: 'lower-right' | 'upper-left' | 'lower-left' | 'upper-right';
  text: string;
  start: number;
  peakStart: number;
  peakEnd: number;
  end: number;
}

export const TWINS_CLOSING_NARRATIONS: TwinClosingNarrationItem[] = [
  {
    stage: 1,
    corner: 'lower-right',
    text: 'They began as identical twins, sent to different sides of Mars.',
    start: 1.658,
    peakStart: 1.6585,
    peakEnd: 1.6610,
    end: 1.6616,
  },
  {
    stage: 2,
    corner: 'upper-left',
    text: 'Spirit explored Gusev Crater.',
    start: 1.6616,
    peakStart: 1.6621,
    peakEnd: 1.6646,
    end: 1.6652,
  },
  {
    stage: 3,
    corner: 'lower-left',
    text: 'Opportunity journeyed across Meridiani Planum.',
    start: 1.6652,
    peakStart: 1.6657,
    peakEnd: 1.6682,
    end: 1.6688,
  },
  {
    stage: 4,
    corner: 'upper-right',
    text: 'One travelled 7.7 kilometres. The other travelled more than 45 kilometres.',
    start: 1.6688,
    peakStart: 1.6693,
    peakEnd: 1.6718,
    end: 1.6724,
  },
  {
    stage: 5,
    corner: 'lower-right',
    text: 'Together, they changed what humanity understood about the history of water on Mars.',
    start: 1.6724,
    peakStart: 1.6729,
    peakEnd: 1.6754,
    end: 1.6760,
  },
  {
    stage: 6,
    corner: 'upper-left',
    text: 'Their machines were built together, but their journeys became two extraordinary stories.',
    start: 1.6760,
    peakStart: 1.6765,
    peakEnd: 1.6795,
    end: 1.6800,
  },
];

/** Phase 1: Leaving Mars & Entering Deep Space (Introductory Narrations) */
export const KEPLER_INTRO_NARRATIONS: Apollo11OrbitNarrationItem[] = [
  {
    stage: 1,
    corner: 'lower-right',
    text: 'Our journey has taken us across the Moon and Mars. But not every explorer was sent to walk upon another world\'s surface.',
    start: TIMELINE_STAGES.KEPLER_INTRO_STAGE_1_START,
    peakStart: TIMELINE_STAGES.KEPLER_INTRO_STAGE_1_PEAK_START,
    peakEnd: TIMELINE_STAGES.KEPLER_INTRO_STAGE_1_PEAK_END,
    end: TIMELINE_STAGES.KEPLER_INTRO_STAGE_1_END,
  },
  {
    stage: 2,
    corner: 'upper-left',
    text: 'Some machines were designed to look much farther away, towards distant stars and planets hidden beyond our own Solar System.',
    start: TIMELINE_STAGES.KEPLER_INTRO_STAGE_2_START,
    peakStart: TIMELINE_STAGES.KEPLER_INTRO_STAGE_2_PEAK_START,
    peakEnd: TIMELINE_STAGES.KEPLER_INTRO_STAGE_2_PEAK_END,
    end: TIMELINE_STAGES.KEPLER_INTRO_STAGE_2_END,
  },
  {
    stage: 3,
    corner: 'lower-left',
    text: 'In 2009, NASA launched an extraordinary space telescope with one ambitious mission: to discover how many planets existed beyond our Solar System.',
    start: TIMELINE_STAGES.KEPLER_INTRO_STAGE_3_START,
    peakStart: TIMELINE_STAGES.KEPLER_INTRO_STAGE_3_PEAK_START,
    peakEnd: TIMELINE_STAGES.KEPLER_INTRO_STAGE_3_PEAK_END,
    end: TIMELINE_STAGES.KEPLER_INTRO_STAGE_3_END,
  },
  {
    stage: 4,
    corner: 'upper-right',
    text: 'Its name was Kepler. It would spend years watching distant stars, searching for the tiny signals of planets passing in front of them.',
    start: TIMELINE_STAGES.KEPLER_INTRO_STAGE_4_START,
    peakStart: TIMELINE_STAGES.KEPLER_INTRO_STAGE_4_PEAK_START,
    peakEnd: TIMELINE_STAGES.KEPLER_INTRO_STAGE_4_PEAK_END,
    end: TIMELINE_STAGES.KEPLER_INTRO_STAGE_4_END,
  },
];

/** Phase 4 & 5: Kepler Camera Orbit & 8 Concise Story Moments (Child-Friendly Narrative) */
export const KEPLER_STORY_NARRATIONS: Apollo11OrbitNarrationItem[] = [
  {
    stage: 1,
    corner: 'lower-right',
    text: 'In 2009, NASA launched a special telescope with an extraordinary mission: to discover planets orbiting distant stars.',
    start: TIMELINE_STAGES.KEPLER_ORBIT_STAGE_1_START,
    peakStart: TIMELINE_STAGES.KEPLER_ORBIT_STAGE_1_PEAK_START,
    peakEnd: TIMELINE_STAGES.KEPLER_ORBIT_STAGE_1_PEAK_END,
    end: TIMELINE_STAGES.KEPLER_ORBIT_STAGE_1_END,
  },
  {
    stage: 2,
    corner: 'upper-left',
    text: 'Kepler spent its days watching thousands of stars. It searched for tiny dips in their brightness, clues that a planet was passing in front of them.',
    start: TIMELINE_STAGES.KEPLER_ORBIT_STAGE_2_START,
    peakStart: TIMELINE_STAGES.KEPLER_ORBIT_STAGE_2_PEAK_START,
    peakEnd: TIMELINE_STAGES.KEPLER_ORBIT_STAGE_2_PEAK_END,
    end: TIMELINE_STAGES.KEPLER_ORBIT_STAGE_2_END,
  },
  {
    stage: 3,
    corner: 'lower-left',
    text: 'Within its first six weeks, Kepler discovered five new planets. Soon, scientists realized that our galaxy was filled with worlds they had never imagined.',
    start: TIMELINE_STAGES.KEPLER_ORBIT_STAGE_3_START,
    peakStart: TIMELINE_STAGES.KEPLER_ORBIT_STAGE_3_PEAK_START,
    peakEnd: TIMELINE_STAGES.KEPLER_ORBIT_STAGE_3_PEAK_END,
    end: TIMELINE_STAGES.KEPLER_ORBIT_STAGE_3_END,
  },
  {
    stage: 4,
    corner: 'upper-right',
    text: 'In 2013, Kepler lost another of its pointing wheels. Its original mission seemed to be over. But the engineers on Earth had a clever idea.',
    start: TIMELINE_STAGES.KEPLER_ORBIT_STAGE_4_START,
    peakStart: TIMELINE_STAGES.KEPLER_ORBIT_STAGE_4_PEAK_START,
    peakEnd: TIMELINE_STAGES.KEPLER_ORBIT_STAGE_4_PEAK_END,
    end: TIMELINE_STAGES.KEPLER_ORBIT_STAGE_4_END,
  },
  {
    stage: 5,
    corner: 'lower-right',
    text: 'By using the gentle pressure of sunlight to help control its direction, Kepler began a new mission called K2. Its journey was far from finished.',
    start: TIMELINE_STAGES.KEPLER_ORBIT_STAGE_5_START,
    peakStart: TIMELINE_STAGES.KEPLER_ORBIT_STAGE_5_PEAK_START,
    peakEnd: TIMELINE_STAGES.KEPLER_ORBIT_STAGE_5_PEAK_END,
    end: TIMELINE_STAGES.KEPLER_ORBIT_STAGE_5_END,
  },
  {
    stage: 6,
    corner: 'upper-left',
    text: 'Kepler eventually helped discover more than 2,600 planets beyond our Solar System. Some orbit their stars at distances where liquid water might exist.',
    start: TIMELINE_STAGES.KEPLER_ORBIT_STAGE_6_START,
    peakStart: TIMELINE_STAGES.KEPLER_ORBIT_STAGE_6_PEAK_START,
    peakEnd: TIMELINE_STAGES.KEPLER_ORBIT_STAGE_6_PEAK_END,
    end: TIMELINE_STAGES.KEPLER_ORBIT_STAGE_6_END,
  },
  {
    stage: 7,
    corner: 'lower-left',
    text: 'After nine years in space, Kepler finally ran out of fuel. NASA retired the telescope on 30 October 2018.',
    start: TIMELINE_STAGES.KEPLER_ORBIT_STAGE_7_START,
    peakStart: TIMELINE_STAGES.KEPLER_ORBIT_STAGE_7_PEAK_START,
    peakEnd: TIMELINE_STAGES.KEPLER_ORBIT_STAGE_7_PEAK_END,
    end: TIMELINE_STAGES.KEPLER_ORBIT_STAGE_7_END,
  },
  {
    stage: 8,
    corner: 'upper-right',
    text: 'Kepler could no longer watch the stars, but the discoveries it left behind changed how humanity sees the universe. We learned that our Solar System is just one of countless planetary systems.',
    start: TIMELINE_STAGES.KEPLER_ORBIT_STAGE_8_START,
    peakStart: TIMELINE_STAGES.KEPLER_ORBIT_STAGE_8_PEAK_START,
    peakEnd: TIMELINE_STAGES.KEPLER_ORBIT_STAGE_8_PEAK_END,
    end: TIMELINE_STAGES.KEPLER_ORBIT_STAGE_8_END,
  },
];

export interface KeplerEngineeringItem {
  id: string;
  title: string;
  paragraphs: string[];
  text: string;
  cameraPos: [number, number, number];
  cameraLook: [number, number, number];
  start: number;
  peakStart: number;
  peakEnd: number;
  end: number;
}

export const KEPLER_ENGINEERING_POINTS: KeplerEngineeringItem[] = [
  {
    id: 'aperture',
    title: 'TELESCOPE APERTURE',
    paragraphs: [
      'Kepler utilized a specialized Schmidt telescope design with an entrance aperture approximately one metre wide.',
      'An angled sunshade baffle protected the sensitive optics from stray solar glare, allowing only parallel light from target stars to enter.',
    ],
    text: 'Kepler utilized a specialized Schmidt telescope design with an entrance aperture approximately one metre wide. An angled sunshade baffle protected the sensitive optics from stray solar glare, allowing only parallel light from target stars to enter.',
    cameraPos: [0.0, 1.4, 2.6],
    cameraLook: [0.0, 0.8, 0.2],
    start: TIMELINE_STAGES.KEPLER_ENG_1_START,
    peakStart: TIMELINE_STAGES.KEPLER_ENG_1_PEAK_START,
    peakEnd: TIMELINE_STAGES.KEPLER_ENG_1_PEAK_END,
    end: TIMELINE_STAGES.KEPLER_ENG_1_END,
  },
  {
    id: 'mirror',
    title: 'PRIMARY MIRROR',
    paragraphs: [
      'At the bottom of the telescope tube sat an ultralightweight 1.4-metre honeycomb primary mirror, engineered to collect faint incoming starlight across deep space.',
      'Its expansive gathering surface provided the sensitivity required to monitor more than 150,000 stars simultaneously in a single field of view.',
    ],
    text: 'At the bottom of the telescope tube sat an ultralightweight 1.4-metre honeycomb primary mirror, engineered to collect faint incoming starlight across deep space. Its expansive gathering surface provided the sensitivity required to monitor more than 150,000 stars simultaneously in a single field of view.',
    cameraPos: [1.2, -0.6, -2.2],
    cameraLook: [0.0, -0.2, -0.6],
    start: TIMELINE_STAGES.KEPLER_ENG_2_START,
    peakStart: TIMELINE_STAGES.KEPLER_ENG_2_PEAK_START,
    peakEnd: TIMELINE_STAGES.KEPLER_ENG_2_PEAK_END,
    end: TIMELINE_STAGES.KEPLER_ENG_2_END,
  },
  {
    id: 'sensor-array',
    title: 'IMAGE SENSOR ARRAY',
    paragraphs: [
      "Suspended in the optical path was Kepler's curved focal plane: an array of 42 charge-coupled devices forming a 95-megapixel digital photometer.",
      'Rather than capturing conventional photographs, the sensors recorded minute fluctuations in stellar brightness every thirty minutes, unmasking hidden planetary transits.',
    ],
    text: "Suspended in the optical path was Kepler's curved focal plane: an array of 42 charge-coupled devices forming a 95-megapixel digital photometer. Rather than capturing conventional photographs, the sensors recorded minute fluctuations in stellar brightness every thirty minutes, unmasking hidden planetary transits.",
    cameraPos: [0.0, 0.7, 1.7],
    cameraLook: [0.0, 0.35, 0.0],
    start: TIMELINE_STAGES.KEPLER_ENG_3_START,
    peakStart: TIMELINE_STAGES.KEPLER_ENG_3_PEAK_START,
    peakEnd: TIMELINE_STAGES.KEPLER_ENG_3_PEAK_END,
    end: TIMELINE_STAGES.KEPLER_ENG_3_END,
  },
  {
    id: 'pointing-system',
    title: 'THE POINTING SYSTEM',
    paragraphs: [
      'Kepler relied on four high-precision reaction wheels to maintain its precise orientation towards distant stars.',
      'When one of its wheels failed in 2013, engineers faced a difficult challenge. Their solution would give the telescope an unexpected second life.',
    ],
    text: 'Kepler relied on four high-precision reaction wheels to maintain its precise orientation towards distant stars. When one of its wheels failed in 2013, engineers faced a difficult challenge. Their solution would give the telescope an unexpected second life.',
    cameraPos: [-2.1, -0.2, 0.8],
    cameraLook: [-0.4, -0.1, 0.0],
    start: TIMELINE_STAGES.KEPLER_ENG_4_START,
    peakStart: TIMELINE_STAGES.KEPLER_ENG_4_PEAK_START,
    peakEnd: TIMELINE_STAGES.KEPLER_ENG_4_PEAK_END,
    end: TIMELINE_STAGES.KEPLER_ENG_4_END,
  },
  {
    id: 'k2-innovation',
    title: 'THE K2 INNOVATION',
    paragraphs: [
      'Engineers oriented Kepler so that pressure from sunlight striking the spacecraft was balanced symmetrically, acting as a virtual third reaction wheel.',
      'This ingenious solution allowed the telescope to resume planet-hunting in a mission called K2, extending its life by five years and discovering hundreds more alien worlds.',
    ],
    text: 'Engineers oriented Kepler so that pressure from sunlight striking the spacecraft was balanced symmetrically, acting as a virtual third reaction wheel. This ingenious solution allowed the telescope to resume planet-hunting in a mission called K2, extending its life by five years and discovering hundreds more alien worlds.',
    cameraPos: [-1.7, 1.1, 2.3],
    cameraLook: [0.0, 0.4, 0.0],
    start: TIMELINE_STAGES.KEPLER_ENG_5_START,
    peakStart: TIMELINE_STAGES.KEPLER_ENG_5_PEAK_START,
    peakEnd: TIMELINE_STAGES.KEPLER_ENG_5_PEAK_END,
    end: TIMELINE_STAGES.KEPLER_ENG_5_END,
  },
];

/** Phase 7: Kepler's Legacy (Reflective Narrations) */
export const KEPLER_LEGACY_NARRATIONS: Apollo11OrbitNarrationItem[] = [
  {
    stage: 1,
    corner: 'lower-right',
    text: 'Before Kepler, humanity had discovered very few planets beyond our Solar System. After its mission, we knew that distant planetary systems were everywhere.',
    start: TIMELINE_STAGES.KEPLER_LEGACY_STAGE_1_START,
    peakStart: TIMELINE_STAGES.KEPLER_LEGACY_STAGE_1_PEAK_START,
    peakEnd: TIMELINE_STAGES.KEPLER_LEGACY_STAGE_1_PEAK_END,
    end: TIMELINE_STAGES.KEPLER_LEGACY_STAGE_1_END,
  },
  {
    stage: 2,
    corner: 'upper-left',
    text: 'Its discoveries gave scientists a new understanding of our galaxy and helped future missions continue the search for distant worlds.',
    start: TIMELINE_STAGES.KEPLER_LEGACY_STAGE_2_START,
    peakStart: TIMELINE_STAGES.KEPLER_LEGACY_STAGE_2_PEAK_START,
    peakEnd: TIMELINE_STAGES.KEPLER_LEGACY_STAGE_2_PEAK_END,
    end: TIMELINE_STAGES.KEPLER_LEGACY_STAGE_2_END,
  },
  {
    stage: 3,
    corner: 'lower-left',
    text: 'Kepler can no longer collect new observations, but the information it gathered continues to help researchers discover and study planets.',
    start: TIMELINE_STAGES.KEPLER_LEGACY_STAGE_3_START,
    peakStart: TIMELINE_STAGES.KEPLER_LEGACY_STAGE_3_PEAK_START,
    peakEnd: TIMELINE_STAGES.KEPLER_LEGACY_STAGE_3_PEAK_END,
    end: TIMELINE_STAGES.KEPLER_LEGACY_STAGE_3_END,
  },
  {
    stage: 4,
    corner: 'upper-right',
    text: 'Its greatest discovery may have been showing us something simple yet extraordinary: our Solar System is just one of countless planetary systems in the Milky Way.',
    start: TIMELINE_STAGES.KEPLER_LEGACY_STAGE_4_START,
    peakStart: TIMELINE_STAGES.KEPLER_LEGACY_STAGE_4_PEAK_START,
    peakEnd: TIMELINE_STAGES.KEPLER_LEGACY_STAGE_4_PEAK_END,
    end: TIMELINE_STAGES.KEPLER_LEGACY_STAGE_4_END,
  },
];

/** =========================================================================
 * EPILOGUE NARRATION DATASETS
 * ========================================================================= */

/** Phase 1: Leaving Kepler Behind (Lower Right) */
export const EPILOGUE_P1_NARRATION: Apollo11OrbitNarrationItem = {
  stage: 1,
  corner: 'lower-right',
  text: 'For nine years, a small telescope travelled through space, watching distant stars and discovering worlds we had never known existed.',
  start: TIMELINE_STAGES.EPILOGUE_P1_NARRATION_START,
  peakStart: TIMELINE_STAGES.EPILOGUE_P1_NARRATION_PEAK_START,
  peakEnd: TIMELINE_STAGES.EPILOGUE_P1_NARRATION_PEAK_END,
  end: TIMELINE_STAGES.EPILOGUE_P1_NARRATION_END,
};

/** Phase 2: Remembering the Journey — Symbolic Visual Montage (3 Stages) */
export const EPILOGUE_MONTAGE_NARRATIONS: Apollo11OrbitNarrationItem[] = [
  {
    stage: 1,
    corner: 'upper-left',
    text: 'On the Moon, small machines helped humanity take its first steps into another world.',
    start: TIMELINE_STAGES.EPILOGUE_P2_MOON_NARRATION_START,
    peakStart: TIMELINE_STAGES.EPILOGUE_P2_MOON_NARRATION_PEAK_START,
    peakEnd: TIMELINE_STAGES.EPILOGUE_P2_MOON_NARRATION_PEAK_END,
    end: TIMELINE_STAGES.EPILOGUE_P2_MOON_NARRATION_END,
  },
  {
    stage: 2,
    corner: 'lower-right',
    text: 'On Mars, tiny robotic explorers crossed unfamiliar landscapes, examined ancient rocks and helped uncover a world shaped by water.',
    start: TIMELINE_STAGES.EPILOGUE_P2_MARS_NARRATION_START,
    peakStart: TIMELINE_STAGES.EPILOGUE_P2_MARS_NARRATION_PEAK_START,
    peakEnd: TIMELINE_STAGES.EPILOGUE_P2_MARS_NARRATION_PEAK_END,
    end: TIMELINE_STAGES.EPILOGUE_P2_MARS_NARRATION_END,
  },
  {
    stage: 3,
    corner: 'upper-left',
    text: 'Far beyond our neighbouring worlds, Kepler watched distant stars and revealed thousands of planets hidden in our galaxy.',
    start: TIMELINE_STAGES.EPILOGUE_P2_STARS_NARRATION_START,
    peakStart: TIMELINE_STAGES.EPILOGUE_P2_STARS_NARRATION_PEAK_START,
    peakEnd: TIMELINE_STAGES.EPILOGUE_P2_STARS_NARRATION_PEAK_END,
    end: TIMELINE_STAGES.EPILOGUE_P2_STARS_NARRATION_END,
  },
];

/** Phase 3: The Final Reflection — Earth in Deep Space (7 Stages) */
export const EPILOGUE_EARTH_NARRATIONS: Apollo11OrbitNarrationItem[] = [
  {
    stage: 1,
    corner: 'lower-right',
    text: 'They were built by people on a small blue planet, carrying cameras, instruments, wheels and dreams into the unknown.',
    start: TIMELINE_STAGES.EPILOGUE_P3_STAGE_1_START,
    peakStart: TIMELINE_STAGES.EPILOGUE_P3_STAGE_1_PEAK_START,
    peakEnd: TIMELINE_STAGES.EPILOGUE_P3_STAGE_1_PEAK_END,
    end: TIMELINE_STAGES.EPILOGUE_P3_STAGE_1_END,
  },
  {
    stage: 2,
    corner: 'upper-left',
    text: 'Some travelled across the Moon. Others explored the red deserts of Mars. One watched distant stars for worlds beyond our own.',
    start: TIMELINE_STAGES.EPILOGUE_P3_STAGE_2_START,
    peakStart: TIMELINE_STAGES.EPILOGUE_P3_STAGE_2_PEAK_START,
    peakEnd: TIMELINE_STAGES.EPILOGUE_P3_STAGE_2_PEAK_END,
    end: TIMELINE_STAGES.EPILOGUE_P3_STAGE_2_END,
  },
  {
    stage: 3,
    corner: 'lower-left',
    text: 'Their journeys were different, but they shared one purpose: to help humanity understand the universe a little better.',
    start: TIMELINE_STAGES.EPILOGUE_P3_STAGE_3_START,
    peakStart: TIMELINE_STAGES.EPILOGUE_P3_STAGE_3_PEAK_START,
    peakEnd: TIMELINE_STAGES.EPILOGUE_P3_STAGE_3_PEAK_END,
    end: TIMELINE_STAGES.EPILOGUE_P3_STAGE_3_END,
  },
  {
    stage: 4,
    corner: 'upper-right',
    text: 'Some stopped working. Some fell silent. Some still contribute to scientific discoveries.\n\nBut none of their journeys were meaningless.',
    start: TIMELINE_STAGES.EPILOGUE_P3_STAGE_4_START,
    peakStart: TIMELINE_STAGES.EPILOGUE_P3_STAGE_4_PEAK_START,
    peakEnd: TIMELINE_STAGES.EPILOGUE_P3_STAGE_4_PEAK_END,
    end: TIMELINE_STAGES.EPILOGUE_P3_STAGE_4_END,
  },
  {
    stage: 5,
    corner: 'lower-right',
    text: 'Every photograph, every measurement and every discovery became a piece of knowledge that future explorers could build upon.',
    start: TIMELINE_STAGES.EPILOGUE_P3_STAGE_5_START,
    peakStart: TIMELINE_STAGES.EPILOGUE_P3_STAGE_5_PEAK_START,
    peakEnd: TIMELINE_STAGES.EPILOGUE_P3_STAGE_5_PEAK_END,
    end: TIMELINE_STAGES.EPILOGUE_P3_STAGE_5_END,
  },
  {
    stage: 6,
    corner: 'upper-left',
    text: 'Because exploration isn\'t only about reaching another world.\n\nIt\'s about asking questions, discovering answers, and finding new questions waiting beyond them.',
    start: TIMELINE_STAGES.EPILOGUE_P3_STAGE_6_START,
    peakStart: TIMELINE_STAGES.EPILOGUE_P3_STAGE_6_PEAK_START,
    peakEnd: TIMELINE_STAGES.EPILOGUE_P3_STAGE_6_PEAK_END,
    end: TIMELINE_STAGES.EPILOGUE_P3_STAGE_6_END,
  },
  {
    stage: 7,
    corner: 'lower-left',
    text: 'And somewhere, beyond everything we have already explored, another discovery is waiting.',
    start: TIMELINE_STAGES.EPILOGUE_P3_STAGE_7_START,
    peakStart: TIMELINE_STAGES.EPILOGUE_P3_STAGE_7_PEAK_START,
    peakEnd: TIMELINE_STAGES.EPILOGUE_P3_STAGE_7_PEAK_END,
    end: TIMELINE_STAGES.EPILOGUE_P3_STAGE_7_END,
  },
];
