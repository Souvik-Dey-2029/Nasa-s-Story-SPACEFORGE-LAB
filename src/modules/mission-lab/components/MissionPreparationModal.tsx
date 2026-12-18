import React, { useState } from 'react';
import type { EngineeringSystemSpec } from '../types';
import { RadialGauge } from './AerospaceVisuals';

export interface PrepCheckItem {
  id: string;
  label: string;
  subsystem?: string;
  status: 'PASS' | 'WARNING' | 'PENDING' | 'FAILED';
  detail: string;
  whyItMatters?: string;
  resolution?: string;
  required: boolean;
}

export interface MissionStageItem {
  stage: string;
  title: string;
  task: string;
  constraint: string;
  decisionPoint: string;
}

export interface MissionPrepConfig {
  spacecraftName: string;
  historicalContext: string;
  missionType: string;
  environment: string;
  objective: string;
  mainChallenge: string;
  successCriteria: string[];
  secondaryObjectives?: string[];
  systems: EngineeringSystemSpec[];
  checks: PrepCheckItem[];
  missionPlan?: MissionStageItem[];
  renderResourceControls: () => React.ReactNode;
  onLaunchMission?: () => void;
  briefing: {
    startingConditions: string;
    constraints: string;
    expectedChallenges: string;
    availableResources: string;
  };
}

interface MissionPreparationModalProps {
  config: MissionPrepConfig;
  onClose: () => void;
}

const STEP_LABELS = [
  '1. Briefing',
  '2. Inspection',
  '3. Resources',
  '4. Mission Plan',
  '5. Verification',
  '6. Authorization',
];

