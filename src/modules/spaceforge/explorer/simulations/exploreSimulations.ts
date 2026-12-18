import { DEFAULT_ROVER_CONFIG, simulateRoverPower } from '../../../../../packages/spaceforge-core/src/index';

export interface SimParamDef {
  key: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  advanced?: boolean;
}

export interface SimMetric {
  label: string;
  value: string;
  unit: string;
  status: 'nominal' | 'warning' | 'critical';
}

export interface SimVisualState {
  type: 'thruster' | 'power-flow' | 'swath' | 'light-curve' | 'seismogram' | 'radio-beam' | 'solar-dust' | 'mobility' | 'docking' | 'dish-link';
  /** 0..1 normalized intensity for 3D visual feedback */
  intensity: number;
  primaryColor: string;
  label: string;
  /** Optional 1D series for inline SVG sparkline/chart */
  chartPoints?: number[];
}

export interface SimulationOutput {
  status: 'nominal' | 'warning' | 'critical';
  metrics: SimMetric[];
  summary: string;
  visualState: SimVisualState;
  equationNote: string;
}

export interface ExploreSimulationModule {
  id: string;
  hardwareId: string;
  title: string;
  modelType: 'deterministic' | 'simplified-educational';
  disclaimer: string;
  source: string;
  parameters: SimParamDef[];
  run: (params: Record<string, number>) => SimulationOutput;
}

const LUNAR_GRAVITY = 1.62; // m/s^2

