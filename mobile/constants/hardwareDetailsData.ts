export interface ComponentDetail {
  id: string;
  name: string;
  purpose: string;
  howItWorks: string;
  materials: string;
  dependencies: string;
  historicalProblem: string;
  documentedSolution: string;
}

export interface ModelExperimentConfig {
  title: string;
  subtitle: string;
  modelType: 'Real Formula' | 'Simplified Educational Model';
  param1Label: string;
  param1Unit: string;
  param1Min: number;
  param1Max: number;
  param1Default: number;
  param2Label: string;
  param2Unit: string;
  param2Min: number;
  param2Max: number;
  param2Default: number;
  compute: (p1: number, p2: number) => {
    metric1Label: string;
    metric1Value: string;
    metric2Label: string;
    metric2Value: string;
    summary: string;
  };
}

export function getComponentsForHardware(id: string, name: string): ComponentDetail[] {
  const common: Record<string, ComponentDetail[]> = {
    opportunity: [
      {
        id: 'solar-wings',
        name: 'Solar Array Wings',
        purpose: 'Generates electrical power from Martian sunlight.',
        howItWorks: 'Triple-junction GaInP/GaAs/Ge cells convert solar irradiance into DC power.',
        materials: 'Triple-junction photovoltaic cells on lightweight composite substrate.',
        dependencies: 'Battery pack, shunt regulator, dust accumulation factor.',
        historicalProblem: 'Martian dust storms reduced solar output below survival thresholds.',
        documentedSolution: 'Wind-cleaning events and deep-hibernation power budgeting.',
      },
      {
        id: 'rocker-bogie',
        name: 'Rocker-Bogie Suspension',
        purpose: 'Allows stable movement over rough Martian terrain without springs.',
        howItWorks: 'Differential linkage keeps the chassis level while wheels climb obstacles.',
        materials: 'Titanium tubing and aluminum-alloy wheels with cleats.',
        dependencies: 'Drive actuators, motor controllers, wheel encoders.',
        historicalProblem: 'Soft sand in Purgatory Dune trapped the rover for 5 weeks.',
        documentedSolution: 'Careful wheel-slip telemetry and incremental reverse-drive maneuvers.',
      },
      {
        id: 'pancam',
        name: 'Pancam Mast',
        purpose: 'Panoramic stereo imaging for navigation and geology.',
        howItWorks: 'Dual high-resolution CCD cameras with filter wheels mounted 1.5m high.',
        materials: 'Aluminum mast, radiation-hardened CCDs, sapphire optics.',
        dependencies: 'Mast gimbal actuators, onboard flash memory.',
        historicalProblem: 'Dust coating on optics degraded color calibration.',
        documentedSolution: 'Built-in calibration targets and flat-field image processing.',
      },
      {
        id: 'rat',
        name: 'RAT (Rock Abrasion Tool)',
        purpose: 'Grinds away weathered rock surfaces to expose fresh interior.',
        howItWorks: 'High-speed diamond-impregnated grinding wheel with brush.',
        materials: 'Diamond-resin abrasive bit and brushless DC motor.',
        dependencies: 'IDD robotic arm, Mössbauer & APXS spectrometers.',
        historicalProblem: 'Harder basaltic rocks wore down grinding bits faster than expected.',
        documentedSolution: 'Torque-limited grinding profiles and bit-wear estimation.',
      },
    ],
  };

  if (common[id]) return common[id];

  return [
    {
      id: `${id}-power`,
      name: `${name} Power Subsystem`,
      purpose: 'Generates, regulates, and distributes electrical power to all bus loads.',
      howItWorks: 'Converts primary energy (solar or RTG) and buffers peak loads via secondary batteries.',
      materials: 'Aerospace-grade harnesses, solid-state power switches, Li-ion/NiH2 cells.',
      dependencies: 'Thermal control, attitude determination, flight computer.',
      historicalProblem: 'Thermal cycling and radiation degrade power electronics over multi-year missions.',
      documentedSolution: 'Redundant power buses and derated radiation-hardened components.',
    },
    {
      id: `${id}-comms`,
      name: `${name} Communications`,
      purpose: 'Maintains telemetry, command uplink, and science data downlink.',
      howItWorks: 'High-gain antenna focuses RF energy toward Earth Deep Space Network.',
      materials: 'Carbon-composite dish, X/Ka-band traveling-wave tube amplifiers.',
      dependencies: 'Attitude control pointing accuracy, DSN ground station availability.',
      historicalProblem: 'Signal attenuation scales with the square of distance (1/R²).',
      documentedSolution: 'High-gain parabolic dishes, forward error correction, and DSN 70m arrays.',
    },
    {
      id: `${id}-structure`,
      name: `${name} Primary Structure & Thermal`,
      purpose: 'Supports launch loads and maintains instrument temperatures in space.',
      howItWorks: 'Lightweight truss/monocoque frame paired with MLI blankets and louvers.',
      materials: '7075 aluminum, titanium fittings, Kapton multi-layer insulation.',
      dependencies: 'Launch vehicle fairing envelope, heater power budget.',
      historicalProblem: 'Extreme day/night temperature swings cause structural fatigue.',
      documentedSolution: 'Passive MLI thermal isolation plus active survival heaters.',
    },
  ];
}

