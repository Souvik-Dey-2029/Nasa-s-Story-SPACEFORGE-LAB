/**
 * Verified physical constants for SPACEFORGE Engineering Playground 2.0.
 * All internal calculations use SI units (m, kg, s, W, J, K).
 * Sources: NASA/JPL Solar System Dynamics, IAU, NIST.
 */

export interface CelestialBodyConstants {
  id: 'earth' | 'moon' | 'mars';
  name: string;
  /** Standard gravitational parameter μ = GM (m^3 / s^2) */
  muM3S2: number;
  /** Mean equatorial radius (m) */
  radiusM: number;
  /** Surface gravity (m / s^2) */
  surfaceGravityMS2: number;
  /** Mean solar irradiance at 1 AU / orbit (W / m^2) */
  solarIrradianceWM2: number;
  /** Approximate synodic/solar day length (hours) */
  solarDayHours: number;
  source: string;
}

export const STANDARD_GRAVITY_MS2 = 9.80665; // NIST / CGPM exact

export const CELESTIAL_BODIES: Record<'earth' | 'moon' | 'mars', CelestialBodyConstants> = {
  earth: {
    id: 'earth',
    name: 'Earth',
    muM3S2: 3.986004418e14,
    radiusM: 6_378_137,
    surfaceGravityMS2: 9.80665,
    solarIrradianceWM2: 1361,
    solarDayHours: 24.0,
    source: 'NASA/JPL & WGS84',
  },
  moon: {
    id: 'moon',
    name: 'Moon',
    muM3S2: 4.9048695e12,
    radiusM: 1_737_400,
    surfaceGravityMS2: 1.62,
    solarIrradianceWM2: 1361,
    solarDayHours: 708.73,
    source: 'NASA Moon Fact Sheet',
  },
  mars: {
    id: 'mars',
    name: 'Mars',
    muM3S2: 4.282837e13,
    radiusM: 3_396_200,
    surfaceGravityMS2: 3.72076,
    solarIrradianceWM2: 589,
    solarDayHours: 24.6597,
    source: 'NASA Mars Fact Sheet / JPL',
  },
};

export const ENGINE_VERSION = '2.0.0';
