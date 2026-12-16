import React, { useMemo, useState } from 'react';
import {
  calculateCircularOrbit,
  ORBITAL_PRESETS,
} from '../../../../packages/spaceforge-core/src/index';

export const OrbitalLabPage: React.FC = () => {
  const [body, setBody] = useState<'earth' | 'mars'>('earth');
  const [altitudeKm, setAltitudeKm] = useState<number>(408);

  const result = useMemo(
    () => calculateCircularOrbit({ body, altitudeKm }),
    [body, altitudeKm]
  );

  const bodyPresets = ORBITAL_PRESETS.filter((p) => p.body === body);

  // Visual radius scaling (non-linear log scale so LEO and GEO are both visible)
  const planetRadiusPx = body === 'earth' ? 58 : 44;
  const maxOrbitPx = 155;
  const normalizedAlt = Math.min(1, Math.log10(1 + altitudeKm) / Math.log10(1 + 40000));
  const orbitRadiusPx = planetRadiusPx + 14 + normalizedAlt * (maxOrbitPx - planetRadiusPx - 14);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <span className="sf-eyebrow">Circular-Orbit Educational Model</span>
        <h1 className="sf-h2" style={{ marginTop: 4 }}>Orbital Mechanics Lab</h1>
      </div>

      <div className="sf-workbench">
        {/* Controls */}
        <section className="sf-surface" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div>
            <span className="sf-eyebrow">Central Body</span>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 8 }}>
              <button
                type="button"
                className={`sf-btn sf-btn-sm ${body === 'earth' ? 'sf-btn-primary' : 'sf-btn-secondary'}`}
                onClick={() => {
                  setBody('earth');
                  setAltitudeKm(408);
                }}
              >
                Earth (R = 6,371 km)
              </button>
              <button
                type="button"
                className={`sf-btn sf-btn-sm ${body === 'mars' ? 'sf-btn-primary' : 'sf-btn-secondary'}`}
                onClick={() => {
                  setBody('mars');
                  setAltitudeKm(300);
                }}
              >
                Mars (R = 3,389.5 km)
              </button>
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600 }}>
              <span>Orbital Altitude (h)</span>
              <span className="sf-mono">{altitudeKm.toLocaleString()} km</span>
            </div>
            <input
              type="range"
              className="sf-range"
              min={150}
              max={body === 'earth' ? 36000 : 20000}
              step={10}
              value={altitudeKm}
              onChange={(e) => setAltitudeKm(Number(e.target.value))}
            />
            <input
              type="number"
              className="sf-input"
              style={{ marginTop: 8 }}
              min={0}
              max={100000}
              value={altitudeKm}
              onChange={(e) => setAltitudeKm(Math.max(0, Number(e.target.value)))}
            />
          </div>

          <div>
            <span className="sf-eyebrow">Verified Presets</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
              {bodyPresets.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  className="sf-surface-soft"
                  style={{
                    padding: '10px 12px',
                    textAlign: 'left',
                    cursor: 'pointer',
                    borderColor: altitudeKm === preset.altitudeKm ? 'var(--sf-primary)' : 'var(--sf-border)',
                  }}
                  onClick={() => setAltitudeKm(preset.altitudeKm)}
                >
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{preset.name}</div>
                  <div className="sf-mono" style={{ fontSize: 11, color: 'var(--sf-primary)' }}>
                    {preset.altitudeKm.toLocaleString()} km
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="sf-surface-soft" style={{ padding: 12, fontSize: 12, color: 'var(--sf-ink-muted)' }}>
            <strong>Model Scope:</strong> Idealized two-body circular orbit (v = √(μ/r), T = 2π√(r³/μ)).
            Does not model atmospheric drag, J2 perturbations, or eccentricity.
          </div>
        </section>

        {/* Visualization & Outputs */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="sf-deep-stage" style={{ padding: 24, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="sf-badge" style={{ background: 'rgba(16,46,56,0.75)', color: '#39C8C0', borderColor: 'rgba(57,200,192,0.35)' }}>
                {body === 'earth' ? 'EARTH ORBIT' : 'MARS ORBIT'} · h = {result.altitudeKm.toLocaleString()} km
              </span>
              <span className="sf-mono" style={{ fontSize: 11, color: '#E8EFEC', opacity: 0.8 }}>
                Visual scale compressed (log)
              </span>
            </div>

            <svg viewBox="0 0 360 360" style={{ width: '100%', maxWidth: 360, height: 340 }} aria-label="Circular orbit diagram">
              <circle
                cx="180"
                cy="180"
                r={orbitRadiusPx}
                fill="none"
                stroke="#39C8C0"
                strokeWidth="1.5"
                strokeDasharray="5 4"
              />
              <circle
                cx="180"
                cy="180"
                r={planetRadiusPx}
                fill={body === 'earth' ? '#1E6B8C' : '#B8543B'}
                stroke="rgba(255,255,255,0.25)"
                strokeWidth="2"
              />
              <circle
                cx={180 + orbitRadiusPx}
                cy="180"
                r="6"
                fill="#E4AD55"
              />
              <text x="180" y="184" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontFamily="Space Grotesk, sans-serif" fontWeight="600">
                {body === 'earth' ? 'EARTH' : 'MARS'}
              </text>
            </svg>
          </div>

          <div className="sf-kpi-row">
            <div className="sf-kpi-card">
              <div className="sf-kpi-label">Orbital Radius (r)</div>
              <div className="sf-kpi-value">{result.orbitalRadiusKm.toLocaleString()} km</div>
            </div>
            <div className="sf-kpi-card">
              <div className="sf-kpi-label">Orbital Velocity (v)</div>
              <div className="sf-kpi-value">{result.orbitalVelocityKmS} km/s</div>
            </div>
            <div className="sf-kpi-card">
              <div className="sf-kpi-label">Orbital Period (T)</div>
              <div className="sf-kpi-value">{result.orbitalPeriodMin} min</div>
            </div>
            <div className="sf-kpi-card">
              <div className="sf-kpi-label">Revolutions / {body === 'earth' ? 'Day' : 'Sol'}</div>
              <div className="sf-kpi-value">{result.orbitsPerDay}</div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
