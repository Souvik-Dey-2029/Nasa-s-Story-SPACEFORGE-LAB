import type { EngineeringSystemSpec, HardwareComponentNote, SourcedSpec } from '../types';

export const VOYAGER_OVERVIEW = {
  name: 'Voyager 1',
  designation: 'Interstellar Probe (Voyager Program)',
  missionPurpose:
    'Explore Jupiter and Saturn, then study the outer heliosphere and interstellar medium.',
  destination: 'Interstellar Space (beyond the Heliopause)',
  launchDate: 'September 5, 1977',
  keyMilestones: 'Jupiter (1979) • Saturn (1980) • Heliopause Crossing (August 2012)',
  historicalStatus: 'Extended Interstellar Mission (Active / Power-Constrained)',
  achievements: [
    'Farthest human-made object from Earth (>160 AU).',
    'First spacecraft to cross the heliopause and enter interstellar space (August 2012).',
    'Captured the "Pale Blue Dot" portrait of Earth (1990) before cameras were powered off.',
  ],
};

export const VOYAGER_VERIFIED_SPECS: SourcedSpec[] = [
  {
    label: 'Launch Mass (dry)',
    value: '721.9',
    unit: 'kg',
    kind: 'verified',
    source: 'NASA/JPL Voyager Fact Sheet',
  },
  {
    label: 'Power at Launch (3 × MHW-RTG)',
    value: '~470',
    unit: 'W',
    kind: 'verified',
    source: 'NASA/JPL Voyager Power Spec',
  },
  {
    label: 'High-Gain Antenna Diameter',
    value: '3.7',
    unit: 'm',
    kind: 'verified',
    source: 'NASA/JPL Voyager Telecom Spec',
  },
  {
    label: 'Downlink Data Rate (Interstellar)',
    value: '160',
    unit: 'bps',
    kind: 'verified',
    source: 'NASA/JPL DSN Voyager Telemetry',
  },
  {
    label: 'One-Way Light Time',
    value: '>22',
    unit: 'hours',
    kind: 'verified',
    source: 'NASA/JPL Eyes / DSN (>160 AU)',
  },
  {
    label: 'Onboard Computer Memory (total)',
    value: '~69',
    unit: 'KB',
    kind: 'verified',
    source: 'NASA/JPL Voyager Avionics',
  },
];

export const VOYAGER_HARDWARE_NOTES: HardwareComponentNote[] = [
  {
    id: 'hga-dish',
    name: '3.7 m High-Gain Antenna (HGA)',
    location: 'Top of the 10-sided bus',
    purpose: 'Transmits X-band and S-band telemetry across >24 billion km to NASA DSN 70m dishes.',
  },
  {
    id: 'rtg-boom',
    name: '3 × MHW-RTG Boom',
    location: 'Extended boom on lower-side bus',
    purpose: 'Converts Pu-238 radioactive decay heat into electricity; boom isolates radiation from instruments.',
  },
  {
    id: 'scan-platform',
    name: 'Science Scan Platform',
    location: 'Opposite boom from RTGs',
    purpose: 'Housed imaging cameras, UV/IR spectrometers (cameras powered off in 1990 to save power).',
  },
  {
    id: 'mag-boom',
    name: '13 m Magnetometer Boom',
    location: 'Long truss boom',
    purpose: 'Places magnetometer sensors far from spacecraft magnetic interference.',
  },
];

