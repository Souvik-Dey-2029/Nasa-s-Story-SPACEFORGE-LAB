import type { EngineeringSystemSpec, HardwareComponentNote, SourcedSpec } from '../types';

export const APOLLO_LM_OVERVIEW = {
  name: 'Apollo Lunar Module (Eagle)',
  designation: 'LM-5 | Apollo 11',
  missionPurpose:
    'Carry two astronauts from lunar orbit to the Moon’s surface, support surface EVA, and return them to the Command Module.',
  destination: 'Mare Tranquillitatis (Sea of Tranquility), Moon',
  launchDate: 'July 16, 1969',
  landingDate: 'July 20, 1969 (20:17 UTC)',
  ascentDate: 'July 21, 1969 (17:54 UTC)',
  historicalStatus: 'Historical / Mission Complete',
  achievements: [
    'First crewed spacecraft designed to fly solely in vacuum and land on another celestial body.',
    'Landed Neil Armstrong and Buzz Aldrin at Tranquility Base with ~25 seconds of hover fuel remaining.',
    'Ascent stage successfully launched off the Moon and docked with Command Module Columbia.',
  ],
};

export const APOLLO_LM_VERIFIED_SPECS: SourcedSpec[] = [
  {
    label: 'Wet Mass (LM-5 at launch)',
    value: '15,103',
    unit: 'kg',
    kind: 'verified',
    source: 'NASA Apollo 11 Mission Report',
  },
  {
    label: 'Descent Engine (DPS) Max Thrust',
    value: '45.04',
    unit: 'kN (throttleable)',
    kind: 'verified',
    source: 'NASA/Grumman LM Handbook',
  },
  {
    label: 'Ascent Engine (APS) Thrust',
    value: '15.6',
    unit: 'kN (fixed)',
    kind: 'verified',
    source: 'NASA/Grumman LM Handbook',
  },
  {
    label: 'Electrical Power',
    value: '28',
    unit: 'V DC (Silver-Zinc batteries)',
    kind: 'verified',
    source: 'NASA/Grumman LM Electrical Spec',
  },
  {
    label: 'Apollo Guidance Computer (AGC)',
    value: '2.048',
    unit: 'MHz (36K ROM / 2K RAM words)',
    kind: 'verified',
    source: 'MIT Instrumentation Lab / NASA',
  },
];

export const APOLLO_LM_HARDWARE_NOTES: HardwareComponentNote[] = [
  {
    id: 'descent-stage',
    name: 'Descent Stage',
    location: 'Lower octagonal section',
    purpose: 'Houses the throttleable Descent Propulsion System, propellant tanks, batteries, and surface experiments.',
  },
  {
    id: 'ascent-stage',
    name: 'Ascent Stage',
    location: 'Upper pressurized section',
    purpose: 'Houses the 2-crew cabin, AGC, environmental control, RCS thrusters, and Ascent Propulsion System.',
  },
  {
    id: 'landing-gear',
    name: '4-Legged Landing Gear',
    location: '4 radial struts around descent stage',
    purpose: 'Absorbs touchdown energy using crushable aluminum honeycomb; includes surface-contact probes.',
  },
  {
    id: 'landing-radar',
    name: 'Landing Radar & Rendezvous Radar',
    location: 'Lower descent stage (landing) / upper ascent stage (rendezvous)',
    purpose: 'Measures altitude and velocity relative to the lunar surface during powered descent.',
  },
];

