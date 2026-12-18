export interface MissionTask {
  id: string;
  title: string;
  instruction: string;
  discovery: string;
  points: number;
  targetX: number;
  targetZ: number;
}

export interface MarsMissionDef {
  id: string;
  title: string;
  subtitle: string;
  difficulty: 'Standard' | 'Medium' | 'Hard';
  estimatedMinutes: number;
  objective: string;
  constraints: string[];
  startSoc: number;
  roverModel: string;
  tasks: MissionTask[];
}

export const MARS_MISSIONS: MarsMissionDef[] = [
  {
    id: 'eagle-crater',
    title: 'Eagle Crater: The Blueberries',
    subtitle: 'Meridiani Planum · Sol 1–50',
    difficulty: 'Standard',
    estimatedMinutes: 5,
    objective: 'Investigate exposed bedrock and hematite concretions inside Eagle Crater.',
    constraints: ['Maintain SOC > 15%', 'Complete all 4 geological scans'],
    startSoc: 78,
    roverModel: 'opportunity.glb',
    tasks: [
      {
        id: 'ec-1',
        title: '1. Pancam Panorama',
        instruction: 'Drive to the crater rim beacon and capture a panoramic survey.',
        discovery: 'Exposed layered bedrock visible on the inner rim of Eagle Crater!',
        points: 100,
        targetX: 6,
        targetZ: -8,
      },
      {
        id: 'ec-2',
        title: '2. Hematite "Blueberries"',
        instruction: 'Navigate to the outcrop and scan the spherical pebbles.',
        discovery: 'Confirmed iron-rich hematite concretions formed in groundwater.',
        points: 150,
        targetX: -7,
        targetZ: -11,
      },
      {
        id: 'ec-3',
        title: '3. Jarosite Detection',
        instruction: 'Drive to the sulfate vein and run the Mössbauer Spectrometer.',
        discovery: 'Jarosite mineral detected — requires acidic liquid water to form!',
        points: 150,
        targetX: 10,
        targetZ: 6,
      },
      {
        id: 'ec-4',
        title: '4. Egress to Plains',
        instruction: 'Climb out of Eagle Crater to the Meridiani plains.',
        discovery: 'Opportunity exited Eagle Crater and began its multi-year trek.',
        points: 200,
        targetX: -12,
        targetZ: 10,
      },
    ],
  },
  {
    id: 'endurance-crater',
    title: 'Endurance Crater: Stratigraphy',
    subtitle: 'Meridiani Planum · Sol 95–315',
    difficulty: 'Medium',
    estimatedMinutes: 6,
    objective: 'Read deeper, older rock layers along Endurance Crater.',
    constraints: ['Steep crater slopes', 'Manage battery during science scans'],
    startSoc: 68,
    roverModel: 'opportunity.glb',
    tasks: [
      {
        id: 'en-1',
        title: '1. Rim Reconnaissance',
        instruction: 'Drive to the north rim overlook to map entry paths.',
        discovery: 'Identified safe 20-degree slope into Endurance Crater.',
        points: 120,
        targetX: 8,
        targetZ: -6,
      },
      {
        id: 'en-2',
        title: '2. Karatepe Layer',
        instruction: 'Descend to the upper sulfate-rich rock layer and scan.',
        discovery: 'Upper layers show ancient evaporating salty water.',
        points: 160,
        targetX: -5,
        targetZ: -12,
      },
      {
        id: 'en-3',
        title: '3. Burns Cliff',
        instruction: 'Navigate to the deep cliff face and analyze cross-bedding.',
        discovery: 'Alternating wet and dry dune deposits prove long-term climate cycles.',
        points: 200,
        targetX: 12,
        targetZ: 8,
      },
      {
        id: 'en-4',
        title: '4. Crater Ascent',
        instruction: 'Return to the rim before dust settles on solar panels.',
        discovery: 'Successfully completed 6-month Endurance Crater campaign.',
        points: 220,
        targetX: -10,
        targetZ: 9,
      },
    ],
  },
  {
    id: 'purgatory-dune',
    title: 'Purgatory Dune: Sand Trap',
    subtitle: 'Meridiani Plains · Sol 445–484',
    difficulty: 'Hard',
    estimatedMinutes: 5,
    objective: 'Escape deep Martian wind-blown sand ripples without draining the battery.',
    constraints: ['Low initial SOC (28%)', 'Use Tilt Solar & Hibernate wisely'],
    startSoc: 28,
    roverModel: 'opportunity.glb',
    tasks: [
      {
        id: 'pd-1',
        title: '1. Wheel-Slip Telemetry',
        instruction: 'Drive carefully to the first firm-ground marker.',
        discovery: 'Detected 90% wheel slip in soft hematitic sand.',
        points: 150,
        targetX: 5,
        targetZ: -7,
      },
      {
        id: 'pd-2',
        title: '2. Solar Recharge',
        instruction: 'Tilt solar panels and reach the ridge crest.',
        discovery: 'Tilted arrays boosted daily energy margin by +22%.',
        points: 180,
        targetX: -8,
        targetZ: -9,
      },
      {
        id: 'pd-3',
        title: '3. Safe Plains',
        instruction: 'Exit the dune field to solid bedrock.',
        discovery: 'Opportunity escaped Purgatory Dune after 5 weeks of careful driving.',
        points: 250,
        targetX: 9,
        targetZ: 10,
      },
    ],
  },
  {
    id: 'victoria-crater',
    title: 'Victoria Crater: Cape Verde',
    subtitle: '800m Impact Crater · Sol 951–1630',
    difficulty: 'Medium',
    estimatedMinutes: 6,
    objective: 'Survey the scalloped cliffs and alcoves of Victoria Crater.',
    constraints: ['4 science waypoints', 'Maintain SOC > 20%'],
    startSoc: 72,
    roverModel: 'opportunity.glb',
    tasks: [
      {
        id: 'vc-1',
        title: '1. Duck Bay Entry',
        instruction: 'Drive to Duck Bay alcove and scan the rim.',
        discovery: 'Mapped 800-meter-wide Victoria Crater impact structure.',
        points: 150,
        targetX: 7,
        targetZ: -9,
      },
      {
        id: 'vc-2',
        title: '2. Cape Verde Cliff',
        instruction: 'Navigate to Cape Verde promontory for cliff stratigraphy.',
        discovery: 'Exposed 70m vertical rock layers confirm regional-scale ancient water.',
        points: 200,
        targetX: -9,
        targetZ: -10,
      },
      {
        id: 'vc-3',
        title: '3. Impact Breccia',
        instruction: 'Scan loose debris at the crater edge.',
        discovery: 'Analyzed excavated Martian crust from the ancient impact.',
        points: 200,
        targetX: 11,
        targetZ: 7,
      },
    ],
  },
  {
    id: 'endeavour-crater',
    title: 'Endeavour Crater: Clay Minerals',
    subtitle: '22km Crater Rim · Sol 2680+',
    difficulty: 'Medium',
    estimatedMinutes: 5,
    objective: 'Search for neutral-pH clay minerals on the rim of Endeavour Crater.',
    constraints: ['Aging solar arrays', 'Complete 3 scans'],
    startSoc: 60,
    roverModel: 'opportunity.glb',
    tasks: [
      {
        id: 'ed-1',
        title: '1. Cape York Ridge',
        instruction: 'Drive to Cape York and scan ancient Noachian rock.',
        discovery: 'Found smectite clay minerals formed in neutral, drinkable-pH water!',
        points: 200,
        targetX: 6,
        targetZ: -10,
      },
      {
        id: 'ed-2',
        title: '2. Homestake Gypsum Vein',
        instruction: 'Navigate to the bright mineral vein and scan.',
        discovery: 'Pure calcium sulfate (gypsum) deposited by underground water.',
        points: 220,
        targetX: -10,
        targetZ: -7,
      },
      {
        id: 'ed-3',
        title: '3. Marathon Valley',
        instruction: 'Reach the valley overlook to complete the survey.',
        discovery: 'Set off-world driving record of over 45 km (28 miles)!',
        points: 250,
        targetX: 10,
        targetZ: 9,
      },
    ],
  },
  {
    id: 'dust-survival',
    title: 'Global Dust Storm: Survival',
    subtitle: 'Perseverance Valley · Sol 5111',
    difficulty: 'Hard',
    estimatedMinutes: 5,
    objective: 'Survive a planet-encircling dust storm by managing power and hibernation.',
    constraints: ['Critical 18% starting SOC', 'Use Tilt Solar + Hibernate'],
    startSoc: 18,
    roverModel: 'spirit.glb',
    tasks: [
      {
        id: 'ds-1',
        title: '1. Emergency Telemetry',
        instruction: 'Reach the sheltered ridge beacon.',
        discovery: 'Atmospheric opacity tau > 10; solar output dropped by 85%.',
        points: 180,
        targetX: 5,
        targetZ: -6,
      },
      {
        id: 'ds-2',
        title: '2. Deep Hibernation',
        instruction: 'Hibernate and reach the final relay point with SOC > 15%.',
        discovery: 'Preserved battery survival threshold through the dust storm.',
        points: 250,
        targetX: -6,
        targetZ: 8,
      },
    ],
  },
];
