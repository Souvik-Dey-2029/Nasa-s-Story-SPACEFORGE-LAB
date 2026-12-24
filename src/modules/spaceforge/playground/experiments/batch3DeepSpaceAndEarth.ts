import type { ExperimentProfile } from './ExperimentTypes';

export const BATCH3_AND_4_EXPERIMENTS: ExperimentProfile[] = [
  /* ==========================================================================
   * VOYAGER INTERSTELLAR PROBE
   * ========================================================================== */
  {
    id: 'voyager-rtg-decay',
    spacecraftId: 'voyager',
    title: 'RTG Plutonium-238 Decay & Instrument Load Shedding',
    category: 'power-thermal',
    baselineConfiguration: '3 MHW-RTGs, 470 W at launch (1977), Pu-238 half-life 87.7 years.',
    historicalContext:
      'Voyager’s three Radioisotope Thermoelectric Generators lose ~4 W/year from Pu-238 decay and thermocouple degradation, forcing engineers to turn off instruments one by one.',
    engineeringQuestion:
      'How many science instruments can Voyager keep powered after N years of interstellar flight?',
    parameters: [
      {
        key: 'missionYears',
        label: 'Mission Elapsed Time',
        unit: 'years',
        type: 'number',
        min: 0,
        max: 55,
        step: 1,
        defaultValue: 47,
      },
      {
        key: 'activeInstruments',
        label: 'Active Science Instruments',
        unit: 'units',
        type: 'number',
        min: 1,
        max: 10,
        step: 1,
        defaultValue: 4,
      },
    ],
    equations: [
      'P_thermal(t) = P0 × 2^(−t / 87.7)',
      'P_elec(t) = 470 × 2^(−t / 87.7) × (0.992)^t',
    ],
    assumptions: [
      'Pu-238 half-life = 87.7 years; thermocouple degradation ~0.8%/year.',
      'Core bus + comms + heaters require ~145 W; each active instrument averages ~18 W.',
    ],
    constraints: ['Reserve margin must remain ≥ 10 W to prevent bus undervoltage.'],
    visualComponentMappings: ['voyager_rtg_boom', 'voyager_scan_platform'],
    sourceReferences: [
      {
        title: 'NASA Science: Voyager Spacecraft',
        url: 'https://science.nasa.gov/mission/voyager/spacecraft/',
      },
      {
        title: 'NASA Science: Voyager Instruments',
        url: 'https://science.nasa.gov/mission/voyager/instruments/',
      },
    ],
    simulate: (params) => {
      const years = Number(params.missionYears ?? 47);
      const instruments = Number(params.activeInstruments ?? 4);
      const availW = 470 * Math.pow(2, -years / 87.7) * Math.pow(0.992, years);
      const loadW = 145 + instruments * 18;
      const marginW = availW - loadW;
      const status = marginW >= 10 ? 'nominal' : marginW >= 0 ? 'degraded' : 'failed';

      return {
        status,
        statusLabel: status === 'nominal' ? 'RTG POWER NOMINAL' : status === 'degraded' ? 'LOW RESERVE MARGIN' : 'UNDERVOLTAGE — SHED INSTRUMENTS',
        metrics: [
          { label: 'Available RTG Power', value: availW.toFixed(1), unit: 'W', baselineValue: '470.0 W' },
          { label: 'Total Bus + Science', value: loadW.toFixed(1), unit: 'W' },
          { label: 'Power Margin', value: `${marginW >= 0 ? '+' : ''}${marginW.toFixed(1)}`, unit: 'W' },
        ],
        explanation: `At ${years} years, RTGs produce ${availW.toFixed(1)} W. Running ${instruments} instruments (${loadW} W total) leaves ${marginW.toFixed(1)} W margin.`,
        visualState: { activeSubsystem: 'power' },
      };
    },
  },
  {
    id: 'voyager-deep-space-comms',
    spacecraftId: 'voyager',
    title: 'Deep-Space X-Band Link & HGA Pointing Error',
    category: 'communications',
    baselineConfiguration: '3.7 m High-Gain Antenna, 22 W X-band transmitter, 165 AU distance.',
    historicalContext:
      'At >165 AU, Voyager’s 22 W signal takes over 22 hours to reach Earth and arrives at ~10⁻¹⁶ watts.',
    engineeringQuestion:
      'How do heliocentric distance and High-Gain Antenna pointing error affect X-band link margin?',
    parameters: [
      {
        key: 'distanceAU',
        label: 'Distance from Earth',
        unit: 'AU',
        type: 'number',
        min: 10,
        max: 180,
        step: 5,
        defaultValue: 165,
      },
      {
        key: 'pointingErrorDeg',
        label: 'HGA Pointing Error',
        unit: 'deg',
        type: 'number',
        min: 0,
        max: 1.5,
        step: 0.05,
        defaultValue: 0.1,
      },
    ],
    equations: ['FSPL(dB) = 20 log10(4πR / λ)', 'L_point(dB) ≈ 12 × (θ_err / θ_3dB)²'],
    assumptions: ['X-band 8.4 GHz (λ = 0.0357 m), 3.7 m HGA 3dB beamwidth ~0.68°, 70 m DSN receiver.'],
    constraints: ['Link margin < 0 dB results in telemetry frame loss at 160 bps.'],
    visualComponentMappings: ['voyager_hga_dish'],
    sourceReferences: [
      {
        title: 'NASA Science: Voyager Spacecraft',
        url: 'https://science.nasa.gov/mission/voyager/spacecraft/',
      },
    ],
    simulate: (params) => {
      const distAU = Number(params.distanceAU ?? 165);
      const errDeg = Number(params.pointingErrorDeg ?? 0.1);
      const rMeters = distAU * 1.496e11;
      const lambda = 0.0357;
      const fsplDb = 20 * Math.log10((4 * Math.PI * rMeters) / lambda);
      const pointLossDb = 12 * Math.pow(errDeg / 0.68, 2);
      const linkMarginDb = 276.5 - fsplDb - pointLossDb;
      const status = linkMarginDb >= 3 ? 'nominal' : linkMarginDb >= 0 ? 'degraded' : 'failed';

      return {
        status,
        statusLabel: status === 'nominal' ? 'TELEMETRY LOCK' : status === 'degraded' ? 'MARGINAL LINK' : 'CARRIER LOST',
        metrics: [
          { label: 'Free-Space Path Loss', value: fsplDb.toFixed(1), unit: 'dB' },
          { label: 'Pointing Loss', value: pointLossDb.toFixed(2), unit: 'dB' },
          { label: 'Link Margin', value: `${linkMarginDb >= 0 ? '+' : ''}${linkMarginDb.toFixed(1)}`, unit: 'dB' },
        ],
        explanation: `At ${distAU} AU with ${errDeg.toFixed(2)}° pointing error, link margin is ${linkMarginDb.toFixed(1)} dB.`,
        visualState: {
          activeSubsystem: 'comms',
          attitudeOffsetDeg: [0, errDeg * 10, 0],
        },
      };
    },
  },

  /* ==========================================================================
   * KEPLER SPACE TELESCOPE
   * ========================================================================== */
  {
    id: 'kepler-reaction-wheels',
    spacecraftId: 'kepler',
    title: 'Reaction-Wheel Failure & Precision Pointing',
    category: 'attitude-control',
    baselineConfiguration: '4 reaction wheels (3 required for 3-axis pointing), I_zz ≈ 1,200 kg·m².',
    historicalContext:
      'Kepler lost Reaction Wheel 2 in 2012 and Wheel 4 in 2013, leaving only 2 wheels and ending its primary exoplanet transit pointing until the K2 solar-pressure-balanced mode.',
    engineeringQuestion:
      'How does losing 1 or 2 reaction wheels affect 3-axis control authority and pointing stability under solar radiation pressure?',
    parameters: [
      {
        key: 'failedWheels',
        label: 'Failed Reaction Wheels',
        unit: 'wheels',
        type: 'number',
        min: 0,
        max: 2,
        step: 1,
        defaultValue: 1,
      },
      {
        key: 'srpTorqueUNm',
        label: 'Solar Radiation Torque',
        unit: 'µN·m',
        type: 'number',
        min: 5,
        max: 40,
        step: 5,
        defaultValue: 18,
      },
    ],
    equations: ['I × α = τ_net = τ_wheel − τ_SRP'],
    assumptions: ['Rotational inertia I = 1,200 kg·m²; 3 wheels required for full 3-axis stabilization.'],
    constraints: ['Photometry requires pointing stability < 0.1 arcsec.'],
    visualComponentMappings: ['kepler_reaction_wheel_markers', 'kepler_attitude'],
    sourceReferences: [
      {
        title: 'NASA Science: Kepler Mission In-Depth',
        url: 'https://science.nasa.gov/mission/kepler/in-depth/',
      },
    ],
    simulate: (params) => {
      const failed = Number(params.failedWheels ?? 1);
      const srpUNm = Number(params.srpTorqueUNm ?? 18);
      const active = 4 - failed;
      const alphaRadS2 = (srpUNm * 1e-6) / 1200;
      const pointingErrArcsec = active >= 3 ? 0.04 + failed * 0.01 : 4.5 + (srpUNm / 18) * 3.0;
      const status = active === 4 ? 'nominal' : active === 3 ? 'degraded' : 'failed';

      return {
        status,
        statusLabel:
          active === 4
            ? '4-WHEEL NOMINAL'
            : active === 3
              ? '3-WHEEL ZERO-REDUNDANCY'
              : '3-AXIS POINTING LOST (K2 MODE)',
        metrics: [
          { label: 'Active Wheels', value: `${active}/4`, baselineValue: '4/4' },
          { label: 'Angular Accel (SRP)', value: (alphaRadS2 * 1e9).toFixed(1), unit: 'nrad/s²' },
          { label: 'Pointing Error', value: pointingErrArcsec.toFixed(2), unit: 'arcsec' },
        ],
        explanation:
          active >= 3
            ? `${active} active wheels maintain 3-axis pointing (${pointingErrArcsec.toFixed(2)} arcsec).`
            : `With only ${active} wheels, roll axis is uncontrolled; pointing degrades to ${pointingErrArcsec.toFixed(1)} arcsec.`,
        visualState: {
          activeSubsystem: 'attitude',
          disabledReactionWheels: Array.from({ length: failed }, (_, i) => i),
          attitudeOffsetDeg: active < 3 ? [0, 0, 8] : [0, 0, 0],
        },
      };
    },
  },

  /* ==========================================================================
   * AQUA EARTH OBSERVATION SATELLITE
   * ========================================================================== */
  {
    id: 'aqua-sun-sync-orbit',
    spacecraftId: 'aqua',
    title: 'Sun-Synchronous Orbit & J2 Nodal Precession',
    category: 'orbital-mechanics',
    baselineConfiguration: '705 km altitude, 98.2° inclination, 98.8 min period, 6 instruments.',
    historicalContext:
      'Aqua flies in a sun-synchronous 1:30 PM ascending-node orbit at 705 km so every pass over a given latitude occurs at the same local solar time.',
    engineeringQuestion:
      'How do orbital altitude and inclination affect orbital period and J2 nodal precession relative to the 0.9856°/day sun-synchronous rate?',
    parameters: [
      {
        key: 'altitudeKm',
        label: 'Orbital Altitude',
        unit: 'km',
        type: 'number',
        min: 400,
        max: 1000,
        step: 10,
        defaultValue: 705,
      },
      {
        key: 'inclinationDeg',
        label: 'Orbital Inclination',
        unit: 'deg',
        type: 'number',
        min: 90,
        max: 105,
        step: 0.2,
        defaultValue: 98.2,
      },
    ],
    equations: [
      'T = 2π √(a³ / μ_Earth)',
      'dΩ/dt = −(3/2) × J2 × (R_E / a)² × n × cos(i)',
    ],
    assumptions: ['R_E = 6,378.1 km, μ_Earth = 3.986e5 km³/s², J2 = 1.08263e-3, circular orbit.'],
    constraints: ['Sun-synchronous requires dΩ/dt ≈ +0.9856°/day.'],
    visualComponentMappings: ['aqua_orbit_ring'],
    sourceReferences: [
      {
        title: 'NASA Science: About Aqua Spacecraft and Instruments',
        url: 'https://science.nasa.gov/mission/aqua/about-aqua-spacecraft-and-instruments/',
      },
    ],
    simulate: (params) => {
      const alt = Number(params.altitudeKm ?? 705);
      const inc = Number(params.inclinationDeg ?? 98.2);
      const re = 6378.137;
      const mu = 398600.4418;
      const j2 = 1.08263e-3;
      const a = re + alt;
      const n = Math.sqrt(mu / Math.pow(a, 3)); // rad/s
      const periodMin = (2 * Math.PI) / n / 60;
      const dOmegaRadS = -1.5 * j2 * Math.pow(re / a, 2) * n * Math.cos((inc * Math.PI) / 180);
      const dOmegaDegDay = (dOmegaRadS * 180) / Math.PI * 86400;
      const syncErr = Math.abs(dOmegaDegDay - 0.9856);
      const status = syncErr <= 0.05 ? 'nominal' : syncErr <= 0.2 ? 'degraded' : 'failed';

      return {
        status,
        statusLabel: status === 'nominal' ? 'SUN-SYNCHRONOUS LOCK' : status === 'degraded' ? 'DRIFTING NODE' : 'NON-SUN-SYNCHRONOUS',
        metrics: [
          { label: 'Orbital Period', value: periodMin.toFixed(1), unit: 'min', baselineValue: '98.8 min' },
          { label: 'Nodal Precession', value: dOmegaDegDay.toFixed(3), unit: '°/day', baselineValue: '0.986 °/day' },
          { label: 'Sync Error', value: syncErr.toFixed(3), unit: '°/day' },
        ],
        explanation: `At ${alt} km and ${inc.toFixed(1)}°, period is ${periodMin.toFixed(1)} min and J2 precession is ${dOmegaDegDay.toFixed(3)}°/day.`,
        visualState: { activeSubsystem: 'attitude', orbitInclinationDeg: inc },
      };
    },
  },

  /* ==========================================================================
   * DSN 70-METRE DISH (BATCH 4)
   * ========================================================================== */
  {
    id: 'dsn-rf-link-budget',
    spacecraftId: 'dsn-70m-dish',
    title: '70m Cassegrain RF Link Budget & Surface Accuracy',
    category: 'communications',
    baselineConfiguration: '70 m parabolic reflector, X-band (8.4 GHz), 0.5 mm RMS surface error.',
    historicalContext:
      'NASA’s 70-metre Deep Space Network antennas at Goldstone, Madrid, and Canberra are the largest steerable parabolic dishes in the DSN.',
    engineeringQuestion:
      'How do frequency band, reflector surface error, and target distance affect antenna gain, path loss, and link margin?',
    parameters: [
      {
        key: 'frequencyBand',
        label: 'Frequency Band',
        unit: '',
        type: 'select',
        options: [
          { value: 's-band', label: 'S-Band (2.3 GHz)' },
          { value: 'x-band', label: 'X-Band (8.4 GHz)' },
          { value: 'ka-band', label: 'Ka-Band (32 GHz)' },
        ],
        defaultValue: 'x-band',
      },
      {
        key: 'surfaceErrorMm',
        label: 'Reflector RMS Surface Error',
        unit: 'mm',
        type: 'number',
        min: 0.2,
        max: 3.0,
        step: 0.1,
        defaultValue: 0.5,
      },
      {
        key: 'elevationDeg',
        label: 'Antenna Elevation',
        unit: 'deg',
        type: 'number',
        min: 6,
        max: 88,
        step: 2,
        defaultValue: 45,
      },
    ],
    equations: [
      'G = η × (πD / λ)²',
      'η_ruze = exp(−(4π × ε_rms / λ)²)',
      'FSPL(dB) = 20 log10(4πR / λ)',
    ],
    assumptions: ['70 m dish, base aperture efficiency η0 = 0.65, target at 5 AU (Jupiter).'],
    constraints: ['Educational link-budget model; does not represent operational DSN control software.'],
    visualComponentMappings: ['dsn_main_reflector', 'dsn_subreflector'],
    sourceReferences: [
      {
        title: 'NASA: Antennas of the Deep Space Network',
        url: 'https://www.nasa.gov/directorates/somd/space-communications-navigation-program/antennas-of-the-dsn/',
      },
    ],
    simulate: (params) => {
      const band = String(params.frequencyBand ?? 'x-band');
      const rmsMm = Number(params.surfaceErrorMm ?? 0.5);
      const elevDeg = Number(params.elevationDeg ?? 45);

      const freqHz = band === 's-band' ? 2.3e9 : band === 'ka-band' ? 32e9 : 8.4e9;
      const lambdaM = 3e8 / freqHz;
      const ruzeEff = Math.exp(-Math.pow((4 * Math.PI * (rmsMm / 1000)) / lambdaM, 2));
      const eta = 0.65 * ruzeEff;
      const gainLinear = eta * Math.pow((Math.PI * 70) / lambdaM, 2);
      const gainDb = 10 * Math.log10(gainLinear);
      const atmLossDb = 0.15 / Math.sin((elevDeg * Math.PI) / 180);
      const status = ruzeEff >= 0.7 ? 'nominal' : ruzeEff >= 0.4 ? 'degraded' : 'failed';

      return {
        status,
        statusLabel: status === 'nominal' ? 'HIGH-GAIN NOMINAL' : status === 'degraded' ? 'RUZE EFFICIENCY LOSS' : 'SEVERE SURFACE LOSS',
        metrics: [
          { label: 'Aperture Efficiency', value: (eta * 100).toFixed(1), unit: '%' },
          { label: 'Antenna Gain', value: gainDb.toFixed(1), unit: 'dBi' },
          { label: 'Atm Attenuation', value: atmLossDb.toFixed(2), unit: 'dB' },
        ],
        explanation: `At ${band.toUpperCase()} with ${rmsMm.toFixed(1)} mm surface error, Ruze efficiency is ${(ruzeEff * 100).toFixed(0)}%, yielding ${gainDb.toFixed(1)} dBi gain.`,
        visualState: {
          activeSubsystem: 'comms',
          dishElevationDeg: elevDeg,
        },
      };
    },
  },
];