export const EXPLORE_SIMULATIONS: Record<string, ExploreSimulationModule> = {
  'lunar-module': {
    id: 'lunar-landing',
    hardwareId: 'lunar-module',
    title: 'Lunar Landing Engineering Lab',
    modelType: 'simplified-educational',
    disclaimer: 'Simplified 1D vertical descent educational model — not an Apollo flight-guidance simulator.',
    source: 'https://www.nasa.gov/wp-content/uploads/static/history/alsj/LM04_Lunar_Module_ppLV1-17.pdf',
    parameters: [
      { key: 'descentMassKg', label: 'Descent Mass', unit: 'kg', min: 5500, max: 9000, step: 100, defaultValue: 7200 },
      { key: 'propellantKg', label: 'Remaining Propellant', unit: 'kg', min: 200, max: 2000, step: 50, defaultValue: 850 },
      { key: 'thrustSetting', label: 'Engine Thrust Setting', unit: '%', min: 10, max: 100, step: 5, defaultValue: 65 },
      { key: 'initialVelocity', label: 'Initial Vertical Speed', unit: 'm/s', min: 5, max: 45, step: 1, defaultValue: 20 },
      { key: 'altitudeM', label: 'Initial Altitude', unit: 'm', min: 50, max: 500, step: 25, defaultValue: 200, advanced: true },
    ],
    run: (p) => {
      const mass = p.descentMassKg ?? 7200;
      const prop = p.propellantKg ?? 850;
      const throttle = (p.thrustSetting ?? 65) / 100;
      const v0 = p.initialVelocity ?? 20;
      const alt = p.altitudeM ?? 200;
      const maxThrustN = 45040; // LM DPS max thrust ~45.04 kN
      const thrustN = maxThrustN * throttle;
      const weightN = mass * LUNAR_GRAVITY;
      const twr = thrustN / weightN;
      const netAccel = (thrustN - weightN) / mass; // m/s^2 upward
      // Simplified kinematic touchdown speed
      const vSquared = Math.max(0, v0 * v0 - 2 * netAccel * alt);
      const touchdownV = netAccel <= 0 ? v0 + Math.sqrt(2 * Math.abs(netAccel) * alt) : Math.sqrt(vSquared);
      const isp = 311; // s
      const g0 = 9.81;
      const massFlow = thrustN / (isp * g0);
      const burnTime = netAccel > 0 ? Math.min(60, v0 / netAccel) : 15;
      const propUsed = massFlow * burnTime;
      const propMargin = prop - propUsed;
      const safeTouchdown = touchdownV <= 3.0 && propMargin >= 0 && twr >= 1.0;
      const status: 'nominal' | 'warning' | 'critical' =
        safeTouchdown && propMargin > 120 ? 'nominal' : touchdownV <= 4.5 && propMargin >= 0 ? 'warning' : 'critical';
      const points = Array.from({ length: 12 }, (_, i) => {
        const frac = i / 11;
        return Math.max(0, Number((alt * (1 - frac) * (1 - 0.15 * Math.sin(frac * Math.PI))).toFixed(1)));
      });
      return {
        status,
        metrics: [
          { label: 'Thrust-to-Weight', value: twr.toFixed(2), unit: 'x', status: twr >= 1.05 ? 'nominal' : 'critical' },
          { label: 'Touchdown Speed', value: touchdownV.toFixed(1), unit: 'm/s', status: touchdownV <= 3.0 ? 'nominal' : touchdownV <= 4.5 ? 'warning' : 'critical' },
          { label: 'Propellant Margin', value: propMargin.toFixed(0), unit: 'kg', status: propMargin >= 120 ? 'nominal' : propMargin >= 0 ? 'warning' : 'critical' },
        ],
        summary:
          status === 'nominal'
            ? `Safe lunar touchdown at ${touchdownV.toFixed(1)} m/s with ${propMargin.toFixed(0)} kg propellant reserve.`
            : twr < 1.0
            ? 'Thrust-to-weight is below 1.0—lunar gravity exceeds engine thrust, causing a hard impact.'
            : 'Propellant margin or touchdown velocity violates safe landing limits (<= 3.0 m/s).',
        visualState: {
          type: 'thruster',
          intensity: throttle,
          primaryColor: status === 'nominal' ? '#39C8C0' : status === 'warning' ? '#F0B85D' : '#F0785D',
          label: `DPS Throttle ${Math.round(throttle * 100)}%`,
          chartPoints: points,
        },
        equationNote: 'TWR = F_thrust / (m * 1.62 m/s²); v_td = sqrt(max(0, v0² - 2 * a_net * h)); m_dot = F / (Isp * g0).',
      };
    },
  },

  iss: {
    id: 'iss-power',
    hardwareId: 'iss',
    title: 'Orbital Station Power Management',
    modelType: 'simplified-educational',
    disclaimer: 'Simplified 92-minute orbit energy balance model — not operational ISS flight telemetry.',
    source: 'https://www.nasa.gov/international-space-station/international-space-station-assembly-elements/',
    parameters: [
      { key: 'solarCapacityKw', label: 'Solar Array Capacity', unit: 'kW', min: 60, max: 160, step: 5, defaultValue: 110 },
      { key: 'sunlitMinutes', label: 'Sunlit Duration', unit: 'min', min: 45, max: 65, step: 1, defaultValue: 57 },
      { key: 'eclipseMinutes', label: 'Eclipse Duration', unit: 'min', min: 25, max: 45, step: 1, defaultValue: 35 },
      { key: 'stationDemandKw', label: 'Base Station Demand', unit: 'kW', min: 40, max: 90, step: 5, defaultValue: 65 },
      { key: 'experimentLoadKw', label: 'Experiment Payload', unit: 'kW', min: 5, max: 45, step: 5, defaultValue: 20 },
      { key: 'batteryCapacityKwh', label: 'Battery Capacity', unit: 'kWh', min: 40, max: 120, step: 5, defaultValue: 80, advanced: true },
    ],
    run: (p) => {
      const solar = p.solarCapacityKw ?? 110;
      const sunMin = p.sunlitMinutes ?? 57;
      const eclMin = p.eclipseMinutes ?? 35;
      const totalLoad = (p.stationDemandKw ?? 65) + (p.experimentLoadKw ?? 20);
      const battCap = p.batteryCapacityKwh ?? 80;
      const genKwh = solar * (sunMin / 60);
      const useKwh = totalLoad * ((sunMin + eclMin) / 60);
      const netOrbitKwh = genKwh - useKwh;
      const eclipseDrawKwh = totalLoad * (eclMin / 60);
      const endSocPct = Math.max(0, Math.min(100, ((battCap - eclipseDrawKwh + Math.min(0, netOrbitKwh)) / battCap) * 100));
      const status: 'nominal' | 'warning' | 'critical' =
        netOrbitKwh >= 0 && endSocPct >= 45 ? 'nominal' : netOrbitKwh >= -5 && endSocPct >= 25 ? 'warning' : 'critical';
      const points = Array.from({ length: 12 }, (_, i) => {
        const frac = i / 11;
        const inSun = frac < sunMin / (sunMin + eclMin);
        return inSun ? Math.min(100, 55 + frac * 45) : Math.max(10, 95 - (frac - 0.6) * 140);
      });
      return {
        status,
        metrics: [
          { label: 'Orbit Net Energy', value: netOrbitKwh.toFixed(1), unit: 'kWh', status: netOrbitKwh >= 0 ? 'nominal' : 'critical' },
          { label: 'End-of-Eclipse SOC', value: endSocPct.toFixed(0), unit: '%', status: endSocPct >= 45 ? 'nominal' : endSocPct >= 25 ? 'warning' : 'critical' },
          { label: 'Total Load', value: totalLoad.toFixed(0), unit: 'kW', status: totalLoad <= solar ? 'nominal' : 'warning' },
        ],
        summary:
          netOrbitKwh >= 0
            ? `Positive orbital balance (+${netOrbitKwh.toFixed(1)} kWh/orbit); batteries remain at ${endSocPct.toFixed(0)}% after eclipse.`
            : `Power deficit (${netOrbitKwh.toFixed(1)} kWh/orbit): load exceeds sunlit generation.`,
        visualState: {
          type: 'power-flow',
          intensity: Math.min(1, solar / 160),
          primaryColor: status === 'nominal' ? '#39C8C0' : status === 'warning' ? '#F0B85D' : '#F0785D',
          label: `Solar ${solar} kW vs Load ${totalLoad} kW`,
          chartPoints: points,
        },
        equationNote: 'E_net = P_solar * (t_sun/60) - (P_base + P_exp) * (t_orbit/60).',
      };
    },
  },

  aqua: {
    id: 'aqua-coverage',
    hardwareId: 'aqua',
    title: 'Earth Observation Coverage Lab',
    modelType: 'simplified-educational',
    disclaimer: 'Simplified flat-Earth/spherical geometric swath model — not operational NASA EOSDIS scheduling.',
    source: 'https://science.nasa.gov/mission/aqua/about-aqua-spacecraft-and-instruments/',
    parameters: [
      { key: 'altitudeKm', label: 'Orbital Altitude', unit: 'km', min: 500, max: 900, step: 25, defaultValue: 705 },
      { key: 'fovDeg', label: 'Instrument Field of View', unit: 'deg', min: 10, max: 110, step: 5, defaultValue: 90 },
      { key: 'orbitalPeriodMin', label: 'Orbital Period', unit: 'min', min: 90, max: 110, step: 1, defaultValue: 99, advanced: true },
    ],
    run: (p) => {
      const alt = p.altitudeKm ?? 705;
      const fovDeg = p.fovDeg ?? 90;
      const halfRad = ((fovDeg / 2) * Math.PI) / 180;
      const swathKm = 2 * alt * Math.tan(halfRad);
      const earthCircumference = 40075;
      const orbitsPerDay = 1440 / (p.orbitalPeriodMin ?? 99);
      const dailyCoveragePct = Math.min(100, (swathKm * orbitsPerDay * 0.65 / earthCircumference) * 100);
      const status: 'nominal' | 'warning' | 'critical' = swathKm >= 1200 ? 'nominal' : swathKm >= 400 ? 'warning' : 'critical';
      return {
        status,
        metrics: [
          { label: 'Ground Swath Width', value: swathKm.toFixed(0), unit: 'km', status },
          { label: 'Orbits / Day', value: orbitsPerDay.toFixed(1), unit: '', status: 'nominal' },
          { label: 'Est. Daily Equator Cover', value: dailyCoveragePct.toFixed(0), unit: '%', status },
        ],
        summary: `At ${alt} km altitude with ${fovDeg}° FOV, the instrument sweeps a ${swathKm.toFixed(0)} km swath.`,
        visualState: {
          type: 'swath',
          intensity: Math.min(1, swathKm / 2500),
          primaryColor: status === 'nominal' ? '#39C8C0' : '#F0B85D',
          label: `Swath ${swathKm.toFixed(0)} km`,
        },
        equationNote: 'Swath = 2 * h * tan(FOV / 2).',
      };
    },
  },

  kepler: {
    id: 'kepler-transit',
    hardwareId: 'kepler',
    title: 'Exoplanet Transit Detection Lab',
    modelType: 'simplified-educational',
    disclaimer: 'Synthetic transit light-curve educational simulation — not actual Kepler mission photometry.',
    source: 'https://science.nasa.gov/mission/kepler/',
    parameters: [
      { key: 'radiusRatio', label: 'Planet / Star Radius Ratio', unit: 'Rp/Rs', min: 0.008, max: 0.12, step: 0.002, defaultValue: 0.03 },
      { key: 'orbitalPeriodDays', label: 'Orbital Period', unit: 'days', min: 2, max: 60, step: 1, defaultValue: 12 },
      { key: 'noisePpm', label: 'Measurement Noise', unit: 'ppm', min: 20, max: 500, step: 20, defaultValue: 120 },
      { key: 'observationDays', label: 'Observation Duration', unit: 'days', min: 15, max: 120, step: 5, defaultValue: 60 },
    ],
    run: (p) => {
      const rpRs = p.radiusRatio ?? 0.03;
      const period = p.orbitalPeriodDays ?? 12;
      const noise = p.noisePpm ?? 120;
      const obsDays = p.observationDays ?? 60;
      const depthPpm = rpRs * rpRs * 1e6;
      const numTransits = Math.max(1, Math.floor(obsDays / period));
      const snr = (depthPpm / noise) * Math.sqrt(numTransits);
      const status: 'nominal' | 'warning' | 'critical' = snr >= 7 ? 'nominal' : snr >= 3.5 ? 'warning' : 'critical';
      const points = Array.from({ length: 24 }, (_, i) => {
        const inTransit = i === 10 || i === 11;
        const dip = inTransit ? Math.min(0.4, depthPpm / 5000) : 0;
        const jitter = ((i % 3) - 1) * (noise / 20000);
        return Number((1 - dip + jitter).toFixed(4));
      });
      return {
        status,
        metrics: [
          { label: 'Transit Depth', value: depthPpm.toFixed(0), unit: 'ppm', status: 'nominal' },
          { label: 'Transits Observed', value: String(numTransits), unit: '', status: numTransits >= 3 ? 'nominal' : 'warning' },
          { label: 'Detection SNR', value: snr.toFixed(1), unit: 'σ', status },
        ],
        summary:
          snr >= 7
            ? `Clear detection (SNR ${snr.toFixed(1)}σ): ${numTransits} transits of ${depthPpm.toFixed(0)} ppm depth.`
            : `Weak or marginal signal (SNR ${snr.toFixed(1)}σ): increase observation duration or reduce noise.`,
        visualState: {
          type: 'light-curve',
          intensity: Math.min(1, snr / 15),
          primaryColor: status === 'nominal' ? '#39C8C0' : status === 'warning' ? '#F0B85D' : '#F0785D',
          label: `Transit Depth ${depthPpm.toFixed(0)} ppm`,
          chartPoints: points,
        },
        equationNote: 'Depth = (Rp / Rs)² × 10⁶ ppm; SNR ≈ (Depth / Noise) × sqrt(N_transits).',
      };
    },
  },

  insight: {
    id: 'insight-seis',
    hardwareId: 'insight',
    title: 'Marsquake Signal Lab',
    modelType: 'simplified-educational',
    disclaimer: 'Synthetic educational seismic waveform — not a reconstructed historical Marsquake.',
    source: 'https://science.nasa.gov/mission/insight/science-instruments/',
    parameters: [
      { key: 'magnitude', label: 'Synthetic Event Magnitude', unit: 'Mw', min: 1.5, max: 5.0, step: 0.1, defaultValue: 3.4 },
      { key: 'distanceKm', label: 'Epicenter Distance', unit: 'km', min: 100, max: 4000, step: 100, defaultValue: 1200 },
      { key: 'backgroundNoise', label: 'Wind / Thermal Noise', unit: 'rel', min: 0.1, max: 1.5, step: 0.05, defaultValue: 0.35 },
      { key: 'sensitivity', label: 'Instrument Sensitivity', unit: 'x', min: 0.5, max: 2.5, step: 0.1, defaultValue: 1.2 },
    ],
    run: (p) => {
      const mag = p.magnitude ?? 3.4;
      const dist = p.distanceKm ?? 1200;
      const noise = p.backgroundNoise ?? 0.35;
      const sens = p.sensitivity ?? 1.2;
      const rawAmp = (Math.pow(10, (mag - 2.0) * 0.5) / (1 + dist / 600)) * sens;
      const snr = rawAmp / noise;
      const status: 'nominal' | 'warning' | 'critical' = snr >= 3.0 ? 'nominal' : snr >= 1.5 ? 'warning' : 'critical';
      const points = Array.from({ length: 24 }, (_, i) => {
        const wave = i >= 6 && i <= 16 ? Math.sin((i - 6) * 1.4) * Math.min(1, rawAmp * 0.4) * Math.exp(-(i - 6) * 0.18) : 0;
        const n = ((i % 2 === 0 ? 1 : -1) * noise * 0.12);
        return Number((wave + n).toFixed(3));
      });
      return {
        status,
        metrics: [
          { label: 'Signal Amplitude', value: rawAmp.toFixed(2), unit: 'rel', status: 'nominal' },
          { label: 'Signal-to-Noise', value: snr.toFixed(1), unit: 'x', status },
          { label: 'Detectability', value: snr >= 3 ? 'Clear' : snr >= 1.5 ? 'Marginal' : 'Buried', unit: '', status },
        ],
        summary:
          snr >= 3.0
            ? `P- and S-wave arrivals clearly resolved above Martian wind noise (SNR ${snr.toFixed(1)}x).`
            : `Wind noise obscures the distant Mw ${mag.toFixed(1)} event.`,
        visualState: {
          type: 'seismogram',
          intensity: Math.min(1, snr / 6),
          primaryColor: status === 'nominal' ? '#39C8C0' : status === 'warning' ? '#F0B85D' : '#F0785D',
          label: `SNR ${snr.toFixed(1)}x`,
          chartPoints: points,
        },
        equationNote: 'A_signal ∝ 10^(0.5*(Mw-2)) / (1 + d/600); SNR = A_signal / Noise.',
      };
    },
  },

  voyager: {
    id: 'voyager-comms',
    hardwareId: 'voyager',
    title: 'Deep Space Communication Lab',
    modelType: 'deterministic',
    disclaimer: 'Deterministic Friis free-space path loss educational model.',
    source: 'https://science.nasa.gov/mission/voyager/instruments/',
    parameters: [
      { key: 'distanceAu', label: 'Spacecraft Distance', unit: 'AU', min: 10, max: 180, step: 5, defaultValue: 160 },
      { key: 'txPowerW', label: 'Transmitter Power', unit: 'W', min: 5, max: 30, step: 1, defaultValue: 22 },
      { key: 'txGainDb', label: 'Spacecraft Antenna Gain', unit: 'dBi', min: 35, max: 52, step: 1, defaultValue: 48 },
      { key: 'rxGainDb', label: 'DSN 70m Antenna Gain', unit: 'dBi', min: 65, max: 78, step: 1, defaultValue: 74, advanced: true },
      { key: 'receiverSensitivityDbm', label: 'Receiver Threshold', unit: 'dBm', min: -175, max: -150, step: 1, defaultValue: -166, advanced: true },
    ],
    run: (p) => {
      const distAu = p.distanceAu ?? 160;
      const distM = distAu * 1.496e11;
      const freqHz = 8.4e9; // X-band
      const c = 3e8;
      const fsplDb = 20 * Math.log10((4 * Math.PI * distM * freqHz) / c);
      const txDbm = 10 * Math.log10((p.txPowerW ?? 22) * 1000);
      const rxDbm = txDbm + (p.txGainDb ?? 48) + (p.rxGainDb ?? 74) - fsplDb;
      const marginDb = rxDbm - (p.receiverSensitivityDbm ?? -166);
      const status: 'nominal' | 'warning' | 'critical' = marginDb >= 3 ? 'nominal' : marginDb >= 0 ? 'warning' : 'critical';
      return {
        status,
        metrics: [
          { label: 'Free-Space Path Loss', value: fsplDb.toFixed(1), unit: 'dB', status: 'nominal' },
          { label: 'Received Power', value: rxDbm.toFixed(1), unit: 'dBm', status },
          { label: 'Link Margin', value: marginDb.toFixed(1), unit: 'dB', status },
        ],
        summary:
          marginDb >= 3
            ? `Positive ${marginDb.toFixed(1)} dB link margin at ${distAu} AU using 70m DSN dish.`
            : `Link margin is ${marginDb.toFixed(1)} dB—signal is near or below receiver threshold.`,
        visualState: {
          type: 'radio-beam',
          intensity: Math.max(0.1, Math.min(1, (marginDb + 10) / 25)),
          primaryColor: status === 'nominal' ? '#39C8C0' : status === 'warning' ? '#F0B85D' : '#F0785D',
          label: `Margin ${marginDb.toFixed(1)} dB`,
        },
        equationNote: 'FSPL(dB) = 20*log10(4πdf/c); P_rx = P_tx + G_tx + G_rx - FSPL.',
      };
    },
  },

  opportunity: {
    id: 'opportunity-dust',
    hardwareId: 'opportunity',
    title: 'Dust Storm Survival Lab',
    modelType: 'deterministic',
    disclaimer: 'Powered by shared spaceforge-core roverPower engine.',
    source: 'https://science.nasa.gov/mission/mer-opportunity/',
    parameters: [
      { key: 'solarOutputW', label: 'Peak Solar Output', unit: 'W', min: 40, max: 160, step: 5, defaultValue: 130 },
      { key: 'dustFactor', label: 'Dust Degradation', unit: '0-1', min: 0, max: 0.9, step: 0.05, defaultValue: 0.35 },
      { key: 'sunlightHours', label: 'Effective Sunlight', unit: 'h/sol', min: 2, max: 9, step: 0.5, defaultValue: 6.5 },
      { key: 'driveHours', label: 'Drive Time', unit: 'h/sol', min: 0, max: 4, step: 0.5, defaultValue: 1.5 },
      { key: 'scienceHours', label: 'Science Time', unit: 'h/sol', min: 0, max: 5, step: 0.5, defaultValue: 2.0 },
      { key: 'batteryCapacityWh', label: 'Battery Capacity', unit: 'Wh', min: 200, max: 600, step: 20, defaultValue: 420, advanced: true },
    ],
    run: (p) => {
      const dust = p.dustFactor ?? 0.35;
      const res = simulateRoverPower({
        ...DEFAULT_ROVER_CONFIG,
        solarPanelRatedW: p.solarOutputW ?? 130,
        environmentalFactor: Math.max(0.05, 1 - dust),
        effectiveSunlightHours: p.sunlightHours ?? 6.5,
        driveHoursPerDay: p.driveHours ?? 1.5,
        scienceHoursPerDay: p.scienceHours ?? 2.0,
        batteryCapacityWh: p.batteryCapacityWh ?? 420,
      });
      const genWh = res.dailyGenerationWh ?? 0;
      const consWh = res.dailyConsumptionWh ?? 0;
      const socPct = res.finalSocPct ?? 0;
      const status: 'nominal' | 'warning' | 'critical' =
        res.viable && socPct >= 40 ? 'nominal' : res.viable ? 'warning' : 'critical';
      return {
        status,
        metrics: [
          { label: 'Energy Generated', value: genWh.toFixed(0), unit: 'Wh/sol', status: 'nominal' },
          { label: 'Energy Consumed', value: consWh.toFixed(0), unit: 'Wh/sol', status: 'nominal' },
          { label: 'Battery SOC', value: socPct.toFixed(0), unit: '%', status },
        ],
        summary: `Mission ${res.viable ? 'Nominal' : 'At Risk'}. Net daily balance: ${(genWh - consWh).toFixed(0)} Wh/sol.`,
        visualState: {
          type: 'solar-dust',
          intensity: 1 - dust,
          primaryColor: status === 'nominal' ? '#39C8C0' : status === 'warning' ? '#F0B85D' : '#F0785D',
          label: `Dust ${Math.round(dust * 100)}%`,
        },
        equationNote: 'Reuses simulateRoverPower() from @spaceforge/core.',
      };
    },
  },

  spirit: {
    id: 'spirit-mobility',
    hardwareId: 'spirit',
    title: 'Rover Mobility & Power Survival',
    modelType: 'simplified-educational',
    disclaimer: 'Simplified mobility energy trade-off model — not a physical terramechanics or wheel-soil dynamics engine.',
    source: 'https://science.nasa.gov/mission/mer-spirit/',
    parameters: [
      { key: 'terrainDifficulty', label: 'Terrain Difficulty', unit: '0-1', min: 0.1, max: 1.0, step: 0.05, defaultValue: 0.45 },
      { key: 'wheelHealth', label: 'Working Wheels', unit: '/6', min: 4, max: 6, step: 1, defaultValue: 5 },
      { key: 'plannedDistanceM', label: 'Planned Drive Distance', unit: 'm', min: 5, max: 80, step: 5, defaultValue: 35 },
      { key: 'availableEnergyWh', label: 'Available Battery Energy', unit: 'Wh', min: 150, max: 500, step: 25, defaultValue: 340 },
    ],
    run: (p) => {
      const diff = p.terrainDifficulty ?? 0.45;
      const wheels = p.wheelHealth ?? 5;
      const dist = p.plannedDistanceM ?? 35;
      const avail = p.availableEnergyWh ?? 340;
      const dragPenalty = wheels < 6 ? 1 + (6 - wheels) * 0.45 : 1.0;
      const whPerMeter = (3.2 + diff * 4.5) * dragPenalty;
      const requiredWh = dist * whPerMeter;
      const remainingWh = avail - requiredWh;
      const status: 'nominal' | 'warning' | 'critical' = remainingWh >= 80 ? 'nominal' : remainingWh >= 0 ? 'warning' : 'critical';
      return {
        status,
        metrics: [
          { label: 'Energy / Meter', value: whPerMeter.toFixed(1), unit: 'Wh/m', status: dragPenalty > 1 ? 'warning' : 'nominal' },
          { label: 'Drive Energy', value: requiredWh.toFixed(0), unit: 'Wh', status },
          { label: 'Remaining Energy', value: remainingWh.toFixed(0), unit: 'Wh', status },
        ],
        summary:
          remainingWh >= 80
            ? `Route feasible with ${wheels}/6 wheels (${remainingWh.toFixed(0)} Wh reserve).`
            : `High wheel drag/terrain risk: ${requiredWh.toFixed(0)} Wh needed vs ${avail} Wh available.`,
        visualState: {
          type: 'mobility',
          intensity: Math.max(0.2, wheels / 6),
          primaryColor: status === 'nominal' ? '#39C8C0' : status === 'warning' ? '#F0B85D' : '#F0785D',
          label: `${wheels}/6 Wheels Active`,
        },
        equationNote: 'E_drive = Distance * (3.2 + 4.5 * Terrain) * DragPenalty(wheels).',
      };
    },
  },

  'apollo-soyuz': {
    id: 'astp-docking',
    hardwareId: 'apollo-soyuz',
    title: 'Spacecraft Docking Alignment Lab',
    modelType: 'simplified-educational',
    disclaimer: 'Simplified relative-motion and alignment exercise — not a full 6-DOF orbital rendezvous simulation.',
    source: 'https://www.nasa.gov/apollo-soyuz-test-project/',
    parameters: [
      { key: 'approachSpeedMs', label: 'Relative Approach Speed', unit: 'm/s', min: 0.05, max: 0.6, step: 0.05, defaultValue: 0.18 },
      { key: 'alignmentAngleDeg', label: 'Alignment Angle Error', unit: 'deg', min: 0, max: 10, step: 0.5, defaultValue: 2.0 },
      { key: 'lateralOffsetM', label: 'Lateral Offset', unit: 'm', min: 0, max: 0.5, step: 0.02, defaultValue: 0.1 },
      { key: 'captureToleranceM', label: 'Capture Tolerance', unit: 'm', min: 0.1, max: 0.35, step: 0.05, defaultValue: 0.25, advanced: true },
    ],
    run: (p) => {
      const speed = p.approachSpeedMs ?? 0.18;
      const angle = p.alignmentAngleDeg ?? 2.0;
      const offset = p.lateralOffsetM ?? 0.1;
      const tol = p.captureToleranceM ?? 0.25;
      const safe = speed <= 0.25 && angle <= 4.0 && offset <= tol;
      const status: 'nominal' | 'warning' | 'critical' =
        safe ? 'nominal' : speed <= 0.35 && angle <= 6.0 && offset <= tol + 0.08 ? 'warning' : 'critical';
      return {
        status,
        metrics: [
          { label: 'Closing Speed', value: speed.toFixed(2), unit: 'm/s', status: speed <= 0.25 ? 'nominal' : 'critical' },
          { label: 'Angular Error', value: angle.toFixed(1), unit: 'deg', status: angle <= 4.0 ? 'nominal' : 'critical' },
          { label: 'Lateral Offset', value: offset.toFixed(2), unit: 'm', status: offset <= tol ? 'nominal' : 'critical' },
        ],
        summary: safe
          ? 'Inside APAS-75 capture corridor: soft contact and automatic latch engagement.'
          : 'Outside safe capture corridor: reduce closing speed or correct lateral/angular alignment.',
        visualState: {
          type: 'docking',
          intensity: safe ? 1 : 0.4,
          primaryColor: status === 'nominal' ? '#39C8C0' : status === 'warning' ? '#F0B85D' : '#F0785D',
          label: safe ? 'Capture Corridor Nominal' : 'Alignment Out of Bounds',
        },
        equationNote: 'Capture requires v <= 0.25 m/s, |angle| <= 4°, |offset| <= tolerance.',
      };
    },
  },

  'dsn-70m-dish': {
    id: 'dsn-link-budget',
    hardwareId: 'dsn-70m-dish',
    title: 'Deep Space Radio Link Budget Lab',
    modelType: 'deterministic',
    disclaimer: 'Validated educational RF link-budget equations (parabolic gain, 3 dB beamwidth, Friis path loss).',
    source: 'https://www.nasa.gov/directorates/somd/space-communications-navigation-program/antennas-of-the-dsn/',
    parameters: [
      { key: 'frequencyGhz', label: 'Operating Frequency', unit: 'GHz', min: 2.2, max: 32.0, step: 0.2, defaultValue: 8.4 },
      { key: 'dishDiameterM', label: 'Dish Diameter', unit: 'm', min: 34, max: 70, step: 2, defaultValue: 70 },
      { key: 'apertureEfficiency', label: 'Aperture Efficiency', unit: '0-1', min: 0.45, max: 0.75, step: 0.05, defaultValue: 0.65, advanced: true },
      { key: 'distanceAu', label: 'Spacecraft Distance', unit: 'AU', min: 1, max: 160, step: 5, defaultValue: 40 },
      { key: 'pointingErrorDeg', label: 'Pointing Error', unit: 'deg', min: 0, max: 0.05, step: 0.002, defaultValue: 0.005 },
    ],
    run: (p) => {
      const fGhz = p.frequencyGhz ?? 8.4;
      const d = p.dishDiameterM ?? 70;
      const eta = p.apertureEfficiency ?? 0.65;
      const distAu = p.distanceAu ?? 40;
      const errDeg = p.pointingErrorDeg ?? 0.005;
      const lambda = 0.3 / fGhz; // meters
      const gainLinear = eta * Math.pow((Math.PI * d) / lambda, 2);
      const gainDb = 10 * Math.log10(gainLinear);
      const beamwidthDeg = (70 * lambda) / d;
      const pointingLossDb = 12 * Math.pow(errDeg / beamwidthDeg, 2);
      const fsplDb = 20 * Math.log10((4 * Math.PI * distAu * 1.496e11) / lambda);
      const marginDb = 43 + 45 + gainDb - fsplDb - pointingLossDb + 165; // normalized educational margin
      const status: 'nominal' | 'warning' | 'critical' = marginDb >= 5 ? 'nominal' : marginDb >= 0 ? 'warning' : 'critical';
      return {
        status,
        metrics: [
          { label: 'Antenna Gain', value: gainDb.toFixed(1), unit: 'dBi', status: 'nominal' },
          { label: '3 dB Beamwidth', value: beamwidthDeg.toFixed(3), unit: 'deg', status: 'nominal' },
          { label: 'Pointing Loss', value: pointingLossDb.toFixed(2), unit: 'dB', status: pointingLossDb <= 1.5 ? 'nominal' : 'warning' },
          { label: 'Link Margin', value: marginDb.toFixed(1), unit: 'dB', status },
        ],
        summary: `At ${fGhz} GHz, the ${d} m dish achieves ${gainDb.toFixed(1)} dBi gain with ${beamwidthDeg.toFixed(3)}° beamwidth.`,
        visualState: {
          type: 'dish-link',
          intensity: Math.max(0.15, Math.min(1, 1 - pointingLossDb / 6)),
          primaryColor: status === 'nominal' ? '#39C8C0' : status === 'warning' ? '#F0B85D' : '#F0785D',
          label: `Beamwidth ${beamwidthDeg.toFixed(3)}°`,
        },
        equationNote: 'G = 10*log10(η*(πD/λ)²); θ_3dB ≈ 70λ/D; L_point ≈ 12*(θ_err/θ_3dB)².',
      };
    },
  },
};
