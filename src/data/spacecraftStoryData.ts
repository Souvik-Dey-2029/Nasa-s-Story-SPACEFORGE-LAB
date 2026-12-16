/**
 * A Tale of NASA's Forgotten Legacy
 * Centralized, Verified Narrative & Story Architecture for the 6 Spacecraft + Voyager Epilogue
 * Stage 01: Meet the Machine
 * Stage 02: The Mission
 * Stage 03: What it Discovered (2-3 distinct archival scenes)
 * Stage 04: Where it Rests Today
 * Stage 05: The Interactive Machine Exhibition (3D components 01, 02, 03)
 * Stage 06: The Unfinished Question
 * The End Moment: # END
 */

export interface DiscoveryItem {
  id: string;
  title: string;
  text: string;
  image?: {
    src: string;
    alt: string;
    credit: string;
    nasaId?: string;
  };
}

export interface HotspotItem {
  id: string;
  indexStr: string; // "01", "02", "03"
  label: string;
  text: string;
  position: [number, number, number];
  cameraOffset: [number, number, number];
}

export interface SpacecraftStory {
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
  status: string;
  statusLabel: string;
  character: string;
  headline: string;
  mission: string;
  missionProblem: string;
  missionObjectives: string[];
  discoveries: DiscoveryItem[];
  locationStory: {
    siteName: string;
    terrainType: 'moon' | 'mars' | 'space';
    narrative: string;
  };
  hotspots: HotspotItem[];
  unfinishedQuestion: {
    question: string;
    confirmed: string;
    unknown: string;
    legacyNote: string;
  };
  endingStats: { label: string; value: string }[];
  modelKind: 'retroreflector' | 'lrv' | 'surveyor' | 'sojourner' | 'opportunity' | 'insight' | 'voyager';
  modelPath: string | null;
  baseCameraDistance: number;
}

