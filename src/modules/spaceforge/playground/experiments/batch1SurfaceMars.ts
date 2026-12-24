import type { ExperimentProfile } from './ExperimentTypes';

const G_MARS = 3.721; // m/s^2

export const BATCH1_EXPERIMENTS: ExperimentProfile[] = [
  /* ==========================================================================
   * OPPORTUNITY ROVER (MER-B)
   * ========================================================================== */
  {
    id: 'opp-mobility-arch',
    spacecraftId: 'opportunity',
    title: 'Mobility Architecture: 6-Wheel Rocker-Bogie vs 4-Wheel Redesign',
    category: 'mobility',
    baselineConfiguration: '6-wheel rocker-bogie, 0.25 m diameter (0.125 m radius), 0.12 m width, cleated aluminum wheels, 185 kg.',
    historicalContext:
      'Opportunity used a 6-wheel rocker-bogie suspension to keep all six wheels in contact over rough Martian terrain and distribute mass over soft Meridiani Planum regolith.',
    engineeringQuestion:
      'How does a hypothetical 4-wheel independent suspension redesign compare against the baseline 6-wheel rocker-bogie in ground pressure, mass, and traction margin?',
    parameters: [
      {
        key: 'slopeDeg',
        label: 'Terrain Slope',
        unit: 'deg',
        type: 'number',
        min: 0,
        max: 30,
        step: 1,
        defaultValue: 12,
      },
      {
        key: 'crr',
        label: 'Soil Rolling Resistance (Crr)',
        unit: '',
        type: 'number',
        min: 0.05,
        max: 0.30,
        step: 0.01,
        defaultValue: 0.14,
      },
      {
        key: 'wheelTorqueNm',
        label: 'Max Torque per Wheel',
        unit: 'N·m',
        type: 'number',
        min: 5,
        max: 30,
        step: 1,
        defaultValue: 15,
      },
    ],
    equations: [
      'F_grade = m × g_Mars × sin(θ)',
      'F_roll = Crr × m × g_Mars × cos(θ)',
      'F_drive = Σ(τ_i / r_i)',
      'P_ground = (m × g_Mars × cos(θ)) / ContactArea',
    ],
    assumptions: [
      'Mars surface gravity g_Mars = 3.721 m/s².',
      '4-wheel independent suspension saves ~14 kg of bogie/wheel hardware.',
      'Simplified Bekker-inspired sinkage penalty activates above 6.5 kPa ground pressure.',
    ],
    constraints: [
      'Wheel radius 0.10–0.20 m; wheel width 0.08–0.18 m.',
      'Concept 4-wheel layout is NOT original Opportunity flight hardware.',
    ],
    visualComponentMappings: ['wheel_assembly_0..5', 'rocker_bogie_links', 'chassis_deck'],
    sourceReferences: [
      {
        title: 'NASA Science: Six Things to Know About Opportunity',
        url: 'https://science.nasa.gov/missions/mer/six-things-to-know-about-nasas-opportunity-rover/',
      },
    ],
    simulate: (params, assemblyConfig) => {
      const cfg = assemblyConfig.spacecraftId === 'opportunity' ? assemblyConfig.data : null;
      const wheelCount = cfg?.wheelCount ?? 6;
      const radiusM = cfg?.wheelRadiusM ?? 0.125;
      const widthM = cfg?.wheelWidthM ?? 0.12;
      const tread = cfg?.treadType ?? 'cleated';
      const isConcept = wheelCount !== 6 || cfg?.suspensionType !== 'rocker-bogie';

      const slopeDeg = Number(params.slopeDeg ?? 12);
      const crr = Number(params.crr ?? 0.14);
      const torqueNm = Number(params.wheelTorqueNm ?? 15);

      const massKg = 185 - (wheelCount === 4 ? 14 : 0) + ((cfg?.payloadMassKg ?? 9.5) - 9.5);
      const theta = (slopeDeg * Math.PI) / 180;
      const normalN = massKg * G_MARS * Math.cos(theta);
      const fGrade = massKg * G_MARS * Math.sin(theta);
      const fRoll = crr * normalN;
      const fReq = fGrade + fRoll + massKg * 0.05;

      const patchLen = Math.min(0.14, radiusM * 0.48);
      const contactArea = wheelCount * patchLen * widthM;
      const groundPressureKPa = normalN / contactArea / 1000;

      const muBase = tread === 'cleated' ? 0.58 : tread === 'chevron' ? 0.54 : 0.48;
      const sinkagePenalty = Math.min(0.25, Math.max(0, (groundPressureKPa - 6.5) * 0.02));
      const muEff = Math.max(0.25, muBase - sinkagePenalty);
      const tractionLimitN = muEff * normalN;
      const fDriveMaxN = (wheelCount * torqueNm) / radiusM;
      const effectiveDriveN = Math.min(tractionLimitN, fDriveMaxN);
      const marginPct = ((effectiveDriveN - fReq) / Math.max(1, fReq)) * 100;

      const status = marginPct >= 15 ? 'nominal' : marginPct >= 0 ? 'degraded' : 'failed';

      return {
        status,
        statusLabel:
          status === 'nominal'
            ? 'TRACTION NOMINAL'
            : status === 'degraded'
              ? 'LOW TRACTION MARGIN'
              : 'MOBILITY STALL / SLIP',
        metrics: [
          { label: 'Rover Mass', value: massKg.toFixed(1), unit: 'kg', baselineValue: '185.0 kg' },
          { label: 'Contact Area', value: contactArea.toFixed(3), unit: 'm²', baselineValue: '0.043 m²' },
          {
            label: 'Ground Pressure',
            value: groundPressureKPa.toFixed(1),
            unit: 'kPa',
            baselineValue: '15.6 kPa',
            status: groundPressureKPa > 18 ? 'warning' : 'nominal',
          },
          { label: 'Required Force', value: fReq.toFixed(1), unit: 'N' },
          { label: 'Effective Drive', value: effectiveDriveN.toFixed(1), unit: 'N' },
          {
            label: 'Traction Margin',
            value: `${marginPct >= 0 ? '+' : ''}${marginPct.toFixed(1)}`,
            unit: '%',
            status: marginPct >= 15 ? 'nominal' : marginPct >= 0 ? 'warning' : 'critical',
          },
        ],
        explanation: isConcept
          ? `CONCEPT CONFIGURATION — NOT ORIGINAL FLIGHT HARDWARE. ${wheelCount}-wheel ${cfg?.suspensionType ?? 'independent'} layout distributes ${massKg.toFixed(0)} kg over ${contactArea.toFixed(3)} m² (${groundPressureKPa.toFixed(1)} kPa).`
          : `Baseline 6-wheel rocker-bogie distributes ${massKg.toFixed(0)} kg over ${contactArea.toFixed(3)} m² (${groundPressureKPa.toFixed(1)} kPa), maintaining ${marginPct.toFixed(1)}% traction margin at ${slopeDeg}° slope.`,
        recoveryStrategy:
          status === 'failed'
            ? 'Increase wheel width/radius or reduce slope angle to lower ground pressure and sinkage.'
            : undefined,
        visualState: {
          activeSubsystem: 'mobility',
          isConceptConfig: isConcept,
        },
      };
    },
  },
  {
    id: 'opp-wheel-failure',
    spacecraftId: 'opportunity',
    title: 'Wheel Failure & Reverse-Driving Workaround',
    category: 'fault-recovery',
    baselineConfiguration: 'All 6 drive actuators healthy, forward driving.',
    historicalContext:
      'MER rovers experienced wheel-current spikes and actuator failures (notably Spirit’s right-front wheel). Engineers compensated by driving backwards and dragging the failed wheel.',
    engineeringQuestion:
      'Can the rover maintain mobility when one drive wheel becomes disabled, and how does reverse-driving mitigate yaw deviation?',
    parameters: [
      {
        key: 'disabledWheel',
        label: 'Disabled Wheel',
        unit: '',
        type: 'select',
        options: [
          { value: 'none', label: 'None (All 6 Healthy)' },
          { value: '0', label: 'Front-Left (Wheel 1)' },
          { value: '1', label: 'Front-Right (Wheel 2)' },
          { value: '2', label: 'Mid-Left (Wheel 3)' },
          { value: '3', label: 'Mid-Right (Wheel 4)' },
        ],
        defaultValue: '1',
      },
      {
        key: 'reverseDrive',
        label: 'Reverse-Driving Workaround',
        unit: '',
        type: 'boolean',
        defaultValue: true,
      },
      {
        key: 'slopeDeg',
        label: 'Terrain Slope',
        unit: 'deg',
        type: 'number',
        min: 0,
        max: 25,
        step: 1,
        defaultValue: 8,
      },
    ],
    equations: [
      'F_drive = Σ(τ_active / r) − F_drag_failed',
      'Yaw_dev ∝ (F_left − F_right) × trackWidth / I_zz',
    ],
    assumptions: [
      'Disabled wheel contributes 0 drive torque and adds ~18 N passive regolith drag when pushed forward, ~11 N when dragged in reverse.',
    ],
    constraints: ['Rover must maintain positive net drive force to avoid stall.'],
    visualComponentMappings: ['wheel_assembly_0..5', 'chassis_yaw_indicator'],
    sourceReferences: [
      {
        title: 'NASA Science: Six Things to Know About Opportunity',
        url: 'https://science.nasa.gov/missions/mer/six-things-to-know-about-nasas-opportunity-rover/',
      },
    ],
    simulate: (params) => {
      const disabledStr = String(params.disabledWheel ?? '1');
      const disabledIdx = disabledStr === 'none' ? -1 : Number(disabledStr);
      const reverseDrive = Boolean(params.reverseDrive ?? true);
      const slopeDeg = Number(params.slopeDeg ?? 8);

      const massKg = 185;
      const theta = (slopeDeg * Math.PI) / 180;
      const fReq = massKg * G_MARS * (Math.sin(theta) + 0.12 * Math.cos(theta));

      const activeWheels = disabledIdx >= 0 ? 5 : 6;
      const dragN = disabledIdx >= 0 ? (reverseDrive ? 11 : 18) : 0;
      const availableDriveN = activeWheels * (15 / 0.125) * 0.45 - dragN;
      const marginPct = ((availableDriveN - fReq) / Math.max(1, fReq)) * 100;

      const isLeft = disabledIdx === 0 || disabledIdx === 2;
      const yawDevDeg =
        disabledIdx < 0 ? 0 : (isLeft ? -1 : 1) * (reverseDrive ? 3.5 : 8.5);

      const status = marginPct >= 10 ? (disabledIdx >= 0 ? 'degraded' : 'nominal') : 'failed';

      return {
        status,
        statusLabel:
          disabledIdx < 0
            ? 'ALL WHEELS NOMINAL'
            : status === 'degraded'
              ? 'DEGRADED — MOBILITY MAINTAINED'
              : 'MOBILITY LOST',
        metrics: [
          { label: 'Active Wheels', value: `${activeWheels}/6`, baselineValue: '6/6' },
          { label: 'Failed Wheel Drag', value: dragN.toFixed(1), unit: 'N', baselineValue: '0.0 N' },
          { label: 'Net Drive Force', value: availableDriveN.toFixed(1), unit: 'N' },
          { label: 'Yaw Deviation', value: `${yawDevDeg >= 0 ? '+' : ''}${yawDevDeg.toFixed(1)}`, unit: 'deg/m' },
          {
            label: 'Traction Margin',
            value: `${marginPct >= 0 ? '+' : ''}${marginPct.toFixed(1)}`,
            unit: '%',
            status: marginPct >= 10 ? 'nominal' : marginPct >= 0 ? 'warning' : 'critical',
          },
        ],
        explanation:
          disabledIdx < 0
            ? 'All 6 wheel actuators are operating nominally with zero asymmetric drag.'
            : `Wheel ${disabledIdx + 1} is disabled. ${reverseDrive ? 'Reverse-driving drags the locked wheel, cutting passive soil resistance from 18 N to 11 N and halving yaw drift.' : 'Forward driving pushes the locked wheel into regolith, increasing drag (18 N) and yaw deviation.'}`,
        recoveryStrategy:
          disabledIdx >= 0 && !reverseDrive
            ? 'Switch to reverse-driving mode to reduce locked-wheel bulldozing drag.'
            : undefined,
        visualState: {
          activeSubsystem: 'mobility',
          disabledWheels: disabledIdx >= 0 ? [disabledIdx] : [],
          reverseDrive,
          yawDeviationDeg: yawDevDeg,
        },
      };
    },
  },
  {
    id: 'opp-solar-dust',
    spacecraftId: 'opportunity',
    title: 'Solar Power & Dust-Storm Survival',
    category: 'power-thermal',
    baselineConfiguration: '1.3 m² GaInP/GaAs/Ge solar array, 840 Wh Li-ion battery, 15% nominal dust.',
    historicalContext:
      'Opportunity survived 14+ years on Mars until the 2018 planet-encircling dust storm dropped atmospheric opacity (tau) and starved its solar arrays.',
    engineeringQuestion:
      'At what dust accumulation and atmospheric opacity does Opportunity enter negative daily energy balance?',
    parameters: [
      {
        key: 'dustAccumulation',
        label: 'Panel Dust Cover',
        unit: '%',
        type: 'number',
        min: 0,
        max: 90,
        step: 5,
        defaultValue: 35,
      },
      {
        key: 'illumination',
        label: 'Solar Illumination (Storm Factor)',
        unit: '%',
        type: 'number',
        min: 5,
        max: 100,
        step: 5,
        defaultValue: 75,
      },
      {
        key: 'sunlightHours',
        label: 'Effective Sunlight',
        unit: 'hr/sol',
        type: 'number',
        min: 1,
        max: 10,
        step: 0.5,
        defaultValue: 6.0,
      },
    ],
    equations: [
      'P_gen = P_rated × (1 − dust) × illumination × η_array',
      'E_net = (P_gen × t_sun) − E_load',
    ],
    assumptions: [
      'Baseline rated solar output ~140 W at Mars perihelion/clean array.',
      'Core survival electronics + heater load ~380 Wh/sol.',
    ],
    constraints: ['Battery SoC must remain above 20% (168 Wh) to prevent deep-discharge fault.'],
    visualComponentMappings: ['solar_panels_dust_overlay'],
    sourceReferences: [
      {
        title: 'NASA Science: Six Things to Know About Opportunity',
        url: 'https://science.nasa.gov/missions/mer/six-things-to-know-about-nasas-opportunity-rover/',
      },
    ],
    simulate: (params, assemblyConfig) => {
      const cfg = assemblyConfig.spacecraftId === 'opportunity' ? assemblyConfig.data : null;
      const areaM2 = cfg?.solarAreaM2 ?? 1.3;
      const dust = Number(params.dustAccumulation ?? 35) / 100;
      const illum = Number(params.illumination ?? 75) / 100;
      const sunHours = Number(params.sunlightHours ?? 6.0);

      const ratedW = 140 * (areaM2 / 1.3);
      const genW = ratedW * (1 - dust) * illum * 0.85;
      const dailyGenWh = genW * sunHours;
      const dailyLoadWh = 380;
      const netWh = dailyGenWh - dailyLoadWh;

      const status = netWh >= 80 ? 'nominal' : netWh >= 0 ? 'degraded' : 'failed';

      return {
        status,
        statusLabel:
          status === 'nominal'
            ? 'ENERGY SURPLUS'
            : status === 'degraded'
              ? 'LOW POWER MARGIN'
              : 'ENERGY DEFICIT — HIBERNATION RISK',
        metrics: [
          { label: 'Peak Array Output', value: genW.toFixed(1), unit: 'W', baselineValue: '101.2 W' },
          { label: 'Daily Generation', value: dailyGenWh.toFixed(0), unit: 'Wh/sol' },
          { label: 'Survival Load', value: dailyLoadWh.toFixed(0), unit: 'Wh/sol' },
          {
            label: 'Net Daily Balance',
            value: `${netWh >= 0 ? '+' : ''}${netWh.toFixed(0)}`,
            unit: 'Wh/sol',
            status: netWh >= 80 ? 'nominal' : netWh >= 0 ? 'warning' : 'critical',
          },
        ],
        explanation:
          netWh >= 0
            ? `Solar array generates ${dailyGenWh.toFixed(0)} Wh/sol against ${dailyLoadWh} Wh/sol survival load.`
            : `Severe dust (${(dust * 100).toFixed(0)}%) and low illumination (${(illum * 100).toFixed(0)}%) cause a ${Math.abs(netWh).toFixed(0)} Wh/sol deficit, depleting batteries.`,
        recoveryStrategy:
          netWh < 0 ? 'Suspend mobility and science; enter low-power sleep until dust clears.' : undefined,
        visualState: {
          activeSubsystem: 'power',
          dustOpacity: dust,
        },
      };
    },
  },

  /* ==========================================================================
   * SPIRIT ROVER (MER-A)
   * ========================================================================== */
  {
    id: 'spirit-wheel-recovery',
    spacecraftId: 'spirit',
    title: 'Right-Front Wheel Failure & Reverse-Driving Recovery',
    category: 'fault-recovery',
    baselineConfiguration: '6-wheel rocker-bogie, 185 kg, right-front wheel (Wheel 2) failed.',
    historicalContext:
      'In March 2006, Spirit’s right-front wheel actuator failed permanently. JPL engineers commanded Spirit to drive backwards, dragging the dead wheel across Gusev Crater.',
    engineeringQuestion:
      'How does driving in reverse with a locked right-front wheel affect available drive force, slip, and path deviation compared to normal 6-wheel operation?',
    parameters: [
      {
        key: 'wheelFailed',
        label: 'Right-Front Wheel Failed',
        unit: '',
        type: 'boolean',
        defaultValue: true,
      },
      {
        key: 'reverseDrive',
        label: 'Reverse-Driving Mode',
        unit: '',
        type: 'boolean',
        defaultValue: true,
      },
      {
        key: 'slopeDeg',
        label: 'Gusev Crater Slope',
        unit: 'deg',
        type: 'number',
        min: 0,
        max: 25,
        step: 1,
        defaultValue: 10,
      },
    ],
    equations: [
      'F_drive_net = Σ(τ_active / r) − F_drag',
      'Slip_est = clamp((F_req / F_drive_net)^2 × 12%, 0%, 100%)',
    ],
    assumptions: [
      'Right-front wheel locked; 5 remaining wheels provide drive torque.',
      'Reverse-driving reduces bulldozing drag from 19 N to 11 N.',
    ],
    constraints: ['Asymmetric drag induces yaw drift requiring periodic steering corrections.'],
    visualComponentMappings: ['wheel_assembly_1', 'chassis_yaw_indicator'],
    sourceReferences: [
      {
        title: 'NASA/JPL: On a Mission — The Adventures of Spirit and Opportunity',
        url: 'https://www.jpl.nasa.gov/podcasts/on-a-mission-season-1/season-4-mars-rovers/episode-4-a-lifetime-on-mars-the-adventures-of-spirit-and-opportunity/',
      },
    ],
    simulate: (params) => {
      const failed = Boolean(params.wheelFailed ?? true);
      const reverse = Boolean(params.reverseDrive ?? true);
      const slopeDeg = Number(params.slopeDeg ?? 10);

      const theta = (slopeDeg * Math.PI) / 180;
      const fReq = 185 * G_MARS * (Math.sin(theta) + 0.13 * Math.cos(theta));
      const activeWheels = failed ? 5 : 6;
      const dragN = failed ? (reverse ? 11 : 19) : 0;
      const netDriveN = activeWheels * 54 - dragN;
      const slipPct = Math.min(100, Math.pow(fReq / Math.max(1, netDriveN), 2) * 14);
      const yawDeg = failed ? (reverse ? 3.2 : 8.8) : 0;

      const status = !failed ? 'nominal' : netDriveN > fReq * 1.1 ? 'degraded' : 'failed';

      return {
        status,
        statusLabel: !failed
          ? 'BASELINE 6-WHEEL NOMINAL'
          : status === 'degraded'
            ? 'REVERSE RECOVERY ACTIVE'
            : 'HIGH SLIP / STALL RISK',
        metrics: [
          { label: 'Active Drive Wheels', value: `${activeWheels}/6`, baselineValue: '6/6' },
          { label: 'Net Drive Force', value: netDriveN.toFixed(1), unit: 'N', baselineValue: '324.0 N' },
          { label: 'Estimated Slip', value: slipPct.toFixed(1), unit: '%', baselineValue: '4.2%' },
          { label: 'Path Yaw Drift', value: `+${yawDeg.toFixed(1)}`, unit: 'deg/m', baselineValue: '0.0 deg/m' },
        ],
        explanation: !failed
          ? 'All 6 wheels active; nominal traction and straight tracking.'
          : `Right-front wheel locked. ${reverse ? 'Driving in reverse drags the dead wheel, keeping slip at ' + slipPct.toFixed(1) + '%.' : 'Driving forward pushes the dead wheel into soil, raising drag and yaw drift.'}`,
        visualState: {
          activeSubsystem: 'mobility',
          disabledWheels: failed ? [1] : [],
          reverseDrive: reverse,
          yawDeviationDeg: yawDeg,
        },
      };
    },
  },
  {
    id: 'spirit-winter-solar',
    spacecraftId: 'spirit',
    title: 'Winter Solar Orientation & Battery Reserve',
    category: 'power-thermal',
    baselineConfiguration: '1.3 m² solar array, 840 Wh battery, southern-hemisphere winter.',
    historicalContext:
      'To survive Martian winters, Spirit parked on north-facing slopes (e.g., Low Ridge Haven) to tilt its solar panels toward the low winter sun.',
    engineeringQuestion:
      'How much does tilting the rover on a north-facing slope improve winter solar energy generation?',
    parameters: [
      {
        key: 'tiltDeg',
        label: 'North-Facing Slope Tilt',
        unit: 'deg',
        type: 'number',
        min: 0,
        max: 25,
        step: 1,
        defaultValue: 15,
      },
      {
        key: 'dustPct',
        label: 'Panel Dust Cover',
        unit: '%',
        type: 'number',
        min: 10,
        max: 80,
        step: 5,
        defaultValue: 40,
      },
    ],
    equations: [
      'cos(θ_incidence) = cos(θ_sun − θ_tilt)',
      'E_gen = P_rated × (1 − dust) × cos(θ_incidence) × t_sun',
    ],
    assumptions: ['Winter sun elevation ~25° above northern horizon; t_sun = 4.5 hr/sol.'],
    constraints: ['Minimum 280 Wh/sol required for survival heaters.'],
    visualComponentMappings: ['solar_panels_dust_overlay', 'chassis_tilt'],
    sourceReferences: [
      {
        title: 'NASA/JPL: On a Mission — The Adventures of Spirit and Opportunity',
        url: 'https://www.jpl.nasa.gov/podcasts/on-a-mission-season-1/season-4-mars-rovers/episode-4-a-lifetime-on-mars-the-adventures-of-spirit-and-opportunity/',
      },
    ],
    simulate: (params) => {
      const tiltDeg = Number(params.tiltDeg ?? 15);
      const dust = Number(params.dustPct ?? 40) / 100;
      const sunElevDeg = 25;
      const incidenceRad = ((90 - sunElevDeg - tiltDeg) * Math.PI) / 180;
      const orientFactor = Math.max(0.2, Math.cos(incidenceRad));
      const genWh = 140 * (1 - dust) * orientFactor * 4.5;
      const netWh = genWh - 280;
      const status = netWh >= 40 ? 'nominal' : netWh >= 0 ? 'degraded' : 'failed';

      return {
        status,
        statusLabel: status === 'nominal' ? 'WINTER SURVIVAL NOMINAL' : status === 'degraded' ? 'MARGINAL' : 'POWER DEFICIT',
        metrics: [
          { label: 'Orientation Factor', value: (orientFactor * 100).toFixed(0), unit: '%' },
          { label: 'Winter Generation', value: genWh.toFixed(0), unit: 'Wh/sol' },
          { label: 'Net Margin', value: `${netWh >= 0 ? '+' : ''}${netWh.toFixed(0)}`, unit: 'Wh/sol' },
        ],
        explanation: `Tilting Spirit ${tiltDeg}° north-facing improves solar incidence to ${(orientFactor * 100).toFixed(0)}%, yielding ${genWh.toFixed(0)} Wh/sol.`,
        visualState: {
          activeSubsystem: 'power',
          dustOpacity: dust,
          attitudeOffsetDeg: [tiltDeg, 0, 0],
        },
      };
    },
  },

  /* ==========================================================================
   * INSIGHT LANDER
   * ========================================================================== */
  {
    id: 'insight-dust-cleaning',
    spacecraftId: 'insight',
    title: 'Solar-Panel Dust Management & Scoop Cleaning',
    category: 'power-thermal',
    baselineConfiguration: 'Two 2.15 m circular UltraFlex solar arrays (7.3 m² total), 960 Wh battery.',
    historicalContext:
      'InSight’s team famously used its robotic arm and scoop to trickle Martian soil onto a solar panel so wind gusts would carry dust away, recovering ~30 Wh/sol.',
    engineeringQuestion:
      'How much power is lost to dust accumulation on InSight’s circular arrays, and what is the effect of a scoop-cleaning intervention?',
    parameters: [
      {
        key: 'dustPct',
        label: 'Solar Array Dust Cover',
        unit: '%',
        type: 'number',
        min: 0,
        max: 90,
        step: 5,
        defaultValue: 65,
      },
      {
        key: 'cleaningAttempt',
        label: 'Robotic Arm Scoop Cleaning',
        unit: '',
        type: 'boolean',
        defaultValue: true,
      },
    ],
    equations: [
      'P_array = P_clean × (1 − dust_effective)',
      'dust_effective = max(0, dust − (cleaning ? 0.08 : 0))',
    ],
    assumptions: ['Clean array output ~600 W peak; scoop cleaning removes ~8% effective dust cover.'],
    constraints: ['Minimum ~450 Wh/sol required to keep lander heaters and SEIS alive.'],
    visualComponentMappings: ['insight_solar_arrays', 'insight_robotic_arm'],
    sourceReferences: [
      {
        title: 'NASA Retires InSight Mars Lander Mission After Years of Science',
        url: 'https://www.nasa.gov/missions/insight/nasa-retires-insight-mars-lander-mission-after-years-of-science/',
      },
    ],
    simulate: (params) => {
      const dust = Number(params.dustPct ?? 65) / 100;
      const cleaned = Boolean(params.cleaningAttempt ?? true);
      const effDust = Math.max(0, dust - (cleaned ? 0.08 : 0));
      const peakW = 600 * (1 - effDust);
      const dailyWh = peakW * 5.0;
      const status = dailyWh >= 600 ? 'nominal' : dailyWh >= 450 ? 'degraded' : 'failed';

      return {
        status,
        statusLabel: status === 'nominal' ? 'SCIENCE OPERATIONS NOMINAL' : status === 'degraded' ? 'SURVIVAL MODE' : 'END-OF-MISSION DEFICIT',
        metrics: [
          { label: 'Effective Dust', value: (effDust * 100).toFixed(0), unit: '%' },
          { label: 'Peak Array Power', value: peakW.toFixed(0), unit: 'W', baselineValue: '600 W' },
          { label: 'Daily Energy', value: dailyWh.toFixed(0), unit: 'Wh/sol' },
        ],
        explanation: cleaned
          ? `Scoop cleaning reduced effective dust to ${(effDust * 100).toFixed(0)}%, recovering ~240 Wh/sol.`
          : `Without cleaning, ${(effDust * 100).toFixed(0)}% dust limits daily energy to ${dailyWh.toFixed(0)} Wh/sol.`,
        visualState: {
          activeSubsystem: cleaned ? 'science' : 'power',
          dustOpacity: effDust,
        },
      };
    },
  },
  {
    id: 'insight-science-power',
    spacecraftId: 'insight',
    title: 'Science Scheduling & Power Allocation',
    category: 'science-operations',
    baselineConfiguration: 'SEIS Seismometer + HP3 Heat-Flow + UHF Comms.',
    historicalContext:
      'As dust reduced available power, InSight had to prioritize SEIS Marsquake monitoring over other instruments and reduce comms duty cycles.',
    engineeringQuestion:
      'How should limited daily energy be allocated between SEIS, HP3, and UHF communications?',
    parameters: [
      {
        key: 'seisEnabled',
        label: 'SEIS Seismometer Active',
        unit: '',
        type: 'boolean',
        defaultValue: true,
      },
      {
        key: 'hp3Enabled',
        label: 'HP3 Heat-Flow Active',
        unit: '',
        type: 'boolean',
        defaultValue: false,
      },
      {
        key: 'availableWh',
        label: 'Available Daily Energy',
        unit: 'Wh/sol',
        type: 'number',
        min: 300,
        max: 1500,
        step: 50,
        defaultValue: 700,
      },
    ],
    equations: ['E_margin = E_avail − (E_core + E_seis + E_hp3 + E_comms)'],
    assumptions: ['Core avionics/heaters = 380 Wh/sol, SEIS = 180 Wh/sol, HP3 = 140 Wh/sol, Comms = 90 Wh/sol.'],
    constraints: ['E_margin < 0 forces instrument shed.'],
    visualComponentMappings: ['insight_seis', 'insight_comms'],
    sourceReferences: [
      {
        title: 'NASA Retires InSight Mars Lander Mission After Years of Science',
        url: 'https://www.nasa.gov/missions/insight/nasa-retires-insight-mars-lander-mission-after-years-of-science/',
      },
    ],
    simulate: (params) => {
      const seis = Boolean(params.seisEnabled ?? true);
      const hp3 = Boolean(params.hp3Enabled ?? false);
      const avail = Number(params.availableWh ?? 700);
      const load = 380 + (seis ? 180 : 0) + (hp3 ? 140 : 0) + 90;
      const margin = avail - load;
      const status = margin >= 50 ? 'nominal' : margin >= 0 ? 'degraded' : 'failed';

      return {
        status,
        statusLabel: status === 'nominal' ? 'SCHEDULE FEASIBLE' : status === 'degraded' ? 'TIGHT MARGIN' : 'POWER OVERLOAD',
        metrics: [
          { label: 'Total Load', value: load.toFixed(0), unit: 'Wh/sol' },
          { label: 'Available Energy', value: avail.toFixed(0), unit: 'Wh/sol' },
          { label: 'Energy Margin', value: `${margin >= 0 ? '+' : ''}${margin.toFixed(0)}`, unit: 'Wh/sol' },
        ],
        explanation: `Configured science schedule requires ${load} Wh/sol against ${avail} Wh/sol available.`,
        visualState: {
          activeSubsystem: 'science',
        },
      };
    },
  },
];
