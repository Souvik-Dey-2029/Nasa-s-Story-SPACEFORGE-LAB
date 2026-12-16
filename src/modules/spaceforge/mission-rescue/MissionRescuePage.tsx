import React, { useMemo, useState } from 'react';
import {
  evaluateRescueScenario,
  RESCUE_SCENARIOS,
  type RescueDecision,
  type RescueScenario,
} from '../../../../packages/spaceforge-core/src/index';
import { SocChart } from '../components/SocChart';

export const MissionRescuePage: React.FC = () => {
  const [scenario, setScenario] = useState<RescueScenario>(RESCUE_SCENARIOS[0]);
  const [decision, setDecision] = useState<RescueDecision>(RESCUE_SCENARIOS[0].recommendedDecision);

  const handleSelectScenario = (next: RescueScenario) => {
    setScenario(next);
    setDecision(next.recommendedDecision);
  };

  const outcome = useMemo(
    () => evaluateRescueScenario(scenario, scenario.defaultFailure, decision),
    [scenario, decision]
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <span className="sf-eyebrow">Deterministic Engineering Scenarios</span>
        <h1 className="sf-h2" style={{ marginTop: 4 }}>Mission Rescue Challenges</h1>
      </div>

      {/* Scenario Selector */}
      <div className="sf-grid-3">
        {RESCUE_SCENARIOS.map((s) => {
          const active = s.id === scenario.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => handleSelectScenario(s)}
              className="sf-surface"
              style={{
                padding: 18,
                textAlign: 'left',
                cursor: 'pointer',
                borderColor: active ? 'var(--sf-primary)' : 'var(--sf-border)',
                background: active ? 'rgba(22, 123, 128, 0.08)' : 'var(--sf-surface)',
              }}
            >
              <div className="sf-mono" style={{ fontSize: 11, color: 'var(--sf-primary)', fontWeight: 600 }}>
                {s.subtitle}
              </div>
              <div style={{ fontWeight: 600, fontSize: 15, marginTop: 4, color: 'var(--sf-ink)' }}>
                {s.title}
              </div>
            </button>
          );
        })}
      </div>

      <div className="sf-workbench">
        {/* Briefing & Decision Controls */}
        <section className="sf-surface" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <span className="sf-eyebrow">Challenge Briefing</span>
            <h2 className="sf-h3" style={{ marginTop: 4 }}>{scenario.title}</h2>
            <p style={{ margin: '8px 0 0', fontSize: 14, color: 'var(--sf-ink-muted)' }}>{scenario.briefing}</p>
          </div>

          <div className="sf-surface-soft" style={{ padding: 14 }}>
            <div className="sf-eyebrow">Objective</div>
            <p style={{ margin: '4px 0 0', fontSize: 13 }}>{scenario.missionObjective}</p>
          </div>

          <div>
            <div className="sf-eyebrow" style={{ marginBottom: 6 }}>Constraints</div>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: 'var(--sf-ink-muted)' }}>
              {scenario.constraints.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </div>

          <div style={{ paddingTop: 12, borderTop: '1px solid var(--sf-border)', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <span className="sf-eyebrow">Your Engineering Decision</span>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600 }}>
                <span>Drive Hours / Sol</span>
                <span className="sf-mono">{decision.driveHoursPerDay} h</span>
              </div>
              <input
                type="range"
                className="sf-range"
                min={0}
                max={6}
                step={0.25}
                value={decision.driveHoursPerDay}
                onChange={(e) => setDecision((d) => ({ ...d, driveHoursPerDay: Number(e.target.value) }))}
              />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600 }}>
                <span>Science Hours / Sol</span>
                <span className="sf-mono">{decision.scienceHoursPerDay} h</span>
              </div>
              <input
                type="range"
                className="sf-range"
                min={0}
                max={8}
                step={0.25}
                value={decision.scienceHoursPerDay}
                onChange={(e) => setDecision((d) => ({ ...d, scienceHoursPerDay: Number(e.target.value) }))}
              />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600 }}>
                <span>Comms Hours / Sol</span>
                <span className="sf-mono">{decision.commsHoursPerDay} h</span>
              </div>
              <input
                type="range"
                className="sf-range"
                min={0.25}
                max={4}
                step={0.25}
                value={decision.commsHoursPerDay}
                onChange={(e) => setDecision((d) => ({ ...d, commsHoursPerDay: Number(e.target.value) }))}
              />
            </div>
          </div>
        </section>

        {/* Outcome & Timeline */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="sf-surface" style={{ padding: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
            <div>
              <span className="sf-eyebrow">Challenge Outcome</span>
              <h3 className="sf-h3" style={{ marginTop: 4 }}>
                {outcome.objectiveCompleted ? 'Objective Satisfied' : 'Constraint Violated'}
              </h3>
            </div>
            <span className={`sf-badge ${outcome.objectiveCompleted ? 'sf-badge-success' : 'sf-badge-danger'}`}>
              {outcome.objectiveCompleted ? 'MISSION RESCUED' : 'FAILED'}
            </span>
          </div>

          <div className="sf-kpi-row">
            <div className="sf-kpi-card">
              <div className="sf-kpi-label">Reserves Maintained</div>
              <div className="sf-kpi-value">{outcome.reservesMaintained ? 'Yes' : 'No'}</div>
            </div>
            <div className="sf-kpi-card">
              <div className="sf-kpi-label">Subsystems Operational</div>
              <div className="sf-kpi-value">{outcome.criticalSubsystemsOperational ? 'Yes' : 'No'}</div>
            </div>
            <div className="sf-kpi-card">
              <div className="sf-kpi-label">Endurance Achieved</div>
              <div className="sf-kpi-value">{outcome.daysAchieved} / {scenario.targetDays} sols</div>
            </div>
            <div className="sf-kpi-card">
              <div className="sf-kpi-label">Final SOC</div>
              <div className="sf-kpi-value">{outcome.simulation.finalSocPct}%</div>
            </div>
          </div>

          <div className="sf-surface" style={{ padding: 20 }}>
            <h3 className="sf-h3" style={{ marginBottom: 12 }}>Battery SOC Timeline</h3>
            <SocChart timeline={outcome.simulation.timeline} minReservePct={scenario.baseConfig.minReservePct} />
          </div>

          <div className="sf-surface" style={{ padding: 20 }}>
            <span className="sf-eyebrow">Engineering Debrief</span>
            <ul style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: 14, color: 'var(--sf-ink-muted)' }}>
              {outcome.consequences.map((c: string, i: number) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
};
