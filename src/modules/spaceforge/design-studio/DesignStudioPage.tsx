import React, { useMemo, useState } from 'react';
import {
  COMPONENT_CATALOG,
  DEFAULT_ROVER_DESIGN,
  evaluateRoverDesign,
  type ComponentCategory,
  type RoverDesign,
} from '../../../../packages/spaceforge-core/src/index';

const CATEGORIES: { key: ComponentCategory; label: string; field: keyof RoverDesign }[] = [
  { key: 'chassis', label: 'Chassis', field: 'chassisId' },
  { key: 'solar', label: 'Solar Array', field: 'solarId' },
  { key: 'battery', label: 'Battery Pack', field: 'batteryId' },
  { key: 'mobility', label: 'Mobility', field: 'mobilityId' },
  { key: 'payload', label: 'Science Payload', field: 'payloadId' },
  { key: 'comms', label: 'Communications', field: 'commsId' },
];

export const DesignStudioPage: React.FC = () => {
  const [design, setDesign] = useState<RoverDesign>(DEFAULT_ROVER_DESIGN);
  const evaluation = useMemo(() => evaluateRoverDesign(design), [design]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <span className="sf-eyebrow">Subsystem Trade-Offs &amp; Compatibility</span>
        <h1 className="sf-h2" style={{ marginTop: 4 }}>Rover Design Studio</h1>
      </div>

      <div className="sf-workbench">
        <section className="sf-surface" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
              Design Name
            </label>
            <input
              type="text"
              className="sf-input"
              value={design.name}
              onChange={(e) => setDesign((d) => ({ ...d, name: e.target.value }))}
            />
          </div>

          {CATEGORIES.map((cat) => {
            const options = COMPONENT_CATALOG.filter((c) => c.category === cat.key);
            return (
              <div key={cat.key}>
                <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                  {cat.label}
                </label>
                <select
                  className="sf-select"
                  value={design[cat.field]}
                  onChange={(e) => setDesign((d) => ({ ...d, [cat.field]: e.target.value }))}
                >
                  {options.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.name} ({opt.massKg} kg)
                    </option>
                  ))}
                </select>
              </div>
            );
          })}
        </section>

        <section style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="sf-surface" style={{ padding: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <span className="sf-eyebrow">Compatibility Check</span>
              <h2 className="sf-h3" style={{ marginTop: 4 }}>{evaluation.designName}</h2>
            </div>
            <span className={`sf-badge ${evaluation.compatible ? 'sf-badge-success' : 'sf-badge-danger'}`}>
              {evaluation.compatible ? 'COMPATIBLE' : 'COMPATIBILITY WARNING'}
            </span>
          </div>

          <div className="sf-kpi-row">
            <div className="sf-kpi-card">
              <div className="sf-kpi-label">Total Mass</div>
              <div className="sf-kpi-value">{evaluation.totalMassKg} kg</div>
            </div>
            <div className="sf-kpi-card">
              <div className="sf-kpi-label">Peak Power Draw</div>
              <div className="sf-kpi-value">{evaluation.peakPowerDrawW} W</div>
            </div>
            <div className="sf-kpi-card">
              <div className="sf-kpi-label">Solar Rated</div>
              <div className="sf-kpi-value">{evaluation.solarRatedW} W</div>
            </div>
            <div className="sf-kpi-card">
              <div className="sf-kpi-label">Battery Capacity</div>
              <div className="sf-kpi-value">{evaluation.batteryCapacityWh} Wh</div>
            </div>
          </div>

          {evaluation.warnings.length > 0 && (
            <div className="sf-surface" style={{ padding: 18, borderColor: 'var(--sf-warning)' }}>
              <span className="sf-eyebrow" style={{ color: 'var(--sf-warning)' }}>Compatibility Notes</span>
              <ul style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: 13 }}>
                {evaluation.warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="sf-surface" style={{ padding: 20 }}>
            <span className="sf-eyebrow">Selected Subsystems (Educational Assumptions)</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
              {evaluation.components.map((c) => (
                <div
                  key={c.id}
                  className="sf-surface-soft"
                  style={{ padding: '10px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{c.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--sf-ink-muted)' }}>{c.sourceNote}</div>
                  </div>
                  <div className="sf-mono" style={{ fontSize: 12, fontWeight: 600 }}>
                    {c.massKg} kg · {c.powerW < 0 ? `+${Math.abs(c.powerW)} W gen` : `${c.powerW} W`}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
