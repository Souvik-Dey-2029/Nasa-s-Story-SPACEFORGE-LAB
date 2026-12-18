import type { EngineeringSystemSpec, HardwareComponentNote, SourcedSpec } from '../types';

export const INSIGHT_OVERVIEW = {
  name: 'InSight Lander',
  designation: 'Interior Exploration using Seismic Investigations, Geodesy and Heat Transport',
  missionPurpose:
    'Study the deep interior of Mars—its crust, mantle, and core—using seismology, heat flow, and radio tracking.',
  destination: 'Elysium Planitia, Mars',
  launchDate: 'May 5, 2018',
  landingDate: 'November 26, 2018',
  endOfMission: 'December 21, 2022 (dust-covered solar arrays)',
  historicalStatus: 'Historical / Mission Complete (Inactive)',
  achievements: [
    'Detected over 1,300 marsquakes, revealing the thickness of Mars’s crust and size of its liquid core.',
    'First mission to place a seismometer directly onto the Martian surface using a robotic arm.',
    'Recorded Mars’s first-ever seismic data from meteorite impacts.',
  ],
};

export const INSIGHT_VERIFIED_SPECS: SourcedSpec[] = [
  {
    label: 'Lander Mass',
    value: '358',
    unit: 'kg',
    kind: 'verified',
    source: 'NASA/JPL InSight Press Kit',
  },
  {
    label: 'Solar Array Diameter (each)',
    value: '2.15',
    unit: 'm (dual circular)',
    kind: 'verified',
    source: 'NASA/JPL InSight Fact Sheet',
  },
  {
    label: 'Solar Output (BOL, clear sky)',
    value: '~600–700',
    unit: 'W',
    kind: 'verified',
    source: 'NASA/JPL InSight Power Spec',
  },
  {
    label: 'Robotic Arm (IDA) Reach',
    value: '2.4',
    unit: 'm',
    kind: 'verified',
    source: 'NASA/JPL InSight Payload Spec',
  },
  {
    label: 'Mission Duration',
    value: '1,440+',
    unit: 'sols (~4 Earth years)',
    kind: 'verified',
    source: 'NASA/JPL Mission Summary',
  },
];

export const INSIGHT_HARDWARE_NOTES: HardwareComponentNote[] = [
  {
    id: 'circular-solar',
    name: 'Dual Circular Solar Arrays',
    location: 'Left and right sides of lander deck',
    purpose: 'Unfold like fans after landing to generate electrical power from Martian sunlight.',
  },
  {
    id: 'seis',
    name: 'SEIS Seismometer & Wind/Thermal Shield',
    location: 'Placed on Martian ground ~1.6 m from lander',
    purpose: 'Measures ground vibrations (marsquakes and meteorite impacts) with sub-atomic precision.',
  },
  {
    id: 'hp3',
    name: 'HP3 Heat Flow Probe ("The Mole")',
    location: 'Deployed on ground near SEIS',
    purpose: 'Designed to hammer underground to measure heat escaping from Mars’s interior.',
  },
  {
    id: 'ida-arm',
    name: 'Instrument Deployment Arm (IDA)',
    location: 'Front deck',
    purpose: '4-jointed 2.4 m robotic arm used to lift SEIS and HP3 off the deck onto the surface.',
  },
];