export function getExperimentForHardware(id: string): ModelExperimentConfig {
  switch (id) {
    case 'opportunity':
    case 'spirit':
      return {
        title: 'Dust & Rover Energy Experiment',
        subtitle: 'Evaluate how Martian dust opacity impacts daily solar energy.',
        modelType: 'Simplified Educational Model',
        param1Label: 'Dust Factor (0 = clear, 1 = storm)',
        param1Unit: '',
        param1Min: 0,
        param1Max: 0.9,
        param1Default: 0.35,
        param2Label: 'Drive Hours per Sol',
        param2Unit: 'hrs',
        param2Min: 0,
        param2Max: 6,
        param2Default: 2.5,
        compute: (dust, driveHrs) => {
          const generated = Math.round(900 * (1 - dust * 0.78));
          const consumed = Math.round(320 + driveHrs * 140);
          const net = generated - consumed;
          return {
            metric1Label: 'Energy Generated',
            metric1Value: `${generated} Wh`,
            metric2Label: 'Net Sol Balance',
            metric2Value: `${net >= 0 ? '+' : ''}${net} Wh`,
            summary:
              net >= 0
                ? 'Positive energy margin: rover can sustain science and mobility.'
                : 'Energy deficit: reduce drive hours or enter low-power hibernation.',
          };
        },
      };
    case 'iss':
      return {
        title: 'ISS Power Management Experiment',
        subtitle: 'Balance orbital sunlight vs eclipse power across 16 orbits/day.',
        modelType: 'Simplified Educational Model',
        param1Label: 'Solar Array Efficiency',
        param1Unit: '%',
        param1Min: 50,
        param1Max: 100,
        param1Default: 88,
        param2Label: 'Station Payload Load',
        param2Unit: 'kW',
        param2Min: 40,
        param2Max: 110,
        param2Default: 75,
        compute: (eff, load) => {
          const peakGen = Math.round(120 * (eff / 100));
          const margin = peakGen - load;
          return {
            metric1Label: 'Peak Array Output',
            metric1Value: `${peakGen} kW`,
            metric2Label: 'Power Margin',
            metric2Value: `${margin >= 0 ? '+' : ''}${margin} kW`,
            summary:
              margin >= 10
                ? 'Healthy margin for eclipse battery charging.'
                : 'Tight margin: shed non-critical experiment racks during eclipse.',
          };
        },
      };
    case 'voyager':
      return {
        title: 'Deep-Space Communication Link',
        subtitle: 'Calculate round-trip light time and signal attenuation.',
        modelType: 'Real Formula',
        param1Label: 'Distance from Earth',
        param1Unit: 'AU',
        param1Min: 1,
        param1Max: 165,
        param1Default: 160,
        param2Label: 'Transmitter Power',
        param2Unit: 'W',
        param2Min: 10,
        param2Max: 30,
        param2Default: 22,
        compute: (au, watts) => {
          const oneWayMin = (au * 499) / 60;
          const rttHours = (oneWayMin * 2) / 60;
          const relSignal = ((watts / 22) / Math.pow(au / 100, 2)).toFixed(2);
          return {
            metric1Label: 'Round-Trip Light Time',
            metric1Value: `${rttHours.toFixed(1)} hrs`,
            metric2Label: 'Relative Signal (vs 100 AU)',
            metric2Value: `${relSignal}x`,
            summary: 'Requires 70m DSN dish array and low-rate coded telemetry.',
          };
        },
      };
    case 'lunar-module':
      return {
        title: 'Simplified Lunar Descent',
        subtitle: 'Estimate propellant margin during powered descent.',
        modelType: 'Simplified Educational Model',
        param1Label: 'Descent Thrust',
        param1Unit: 'kN',
        param1Min: 15,
        param1Max: 45,
        param1Default: 32,
        param2Label: 'Hover Time',
        param2Unit: 's',
        param2Min: 10,
        param2Max: 90,
        param2Default: 35,
        compute: (thrust, hoverSec) => {
          const fuelUsedPct = Math.min(100, Math.round(45 + hoverSec * 0.55 + (thrust - 30) * 0.3));
          const remaining = 100 - fuelUsedPct;
          return {
            metric1Label: 'Propellant Used',
            metric1Value: `${fuelUsedPct}%`,
            metric2Label: 'Landing Margin',
            metric2Value: `${remaining}%`,
            summary:
              remaining >= 10
                ? 'Safe touchdown margin above bingo-fuel abort threshold.'
                : 'Critical fuel: immediate touchdown or abort required.',
          };
        },
      };
    default:
      return {
        title: 'Spacecraft Power & Link Experiment',
        subtitle: 'Explore solar/power generation vs duty-cycle demand.',
        modelType: 'Simplified Educational Model',
        param1Label: 'Primary Power Input',
        param1Unit: '%',
        param1Min: 30,
        param1Max: 100,
        param1Default: 80,
        param2Label: 'Instrument Duty Cycle',
        param2Unit: '%',
        param2Min: 10,
        param2Max: 100,
        param2Default: 55,
        compute: (input, duty) => {
          const gen = Math.round(input * 4.5);
          const use = Math.round(duty * 3.8);
          const net = gen - use;
          return {
            metric1Label: 'Generated Power',
            metric1Value: `${gen} W`,
            metric2Label: 'Net Margin',
            metric2Value: `${net >= 0 ? '+' : ''}${net} W`,
            summary:
              net >= 0
                ? 'System operates within thermal and power envelope.'
                : 'Power deficit: reduce instrument duty cycle.',
          };
        },
      };
  }
}