export const MissionPreparationModal: React.FC<MissionPreparationModalProps> = ({
  config,
  onClose,
}) => {
  const [step, setStep] = useState<number>(0);
  const [inspectedIds, setInspectedIds] = useState<string[]>([]);
  const [authorized, setAuthorized] = useState<boolean>(false);

  const allSystemsInspected = inspectedIds.length === config.systems.length;

  const combinedChecks: PrepCheckItem[] = [
    ...config.checks,
    {
      id: 'sys-inspection',
      label: `Subsystem Inspection (${inspectedIds.length}/${config.systems.length})`,
      subsystem: 'All Relevant Subsystems',
      status: allSystemsInspected ? 'PASS' : 'PENDING',
      detail: `${inspectedIds.length}/${config.systems.length} inspected`,
      whyItMatters: 'Operators must review subsystem limits and failure modes prior to mission start.',
      resolution: 'Inspect all remaining subsystem cards in Step 2 (Inspection).',
      required: true,
    },
  ];

  const requiredChecks = combinedChecks.filter((c) => c.required);
  const completedRequired = requiredChecks.filter((c) => c.status === 'PASS').length;
  const allRequiredPassed = completedRequired === requiredChecks.length;
  const warnings = combinedChecks.filter((c) => c.status === 'WARNING');
  const failures = combinedChecks.filter((c) => c.status === 'FAILED');
  const pending = combinedChecks.filter((c) => c.status === 'PENDING');
  const readinessPct = Math.round(
    (combinedChecks.filter((c) => c.status === 'PASS').length / Math.max(1, combinedChecks.length)) * 100,
  );

  const toggleInspect = (id: string) => {
    setInspectedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  return (
    <div className="ml-modal-backdrop" role="dialog" aria-modal="true" aria-label="Pre-Mission Preparation System">
      <div className="ml-modal" style={{ maxWidth: 860, maxHeight: '92vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div>
            <span className="ml-label">Pre-Mission Preparation System</span>
            <h2 style={{ margin: '4px 0 0', fontSize: 19 }}>{config.spacecraftName}</h2>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className={`ml-badge ${allRequiredPassed ? 'ml-badge-ok' : 'ml-badge-warn'}`}>
              Readiness: {readinessPct}%
            </span>
            <button type="button" className="ml-btn" onClick={onClose}>Close</button>
          </div>
        </div>

        {/* Visual 6-Step Stepper */}
        <div className="ml-stepper">
          {STEP_LABELS.map((label, idx) => (
            <button
              key={label}
              type="button"
              className={`ml-step-pill ${step === idx ? 'is-active' : ''}`}
              onClick={() => setStep(idx)}
            >
              {label}
            </button>
          ))}
        </div>

        {/* STEP 1: Mission Introduction & Visual Briefing */}
        {step === 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="ml-grid-2">
              <div className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
                <span className="ml-badge">Verified Historical Background</span>
                <div className="ml-kv" style={{ marginTop: 8 }}><span>Mission Type</span><span>{config.missionType}</span></div>
                <div className="ml-kv"><span>Environment</span><span>{config.environment}</span></div>
                <p style={{ fontSize: 12, color: 'var(--ml-muted)', lineHeight: 1.5, margin: '8px 0 0' }}>
                  {config.historicalContext}
                </p>
              </div>

              <div className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
                <span className="ml-badge ml-badge-warn">Educational Training Scenario</span>
                <p style={{ fontSize: 12, lineHeight: 1.5, margin: '8px 0 6px' }}>
                  <strong>Objective:</strong> {config.objective}
                </p>
                <p style={{ fontSize: 12, lineHeight: 1.5, margin: 0, color: 'var(--ml-muted)' }}>
                  <strong>Main Challenge:</strong> {config.mainChallenge}
                </p>
              </div>
            </div>

            <div className="ml-grid-2">
              <div className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
                <span className="ml-label">Starting Conditions & Resources</span>
                <div className="ml-kv" style={{ marginTop: 6 }}><span>Starting</span><span>{config.briefing.startingConditions}</span></div>
                <div className="ml-kv" style={{ borderBottom: 'none' }}><span>Resources</span><span>{config.briefing.availableResources}</span></div>
              </div>
              <div className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
                <span className="ml-label">Constraints & Challenges</span>
                <div className="ml-kv" style={{ marginTop: 6 }}><span>Constraints</span><span>{config.briefing.constraints}</span></div>
                <div className="ml-kv" style={{ borderBottom: 'none' }}><span>Challenges</span><span>{config.briefing.expectedChallenges}</span></div>
              </div>
            </div>

            <div className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
              <span className="ml-label">Mission Success Criteria</span>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                {config.successCriteria.map((c) => (
                  <span key={c} className="ml-badge ml-badge-ok">{c}</span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Engineering System Inspection */}
        {step === 1 && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <span style={{ fontSize: 12, color: 'var(--ml-muted)' }}>
                Inspect every subsystem to verify its requirements and failure consequences before authorization.
              </span>
              <span className={`ml-badge ${allSystemsInspected ? 'ml-badge-ok' : 'ml-badge-warn'}`}>
                {inspectedIds.length}/{config.systems.length} Inspected
              </span>
            </div>
            <div className="ml-grid-2">
              {config.systems.map((sys) => {
                const isInspected = inspectedIds.includes(sys.id);
                return (
                  <div
                    key={sys.id}
                    className="ml-card"
                    style={{
                      background: 'var(--ml-surface-2)',
                      borderColor: isInspected ? 'var(--ml-green)' : undefined,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <div>
                        <span className="ml-badge">{sys.category}</span>
                        <h3 style={{ margin: '6px 0 0', fontSize: 14 }}>{sys.name}</h3>
                      </div>
                      <span className={`ml-badge ${isInspected ? 'ml-badge-ok' : 'ml-badge-warn'}`}>
                        {isInspected ? 'INSPECTED' : 'PENDING'}
                      </span>
                    </div>
                    <p style={{ fontSize: 12, color: 'var(--ml-muted)', margin: '6px 0' }}>{sys.whatItDoes}</p>
                    <div style={{ fontSize: 11, marginBottom: 4 }}>
                      <strong>Why it matters:</strong> {sys.whyNeeded}
                    </div>
                    <div style={{ fontSize: 11, marginBottom: 4 }}>
                      <strong>Required:</strong> {sys.operationalRequirements.join(', ')}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--ml-amber)', marginBottom: 8 }}>
                      <strong>If unavailable:</strong> {sys.failureModes.join(' ')}
                    </div>
                    {!isInspected && (
                      <button type="button" className="ml-btn is-active" onClick={() => toggleInspect(sys.id)}>
                        Complete Inspection
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 3: Resource Configuration */}
        {step === 2 && (
          <div>
            <div className="ml-card" style={{ background: 'var(--ml-surface-2)', marginBottom: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 12, color: 'var(--ml-muted)' }}>
                Adjust educational training parameters. Changes immediately update Verification and Authorization.
              </span>
              <span className={`ml-badge ${allRequiredPassed ? 'ml-badge-ok' : 'ml-badge-warn'}`}>
                Readiness: {readinessPct}%
              </span>
            </div>
            {config.renderResourceControls()}
          </div>
        )}

        {/* STEP 4: Mission Planning Sequence */}
        {step === 3 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="ml-grid-2">
              <div className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
                <span className="ml-label">Primary Objectives</span>
                <ul style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: 12, lineHeight: 1.6 }}>
                  {config.successCriteria.map((c) => <li key={c}>{c}</li>)}
                </ul>
              </div>
              <div className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
                <span className="ml-label">Secondary Objectives</span>
                <ul style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: 12, lineHeight: 1.6, color: 'var(--ml-muted)' }}>
                  {(config.secondaryObjectives ?? ['Document engineering trade-offs', 'Preserve safety margins']).map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
              <span className="ml-label">Mission Sequence & Decision Points</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 10 }}>
                {(config.missionPlan ?? []).map((st) => (
                  <div key={st.stage} className="ml-card" style={{ padding: 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                      <strong style={{ fontSize: 13 }}>{st.stage}: {st.title}</strong>
                      <span className="ml-badge">{st.constraint}</span>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--ml-muted)', marginTop: 4 }}>{st.task}</div>
                    <div style={{ fontSize: 11, color: 'var(--ml-cyan)', marginTop: 4 }}>
                      <strong>Decision Point:</strong> {st.decisionPoint}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 5: System Verification */}
        {step === 4 && (
          <div>
            {combinedChecks.map((chk) => {
              const badgeClass =
                chk.status === 'PASS'
                  ? 'ml-badge-ok'
                  : chk.status === 'WARNING'
                    ? 'ml-badge-warn'
                    : 'ml-badge-fail';
              return (
                <div key={chk.id} className="ml-card" style={{ background: 'var(--ml-surface-2)', marginBottom: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <div>
                      <span style={{ fontSize: 13, fontWeight: 600 }}>{chk.label}</span>
                      {chk.subsystem && (
                        <span className="ml-badge" style={{ marginLeft: 8 }}>{chk.subsystem}</span>
                      )}
                    </div>
                    <span className={`ml-badge ${badgeClass}`}>
                      {chk.status} ({chk.detail})
                    </span>
                  </div>
                  {chk.whyItMatters && (
                    <div style={{ fontSize: 11, color: 'var(--ml-muted)', marginTop: 4 }}>
                      <strong>Why it matters:</strong> {chk.whyItMatters}
                    </div>
                  )}
                  {chk.status !== 'PASS' && chk.resolution && (
                    <div style={{ fontSize: 12, color: 'var(--ml-amber)', marginTop: 4 }}>
                      <strong>Resolution:</strong> {chk.resolution}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* STEP 6: Final Mission Authorization */}
        {step === 5 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="ml-readiness-hero">
              <RadialGauge
                value={readinessPct}
                max={100}
                label={allRequiredPassed ? 'Authorized' : 'Hold'}
                sublabel={`${completedRequired}/${requiredChecks.length} Mandatory`}
                size={144}
                color={allRequiredPassed ? '#22c55e' : '#ef4444'}
              />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div className="ml-stat-strip">
                  <div className="ml-card" style={{ background: 'var(--ml-surface-2)', padding: 10 }}>
                    <div className="ml-label">Completed</div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--ml-green)' }}>{completedRequired}</div>
                  </div>
                  <div className="ml-card" style={{ background: 'var(--ml-surface-2)', padding: 10 }}>
                    <div className="ml-label">Pending</div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--ml-amber)' }}>{pending.length}</div>
                  </div>
                  <div className="ml-card" style={{ background: 'var(--ml-surface-2)', padding: 10 }}>
                    <div className="ml-label">Failures</div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: failures.length ? 'var(--ml-red)' : 'var(--ml-muted)' }}>{failures.length}</div>
                  </div>
                  <div className="ml-card" style={{ background: 'var(--ml-surface-2)', padding: 10 }}>
                    <div className="ml-label">Warnings</div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: warnings.length ? 'var(--ml-amber)' : 'var(--ml-muted)' }}>{warnings.length}</div>
                  </div>
                </div>
                <div className="ml-kv"><span>Resource Summary</span><span>{config.briefing.startingConditions}</span></div>
                <div className="ml-kv" style={{ borderBottom: 'none' }}><span>Primary Objective</span><span>{config.objective}</span></div>
              </div>
            </div>

            {authorized ? (
              <div className="ml-card" style={{ background: 'rgba(34, 197, 94, 0.12)', borderColor: 'var(--ml-green)' }}>
                <strong>Mission Authorized:</strong> All mandatory pre-mission checks and inspections are satisfied.
                {config.onLaunchMission && (
                  <button
                    type="button"
                    className="ml-btn-primary"
                    style={{ marginTop: 10 }}
                    onClick={config.onLaunchMission}
                  >
                    Enter Mission Control
                  </button>
                )}
              </div>
            ) : (
              <button
                type="button"
                className="ml-btn-primary"
                style={{ opacity: allRequiredPassed ? 1 : 0.45, cursor: allRequiredPassed ? 'pointer' : 'not-allowed' }}
                disabled={!allRequiredPassed}
                onClick={() => {
                  setAuthorized(true);
                  config.onLaunchMission?.();
                }}
              >
                {allRequiredPassed
                  ? 'Authorize & Start Mission'
                  : 'Resolve Mandatory Checks & Inspections Before Authorization'}
              </button>
            )}
          </div>
        )}

        {/* Footer Navigation */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16, paddingTop: 12, borderTop: '1px solid var(--ml-border)' }}>
          <button type="button" className="ml-btn" disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>
            Previous
          </button>
          <button type="button" className="ml-btn is-active" disabled={step === 5} onClick={() => setStep((s) => Math.min(5, s + 1))}>
            Next Step
          </button>
        </div>
      </div>
    </div>
  );
};
