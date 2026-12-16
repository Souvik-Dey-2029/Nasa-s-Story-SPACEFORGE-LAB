import React, { useState } from 'react';
import type { ExperimentRecord } from '../../../../packages/spaceforge-core/src/index';
import { exportExperimentJson } from '../data/storage';

interface ExperimentsPageProps {
  experiments: ExperimentRecord[];
  onDelete: (id: string) => void;
  onOpenWorkshop: () => void;
}

export const ExperimentsPage: React.FC<ExperimentsPageProps> = ({
  experiments,
  onDelete,
  onOpenWorkshop,
}) => {
  const [selected, setSelected] = useState<ExperimentRecord | null>(null);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <span className="sf-eyebrow">Local-First Experiment Library</span>
          <h1 className="sf-h2" style={{ marginTop: 4 }}>MY WORK</h1>
          <p className="sf-lead" style={{ fontSize: 14, marginTop: 4 }}>
            Your saved experiments, rover configurations, and reproducible engineering reports.
          </p>
        </div>
        <button type="button" className="sf-btn sf-btn-primary sf-btn-sm" onClick={onOpenWorkshop}>
          New Experiment
        </button>
      </div>

      {experiments.length === 0 ? (
        <div className="sf-surface" style={{ padding: 48, textAlign: 'center' }}>
          <h2 className="sf-h3">No Saved Experiments</h2>
          <p style={{ margin: '8px auto 18px', maxWidth: 460, fontSize: 14, color: 'var(--sf-ink-muted)' }}>
            Run a rover power simulation in the Engineering Workshop and save it to build your
            personal experiment library.
          </p>
          <button type="button" className="sf-btn sf-btn-primary" onClick={onOpenWorkshop}>
            Open Engineering Workshop
          </button>
        </div>
      ) : (
        <div className="sf-grid-3">
          {experiments.map((exp) => (
            <article key={exp.id} className="sf-surface" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <div>
                  <div className="sf-mono" style={{ fontSize: 11, color: 'var(--sf-ink-muted)' }}>
                    {new Date(exp.createdAt).toLocaleDateString()}
                  </div>
                  <h2 className="sf-h3" style={{ marginTop: 2 }}>{exp.title}</h2>
                </div>
                <span className={`sf-badge ${exp.result.viable ? 'sf-badge-success' : 'sf-badge-danger'}`}>
                  {exp.result.viable ? 'Viable' : 'Depleted'}
                </span>
              </div>

              <div className="sf-surface-soft" style={{ padding: 10, fontSize: 12 }}>
                <div className="sf-mono">Solar: {exp.config.solarPanelRatedW} W · Sun: {exp.config.effectiveSunlightHours} h</div>
                <div className="sf-mono">Net: {exp.result.netDailyEnergyWh} Wh/day · Final SOC: {exp.result.finalSocPct}%</div>
              </div>

              <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
                <button
                  type="button"
                  className="sf-btn sf-btn-secondary sf-btn-sm"
                  onClick={() => setSelected(exp)}
                >
                  View Report
                </button>
                <button
                  type="button"
                  className="sf-btn sf-btn-ghost sf-btn-sm"
                  onClick={() => exportExperimentJson(exp)}
                >
                  Export JSON
                </button>
                <button
                  type="button"
                  className="sf-btn sf-btn-ghost sf-btn-sm"
                  style={{ color: 'var(--sf-danger)' }}
                  onClick={() => {
                    if (selected?.id === exp.id) setSelected(null);
                    onDelete(exp.id);
                  }}
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {selected && (
        <section className="sf-surface" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <span className="sf-eyebrow">Engineering Report</span>
              <h2 className="sf-h2" style={{ marginTop: 4 }}>{selected.title}</h2>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="sf-btn sf-btn-secondary sf-btn-sm" onClick={() => window.print()}>
                Print / Save PDF
              </button>
              <button type="button" className="sf-btn sf-btn-ghost sf-btn-sm" onClick={() => setSelected(null)}>
                Close Report
              </button>
            </div>
          </div>

          <div className="sf-kpi-row">
            <div className="sf-kpi-card">
              <div className="sf-kpi-label">Daily Generation</div>
              <div className="sf-kpi-value">{selected.result.dailyGenerationWh} Wh</div>
            </div>
            <div className="sf-kpi-card">
              <div className="sf-kpi-label">Daily Consumption</div>
              <div className="sf-kpi-value">{selected.result.dailyConsumptionWh} Wh</div>
            </div>
            <div className="sf-kpi-card">
              <div className="sf-kpi-label">Endurance</div>
              <div className="sf-kpi-value">{selected.result.estimatedEnduranceDays} days</div>
            </div>
            <div className="sf-kpi-card">
              <div className="sf-kpi-label">Final SOC</div>
              <div className="sf-kpi-value">{selected.result.finalSocPct}%</div>
            </div>
          </div>

          {selected.notes && (
            <div className="sf-surface-soft" style={{ padding: 14, fontSize: 13 }}>
              <strong>Simulation Analysis:</strong> {selected.notes}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
