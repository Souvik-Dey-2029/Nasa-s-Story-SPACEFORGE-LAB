export interface SpacecraftComponentAnnotation {
  id: string;
  name: string;
  function: string;
  specs: string;
  dependencies: string;
}

export interface SpacecraftCatalogItem {
  id: string;
  name: string;
  mission: string;
  destination: string;
  launchYear: number;
  organization: string;
  modelPath: string;
  sourceNote: string;
  licenseNote: string;
  context: string;
  components: SpacecraftComponentAnnotation[];
}

export const SPACECRAFT_CATALOG: SpacecraftCatalogItem[] = [
  {
    id: 'opportunity',
    name: 'Mars Exploration Rover — Opportunity (MER-B)',
    mission: 'Mars Exploration Rover',
    destination: 'Meridiani Planum, Mars',
    launchYear: 2003,
    organization: 'NASA / JPL',
    modelPath: '/models/opportunity.glb',
    sourceNote: 'Local repository asset (public/models/opportunity.glb); NASA 3D Resources.',
    licenseNote: 'NASA media usage guidelines apply; educational visualization.',
    context:
      'Designed for a 90-sol primary mission, Opportunity operated for over 14 years until a global dust storm in 2018.',
    components: [
      {
        id: 'solar-wing',
        name: 'Solar Array Wings',
        function: 'Converts Martian sunlight into electrical power (~140 W peak at start of mission).',
        specs: 'Triple-junction GaAs cells; dust accumulation reduces output over time.',
        dependencies: 'Charges Li-Ion batteries and powers mobility, science, and comms.',
      },
      {
        id: 'rocker-bogie',
        name: 'Rocker-Bogie 6-Wheel Suspension',
        function: 'Maintains wheel contact over uneven regolith without springs.',
        specs: '6 independent drive motors; 4 corner steering actuators.',
        dependencies: 'Draws peak power during steep climbs or loose-sand slip.',
      },
      {
        id: 'pancam-mast',
        name: 'Pancam Mast Assembly',
        function: 'Elevates stereo navigation and panoramic cameras.',
        specs: '1.5 m above Martian surface; 360-degree azimuth.',
        dependencies: 'Requires warm-up power and onboard flight computer.',
      },
    ],
  },
  {
    id: 'spirit',
    name: 'Mars Exploration Rover — Spirit (MER-A)',
    mission: 'Mars Exploration Rover',
    destination: 'Gusev Crater, Mars',
    launchYear: 2003,
    organization: 'NASA / JPL',
    modelPath: '/models/spirit.glb',
    sourceNote: 'Local repository asset (public/models/spirit.glb); NASA 3D Resources.',
    licenseNote: 'NASA media usage guidelines apply; educational visualization.',
    context:
      'Twin to Opportunity, Spirit explored Gusev Crater and Columbia Hills, operating until 2010.',
    components: [
      {
        id: 'high-gain',
        name: 'High-Gain Antenna',
        function: 'Direct-to-Earth X-band communication.',
        specs: 'Steerable dish antenna.',
        dependencies: 'Requires attitude knowledge and power amplifier.',
      },
    ],
  },
  {
    id: 'lunar-module',
    name: 'Apollo Lunar Module (Eagle)',
    mission: 'Apollo 11',
    destination: 'Mare Tranquillitatis, Moon',
    launchYear: 1969,
    organization: 'NASA / Grumman',
    modelPath: '/models/lunar-module.glb',
    sourceNote: 'Local repository asset (public/models/lunar-module.glb); NASA 3D Resources.',
    licenseNote: 'NASA media usage guidelines apply; educational visualization.',
    context:
      'First crewed spacecraft designed to fly solely in the vacuum of space and land on another celestial body.',
    components: [
      {
        id: 'descent-stage',
        name: 'Descent Stage',
        function: 'Houses the throttleable descent engine, landing gear, and surface experiments.',
        specs: '4-legged landing gear; acts as launch pad for ascent stage.',
        dependencies: 'Provides structural base and propellant tanks.',
      },
      {
        id: 'ascent-stage',
        name: 'Ascent Stage',
        function: 'Pressurized crew cabin and ascent propulsion for lunar orbit rendezvous.',
        specs: '2-crew cabin; rendezvous radar.',
        dependencies: 'Separates pyrotechnically from descent stage.',
      },
    ],
  },
  {
    id: 'insight',
    name: 'InSight Mars Lander',
    mission: 'Interior Exploration using Seismic Investigations',
    destination: 'Elysium Planitia, Mars',
    launchYear: 2018,
    organization: 'NASA / JPL',
    modelPath: '/models/insight.glb',
    sourceNote: 'Local repository asset (public/models/insight.glb); NASA 3D Resources.',
    licenseNote: 'NASA media usage guidelines apply; educational visualization.',
    context:
      'Stationary geophysical lander that measured marsquakes and planetary heat flow.',
    components: [
      {
        id: 'circular-solar',
        name: 'Dual Circular Solar Arrays',
        function: 'Generates electrical power for seismometer and lander electronics.',
        specs: '2.15 m diameter each.',
        dependencies: 'Dust accumulation eventually ended mission power.',
      },
    ],
  },
  {
    id: 'kepler',
    name: 'Kepler Space Telescope',
    mission: 'Exoplanet Transit Survey',
    destination: 'Earth-trailing Heliocentric Orbit',
    launchYear: 2009,
    organization: 'NASA / Ames / Ball Aerospace',
    modelPath: '/models/kepler.glb',
    sourceNote: 'Local repository asset (public/models/kepler.glb); NASA 3D Resources.',
    licenseNote: 'NASA media usage guidelines apply; educational visualization.',
    context:
      'Discovered thousands of exoplanets by measuring tiny dips in stellar brightness.',
    components: [
      {
        id: 'photometer',
        name: '0.95 m Schmidt Photometer',
        function: 'Continuously monitors brightness of >150,000 stars.',
        specs: '42 CCDs; 115 square-degree field of view.',
        dependencies: 'Requires precise reaction-wheel pointing.',
      },
    ],
  },
  {
    id: 'iss',
    name: 'International Space Station (ISS)',
    mission: 'Low Earth Orbit Research Laboratory',
    destination: 'Low Earth Orbit (~408 km)',
    launchYear: 1998,
    organization: 'NASA / Roscosmos / ESA / JAXA / CSA',
    modelPath: '/models/iss.glb',
    sourceNote: 'Local repository asset (public/models/iss.glb); NASA 3D Resources.',
    licenseNote: 'NASA media usage guidelines apply; educational visualization.',
    context:
      'Modular orbital laboratory orbiting Earth ~15.5 times per day at ~7.66 km/s.',
    components: [
      {
        id: 'truss-arrays',
        name: 'Integrated Truss & Solar Array Wings',
        function: 'Generates electrical power and dissipates heat via radiators.',
        specs: '8 solar array wings.',
        dependencies: 'Powers pressurized habitation and science modules.',
      },
    ],
  },
  {
    id: 'voyager',
    name: 'Voyager 1 / 2',
    mission: 'Outer Planet Grand Tour & Interstellar Mission',
    destination: 'Interstellar Space',
    launchYear: 1977,
    organization: 'NASA / JPL',
    modelPath: '/models/voyager.glb',
    sourceNote: 'Local repository asset (public/models/voyager.glb); NASA 3D Resources.',
    licenseNote: 'NASA media usage guidelines apply; educational visualization.',
    context:
      'Powered by Radioisotope Thermoelectric Generators (RTGs) because sunlight is too weak in the outer solar system.',
    components: [
      {
        id: 'hga-dish',
        name: '3.7 m High-Gain Dish Antenna',
        function: 'Transmits telemetry across billions of kilometers to Deep Space Network.',
        specs: 'X-band and S-band.',
        dependencies: 'Requires precise Earth-pointing attitude control.',
      },
    ],
  },
  {
    id: 'apollo-soyuz',
    name: 'Apollo–Soyuz Test Project',
    mission: 'First International Crewed Docking',
    destination: 'Low Earth Orbit (~225 km)',
    launchYear: 1975,
    organization: 'NASA / Soviet Space Program',
    modelPath: '/models/apollo-soyuz.glb',
    sourceNote: 'Local repository asset (public/models/apollo-soyuz.glb); NASA 3D Resources.',
    licenseNote: 'NASA media usage guidelines apply; educational visualization.',
    context:
      'Historic 1975 orbital docking between an Apollo Command/Service Module and a Soyuz 19 spacecraft via a shared Docking Module.',
    components: [
      {
        id: 'androgynous-docking',
        name: 'APAS-75 Docking Module',
        function: 'Bridges atmospheric pressure and mechanical interfaces between Apollo and Soyuz.',
        specs: 'Androgynous peripheral docking system.',
        dependencies: 'Requires attitude alignment and pressure equalization.',
      },
    ],
  },
  {
    id: 'aqua',
    name: 'Aqua Earth Observing Satellite',
    mission: 'Earth Science / Water Cycle Mission',
    destination: 'Sun-Synchronous Orbit (~705 km)',
    launchYear: 2002,
    organization: 'NASA',
    modelPath: '/models/aqua.glb',
    sourceNote: 'Local repository asset (public/models/aqua.glb); NASA 3D Resources.',
    licenseNote: 'NASA media usage guidelines apply; educational visualization.',
    context:
      'Collects global observations of Earth’s water cycle, oceans, atmosphere, and land surface.',
    components: [
      {
        id: 'airs-suite',
        name: 'AIRS / AMSU / CERES Instrument Suite',
        function: 'Measures atmospheric temperature, humidity, and radiative energy.',
        specs: '6 Earth-observing instruments.',
        dependencies: 'Powered by single-wing solar array in sun-synchronous orbit.',
      },
    ],
  },
  {
    id: 'dsn-70m-dish',
    name: 'Deep Space Network 70m Dish',
    mission: 'Deep Space Communications Ground Station',
    destination: 'Earth Ground Stations (Goldstone / Madrid / Canberra)',
    launchYear: 1966,
    organization: 'NASA / JPL',
    modelPath: '/models/dsn-70m-dish.glb',
    sourceNote: 'Local repository asset (public/models/dsn-70m-dish.glb); NASA 3D Resources.',
    licenseNote: 'NASA media usage guidelines apply; educational visualization.',
    context:
      '70-meter parabolic antenna used to communicate with distant spacecraft including Voyager, Mars rovers, and outer-planet missions.',
    components: [
      {
        id: 'parabolic-reflector',
        name: '70 m Parabolic Reflector & Subreflector',
        function: 'Focuses ultra-faint X-band and S-band radio signals from deep space.',
        specs: '70 m aperture diameter.',
        dependencies: 'Requires cryogenic low-noise amplifiers and precision azimuth-elevation tracking.',
      },
    ],
  },
];