export const SPACECRAFT_STORIES: Record<string, SpacecraftStory> = {
  'apollo-11-retroreflector': {
    id: 'apollo-11-retroreflector',
    name: 'Apollo 11 Laser Ranging Retroreflector',
    shortName: 'Laser Retroreflector',
    designation: 'EASEP / LRRR-11',
    planet: 'moon',
    landingSite: 'Tranquility Base (Mare Tranquillitatis)',
    coordinates: { lat: 0.67345, lon: 23.47307, formatted: '0.67345° N, 23.47307° E' },
    launchDate: 'July 16, 1969',
    landingDate: 'July 20, 1969',
    status: 'Operational (55+ Years Active)',
    statusLabel: 'Active · Zero Power Required',
    character: 'A modest tray of 100 quartz corner-cubes resting in the lunar dust, returning laser echoes across 384,400 km after half a century.',
    headline: 'The Only Apollo Experiment Still Operating on the Moon',
    mission: 'On 21 July 1969, Buzz Aldrin and Neil Armstrong set down a small panel of 100 special mirrors near their lunar module. Each mirror is a corner cube: it reflects light directly back to its source on Earth. NASA deployed it so scientists could fire laser pulses from Earth, time the round-trip echo, and measure the distance between our two worlds down to millimeters.',
    missionProblem: 'Scientists lacked precision measurements of the exact Earth-Moon distance, the Moon’s subtle orbital variations, and experimental verification of Einstein’s General Relativity under celestial gravitation.',
    missionObjectives: [
      'Measure Earth-Moon distance with millimeter accuracy via laser timing',
      'Track the orbital recession rate caused by tidal friction',
      'Test the Gravitational Equivalence Principle and General Relativity'
    ],
    discoveries: [
      {
        id: 'recession',
        title: 'The Moon is slowly drifting away',
        text: 'Laser ranging proved the Moon spirals outward from Earth at 3.8 centimetres per year as ocean tides dissipate orbital energy.',
        image: {
          src: 'https://images-assets.nasa.gov/image/as11-40-5948/as11-40-5948~medium.jpg',
          alt: 'Buzz Aldrin standing on the Moon beside the experiments he just set up, with the lunar module behind him.',
          credit: 'NASA (as11-40-5948)',
          nasaId: 'as11-40-5948'
        }
      },
      {
        id: 'relativity',
        title: 'Einstein passed another test',
        text: 'By measuring the lunar orbit over decades, physicists tested the Equivalence Principle and General Relativity with unprecedented precision.',
        image: {
          src: 'https://images-assets.nasa.gov/image/PIA13037/PIA13037~small.jpg',
          alt: 'Close-up of the larger retroreflector left by Apollo 15, a grid of round mirror cells.',
          credit: 'NASA / JPL (PIA13037)',
          nasaId: 'PIA13037'
        }
      },
      {
        id: 'core',
        title: 'A fluid lunar core',
        text: 'Subtle wobbles in the Moon’s libration detected by laser pulses proved that deep inside the Moon lies a liquid metallic core ~350 km across.'
      }
    ],
    locationStory: {
      siteName: 'Tranquility Base',
      terrainType: 'moon',
      narrative: 'Resting on the basaltic plains of Mare Tranquillitatis, surrounded by powdery regolith undisturbed except by solar wind and micrometeorites.'
    },
    hotspots: [
      {
        id: 'cubes',
        indexStr: '01',
        label: 'Corner-Cube Prisms',
        text: '100 precision silica glass corner cubes mounted in an open aluminum pallet. Each cube reflects light back at 180° regardless of arrival angle.',
        position: [0.15, 0.42, 0.18],
        cameraOffset: [0.6, 0.35, 1.2]
      },
      {
        id: 'tray',
        indexStr: '02',
        label: 'Aluminium Pallet',
        text: '46cm square aluminium structure designed to insulate the quartz prisms against the 280°C lunar temperature swing between day and night.',
        position: [-0.35, 0.15, -0.2],
        cameraOffset: [-0.7, 0.4, 1.4]
      },
      {
        id: 'bracket',
        indexStr: '03',
        label: 'Sunshade & Angle Bracket',
        text: 'Tilted at 23° so the mirrors face Earth directly from Tranquility Base without motorized steering.',
        position: [0.0, 0.65, -0.3],
        cameraOffset: [0.0, 0.7, 1.5]
      }
    ],
    unfinishedQuestion: {
      question: 'What else could we learn from tools left on the Moon for half a century?',
      confirmed: 'Laser pulses still echo back with millimeter accuracy; the Moon is receding at 3.8 cm/year.',
      unknown: 'How much has lunar dust coating accumulated on the optical faces, and how long until reflectivity falls below detection threshold?',
      legacyNote: 'The longest continuously running physical science experiment in human history.'
    },
    endingStats: [
      { label: 'LASER ECHOES', value: '55+ Years' },
      { label: 'RECESSION RATE', value: '3.8 cm/yr' },
      { label: 'ACTIVE CIRCUITS', value: '0 (Pure Physics)' }
    ],
    modelKind: 'retroreflector',
    modelPath: null,
    baseCameraDistance: 3.8
  },

  'apollo-lunar-roving-vehicle': {
    id: 'apollo-lunar-roving-vehicle',
    name: 'Apollo 15 Lunar Roving Vehicle',
    shortName: 'Lunar Roving Vehicle',
    designation: 'LRV-001 / Apollo 15',
    planet: 'moon',
    landingSite: 'Hadley–Apennine',
    coordinates: { lat: 26.1322, lon: 3.6339, formatted: '26.1322° N, 3.6339° E' },
    launchDate: 'July 26, 1971',
    landingDate: 'July 30, 1971',
    status: 'Parked (Mission Complete)',
    statusLabel: 'Final Parking Site · 90m East of LM',
    character: 'An electric exploration vehicle that liberated astronauts from spacesuit walking limits, unlocking the deep gorges of Hadley Rille.',
    headline: 'The First Automobile Driven on Another World',
    mission: 'Walking in bulky spacesuits was exhausting and limited exploration to a few hundred meters. NASA partnered with Boeing and Delco to build a collapsible electric car that folded onto the Lunar Module descent stage. On Apollo 15, David Scott and James Irwin drove it 27.8 km across mountains and rilles, carrying tools and heavy rock samples.',
    missionProblem: 'Astronauts on foot were constrained by metabolic consumption and suit fatigue to a radius of under 1 km, preventing geological field work at mountain bases.',
    missionObjectives: [
      'Expand exploration radius to 10+ kilometers from the Lunar Module',
      'Carry up to 490 kg of crew, scientific tools, and lunar rock samples',
      'Provide real-time broadcast of lunar surface exploration and LM ascent'
    ],
    discoveries: [
      {
        id: 'genesis-rock',
        title: "The 'Genesis Rock' (Sample 15415)",
        text: 'At Spur Crater, the rover enabled astronauts to locate an anorthosite crust fragment 4.1 billion years old, confirming the primordial lunar magma ocean theory.',
        image: {
          src: 'https://images-assets.nasa.gov/image/S71-42955/S71-42955~medium.jpg',
          alt: 'Lunar sample 15415, a pale grey rock nicknamed the Genesis Rock, in a lab.',
          credit: 'NASA (S71-42955)',
          nasaId: 'S71-42955'
        }
      },
      {
        id: 'hadley-rille',
        title: 'Exploring Hadley Rille Canyon',
        text: 'The rover drove right to the precipice of a 300-meter-deep ancient collapsed lava tube, exposing layered volcanic strata.',
        image: {
          src: 'https://images-assets.nasa.gov/image/as15-86-11603/as15-86-11603~medium.jpg',
          alt: 'Astronaut James Irwin working beside the lunar rover with mountains behind.',
          credit: 'NASA (as15-86-11603)',
          nasaId: 'as15-86-11603'
        }
      },
      {
        id: 'final-parking-site',
        title: 'Parked Overlooking Hadley Rille',
        text: 'Parked in its final position at the Hadley Rille VIP site overlooking Mount Hadley, its television camera broadcasted the lunar module ascent stage blast off back toward lunar orbit.',
        image: {
          src: 'https://images-assets.nasa.gov/image/as15-88-11901/as15-88-11901~medium.jpg',
          alt: 'Apollo 15 Lunar Roving Vehicle parked alone at the Hadley Rille VIP site with Mount Hadley in the background.',
          credit: 'NASA (as15-88-11901)',
          nasaId: 'as15-88-11901'
        }
      }
    ],
    locationStory: {
      siteName: 'Hadley–Apennine Basin',
      terrainType: 'moon',
      narrative: 'Parked facing Hadley Rille against the towering 4,000m peaks of Mount Hadley Delta, bathed in alternating two-week cycles of blazing sunlight and frozen night.'
    },
    hotspots: [
      {
        id: 'wheels',
        indexStr: '01',
        label: 'Woven Mesh Wheels',
        text: 'Spun zinc-coated piano wire mesh with titanium chevron treads. Solid rubber would freeze or shatter in lunar vacuum.',
        position: [0.85, -0.45, 0.75],
        cameraOffset: [1.2, -0.2, 1.4]
      },
      {
        id: 'camera',
        indexStr: '02',
        label: 'Ground-Controlled TV Camera',
        text: 'Color television camera controlled via radio telemetry from Houston, equipped with tilt and zoom mechanisms.',
        position: [0.95, 0.55, -0.1],
        cameraOffset: [1.3, 0.7, 0.8]
      },
      {
        id: 'antenna',
        indexStr: '03',
        label: 'High-Gain Dish Antenna',
        text: 'Mesh parabolic dish pointed directly at Earth to transmit voice, bio-telemetry, and television signals across cislunar space.',
        position: [0.65, 0.85, 0.35],
        cameraOffset: [0.9, 1.1, 1.1]
      }
    ],
    unfinishedQuestion: {
      question: 'Where would you drive a rover on the Moon next, and why?',
      confirmed: 'Proved electric mobility on another celestial body; drove 27.8 km over 3 excursions.',
      unknown: 'Whether dust accumulation or solar radiation degraded the zinc-coated wire wheels and Delco drive gears.',
      legacyNote: 'Paved the way for every Martian rover and future crewed lunar terrain vehicles.'
    },
    endingStats: [
      { label: 'DISTANCE DRIVEN', value: '27.8 km' },
      { label: 'TOP SPEED', value: '13 km/h' },
      { label: 'SAMPLES ENABLED', value: '77 kg' }
    ],
    modelKind: 'lrv',
    modelPath: null,
    baseCameraDistance: 4.5
  },

  'surveyor-3': {
    id: 'surveyor-3',
    name: 'Surveyor 3 Lander',
    shortName: 'Surveyor 3',
    designation: 'Surveyor III / 1967-035A',
    planet: 'moon',
    landingSite: 'Ocean of Storms (Oceanus Procellarum)',
    coordinates: { lat: -3.0163, lon: -23.4180, formatted: '3.0163° S, 23.4180° W' },
    launchDate: 'April 17, 1967',
    landingDate: 'April 20, 1967',
    status: 'Preserved on Lunar Surface',
    statusLabel: 'Visited by Apollo 12 Astronauts',
    character: 'The scout that proved the lunar surface was firm enough for human footsteps, later visited by Apollo 12 in the only human-to-robot rendezvous on another world.',
    headline: 'The Pioneer that Tested the Lunar Ground for Apollo',
    mission: 'Before risking human lives on the Moon, NASA engineers feared the surface might be a treacherous sea of quicksand-like dust. Surveyor 3 was sent to touch the soil, dig into it with a remote-controlled mechanical scoop, and transmit thousands of high-resolution images back to Earth.',
    missionProblem: 'Scientists had no direct data on lunar soil density, shear strength, or whether a lander would sink hopelessly beneath the surface.',
    missionObjectives: [
      'Execute a soft landing on lunar basaltic plains',
      'Manipulate lunar soil with a motorized claw sampler',
      'Assess regolith bearing capacity and thermal properties for Apollo'
    ],
    discoveries: [
      {
        id: 'ground-bearing',
        title: 'The Ground Can Hold a Lander',
        text: 'Its surface sampler dug four trenches up to 18 cm deep, bearing tests proved the regolith had a compressive strength of 1 to 5 N/cm²—more than enough for the Lunar Module.',
        image: {
          src: 'https://images-assets.nasa.gov/image/as12-48-7121/as12-48-7121~medium.jpg',
          alt: 'Surveyor 3 sitting in a shallow crater on the Moon, photographed by Apollo 12.',
          credit: 'NASA (as12-48-7121)',
          nasaId: 'as12-48-7121'
        }
      },
      {
        id: 'apollo-visit',
        title: 'Visitors From Earth (Apollo 12)',
        text: 'In November 1969, Pete Conrad and Alan Bean pinpoint-landed Intrepid just 180 meters away, walked down the crater slope, inspected the scout, and retrieved its TV camera.',
        image: {
          src: 'https://images-assets.nasa.gov/image/AS12-48-7133/AS12-48-7133~medium.jpg',
          alt: 'Two spacecraft on the Moon: Surveyor 3 in front and the Apollo 12 lunar module behind.',
          credit: 'NASA (AS12-48-7133)',
          nasaId: 'AS12-48-7133'
        }
      },
      {
        id: 'material-wear',
        title: 'What 2.5 Years in Vacuum Does',
        text: 'Analysis of the returned parts at Houston revealed how micrometeorite bombardment, solar ultraviolet bleaching, and electrostatic dust migration alter space materials.'
      }
    ],
    locationStory: {
      siteName: 'Surveyor Crater (Oceanus Procellarum)',
      terrainType: 'moon',
      narrative: 'Resting on the gentle 12° slope of a 200-meter crater, its footpads firmly embedded in the fine grey regolith.'
    },
    hotspots: [
      {
        id: 'camera',
        indexStr: '01',
        label: 'TV Camera & Mirror',
        text: 'Slow-scan Vidicon camera with rotating mirror that sent 6,315 television pictures. Apollo 12 retrieved this camera, which is now in the Smithsonian.',
        position: [0.16, 0.78, 0.47],
        cameraOffset: [0.6, 0.9, 1.2]
      },
      {
        id: 'scoop',
        indexStr: '02',
        label: 'Surface Sampler Arm',
        text: 'Motorized pantograph arm with a 12cm scoop that scratched, dug trenches, and dropped soil to test bearing capacity.',
        position: [0.88, -0.25, 0.60],
        cameraOffset: [1.3, -0.1, 1.0]
      },
      {
        id: 'legs',
        indexStr: '03',
        label: 'Shock-Absorbing Landing Legs',
        text: 'Three hinged aluminium tubular legs with crushable honeycomb aluminum footpads that absorbed the 3.8 m/s touchdown shock.',
        position: [-1.0, -0.55, 0.58],
        cameraOffset: [-1.4, -0.3, 1.2]
      }
    ],
    unfinishedQuestion: {
      question: 'What could old hardware teach us about surviving in space?',
      confirmed: 'Proved the Moon could bear the weight of Apollo landers and astronauts.',
      unknown: 'Whether the bacteria found in the retrieved camera survived on the Moon or were introduced in the lab.',
      legacyNote: 'The only robotic spacecraft ever visited and inspected by human beings on another celestial body.'
    },
    endingStats: [
      { label: 'IMAGES SENT', value: '6,315' },
      { label: 'TRENCHES DUG', value: '4' },
      { label: 'EARTH RENDEZVOUS', value: 'Apollo 12 (1969)' }
    ],
    modelKind: 'surveyor',
    modelPath: null,
    baseCameraDistance: 5.5
  },

  'sojourner': {
    id: 'sojourner',
    name: 'Sojourner Rover (Mars Pathfinder)',
    shortName: 'Sojourner Rover',
    designation: 'MESUR Pathfinder / Rover-1',
    planet: 'mars',
    landingSite: 'Ares Vallis (Chryse Planitia)',
    coordinates: { lat: 19.33, lon: -33.55, formatted: '19.33° N, 33.55° W' },
    launchDate: 'December 4, 1996',
    landingDate: 'July 4, 1997',
    status: 'Mission Complete (83 Sols)',
    statusLabel: '12x Expected Lifetime · Historic First',
    character: 'A microwave-oven-sized trailblazer that proved mobile robotics could survive and navigate the boulder fields of Mars.',
    headline: 'The First Wheeled Rover on Mars',
    mission: 'Before Sojourner, every Mars mission was a stationary lander. In 1997, NASA’s Discovery program sent Mars Pathfinder wrapped in giant airbags. When the petals unfolded, Sojourner rolled down the ramp on six cleated wheels, tasked with proving whether a lightweight, low-cost autonomous rover could traverse Martian terrain.',
    missionProblem: 'Static landers could only inspect the immediate ground beneath them. Scientists needed mobility to reach distant rocks and sample ancient outflow channels.',
    missionObjectives: [
      'Validate semi-autonomous navigation and obstacle negotiation on Mars',
      'Analyze rock chemistry using an Alpha Particle X-ray Spectrometer',
      'Test solar panel dust deposition and thermal durability'
    ],
    discoveries: [
      {
        id: 'rock-chemistry',
        title: 'Reading Rocks by Touch (APXS)',
        text: 'Sojourner pressed its Alpha Particle X-ray Spectrometer against the rock nicknamed Yogi, discovering it was volcanic andesite and basalt rich in silica.',
        image: {
          src: 'https://images-assets.nasa.gov/image/PIA00629/PIA00629~small.jpg',
          alt: 'Rocks and soil near the Pathfinder lander, including the large rock nicknamed Yogi.',
          credit: 'NASA / JPL (PIA00629)',
          nasaId: 'PIA00629'
        }
      },
      {
        id: 'rover-tracks',
        title: 'First Wheel Tracks on the Red Planet',
        text: 'Traversed 100 meters across Ares Vallis, validating the rocker-bogie suspension system that became the template for Spirit, Opportunity, Curiosity, and Perseverance.',
        image: {
          src: 'https://images-assets.nasa.gov/image/PIA00633/PIA00633~orig.jpg',
          alt: 'Wheel tracks left by Sojourner in the Martian soil.',
          credit: 'NASA / JPL (PIA00633)',
          nasaId: 'PIA00633'
        }
      },
      {
        id: 'outflow-flood',
        title: 'Ancient Catastrophic Flooding',
        text: 'Rounded pebbles and imbricated boulders at Ares Vallis proved massive prehistoric water floods once rushed across the Martian lowlands.',
        image: {
          src: 'https://images-assets.nasa.gov/image/PIA04422/PIA04422~medium.jpg',
          alt: 'A spare Sojourner rover posing next to the much bigger Spirit and Opportunity test rovers.',
          credit: 'NASA / JPL (PIA04422)',
          nasaId: 'PIA04422'
        }
      }
    ],
    locationStory: {
      siteName: 'Ares Vallis Floodplain',
      terrainType: 'mars',
      narrative: 'Surrounded by wind-carved rocks named Barnacle Bill and Yogi Bear, buried under fine reddish iron oxide dust in the ancient outflow channel.'
    },
    hotspots: [
      {
        id: 'rocker',
        indexStr: '01',
        label: 'Rocker-Bogie Suspension',
        text: 'Six-wheel mechanical articulation without springs that allows the 10.5 kg rover to climb obstacles larger than its wheels without tipping.',
        position: [0.0, -0.15, 0.42],
        cameraOffset: [0.8, -0.05, 1.0]
      },
      {
        id: 'apxs',
        indexStr: '02',
        label: 'Alpha Particle X-Ray Spectrometer',
        text: 'Curium-244 alpha source and detector mounted on a deployable rear arm to measure elemental chemistry of rocks.',
        position: [-0.42, -0.08, 0.0],
        cameraOffset: [-0.9, 0.1, 0.8]
      },
      {
        id: 'solar',
        indexStr: '03',
        label: 'GaAs Solar Array',
        text: '0.22 m² solar panel providing 16 watts of peak power, backed by non-rechargeable lithium thionyl chloride batteries.',
        position: [0.05, 0.18, 0.0],
        cameraOffset: [0.1, 0.6, 1.0]
      }
    ],
    unfinishedQuestion: {
      question: 'What should a tiny rover explore that a big one can’t?',
      confirmed: 'Proved the feasibility of autonomous wheel mobility and rocker-bogie mechanics on Mars.',
      unknown: 'How deeply buried the Pathfinder lander and Sojourner rover are beneath windblown dust today.',
      legacyNote: 'The direct ancestor of every robotic explorer currently traversing Mars.'
    },
    endingStats: [
      { label: 'OPERATIONAL LIFE', value: '83 Sols (7 planned)' },
      { label: 'DISTANCE COVERED', value: '100+ meters' },
      { label: 'IMAGES TRANSMITTED', value: '550' }
    ],
    modelKind: 'sojourner',
    modelPath: null,
    baseCameraDistance: 3.4
  },

  'opportunity': {
    id: 'opportunity',
    name: 'Opportunity Rover',
    shortName: 'Opportunity (MER-B)',
    designation: 'MER-B / Mars Exploration Rover',
    planet: 'mars',
    landingSite: 'Meridiani Planum',
    coordinates: { lat: -1.9483, lon: -5.5258, formatted: '1.9483° S, 5.5258° W' },
    launchDate: 'July 7, 2003',
    landingDate: 'January 25, 2004',
    status: 'Mission Complete (14 Years, 138 Days)',
    statusLabel: '55x Designed Lifetime · Marathon on Mars',
    character: 'The resilient robot geologist that set out for 90 days, drove a full marathon across craters, and found incontrovertible proof of ancient Martian liquid water.',
    headline: 'The Longest-Running Rover in Mars History',
    mission: 'In 2004, twin rovers Spirit and Opportunity bounced onto Mars tasked with “following the water”. Designed to survive just 90 sols, Opportunity scored an interplanetary hole-in-one by landing directly inside Eagle Crater, where exposed bedrock outcrops revealed the chemical fingerprints of an ancient saline sea.',
    missionProblem: 'Scientists needed definitive mineralogical and sedimentary evidence to prove whether liquid water had ever persisted on the surface of Mars.',
    missionObjectives: [
      'Characterize rocks and soils indicating past liquid water activity',
      'Traverse crater rims to expose geological cross-sections of Mars',
      'Operate semi-autonomously across multi-kilometer distances'
    ],
    discoveries: [
      {
        id: 'blueberries',
        title: "Hematite 'Blueberries'",
        text: 'Microscopic imaging revealed millions of spherical grey hematite concretions embedded in sedimentary rock, formed only by percolation of groundwater.',
        image: {
          src: 'https://images-assets.nasa.gov/image/PIA05564/PIA05564~medium.jpg',
          alt: 'Small round grey pebbles, nicknamed blueberries, scattered on Martian rock.',
          credit: 'NASA / JPL-Caltech (PIA05564)',
          nasaId: 'PIA05564'
        }
      },
      {
        id: 'ripples',
        title: 'Ancient Crossbedding and Ripples',
        text: 'Sedimentary layering in the walls of Endurance and Victoria craters preserved ripple marks formed by gentle waves of ancient standing liquid water.',
        image: {
          src: 'https://images-assets.nasa.gov/image/PIA05482/PIA05482~orig.jpg',
          alt: 'Close-up of layered rock with curved ripple patterns.',
          credit: 'NASA / JPL-Caltech (PIA05482)',
          nasaId: 'PIA05482'
        }
      },
      {
        id: 'gypsum',
        title: 'Homestake Gypsum Vein',
        text: 'At Cape York, Opportunity discovered a bright mineral vein of pure calcium sulphate (gypsum), deposited by circulating water in a non-acidic environment.',
        image: {
          src: 'https://images-assets.nasa.gov/image/PIA15035/PIA15035~medium.jpg',
          alt: 'Close-up of a bright, narrow mineral vein called Homestake crossing Martian ground.',
          credit: 'NASA / JPL-Caltech (PIA15035)',
          nasaId: 'PIA15035'
        }
      }
    ],
    locationStory: {
      siteName: 'Perseverance Valley (Endeavour Crater Rim)',
      terrainType: 'mars',
      narrative: 'Resting on the upper slopes of Endeavour Crater, looking out across the vast rust-colored expanse where a catastrophic planetary dust storm finally smothered its solar panels in June 2018.'
    },
    hotspots: [
      {
        id: 'pancam',
        indexStr: '01',
        label: 'Pancam Mast Assembly',
        text: 'Stereoscopic panoramic camera mounted 1.5m above ground, providing 360° human-eye multispectral color imaging.',
        position: [0.45, 1.17, 0.1],
        cameraOffset: [0.9, 1.3, 1.0]
      },
      {
        id: 'arm',
        indexStr: '02',
        label: 'Instrument Deployment Device (Arm)',
        text: '5-degree-of-freedom robotic arm carrying the Rock Abrasion Tool (RAT), microscopic imager, and spectrometers.',
        position: [1.14, -0.28, 0.3],
        cameraOffset: [1.5, -0.1, 0.8]
      },
      {
        id: 'solar',
        indexStr: '03',
        label: 'Triple-Junction Solar Wings',
        text: '1.3 m² gallium arsenide solar array that repeatedly benefited from Martian cleaning events (dust devils blowing panels clean).',
        position: [-0.2, 0.25, 0.0],
        cameraOffset: [-0.2, 0.9, 1.4]
      }
    ],
    unfinishedQuestion: {
      question: 'Could ancient Mars have supported microbial life?',
      confirmed: 'Proved liquid water once pooled on Mars in both acidic and neutral habitable environments.',
      unknown: 'Whether subsurface aquifers or fossilized bio-signatures remain preserved beneath the hematite beds.',
      legacyNote: 'Drove 45.16 kilometers—the longest off-world driving record in human history.'
    },
    endingStats: [
      { label: 'DISTANCE DRIVEN', value: '45.16 km' },
      { label: 'DAYS ACTIVE', value: '5,352 Sols' },
      { label: 'PHOTOS RETURNED', value: '217,594' }
    ],
    modelKind: 'opportunity',
    modelPath: 'models/opportunity.glb',
    baseCameraDistance: 5.0
  },

  'insight': {
    id: 'insight',
    name: 'InSight Lander',
    shortName: 'InSight Lander',
    designation: 'InSight / Discovery 12',
    planet: 'mars',
    landingSite: 'Elysium Planitia',
    coordinates: { lat: 4.502, lon: 135.623, formatted: '4.502° N, 135.623° E' },
    launchDate: 'May 5, 2018',
    landingDate: 'November 26, 2018',
    status: 'Mission Complete (4 Years)',
    statusLabel: '1,319+ Marsquakes Recorded',
    character: 'The planetary physician that placed a stethoscope on the bedrock of Mars, probing the deep interior, crust, and molten core of another world.',
    headline: 'The First Deep Geophysics Mission to Mars',
    mission: 'Every prior Mars probe looked at the surface or atmosphere. InSight was engineered to reveal the planet’s internal anatomy. Sitting on the smooth plain of Elysium Planitia, its robotic arm gently placed an ultra-sensitive French seismometer directly on Martian bedrock and attempted to hammer a heat-flow probe meters into the soil.',
    missionProblem: 'Planetary scientists lacked any seismic or internal structure data for Mars, leaving the core size, crust thickness, and seismic activity completely unknown.',
    missionObjectives: [
      'Detect and characterize marsquakes to map interior stratification',
      'Determine the thickness of the Martian crust and radius of its liquid core',
      'Measure thermal heat flow escaping from the planet’s deep interior'
    ],
    discoveries: [
      {
        id: 'marsquakes',
        title: 'Mars is Seismically Alive',
        text: 'Detected 1,319+ marsquakes, proving Mars is not a dead rock. Most tectonic rumbles originated in Cerberus Fossae, where magma may still move at depth.',
        image: {
          src: 'https://images-assets.nasa.gov/image/PIA24761/PIA24761~small.jpg',
          alt: 'A seismogram: a wiggly line showing a marsquake recorded in July 2019.',
          credit: 'NASA / JPL-Caltech (PIA24761)',
          nasaId: 'PIA24761'
        }
      },
      {
        id: 'big-quake',
        title: 'Record Magnitude 5 Marsquake',
        text: 'On May 4, 2022, recorded a mammoth magnitude 4.7 quake whose seismic waves reverberated through the crust for over six hours.',
        image: {
          src: 'https://images-assets.nasa.gov/image/PIA25044/PIA25044~medium.jpg',
          alt: 'A colourful spectrogram showing the magnitude 5 marsquake of May 2022.',
          credit: 'NASA / JPL-Caltech (PIA25044)',
          nasaId: 'PIA25044'
        }
      },
      {
        id: 'liquid-core',
        title: 'A Liquid Metallic Heart',
        text: 'Seismic transit times revealed Mars possesses a surprisingly large, lower-density liquid iron-nickel-sulphur core with a radius of approximately 1,830 kilometers.'
      }
    ],
    locationStory: {
      siteName: 'Elysium Planitia',
      terrainType: 'mars',
      narrative: 'A silent, wind-scoured volcanic plain devoid of large rocks, where InSight’s solar panels slowly gathered reddish dust until radio silence in December 2022.'
    },
    hotspots: [
      {
        id: 'seis',
        indexStr: '01',
        label: 'SEIS Seismometer & Wind Shield',
        text: 'Ultra-sensitive vacuum-enclosed seismometer protected under a gold-leaf thermal dome, capable of sensing vibrations smaller than a hydrogen atom.',
        position: [1.05, -0.55, 0.75],
        cameraOffset: [1.4, -0.2, 1.2]
      },
      {
        id: 'panels',
        indexStr: '02',
        label: 'UltraFlex Circular Solar Arrays',
        text: 'Two 2.2-meter diameter unfolding circular solar panels designed by Northrop Grumman to capture 600W at solar noon.',
        position: [-1.45, 0.15, 0.0],
        cameraOffset: [-1.8, 0.6, 1.2]
      },
      {
        id: 'arm',
        indexStr: '03',
        label: 'Instrument Deployment Arm',
        text: '2.4-meter robotic arm equipped with a wax-actuated grapple that lifted SEIS from the deck and placed it onto the dirt.',
        position: [0.6, 0.75, 0.55],
        cameraOffset: [0.9, 0.9, 0.9]
      }
    ],
    unfinishedQuestion: {
      question: 'What is happening deep inside Mars?',
      confirmed: 'Revealed the thickness of the Martian crust, mantle stratification, and liquid core radius.',
      unknown: 'Whether marsquakes are triggered by hydrothermal fluids, cooling contraction, or magma movement.',
      legacyNote: 'Provided humanity with the first complete internal cross-section of a terrestrial planet besides Earth.'
    },
    endingStats: [
      { label: 'MARSQUAKES RECORDED', value: '1,319+' },
      { label: 'CORE RADIUS', value: '~1,830 km' },
      { label: 'CRUST THICKNESS', value: '25–40 km' }
    ],
    modelKind: 'insight',
    modelPath: 'models/insight.glb',
    baseCameraDistance: 6.2
  },

  'voyager-1': {
    id: 'voyager-1',
    name: 'Voyager 1',
    shortName: 'Voyager 1',
    designation: 'Voyager 1 / Interstellar Mission',
    planet: 'interstellar',
    landingSite: 'Interstellar Space',
    coordinates: null,
    launchDate: 'September 5, 1977',
    landingDate: 'August 25, 2012 (Interstellar Crossing)',
    status: 'Operational in Interstellar Space',
    statusLabel: 'Farthest Human-Made Object · 24+ Billion km',
    character: 'A wandering messenger carrying a golden record of Earth, drifting forever between the stars.',
    headline: 'The Human Touch Across the Interstellar Void',
    mission: 'Voyager 1 was launched in 1977 to explore Jupiter and Saturn. After completing its grand planetary tour, it fired its thrusters upward out of the ecliptic plane and kept going. On August 25, 2012, it crossed the heliopause—leaving the solar magnetic bubble behind to become the first human spacecraft in interstellar space.',
    missionProblem: 'Humanity had never explored the outer planets up close or sampled the environment beyond the Sun’s heliosphere.',
    missionObjectives: [
      'Conduct close flybys of Jupiter, Saturn, and Titan',
      'Cross the heliopause into the interstellar medium',
      'Carry the Golden Record message on behalf of civilization'
    ],
    discoveries: [
      {
        id: 'pale-blue-dot',
        title: 'The Pale Blue Dot',
        text: 'From 6 billion kilometers away, Voyager turned its camera one final time to photograph Earth: a single pixel of blue light suspended in a sunbeam.',
        image: {
          src: 'https://images-assets.nasa.gov/image/PIA00452/PIA00452~orig.jpg',
          alt: 'A streak of scattered sunlight with a tiny pale blue dot: Earth seen from Voyager 1.',
          credit: 'NASA / JPL-Caltech (PIA00452)',
          nasaId: 'PIA00452'
        }
      },
      {
        id: 'heliopause',
        title: 'Crossing the Heliopause',
        text: 'In 2012, plasma wave detectors recorded a sudden 40-fold spike in density as solar wind ceased and interstellar galactic cosmic rays began.'
      },
      {
        id: 'io-volcanoes',
        title: 'Active Volcanoes on Io',
        text: 'Discovered nine active erupting sulphur volcanoes on Jupiter’s moon Io—the first proof of active volcanism beyond Earth.'
      }
    ],
    locationStory: {
      siteName: 'Interstellar Space (Constellation Ophiuchus)',
      terrainType: 'space',
      narrative: 'Over 24 billion kilometers from Earth (162 AU), cruising through interstellar plasma at 17 kilometers per second in silent cosmic darkness.'
    },
    hotspots: [
      {
        id: 'dish',
        indexStr: '01',
        label: '3.7-Meter High-Gain Antenna',
        text: 'Large parabolic dish focused continuously toward Earth, communicating via an 8-gigahertz microwave beam powered by only 22 watts.',
        position: [0.0, 1.2, 0.0],
        cameraOffset: [0.0, 1.5, 3.2]
      },
      {
        id: 'record',
        indexStr: '02',
        label: 'The Golden Record',
        text: 'Gold-plated copper phonograph record carrying 115 images, sounds of nature, greetings in 55 languages, and 90 minutes of music from Earth.',
        position: [0.4, -0.15, 0.3],
        cameraOffset: [0.7, 0.0, 1.0]
      },
      {
        id: 'rtg',
        indexStr: '03',
        label: 'Radioisotope Thermoelectric Generators',
        text: 'Three plutonium-238 RTGs providing heat converted to electricity through thermocouples, powering instruments for over 47 years.',
        position: [-1.15, -0.25, 0.0],
        cameraOffset: [-1.6, 0.0, 1.4]
      }
    ],
    unfinishedQuestion: {
      question: 'Who will find our golden record after the Sun has consumed the Earth?',
      confirmed: 'Proved spacecraft can operate for half a century and reach interstellar space.',
      unknown: 'How interstellar cosmic dust will erode the spacecraft’s hull over tens of thousands of years.',
      legacyNote: 'Humanity’s immortal message in a cosmic bottle.'
    },
    endingStats: [
      { label: 'DISTANCE FROM EARTH', value: '24.5+ Billion km' },
      { label: 'LIGHT TRAVEL TIME', value: '22.8 Hours' },
      { label: 'SPEED', value: '61,200 km/h' }
    ],
    modelKind: 'voyager',
    modelPath: 'models/voyager.glb',
    baseCameraDistance: 5.2
  }
};

