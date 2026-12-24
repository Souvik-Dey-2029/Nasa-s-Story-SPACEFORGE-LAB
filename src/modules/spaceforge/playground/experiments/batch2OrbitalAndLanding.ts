import type { ExperimentProfile } from './ExperimentTypes';

const G_MOON = 1.62; // m/s^2
const G0 = 9.80665; // m/s^2

export const BATCH2_EXPERIMENTS: ExperimentProfile[] = [
  /* ==========================================================================
   * APOLLO LUNAR MODULE
   * ========================================================================== */
  {
    id: 'lm-landing-gear',
    spacecraftId: 'lunar-module',
    title: 'Landing Gear & Touchdown Impact Dynamics',
    category: 'landing-propulsion',
    baselineConfiguration: '4-leg landing gear, 0.91 m diameter footpads, 0.65 m honeycomb shock stroke, ~7,200 kg landing mass.',
    historicalContext:
      'The Apollo Lunar Module used crushable aluminum honeycomb cartridges inside four landing legs with 0.91 m dish footpads to absorb touchdown energy on unknown lunar regolith.',
    engineeringQuestion:
      'How do touchdown velocity, footpad diameter, and shock-absorber stroke affect impact energy, peak deceleration, and regolith bearing pressure?',
    parameters: [
      {
        key: 'verticalVelMS',
        label: 'Touchdown Vertical Velocity',
        unit: 'm/s',
        type: 'number',
        min: 0.5,
        max: 4.5,
        step: 0.25,
        defaultValue: 1.5,
      },
      {
        key: 'slopeDeg',
        label: 'Landing Site Slope',
        unit: 'deg',
        type: 'number',
        min: 0,
        max: 20,
        step: 1,
        defaultValue: 6,
      },
      {
        key: 'bearingLimitKPa',
        label: 'Regolith Bearing Strength',
        unit: 'kPa',
        type: 'number',
        min: 10,
        max: 80,
        step: 5,
        defaultValue: 35,
      },
    ],
    equations: [
      'E_impact = 0.5 × m × v²',
      'a_avg = v² / (2 × s_stroke)',
      'P_pad = (m × g_Moon / n_legs + F_impact / n_legs) / (π × (D_pad / 2)²)',
    ],
    assumptions: [
      'Lunar surface gravity g_Moon = 1.62 m/s².',
      'Uniform load sharing across legs on flat terrain; slope increases downhill leg load.',
      'Simplified rigid-body impact model; not a flight-certified structural certification.',
    ],
    constraints: ['Max design vertical touchdown ~3.05 m/s (10 ft/s); slope < 12° for safe ascent alignment.'],
    visualComponentMappings: ['lm_landing_legs', 'lm_footpads'],
    sourceReferences: [
      {
        title: 'NASA Apollo 17 Press Kit',
        url: 'https://www.nasa.gov/wp-content/uploads/static/apollo50th/pdf/A17_PressKit.pdf',
      },
      {
        title: 'NASA Lunar Module News Reference (LM04)',
        url: 'https://www.nasa.gov/wp-content/uploads/static/history/alsj/LM04_Lunar_Module_ppLV1-17.pdf',
      },
    ],
    simulate: (params, assemblyConfig) => {
      const cfg = assemblyConfig.spacecraftId === 'lunar-module' ? assemblyConfig.data : null;
      const legCount = cfg?.legCount ?? 4;
      const padDiaM = cfg?.footpadDiameterM ?? 0.91;
      const strokeM = cfg?.shockStrokeM ?? 0.65;
      const landingMassKg = 4840 + (cfg?.equipmentPayloadKg ?? 240) + (cfg?.propellantMassKg ?? 8200) * 0.12;

      const v = Number(params.verticalVelMS ?? 1.5);
      const slopeDeg = Number(params.slopeDeg ?? 6);
      const bearingLimitKPa = Number(params.bearingLimitKPa ?? 35);

      const impactEnergyKJ = (0.5 * landingMassKg * v * v) / 1000;
      const avgDecelMS2 = (v * v) / (2 * strokeM);
      const avgDecelG = avgDecelMS2 / G0;

      const padAreaM2 = Math.PI * Math.pow(padDiaM / 2, 2);
      const slopeFactor = 1 + Math.sin((slopeDeg * Math.PI) / 180) * 1.5;
      const dynamicForceN = landingMassKg * (G_MOON + avgDecelMS2) * slopeFactor;
      const loadPerPadN = dynamicForceN / legCount;
      const bearingPressureKPa = loadPerPadN / padAreaM2 / 1000;

      const status =
        bearingPressureKPa <= bearingLimitKPa && slopeDeg <= 12 && v <= 3.05
          ? 'nominal'
          : bearingPressureKPa <= bearingLimitKPa * 1.25 && slopeDeg <= 15
            ? 'degraded'
            : 'failed';

      return {
        status,
        statusLabel:
          status === 'nominal'
            ? 'LANDING ENVELOPE NOMINAL'
            : status === 'degraded'
              ? 'MARGINAL TOUCHDOWN'
              : 'BEARING / TIP-OVER EXCEEDED',
        metrics: [
          { label: 'Impact Energy', value: impactEnergyKJ.toFixed(2), unit: 'kJ' },
          { label: 'Avg Deceleration', value: avgDecelG.toFixed(2), unit: 'g_Earth' },
          { label: 'Footpad Area', value: padAreaM2.toFixed(3), unit: 'm²' },
          {
            label: 'Bearing Pressure',
            value: bearingPressureKPa.toFixed(1),
            unit: 'kPa',
            status: bearingPressureKPa <= bearingLimitKPa ? 'nominal' : 'critical',
          },
        ],
        explanation: `${legCount}-leg gear with ${padDiaM.toFixed(2)} m footpads absorbs ${impactEnergyKJ.toFixed(2)} kJ over ${strokeM.toFixed(2)} m stroke (${bearingPressureKPa.toFixed(1)} kPa peak pad pressure).`,
        visualState: {
          activeSubsystem: 'structure',
          isConceptConfig: legCount !== 4,
        },
      };
    },
  },
  {
    id: 'lm-descent-propulsion',
    spacecraftId: 'lunar-module',
    title: 'Descent Propulsion & Delta-V Budget',
    category: 'landing-propulsion',
    baselineConfiguration: 'Descent Stage dry 2,150 kg, Ascent Stage 4,700 kg, 8,200 kg Aerozine-50/NTO propellant, Isp 311 s.',
    historicalContext:
      'The Lunar Module Descent Propulsion System (DPS) was the first throttleable rocket engine used in crewed spaceflight, providing ~2,100 m/s Δv for powered descent.',
    engineeringQuestion:
      'How do propellant mass and payload mass affect available Δv for powered lunar descent?',
    parameters: [
      {
        key: 'ispS',
        label: 'DPS Specific Impulse (Isp)',
        unit: 's',
        type: 'number',
        min: 280,
        max: 330,
        step: 1,
        defaultValue: 311,
      },
      {
        key: 'requiredDeltaV',
        label: 'Target Powered Descent Δv',
        unit: 'm/s',
        type: 'number',
        min: 1800,
        max: 2400,
        step: 25,
        defaultValue: 2050,
      },
    ],
    equations: ['Δv = Isp × g0 × ln(m_initial / m_final)'],
    assumptions: ['g0 = 9.80665 m/s²; simplified single-burn Tsiolkovsky model.'],
    constraints: ['Must retain ≥ 30 s hover reserve (~60 m/s Δv).'],
    visualComponentMappings: ['lm_descent_nozzle'],
    sourceReferences: [
      {
        title: 'NASA Apollo 17 Press Kit',
        url: 'https://www.nasa.gov/wp-content/uploads/static/apollo50th/pdf/A17_PressKit.pdf',
      },
    ],
    simulate: (params, assemblyConfig) => {
      const cfg = assemblyConfig.spacecraftId === 'lunar-module' ? assemblyConfig.data : null;
      const propKg = cfg?.propellantMassKg ?? 8200;
      const dryKg = 2150 + 4700 + (cfg?.equipmentPayloadKg ?? 240);
      const m0 = dryKg + propKg;
      const isp = Number(params.ispS ?? 311);
      const reqDv = Number(params.requiredDeltaV ?? 2050);
      const dv = isp * G0 * Math.log(m0 / dryKg);
      const margin = dv - reqDv;
      const status = margin >= 60 ? 'nominal' : margin >= 0 ? 'degraded' : 'failed';

      return {
        status,
        statusLabel: status === 'nominal' ? 'DELTA-V NOMINAL' : status === 'degraded' ? 'LOW HOVER RESERVE' : 'PROPELLANT SHORTFALL',
        metrics: [
          { label: 'Initial Mass (m0)', value: m0.toFixed(0), unit: 'kg' },
          { label: 'Available Δv', value: dv.toFixed(0), unit: 'm/s' },
          { label: 'Δv Margin', value: `${margin >= 0 ? '+' : ''}${margin.toFixed(0)}`, unit: 'm/s' },
        ],
        explanation: `With ${propKg} kg propellant and ${dryKg} kg dry+payload mass, DPS provides ${dv.toFixed(0)} m/s Δv.`,
        visualState: { activeSubsystem: 'propulsion' },
      };
    },
  },

  /* ==========================================================================
   * INTERNATIONAL SPACE STATION (ISS)
   * ========================================================================== */
  {
    id: 'iss-solar-power',
    spacecraftId: 'iss',
    title: '8-Wing Solar Array Architecture & Shadowing',
    category: 'power-thermal',
    baselineConfiguration: '8 solar array wings (4 pairs), 35 m span, ~120 kW peak generation.',
    historicalContext:
      'The ISS generates electrical power using eight Solar Array Wings (SAWs) mounted on the P4, P6, S4, and S6 truss segments.',
    engineeringQuestion:
      'How does losing one or more solar array wings or experiencing beta-angle shadowing affect station power margin?',
    parameters: [
      {
        key: 'disabledWings',
        label: 'Unavailable Solar Wings',
        unit: 'wings',
        type: 'number',
        min: 0,
        max: 4,
        step: 1,
        defaultValue: 1,
      },
      {
        key: 'incidenceDeg',
        label: 'Solar Incidence Angle',
        unit: 'deg',
        type: 'number',
        min: 0,
        max: 60,
        step: 5,
        defaultValue: 15,
      },
      {
        key: 'stationLoadKW',
        label: 'Station Electrical Load',
        unit: 'kW',
        type: 'number',
        min: 50,
        max: 110,
        step: 5,
        defaultValue: 82,
      },
    ],
    equations: ['P_gen = (N_active / 8) × P_8wings × cos(θ_incidence)'],
    assumptions: ['Nominal 8-wing peak output ~120 kW; orbital average ~84 kW with eclipse.'],
    constraints: ['Station load must remain below available generation + battery discharge limit.'],
    visualComponentMappings: ['iss_solar_wings_0..7'],
    sourceReferences: [
      {
        title: 'NASA: International Space Station Facts and Figures',
        url: 'https://www.nasa.gov/international-space-station/space-station-facts-and-figures/',
      },
    ],
    simulate: (params, assemblyConfig) => {
      const cfg = assemblyConfig.spacecraftId === 'iss' ? assemblyConfig.data : null;
      const totalWings = (cfg?.solarWingPairs ?? 4) * 2;
      const disabledCount = Math.min(totalWings, Number(params.disabledWings ?? 1));
      const activeWings = totalWings - disabledCount;
      const incDeg = Number(params.incidenceDeg ?? 15);
      const loadKW = Number(params.stationLoadKW ?? 82);

      const genKW = (activeWings / 8) * 120 * Math.cos((incDeg * Math.PI) / 180);
      const marginKW = genKW - loadKW;
      const status = marginKW >= 10 ? 'nominal' : marginKW >= 0 ? 'degraded' : 'failed';

      return {
        status,
        statusLabel: status === 'nominal' ? 'POWER MARGIN NOMINAL' : status === 'degraded' ? 'LOAD SHEDDING ADVISED' : 'POWER DEFICIT',
        metrics: [
          { label: 'Active Wings', value: `${activeWings}/${totalWings}`, baselineValue: '8/8' },
          { label: 'Array Generation', value: genKW.toFixed(1), unit: 'kW' },
          { label: 'Power Margin', value: `${marginKW >= 0 ? '+' : ''}${marginKW.toFixed(1)}`, unit: 'kW' },
        ],
        explanation: `${activeWings} active wings at ${incDeg}° incidence generate ${genKW.toFixed(1)} kW against ${loadKW} kW station load.`,
        visualState: {
          activeSubsystem: 'power',
          disabledSolarWings: Array.from({ length: disabledCount }, (_, i) => i),
        },
      };
    },
  },

  /* ==========================================================================
   * APOLLO-SOYUZ TEST PROJECT (ASTP)
   * ========================================================================== */
  {
    id: 'astp-docking-alignment',
    spacecraftId: 'apollo-soyuz',
    title: 'APDS Docking Alignment & Capture Envelope',
    category: 'docking-interfaces',
    baselineConfiguration: 'Apollo CSM + Docking Module (APDS-75) + Soyuz 7K-TM, closing 0.15 m/s.',
    historicalContext:
      'In July 1975, Apollo and Soyuz performed the first international crewed docking using the newly designed Androgynous Peripheral Attach System (APDS).',
    engineeringQuestion:
      'Within what lateral offset, angular misalignment, and closing velocity will APDS capture latches successfully engage?',
    parameters: [
      {
        key: 'closingVelMS',
        label: 'Closing Velocity',
        unit: 'm/s',
        type: 'number',
        min: 0.05,
        max: 0.50,
        step: 0.05,
        defaultValue: 0.15,
      },
      {
        key: 'lateralOffsetM',
        label: 'Lateral Offset',
        unit: 'm',
        type: 'number',
        min: 0.0,
        max: 0.45,
        step: 0.05,
        defaultValue: 0.05,
      },
      {
        key: 'angularMisalignmentDeg',
        label: 'Angular Misalignment',
        unit: 'deg',
        type: 'number',
        min: 0,
        max: 12,
        step: 0.5,
        defaultValue: 1.5,
      },
    ],
    equations: [
      'Capture_OK = (v_close ∈ [0.05, 0.30] m/s) ∧ (offset ≤ 0.25 m) ∧ (angle ≤ 7.0°)',
    ],
    assumptions: ['Simplified APDS-75 mechanical guide-petal capture envelope.'],
    constraints: ['Exceeding 0.30 m/s risks structural ring rebound; >0.25 m offset misses guide petals.'],
    visualComponentMappings: ['astp_docking_module', 'astp_alignment_ring'],
    sourceReferences: [
      {
        title: 'NASA: The Apollo-Soyuz Test Project',
        url: 'https://www.nasa.gov/history/the-apollo-soyuz-test-project-success-achieved-for-first-rendezvous-and-docking-of-two-nations-spacecraft-in-space/',
      },
    ],
    simulate: (params) => {
      const v = Number(params.closingVelMS ?? 0.15);
      const offset = Number(params.lateralOffsetM ?? 0.05);
      const angle = Number(params.angularMisalignmentDeg ?? 1.5);

      const captured = v >= 0.05 && v <= 0.30 && offset <= 0.25 && angle <= 7.0;
      const status = captured ? (offset <= 0.12 && angle <= 3.5 ? 'nominal' : 'degraded') : 'failed';

      return {
        status,
        statusLabel: captured ? 'HARD CAPTURE ACHIEVED' : 'CAPTURE FAILED — REBOUND',
        metrics: [
          { label: 'Closing Velocity', value: v.toFixed(2), unit: 'm/s' },
          { label: 'Lateral Offset', value: offset.toFixed(2), unit: 'm' },
          { label: 'Angular Error', value: angle.toFixed(1), unit: 'deg' },
          { label: 'Interface State', value: captured ? 'LATCHED' : 'MISSED' },
        ],
        explanation: captured
          ? `APDS guide petals absorbed ${offset.toFixed(2)} m lateral and ${angle.toFixed(1)}° angular error at ${v.toFixed(2)} m/s.`
          : `Alignment (${offset.toFixed(2)} m, ${angle.toFixed(1)}°, ${v.toFixed(2)} m/s) exceeds APDS capture envelope.`,
        visualState: {
          activeSubsystem: 'docking',
          dockingOffsetM: [offset, 0, 0],
          dockingAngleDeg: angle,
          dockingCaptured: captured,
        },
      };
    },
  },
];
