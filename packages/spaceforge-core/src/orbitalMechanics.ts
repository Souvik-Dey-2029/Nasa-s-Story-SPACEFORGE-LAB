import type { OrbitalInput, OrbitalResult } from './types.ts';

export const EARTH_RADIUS_KM = 6371;
export const EARTH_MU_KM3_S2 = 398600.4418;
export const MARS_RADIUS_KM = 3389.5;
export const MARS_MU_KM3_S2 = 42828.375214;
export const EARTH_DAY_SEC = 86400;
export const MARS_SOL_SEC = 88775.244;

export interface OrbitalPreset {
  id: string;
  body: 'earth' | 'mars';
  name: string;
  altitudeKm: number;
  description: string;
}

export const ORBITAL_PRESETS: OrbitalPreset[] = [
  {
    id: 'iss',
    body: 'earth',
    name: 'ISS Low Earth Orbit',
    altitudeKm: 408,
    description: 'Approximate mean altitude of the International Space Station.',
  },
  {
    id: 'hubble',
    body: 'earth',
    name: 'Hubble Space Telescope',
    altitudeKm: 540,
    description: 'Low Earth Orbit observatory altitude.',
  },
  {
    id: 'gps',
    body: 'earth',
    name: 'GPS Medium Earth Orbit',
    altitudeKm: 20200,
    description: 'Semi-synchronous navigation constellation altitude.',
  },
  {
    id: 'geo',
    body: 'earth',
    name: 'Geostationary Orbit (GEO)',
    altitudeKm: 35786,
    description: 'Orbital period matches Earth sidereal rotation (~23h 56m).',
  },
  {
    id: 'mro',
    body: 'mars',
    name: 'Mars Reconnaissance Orbiter',
    altitudeKm: 300,
    description: 'Approximate circularized Mars science orbit altitude.',
  },
  {
    id: 'odyssey',
    body: 'mars',
    name: '2001 Mars Odyssey',
    altitudeKm: 400,
    description: 'Sun-synchronous Mars mapping & relay orbit.',
  },
];

export function calculateCircularOrbit(input: OrbitalInput): OrbitalResult {
  const body = input.body ?? 'earth';
  const defaultRadius = body === 'mars' ? MARS_RADIUS_KM : EARTH_RADIUS_KM;
  const defaultMu = body === 'mars' ? MARS_MU_KM3_S2 : EARTH_MU_KM3_S2;
  const secondsPerDay = body === 'mars' ? MARS_SOL_SEC : EARTH_DAY_SEC;

  const bodyRadiusKm = Math.max(1, input.bodyRadiusKm ?? defaultRadius);
  const muKm3S2 = Math.max(1e-6, input.muKm3S2 ?? defaultMu);
  const altitudeKm = Math.max(0, input.altitudeKm);
  const orbitalRadiusKm = bodyRadiusKm + altitudeKm;

  // v = sqrt(mu / r)
  const orbitalVelocityKmS = Math.sqrt(muKm3S2 / orbitalRadiusKm);
  const orbitalVelocityMS = orbitalVelocityKmS * 1000;

  // T = 2 * pi * sqrt(r^3 / mu)
  const orbitalPeriodSec = 2 * Math.PI * Math.sqrt(Math.pow(orbitalRadiusKm, 3) / muKm3S2);
  const orbitalPeriodMin = orbitalPeriodSec / 60;
  const orbitalPeriodHours = orbitalPeriodSec / 3600;
  const orbitsPerDay = secondsPerDay / orbitalPeriodSec;

  return {
    body,
    bodyRadiusKm: round2(bodyRadiusKm),
    muKm3S2: round2(muKm3S2),
    altitudeKm: round2(altitudeKm),
    orbitalRadiusKm: round2(orbitalRadiusKm),
    orbitalVelocityKmS: round3(orbitalVelocityKmS),
    orbitalVelocityMS: Math.round(orbitalVelocityMS),
    orbitalPeriodSec: Math.round(orbitalPeriodSec),
    orbitalPeriodMin: round2(orbitalPeriodMin),
    orbitalPeriodHours: round2(orbitalPeriodHours),
    orbitsPerDay: round2(orbitsPerDay),
  };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function round3(n: number): number {
  return Math.round(n * 1000) / 1000;
}
