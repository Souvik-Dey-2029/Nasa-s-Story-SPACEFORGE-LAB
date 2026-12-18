import React, { useState } from 'react';
import type { EngineeringSystemSpec } from '../types';

export interface PrepCheckItem {
  id: string;
  label: string;
  status: 'PASS' | 'WARNING' | 'PENDING' | 'FAILED';
  detail: string;
  resolution?: string;
  required: boolean;
}

export interface MissionPrepConfig {
  spacecraftName: string;
  historicalContext: string;
  missionType: string;
  environment: string;
  objective: string;
  mainChallenge: string;
  successCriteria: string[];
  systems: EngineeringSystemSpec[];
  checks: PrepCheckItem[];
  renderResourceControls: () => React.ReactNode;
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
  '1. Overview',
  '2. Systems',
  '3. Resources',
  '4. Verification',
  '5. Briefing',
  '6. Authorization',
];

export const MissionPreparationModal: React.FC<MissionPreparationModalProps> = ({
  config,
  onClose,
}) => {
  const [step, setStep] = useState<number>(0);
  const [inspectedIds, setInspectedIds] = useState<string[]>([]);
  const [authorized, setAuthorized] = useState<boolean>(false);

  const requiredChecks = config.checks.filter((c) => c.required);
  const completedRequired = requiredChecks.filter((c) => c.status === 'PASS').length;
  const allRequiredPassed = completedRequired === requiredChecks.length;
  const warnings = config.checks.filter((c) => c.status === 'WARNING');

  const toggleInspect = (id: string) => {
    setInspectedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  return (
    <div className="ml-modal-backdrop" role="dialog" aria-modal="true" aria-label="Mission Preparation Workflow">
      <div className="ml-modal" style={{ maxWidth: 780, maxHeight: '90vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div>
            <span className="ml-label">Mission Preparation Procedure</span>
            <h2 style={{ margin: '4px 0 0', fontSize: 18 }}>{config.spacecraftName}</h2>
          </div>
          <button type="button" className="ml-btn" onClick={onClose}>Close</button>
        </div>

        {/* 6-Step Stepper */}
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

        {/* STEP 1: Mission Overview */}
        {step === 0 && (
          <div style={{ fontSize: 13, lineHeight: 1.6 }}>
            <div className="ml-kv"><span>Mission Type</span><span>{config.missionType}</span></div>
            <div className="ml-kv"><span>Environment</span><span>{config.environment}</span></div>
            <p style={{ marginTop: 10 }}><strong>Historical Context:</strong> {config.historicalContext}</p>
            <p><strong>Primary Objective:</strong> {config.objective}</p>
            <p><strong>Main Engineering Challenge:</strong> {config.mainChallenge}</p>
            <div>
              <strong>Success Criteria:</strong>
              <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
                {config.successCriteria.map((c) => <li key={c}>{c}</li>)}
              </ul>
            </div>
          </div>
        )}

        {/* STEP 2: Engineering System Inspection */}
        {step === 1 && (
          <div>
            <p style={{ fontSize: 12, color: 'var(--ml-muted)', marginTop: 0 }}>
              Click each subsystem to inspect its purpose and operational requirement ({inspectedIds.length}/{config.systems.length} inspected).
            </p>
            <div className="ml-grid-2">
              {config.systems.map((sys) => {
                const isInspected = inspectedIds.includes(sys.id);
                return (
                  <div key={sys.id} className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: 14 }}>{sys.name}</strong>
                      <span className={`ml-badge ${isInspected ? 'ml-badge-ok' : ''}`}>
                        {isInspected ? 'Inspected' : 'Tap to Inspect'}
                      </span>
                    </div>
                    <p style={{ fontSize: 12, color: 'var(--ml-muted)', margin: '6px 0' }}>{sys.whatItDoes}</p>
                    <div style={{ fontSize: 11 }}><strong>Required:</strong> {sys.operationalRequirements.join(', ')}</div>
                    {!isInspected && (
                      <button type="button" className="ml-btn" style={{ marginTop: 8 }} onClick={() => toggleInspect(sys.id)}>
                        Mark Inspected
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
            <p style={{ fontSize: 12, color: 'var(--ml-muted)', marginTop: 0 }}>
              Configure training parameters below. Changes immediately update Step 4 Verification and Step 6 Authorization.
            </p>
            {config.renderResourceControls()}
          </div>
        )}

        {/* STEP 4: System Verification */}
        {step === 3 && (
          <div>
            {config.checks.map((chk) => {
              const badgeClass =
                chk.status === 'PASS'
                  ? 'ml-badge-ok'
                  : chk.status === 'WARNING'
                    ? 'ml-badge-warn'
                    : 'ml-badge-fail';
              return (
                <div key={chk.id} className="ml-card" style={{ background: 'var(--ml-surface-2)', marginBottom: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>{chk.label}</span>
                    <span className={`ml-badge ${badgeClass}`}>{chk.status} ({chk.detail})</span>
                  </div>
                  {chk.status !== 'PASS' && chk.resolution && (
                    <div style={{ fontSize: 12, color: 'var(--ml-amber)', marginTop: 4 }}>
                      Resolution: {chk.resolution}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* STEP 5: Mission Briefing */}
        {step === 4 && (
          <div style={{ fontSize: 13, lineHeight: 1.6 }}>
            <div className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
              <p><strong>Objective:</strong> {config.objective}</p>
              <p><strong>Starting Conditions:</strong> {config.briefing.startingConditions}</p>
              <p><strong>Operational Constraints:</strong> {config.briefing.constraints}</p>
              <p><strong>Expected Challenges:</strong> {config.briefing.expectedChallenges}</p>
              <p style={{ marginBottom: 0 }}><strong>Available Resources:</strong> {config.briefing.availableResources}</p>
            </div>
          </div>
        )}

        {/* STEP 6: Final Mission Authorization */}
        {step === 5 && (
          <div>
            <div className="ml-kv"><span>Required Checks Passed</span><span>{completedRequired} / {requiredChecks.length}</span></div>
            <div className="ml-kv"><span>Non-Critical Warnings</span><span>{warnings.length}</span></div>
            <div className="ml-kv">
              <span>Authorization Status</span>
              <span className={`ml-badge ${allRequiredPassed ? 'ml-badge-ok' : 'ml-badge-fail'}`}>
                {allRequiredPassed ? 'AUTHORIZED FOR TRAINING' : 'HOLD — REQUIRED CHECKS FAILED'}
              </span>
            </div>

            {authorized ? (
              <div className="ml-card" style={{ marginTop: 12, background: 'rgba(34, 197, 94, 0.12)', borderColor: 'var(--ml-green)' }}>
                <strong>Mission Authorized (Phase 4 Gameplay Placeholder):</strong> All preparation checks passed. Interactive Mission Control gameplay will launch here in the next phase.
              </div>
            ) : (
              <button
                type="button"
                className="ml-btn-primary"
                style={{ marginTop: 14, opacity: allRequiredPassed ? 1 : 0.45, cursor: allRequiredPassed ? 'pointer' : 'not-allowed' }}
                disabled={!allRequiredPassed}
                onClick={() => setAuthorized(true)}
              >
                {allRequiredPassed ? 'Authorize & Start Mission' : 'Complete Required Checks in Step 3/4 First'}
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