export const INSIGHT_SYSTEMS: EngineeringSystemSpec[] = [
  {
    id: 'solar-arrays',
    name: 'Dual Circular Solar Arrays',
    category: 'Power',
    whatItDoes: 'Converts Martian sunlight into electrical power for lander operations and overnight heating.',
    whyNeeded: 'InSight is solar-powered with no RTG; dust accumulation gradually reduced available energy.',
    location: 'Two 2.15 m circular fans on the lander sides.',
    howItWorks: 'High-efficiency solar cells charge the onboard Li-Ion battery during daytime.',
    mainComponents: ['2 × 2.15 m circular arrays', 'Deployment mechanisms', 'Power conditioning unit'],
    specs: [
      { label: 'Clear-Sky Output (BOL)', value: '~600–700', unit: 'W', kind: 'verified', source: 'NASA/JPL' },
    ],
    dependencies: ['Martian dust opacity', 'Panel dust accumulation'],
    operationalRequirements: ['Solar output >= 250 W (training threshold)'],
    failureModes: ['Heavy dust coating reduced power below survival levels in Dec 2022.'],
    monitoringLimitations: ['Stationary lander cannot drive to wind-swept slopes or wipe panels.'],
    experimentTitle: 'Dust Accumulation Impact',
    experimentPrompt: 'Lower Solar Output in Operational Requirements to see when readiness fails.',
  },
  {
    id: 'seis',
    name: 'SEIS Seismometer',
    category: 'Science',
    whatItDoes: 'Detects marsquakes, meteorite impacts, and atmospheric/tidal ground tilts.',
    whyNeeded: 'Primary instrument for mapping Mars’s crust, mantle, and core.',
    location: 'Deployed on regolith, covered by Wind and Thermal Shield (WTS).',
    howItWorks: 'Three ultra-sensitive pendulums in a vacuum sphere measure tiny ground displacements.',
    mainComponents: ['VBB & SP sensors', 'Tether cable', 'Wind & Thermal Shield (WTS)'],
    specs: [
      { label: 'Sensor Mass', value: '~29', unit: 'kg (with WTS)', kind: 'verified', source: 'NASA/JPL' },
    ],
    dependencies: ['IDA robotic arm deployment', 'WTS wind/thermal protection', 'Continuous power'],
    operationalRequirements: ['WTS deployed over SEIS', 'Lander leveled within tolerance'],
    failureModes: ['Unshielded wind noise saturates seismic readings.'],
    monitoringLimitations: ['Requires quiet lander state (no arm motion) during sensitive recordings.'],
    experimentTitle: 'Shielding Check',
    experimentPrompt: 'Verify WTS deployment in Mission Readiness.',
  },
  {
    id: 'hp3',
    name: 'HP3 Heat Flow Probe ("The Mole")',
    category: 'Science',
    whatItDoes: 'Attempts to hammer a 40 cm self-penetrating probe into Martian soil to measure interior heat.',
    whyNeeded: 'Measures how fast Mars is cooling to constrain planetary evolution.',
    location: 'Deployed on regolith beside SEIS.',
    howItWorks: 'Internal hammering mechanism drives the probe downward, trailing a temperature tether.',
    mainComponents: ['Self-hammering mole', 'Science tether', 'Support structure'],
    specs: [
      { label: 'Target Depth', value: '3–5', unit: 'm (planned)', kind: 'verified', source: 'NASA/JPL / DLR' },
    ],
    dependencies: ['Soil friction for hammering', 'IDA arm assistance'],
    operationalRequirements: ['Sufficient regolith friction'],
    failureModes: ['Unexpectedly cohesive/clumpy duricrust soil prevented deep penetration; retired Jan 2021.'],
    monitoringLimitations: ['Cannot relocate once deployed without arm assistance.'],
    experimentTitle: 'Regolith Constraint',
    experimentPrompt: 'Review how soil mechanics caused HP3’s real-world limitation.',
  },
  {
    id: 'comms',
    name: 'Communication (UHF & X-Band)',
    category: 'Communication',
    whatItDoes: 'Relays seismic/weather data via Mars orbiters and receives commands from Earth.',
    whyNeeded: 'Continuous seismic waveforms require high-volume UHF relay passes.',
    location: 'UHF & X-band antennas on lander deck.',
    howItWorks: 'UHF communicates with MRO/Odyssey/TGO; X-band supports RISE geodesy and direct link.',
    mainComponents: ['UHF transceiver', '2 × X-band horn antennas'],
    specs: [
      { label: 'Primary Relay', value: 'UHF', unit: 'via Mars orbiters', kind: 'verified', source: 'NASA/JPL' },
    ],
    dependencies: ['Orbiter overhead pass', 'Battery power'],
    operationalRequirements: ['Relay window open'],
    failureModes: ['Power conservation mode suspends non-essential relay passes.'],
    monitoringLimitations: ['Cannot transmit continuously; scheduled passes only.'],
    experimentTitle: 'Relay Pass Check',
    experimentPrompt: 'Toggle Relay Window in Operational Requirements.',
  },
];

export const INSIGHT_LIMITATIONS = [
  'Stationary lander: cannot drive to new locations or shake dust off solar panels.',
  'Dust accumulation on solar arrays steadily reduced power until mission end (Dec 2022).',
  'HP3 mole could not penetrate cohesive Martian duricrust soil beyond ~40 cm.',
  'SEIS is sensitive to wind and thermal swings, requiring the Wind & Thermal Shield.',
];