export const APOLLO_LM_SYSTEMS: EngineeringSystemSpec[] = [
  {
    id: 'dps',
    name: 'Descent Propulsion System (DPS)',
    category: 'Propulsion',
    whatItDoes: 'Decelerates the Lunar Module from lunar orbit to a soft, hovered touchdown.',
    whyNeeded: 'The Moon has no atmosphere for parachutes; powered descent is mandatory.',
    location: 'Center of the Descent Stage.',
    howItWorks: 'Hypergolic Aerozine 50 + N2O4 engine, throttleable from ~10% to 60% and full thrust.',
    mainComponents: ['Throttleable gimbaled engine', '4 propellant tanks', 'Helium pressurization'],
    specs: [
      { label: 'Max Thrust', value: '45.04', unit: 'kN', kind: 'verified', source: 'NASA/Grumman' },
    ],
    dependencies: ['PGNCS / AGC throttle commands', 'Landing Radar altitude/velocity'],
    operationalRequirements: ['Descent propellant >= 15% reserve (training threshold)'],
    failureModes: ['Fuel exhaustion before touchdown forces immediate abort via Ascent Stage.'],
    monitoringLimitations: ['Low-level propellant sensors can slosh during final hover.'],
    experimentTitle: 'Hover Fuel Margin',
    experimentPrompt: 'Adjust Descent Propellant in Operational Requirements to test landing readiness.',
  },
  {
    id: 'aps',
    name: 'Ascent Propulsion System (APS)',
    category: 'Propulsion',
    whatItDoes: 'Launches the Ascent Stage off the lunar surface to rendezvous with the Command Module.',
    whyNeeded: 'Must ignite reliably on the first try to return the crew to lunar orbit.',
    location: 'Center of the Ascent Stage.',
    howItWorks: 'Simple, non-throttleable hypergolic engine using the Descent Stage as a launch pad.',
    mainComponents: ['Fixed-thrust engine', 'Pyrotechnic stage-separation bolts'],
    specs: [
      { label: 'Thrust', value: '15.6', unit: 'kN', kind: 'verified', source: 'NASA/Grumman' },
    ],
    dependencies: ['Pyrotechnic separation from Descent Stage', 'Ascent batteries'],
    operationalRequirements: ['Pyrotechnic & ascent stage check passed'],
    failureModes: ['Failed ignition or failed stage separation strands crew on the Moon.'],
    monitoringLimitations: ['Single-string engine with no backup; designed for maximum simplicity.'],
    experimentTitle: 'Stage Separation Check',
    experimentPrompt: 'Verify Ascent Stage Pyrotechnic Check in Mission Readiness.',
  },
  {
    id: 'pgncs',
    name: 'Guidance, Navigation & Landing Radar (PGNCS / AGC)',
    category: 'Navigation & Control',
    whatItDoes: 'Computes powered descent trajectory, attitude, and radar-corrected altitude.',
    whyNeeded: 'Precise braking and landing require real-time closed-loop guidance.',
    location: 'AGC in Ascent Stage; Landing Radar on Descent Stage.',
    howItWorks: 'Inertial Measurement Unit + Landing Radar feed the 2.048 MHz Apollo Guidance Computer.',
    mainComponents: ['Apollo Guidance Computer (AGC)', 'DSKY display/keyboard', 'Landing Radar'],
    specs: [
      { label: 'AGC Clock', value: '2.048', unit: 'MHz', kind: 'verified', source: 'MIT / NASA' },
    ],
    dependencies: ['28 V DC power', 'Landing Radar lock below ~12 km'],
    operationalRequirements: ['Landing Radar lock acquired', 'AGC/PGNCS nominal'],
    failureModes: ['1201/1202 executive overflow alarms during Apollo 11 (handled by priority scheduling).'],
    monitoringLimitations: ['2K words RAM requires strict task prioritization.'],
    experimentTitle: 'Radar Lock Check',
    experimentPrompt: 'Toggle Landing Radar Lock in Operational Requirements.',
  },
  {
    id: 'eps',
    name: 'Electrical Power (Silver-Zinc Batteries)',
    category: 'Power',
    whatItDoes: 'Supplies 28 V DC power to avionics, radar, cabin life support, and heaters.',
    whyNeeded: 'The LM has no solar panels and no fuel cells; batteries provide all electrical energy.',
    location: '4 batteries in Descent Stage; 2 batteries in Ascent Stage.',
    howItWorks: 'Primary (non-rechargeable) silver-zinc batteries power descent/surface; ascent batteries power return.',
    mainComponents: ['4 × Descent AgZn batteries', '2 × Ascent AgZn batteries', '28 V DC bus'],
    specs: [
      { label: 'Bus Voltage', value: '28', unit: 'V DC', kind: 'verified', source: 'NASA/Grumman' },
    ],
    dependencies: ['Thermal conditioning'],
    operationalRequirements: ['Battery reserve >= 75% (training threshold)'],
    failureModes: ['Finite non-rechargeable capacity strictly limits lunar surface stay time.'],
    monitoringLimitations: ['Cannot recharge batteries on the Moon.'],
    experimentTitle: 'Battery Reserve Check',
    experimentPrompt: 'Adjust Battery Reserve in Operational Requirements.',
  },
];

export const APOLLO_LM_LIMITATIONS = [
  'No solar panels or fuel cells: non-rechargeable silver-zinc batteries strictly limit surface stay.',
  'Single-use hypergolic descent propellant; hover time at touchdown is severely limited.',
  'Extremely thin pressurized cabin walls (not designed to survive Earth atmospheric reentry).',
  'AGC has only 2,048 words of RAM, requiring strict priority scheduling.',
];
