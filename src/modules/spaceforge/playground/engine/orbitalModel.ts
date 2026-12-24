import { CELESTIAL_BODIES } from '../data/physicalConstants';

export interface OrbitalSimInput {
  centralBody: 'earth' | 'moon' | 'mars';
  /** Altitude above mean equatorial radius (km) */
  altitudeKm: number;
  /** Optional initial tangential velocity (km/s). If omitted, circular velocity is used. */
  initialVelocityKmS?: number;
  /** Orbital inclination (degrees, 0..180) */
  inclinationDeg: number;
  /** Target eccentricity (0..0.99) when using circular/elliptical preset */
  eccentricity: number;
  /** Spacecraft mass (kg) */
  spacecraftMassKg: number;
  /** Optional impulsive prograde/retrograde manoeuvre Δv (m/s) */
  manoeuvreDeltaVMS?: number;
}

export type OrbitClassification =
  | 'Circular'
  | 'Elliptical (Bound)'
  | 'Hyperbolic / Escape'
  | 'Suborbital / Collision-Prone';

export interface OrbitalSimResult {
  centralBody: 'earth' | 'moon' | 'mars';
  radiusKm: number;
  circularVelocityKmS: number;
  actualVelocityKmS: number;
  escapeVelocityKmS: number;
  orbitalPeriodMin: number;
  specificEnergyMJkg: number;
  semiMajorAxisKm: number;
  eccentricity: number;
  apoapsisAltKm: number;
  periapsisAltKm: number;
  classification: OrbitClassification;
  warnings: string[];
  modelLimitations: string;
}

/**
 * Two-body Keplerian orbital mechanics model (SI internally).
 * Reference architecture: NASA General Mission Analysis Tool (GMAT) concepts.
 */
export function runOrbitalSimulation(input: OrbitalSimInput): OrbitalSimResult {
  const body = CELESTIAL_BODIES[input.centralBody];
  const mu = body.muM3S2;
  const R = body.radiusM;

  const altM = Math.max(10, input.altitudeKm) * 1000;
  const r = R + altM;

  const vCirc = Math.sqrt(mu / r);
  const vEsc = Math.sqrt((2 * mu) / r);

  const baseV =
    input.initialVelocityKmS !== undefined && Number.isFinite(input.initialVelocityKmS)
      ? Math.max(0.1, input.initialVelocityKmS) * 1000
      : vCirc;

  const dv = Number.isFinite(input.manoeuvreDeltaVMS) ? (input.manoeuvreDeltaVMS ?? 0) : 0;
  const v = Math.max(0.1, baseV + dv);

  // Specific orbital energy: epsilon = v^2 / 2 - mu / r
  const epsilon = (v * v) / 2 - mu / r;
  const warnings: string[] = [];

  let classification: OrbitClassification = 'Circular';
  let a = r;
  let e = Math.max(0, Math.min(0.99, input.eccentricity));
  let periodSec = 2 * Math.PI * Math.sqrt(Math.pow(r, 3) / mu);
  let apoapsisM = r;
  let periapsisM = r;

  if (epsilon >= 0) {
    classification = 'Hyperbolic / Escape';
    a = -mu / (2 * epsilon);
    e = Math.max(1.0, 1 + (r * v * v) / mu - 1);
    periodSec = Infinity;
    periapsisM = r;
    apoapsisM = Infinity;
    warnings.push(
      `Velocity (${(v / 1000).toFixed(2)} km/s) meets or exceeds escape velocity (${(vEsc / 1000).toFixed(2)} km/s). Spacecraft will escape ${body.name}.`
    );
  } else {
    // Bound orbit: a = -mu / (2 * epsilon)
    a = -mu / (2 * epsilon);
    // If user didn't override velocity, respect requested eccentricity; otherwise compute from vis-viva at periapsis/apoapsis
    if (input.initialVelocityKmS !== undefined || dv !== 0) {
      // Assume manoeuvre/initial velocity is at radius r (apsis)
      e = Math.abs(1 - r / a);
      if (r <= a) {
        periapsisM = r;
        apoapsisM = a * (1 + e);
      } else {
        apoapsisM = r;
        periapsisM = a * (1 - e);
      }
    } else {
      periapsisM = a * (1 - e);
      apoapsisM = a * (1 + e);
    }

    periodSec = 2 * Math.PI * Math.sqrt(Math.pow(a, 3) / mu);

    if (periapsisM <= R) {
      classification = 'Suborbital / Collision-Prone';
      warnings.push(
        `Periapsis altitude (${((periapsisM - R) / 1000).toFixed(1)} km) intersects ${body.name} surface/atmosphere. Collision-prone trajectory.`
      );
    } else if (e < 0.01) {
      classification = 'Circular';
    } else {
      classification = 'Elliptical (Bound)';
    }
  }

  return {
    centralBody: input.centralBody,
    radiusKm: Number((r / 1000).toFixed(2)),
    circularVelocityKmS: Number((vCirc / 1000).toFixed(3)),
    actualVelocityKmS: Number((v / 1000).toFixed(3)),
    escapeVelocityKmS: Number((vEsc / 1000).toFixed(3)),
    orbitalPeriodMin: Number.isFinite(periodSec) ? Number((periodSec / 60).toFixed(2)) : Infinity,
    specificEnergyMJkg: Number((epsilon / 1e6).toFixed(3)),
    semiMajorAxisKm: Number((a / 1000).toFixed(2)),
    eccentricity: Number(e.toFixed(4)),
    apoapsisAltKm: Number.isFinite(apoapsisM) ? Number(((apoapsisM - R) / 1000).toFixed(2)) : Infinity,
    periapsisAltKm: Number(((periapsisM - R) / 1000).toFixed(2)),
    classification,
    warnings,
    modelLimitations:
      'Simplified two-body Keplerian model. Omits J2 oblateness, atmospheric drag, solar radiation pressure, and third-body perturbations (full mission analysis requires tools like NASA GMAT).',
  };
}