export const VOYAGER_SYSTEMS: EngineeringSystemSpec[] = [
  {
    id: 'rtg-power',
    name: 'Radioisotope Power Source (3 × MHW-RTG)',
    category: 'Power',
    whatItDoes: 'Generates continuous electrical power from Plutonium-238 radioactive decay.',
    whyNeeded: 'Sunlight at >160 AU is ~1/25,000th of Earth intensity; solar panels are useless.',
    location: 'Mounted on an outrigger boom.',
    howItWorks: 'Thermocouples convert heat from Pu-238 decay into ~30 V DC electricity.',
    mainComponents: ['3 × Multihundred-Watt RTGs', 'Pu-238 fuel spheres', 'SiGe thermocouples'],
    specs: [
      { label: 'Launch Output', value: '~470', unit: 'W', kind: 'verified', source: 'NASA/JPL' },
      { label: 'Decay Rate', value: '~4', unit: 'W/year', kind: 'verified', source: 'NASA/JPL' },
    ],
    dependencies: ['Electrical distribution bus', 'Thermal load-shedding schedule'],
    operationalRequirements: ['Available RTG power >= 220 W (training threshold)'],
    failureModes: ['Steady, irreversible power decline forces sequential instrument/heater shutoffs.'],
    monitoringLimitations: ['Power cannot be recharged; only conserved by turning off loads.'],
    experimentTitle: 'Power Budget Tradeoff',
    experimentPrompt: 'Adjust available RTG power in Operational Requirements to see readiness impact.',
  },
  {
    id: 'comms',
    name: 'High-Gain Antenna & DSN Communication',
    category: 'Communication',
    whatItDoes: 'Maintains the S-band uplink and X-band downlink with Earth.',
    whyNeeded: 'Without Earth lock, science data is lost and commands cannot be received.',
    location: '3.7 m parabolic dish on top of main bus.',
    howItWorks: 'Focuses a ~23 W X-band signal toward Earth, received by 70 m Deep Space Network dishes.',
    mainComponents: ['3.7 m parabolic reflector', 'X-band TWTA', 'S-band receiver'],
    specs: [
      { label: 'Downlink Rate', value: '160', unit: 'bps', kind: 'verified', source: 'NASA/JPL DSN' },
      { label: 'One-Way Light Time', value: '>22', unit: 'hours', kind: 'verified', source: 'NASA/JPL' },
    ],
    dependencies: ['AACS Earth-pointing accuracy', 'DSN 70 m antenna availability'],
    operationalRequirements: ['HGA pointing error <= 0.5°', 'DSN 70 m track window open'],
    failureModes: ['Pointing drift > 0.5° drops signal below DSN detection threshold.'],
    monitoringLimitations: ['>44 hour round-trip light time prevents interactive troubleshooting.'],
    experimentTitle: 'Pointing & Link Check',
    experimentPrompt: 'Test how HGA pointing error affects communication readiness.',
  },
  {
    id: 'aacs',
    name: 'Attitude & Articulation Control (AACS)',
    category: 'Navigation & Control',
    whatItDoes: 'Keeps the High-Gain Antenna pointed at Earth using hydrazine thrusters.',
    whyNeeded: 'Even a tiny pointing error aims the radio beam millions of km away from Earth.',
    location: 'Main bus + 16 hydrazine monopropellant thrusters.',
    howItWorks: 'Sun sensor + Canopus star tracker reference orientation; thrusters fire brief pulses.',
    mainComponents: ['16 hydrazine thrusters', 'Sun sensor', 'Canopus star tracker'],
    specs: [
      { label: 'Pointing Tolerance', value: '<= 0.5', unit: 'deg', kind: 'assumption', source: 'Educational link rule' },
    ],
    dependencies: ['Hydrazine fuel', 'Thruster heaters'],
    operationalRequirements: ['Hydrazine reserve nominal', 'Thruster lines above freezing'],
    failureModes: ['Thruster degradation (mitigated in 2017 by switching to backup TCM thrusters).'],
    monitoringLimitations: ['No reaction wheels; relies solely on finite hydrazine propellant.'],
    experimentTitle: 'Attitude Lock Check',
    experimentPrompt: 'Verify AACS pointing error and hydrazine status in Mission Readiness.',
  },
  {
    id: 'computers',
    name: 'Flight Computers (CCS, FDS, AACS)',
    category: 'Computing',
    whatItDoes: 'Executes commands, formats telemetry, and manages fault protection.',
    whyNeeded: 'Must operate autonomously for days/weeks between DSN contacts.',
    location: '10-sided main electronics bus.',
    howItWorks: 'Three dual-redundant 1970s-era custom processors with ~69 KB total memory.',
    mainComponents: ['Computer Command Subsystem (CCS)', 'Flight Data Subsystem (FDS)', 'AACS'],
    specs: [
      { label: 'Total Memory', value: '~69', unit: 'KB', kind: 'verified', source: 'NASA/JPL' },
    ],
    dependencies: ['Regulated 30 V DC bus'],
    operationalRequirements: ['FDS/CCS memory nominal'],
    failureModes: ['Single-bit memory corruption (experienced in 2023–2024 FDS anomaly, later recovered).'],
    monitoringLimitations: ['Extremely limited memory; patches require >44h round-trip verification.'],
    experimentTitle: 'Fault Protection Check',
    experimentPrompt: 'Toggle Flight Computer Nominal in Operational Requirements.',
  },
];

export const VOYAGER_LIMITATIONS = [
  'Pu-238 RTG output drops ~4 W every year; instruments and heaters must be shut off over time.',
  '>22 hour one-way light time (>44 hour round-trip) makes real-time control impossible.',
  '160 bps downlink rate requires hours of DSN 70m dish time for small telemetry packets.',
  'Only 69 KB of total onboard memory across all flight computers.',
  'Cannot use solar power at interstellar distances.',
];