/** Unified timeline ranges for all 6 machines + epilogue */
export interface MachineTimelineRange {
  id: string;
  start: number;
  end: number;
  stages: {
    meet: [number, number];       // Stage 01: Meet the Machine
    mission: [number, number];    // Stage 02: The Mission
    discovery1: [number, number]; // Stage 03: Discovery 1
    discovery2: [number, number]; // Stage 03: Discovery 2
    location: [number, number];   // Stage 04: Where it Rests Today
    exhibition: [number, number]; // Stage 05: 3D Interactive Exhibition
    question: [number, number];   // Stage 06: The Unfinished Question
    endMoment: [number, number];  // The # END Moment
  };
}

export function buildMachineRange(id: string, start: number, end: number): MachineTimelineRange {
  const span = end - start;
  return {
    id,
    start,
    end,
    stages: {
      meet: [start, start + span * 0.14],
      mission: [start + span * 0.14, start + span * 0.30],
      discovery1: [start + span * 0.30, start + span * 0.42],
      discovery2: [start + span * 0.42, start + span * 0.54],
      location: [start + span * 0.54, start + span * 0.67],
      exhibition: [start + span * 0.67, start + span * 0.86],
      question: [start + span * 0.86, start + span * 0.94],
      endMoment: [start + span * 0.94, end]
    }
  };
}

export const SPACECRAFT_RANGES: Record<string, MachineTimelineRange> = {
  // Moon Machines
  'apollo-11-retroreflector': buildMachineRange('apollo-11-retroreflector', 0.900, 0.901),
  'apollo-lunar-roving-vehicle': buildMachineRange('apollo-lunar-roving-vehicle', 0.700, 0.835),
  'surveyor-3': buildMachineRange('surveyor-3', 0.902, 0.903),

  // Mars Machines (Reserved for Chapter 02)
  'sojourner': buildMachineRange('sojourner', 1.020, 1.040),
  'opportunity': buildMachineRange('opportunity', 1.040, 1.060),
  'insight': buildMachineRange('insight', 1.060, 1.080)
};
