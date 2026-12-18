import React, { useState } from 'react';
import { OPPORTUNITY_SYSTEMS } from '../../data/opportunityData';
import { RadialGauge } from '../../components/AerospaceVisuals';
import { HISTORICAL_CASE_STUDIES } from './opportunityMissionEngine';
import type {
  FailureRecord,
  MissionAttemptSummary,
  MissionEventItem,
  RedesignParams,
  ReplaySnapshot,
  ScoreBreakdown,
} from './opportunityMissionTypes';

/* 1. CINEMATIC BRIEFING OVERLAY */
export const MissionBriefingOverlay: React.FC<{
  solarIrradiance: number;
  batterySoc: number;
  onDeploy: () => void;
  onExit: () => void;
}> = ({ solarIrradiance, batterySoc, onDeploy, onExit }) => (
  <div className="ml-modal-backdrop" style={{ zIndex: 2200 }}>
    <div className="ml-modal" style={{ maxWidth: 700, borderColor: 'rgba(56, 189, 248, 0.5)' }}>
      <span className="ml-badge">MARS SURFACE DEPLOYMENT • EDUCATIONAL SIMULATION</span>
      <h1 style={{ margin: '10px 0 4px', fontSize: 24, letterSpacing: '0.03em' }}>
        THE SEARCH FOR ANCIENT WATER
      </h1>
      <p style={{ margin: '0 0 14px', fontSize: 13, color: 'var(--ml-muted)' }}>
        Opportunity Rover (MER-B) • Meridiani Planum, Mars • Robotic Surface Exploration
      </p>

      <div className="ml-grid-2">
        <div className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
          <span className="ml-label">Verified Historical Context</span>
          <p style={{ fontSize: 12, color: 'var(--ml-muted)', lineHeight: 1.5, marginTop: 6 }}>
            NASA’s Opportunity rover landed at Meridiani Planum in January 2004 to search for mineralogical clues of past water activity, operating for 5,111 sols.
          </p>
        </div>
        <div className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
          <span className="ml-label">Authored Simulation Scenario</span>
          <p style={{ fontSize: 12, lineHeight: 1.5, marginTop: 6 }}>
            <strong>Objective:</strong> Navigate Martian terrain, inspect authored geological targets, manage solar/battery energy ({solarIrradiance} W/m², {Math.round(batterySoc)}% SoC), and handle engineering challenges.
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 18, gap: 10 }}>
        <button type="button" className="ml-btn" onClick={onExit}>Return to Dashboard</button>
        <button type="button" className="ml-btn-primary" style={{ width: 'auto', padding: '10px 24px' }} onClick={onDeploy}>
          Deploy to Mars Surface
        </button>
      </div>
    </div>
  </div>
);

/* 2. ENGINEERING INSPECTION MODAL */
export const EngineeringInspectionModal: React.FC<{
  batterySoc: number;
  solarIrradiance: number;
  commsOpen: boolean;
  onClose: () => void;
}> = ({ batterySoc, solarIrradiance, commsOpen, onClose }) => {
  const [selectedId, setSelectedId] = useState(OPPORTUNITY_SYSTEMS[0].id);
  const sys = OPPORTUNITY_SYSTEMS.find((s) => s.id === selectedId) ?? OPPORTUNITY_SYSTEMS[0];

  return (
    <div className="ml-modal-backdrop" style={{ zIndex: 2200 }}>
      <div className="ml-modal" style={{ maxWidth: 820, maxHeight: '88vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div>
            <span className="ml-label">Engineering System Inspection</span>
            <h2 style={{ margin: '4px 0 0', fontSize: 18 }}>Opportunity Rover Subsystems</h2>
          </div>
          <button type="button" className="ml-btn" onClick={onClose}>Close</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 14 }}>
          <RadialGauge value={solarIrradiance} max={600} label="Solar Input" unit="W/m²" size={96} color="#38bdf8" />
          <RadialGauge value={batterySoc} max={100} label="Battery SoC" unit="%" size={96} color={batterySoc >= 30 ? '#22c55e' : '#ef4444'} />
          <div className="ml-gauge-card">
            <span className="ml-label">UHF / X-Band</span>
            <div style={{ fontSize: 16, fontWeight: 700, marginTop: 8, color: commsOpen ? 'var(--ml-cyan)' : 'var(--ml-red)' }}>
              {commsOpen ? 'LINK OPEN' : 'BLACKOUT'}
            </div>
            <div style={{ fontSize: 11, color: 'var(--ml-muted)', marginTop: 4 }}>Simulated Relay</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
          {OPPORTUNITY_SYSTEMS.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`ml-btn ${s.id === selectedId ? 'is-active' : ''}`}
              onClick={() => setSelectedId(s.id)}
            >
              {s.name}
            </button>
          ))}
        </div>

        <div className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: 15 }}>{sys.name}</strong>
            <span className="ml-badge">{sys.category}</span>
          </div>
          <p style={{ fontSize: 12, color: 'var(--ml-muted)', margin: '8px 0' }}>{sys.whatItDoes}</p>
          <div style={{ fontSize: 12, marginBottom: 6 }}><strong>Location:</strong> {sys.location}</div>
          <div style={{ fontSize: 12, marginBottom: 6 }}><strong>How it works:</strong> {sys.howItWorks}</div>
          <div style={{ fontSize: 12, color: 'var(--ml-amber)' }}><strong>Failure Consequence:</strong> {sys.failureModes.join(' ')}</div>
        </div>
      </div>
    </div>
  );
};

/* 3. HISTORICAL CASE STUDIES MODAL */
export const CaseStudiesModal: React.FC<{ onClose: () => void }> = ({ onClose }) => (
  <div className="ml-modal-backdrop" style={{ zIndex: 2200 }}>
    <div className="ml-modal" style={{ maxWidth: 820, maxHeight: '88vh', overflowY: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <div>
          <span className="ml-label">Verified NASA Engineering History (Separate from Gameplay)</span>
          <h2 style={{ margin: '4px 0 0', fontSize: 18 }}>Historical Failure Case Studies</h2>
        </div>
        <button type="button" className="ml-btn" onClick={onClose}>Close</button>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {HISTORICAL_CASE_STUDIES.map((cs) => (
          <div key={cs.id} className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <strong style={{ fontSize: 14 }}>{cs.title}</strong>
              <span className="ml-badge">{cs.spacecraft}</span>
            </div>
            <p style={{ fontSize: 12, color: 'var(--ml-muted)', lineHeight: 1.5, margin: '8px 0' }}>
              {cs.verifiedContext}
            </p>
            <ul style={{ margin: 0, paddingLeft: 18, fontSize: 12 }}>
              {cs.engineeringLesson.map((l) => <li key={l}>{l}</li>)}
            </ul>
            <div style={{ fontSize: 11, color: 'var(--ml-cyan)', marginTop: 6 }}>Source: {cs.source}</div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

/* 4. FAILURE -> DIAGNOSIS -> REDESIGN -> RETRY MODAL */
export const FailureRecoveryModal: React.FC<{
  failure: FailureRecord;
  currentParams: RedesignParams;
  onRetryWithRedesign: (next: RedesignParams, diagnosisCorrect: boolean) => void;
  onFinishToReport: (diagnosisCorrect: boolean) => void;
}> = ({ failure, currentParams, onRetryWithRedesign, onFinishToReport }) => {
  const [stage, setStage] = useState<'failure' | 'diagnosis' | 'redesign' | 'test'>('failure');
  const [selectedCause, setSelectedCause] = useState<number | null>(null);
  const [draft, setDraft] = useState<RedesignParams>(currentParams);

  const diagnosisCorrect = selectedCause === failure.correctCauseIndex;

  // Deterministic prediction check
  const predictedBatterySafe =
    draft.solarIrradiance >= 280 && draft.batteryReserveFloorPct >= 25 && draft.maxDrivePowerScale <= 0.75;

  return (
    <div className="ml-modal-backdrop" style={{ zIndex: 2300 }}>
      <div className="ml-modal" style={{ maxWidth: 800, maxHeight: '90vh', overflowY: 'auto', borderColor: 'var(--ml-red)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div>
            <span className="ml-badge ml-badge-fail">ENGINEERING RECOVERY LABORATORY</span>
            <h2 style={{ margin: '6px 0 0', fontSize: 18 }}>{failure.title}</h2>
          </div>
          <span className="ml-badge">t = {failure.occurredAtSec}s</span>
        </div>

        <div className="ml-stepper">
          {(['failure', 'diagnosis', 'redesign', 'test'] as const).map((s, idx) => (
            <button
              key={s}
              type="button"
              className={`ml-step-pill ${stage === s ? 'is-active' : ''}`}
              onClick={() => setStage(s)}
            >
              {idx + 1}. {s.toUpperCase()}
            </button>
          ))}
        </div>

        {stage === 'failure' && (
          <div className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
            <div className="ml-kv"><span>Affected Subsystem</span><span>{failure.subsystem}</span></div>
            <p style={{ fontSize: 13, marginTop: 10 }}><strong>What happened:</strong> {failure.whatHappened}</p>
            <p style={{ fontSize: 13, color: 'var(--ml-amber)' }}><strong>Consequence:</strong> {failure.consequences}</p>
            <button type="button" className="ml-btn-primary" style={{ marginTop: 10 }} onClick={() => setStage('diagnosis')}>
              Proceed to Diagnosis Lab
            </button>
          </div>
        )}

        {stage === 'diagnosis' && (
          <div className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
            <span className="ml-label">Diagnostic Evidence</span>
            <ul style={{ margin: '8px 0 12px', paddingLeft: 18, fontSize: 12 }}>
              {failure.evidence.map((e) => <li key={e}>{e}</li>)}
            </ul>
            <span className="ml-label">Select Most Likely Root Cause</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
              {failure.possibleCauses.map((cause, idx) => (
                <button
                  key={cause}
                  type="button"
                  className={`ml-btn ${selectedCause === idx ? 'is-active' : ''}`}
                  style={{ textAlign: 'left' }}
                  onClick={() => setSelectedCause(idx)}
                >
                  {cause}
                </button>
              ))}
            </div>
            {selectedCause !== null && (
              <div style={{ marginTop: 10, fontSize: 12, color: diagnosisCorrect ? 'var(--ml-green)' : 'var(--ml-amber)' }}>
                {diagnosisCorrect
                  ? 'Diagnosis Verified: Root cause matches simulation evidence.'
                  : 'Re-check the diagnostic evidence above — that cause does not match Opportunity’s subsystems.'}
              </div>
            )}
            <button type="button" className="ml-btn-primary" style={{ marginTop: 12 }} onClick={() => setStage('redesign')}>
              Proceed to Redesign Lab
            </button>
          </div>
        )}

        {stage === 'redesign' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <label className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>Solar Irradiance Scenario: {draft.solarIrradiance} W/m²</div>
              <input type="range" min={150} max={600} value={draft.solarIrradiance} onChange={(e) => setDraft({ ...draft, solarIrradiance: Number(e.target.value) })} style={{ width: '100%', marginTop: 6 }} />
            </label>
            <label className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>Drive Power Scale: {Math.round(draft.maxDrivePowerScale * 100)}%</div>
              <input type="range" min={0.5} max={1.0} step={0.05} value={draft.maxDrivePowerScale} onChange={(e) => setDraft({ ...draft, maxDrivePowerScale: Number(e.target.value) })} style={{ width: '100%', marginTop: 6 }} />
            </label>
            <label className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
              <div style={{ fontSize: 13, fontWeight: 600 }}>Battery Reserve Floor: {draft.batteryReserveFloorPct}%</div>
              <input type="range" min={15} max={45} value={draft.batteryReserveFloorPct} onChange={(e) => setDraft({ ...draft, batteryReserveFloorPct: Number(e.target.value) })} style={{ width: '100%', marginTop: 6 }} />
            </label>
            <button type="button" className="ml-btn-primary" onClick={() => setStage('test')}>
              Run Simulation Prediction Test
            </button>
          </div>
        )}

        {stage === 'test' && (
          <div className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
            <div className="ml-kv"><span>Original Drive Scale</span><span>{Math.round(currentParams.maxDrivePowerScale * 100)}%</span></div>
            <div className="ml-kv"><span>Modified Drive Scale</span><span>{Math.round(draft.maxDrivePowerScale * 100)}%</span></div>
            <div className="ml-kv"><span>Modified Solar / Reserve</span><span>{draft.solarIrradiance} W/m² / {draft.batteryReserveFloorPct}%</span></div>
            <div className="ml-kv">
              <span>Predicted Stability</span>
              <span className={`ml-badge ${predictedBatterySafe ? 'ml-badge-ok' : 'ml-badge-warn'}`}>
                {predictedBatterySafe ? 'IMPROVED MARGIN' : 'MODERATE RISK REMAINS'}
              </span>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
              <button type="button" className="ml-btn-primary" style={{ flex: 1 }} onClick={() => onRetryWithRedesign(draft, diagnosisCorrect)}>
                Retry Mission with Redesign
              </button>
              <button type="button" className="ml-btn" onClick={() => onFinishToReport(diagnosisCorrect)}>
                End & View Engineering Report
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* 5. MISSION REPLAY + DEBRIEF + REPORT MODAL */
export const MissionReportModal: React.FC<{
  distanceM: number;
  targetsInspected: number;
  batterySoc: number;
  score: ScoreBreakdown;
  events: MissionEventItem[];
  replayFrames: ReplaySnapshot[];
  attempts: MissionAttemptSummary[];
  onRetryFresh: () => void;
  onExit: () => void;
}> = ({
  distanceM,
  targetsInspected,
  batterySoc,
  score,
  events,
  replayFrames,
  attempts,
  onRetryFresh,
  onExit,
}) => {
  const [replayIdx, setReplayIdx] = useState<number>(Math.max(0, replayFrames.length - 1));
  const frame = replayFrames[replayIdx];

  const handleDownloadReport = () => {
    const payload = {
      mission: 'THE SEARCH FOR ANCIENT WATER — Opportunity Rover (Educational Simulation)',
      distanceTravelledM: distanceM,
      targetsInspected,
      finalBatterySocPct: batterySoc,
      score,
      events,
      attempts,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `opportunity-mission-report-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="ml-modal-backdrop" style={{ zIndex: 2300 }}>
      <div className="ml-modal" style={{ maxWidth: 880, maxHeight: '92vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div>
            <span className="ml-badge">MISSION DEBRIEF & ENGINEERING REPORT (EDUCATIONAL SIMULATION)</span>
            <h2 style={{ margin: '6px 0 0', fontSize: 20 }}>Opportunity Rover — Final Report</h2>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="ml-btn is-active" onClick={handleDownloadReport}>Export JSON Report</button>
            <button type="button" className="ml-btn" onClick={onExit}>Exit</button>
          </div>
        </div>

        <div className="ml-stat-strip" style={{ marginBottom: 14 }}>
          <div className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
            <div className="ml-label">Engineering Score</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--ml-cyan)' }}>{score.total} pts</div>
          </div>
          <div className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
            <div className="ml-label">Distance Driven</div>
            <div style={{ fontSize: 22, fontWeight: 700 }}>{distanceM.toFixed(1)} m</div>
          </div>
          <div className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
            <div className="ml-label">Targets Inspected</div>
            <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--ml-green)' }}>{targetsInspected} / 4</div>
          </div>
          <div className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
            <div className="ml-label">Final Battery</div>
            <div style={{ fontSize: 22, fontWeight: 700 }}>{Math.round(batterySoc)}%</div>
          </div>
        </div>

        {/* Event-Based Mission Replay Scrubber */}
        {replayFrames.length > 0 && (
          <div className="ml-card" style={{ background: 'var(--ml-surface-2)', marginBottom: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="ml-label">Mission Replay Timeline</span>
              <span className="ml-badge">Frame {replayIdx + 1} / {replayFrames.length}</span>
            </div>
            <input
              type="range"
              min={0}
              max={replayFrames.length - 1}
              value={replayIdx}
              onChange={(e) => setReplayIdx(Number(e.target.value))}
              style={{ width: '100%', marginTop: 8 }}
            />
            {frame && (
              <div style={{ fontSize: 12, marginTop: 6, fontFamily: 'ui-monospace, monospace' }}>
                t={frame.sec}s | Pos=({frame.x.toFixed(1)}, {frame.z.toFixed(1)}) | Batt={Math.round(frame.batterySoc)}% | {frame.eventText}
              </div>
            )}
          </div>
        )}

        <div className="ml-grid-2" style={{ marginBottom: 14 }}>
          <div className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
            <span className="ml-label">Deterministic Score Breakdown</span>
            <ul style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: 12, lineHeight: 1.6 }}>
              {score.notes.map((n) => <li key={n}>{n}</li>)}
            </ul>
          </div>
          <div className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
            <span className="ml-label">Previous Attempts Comparison ({attempts.length})</span>
            <div style={{ marginTop: 8, fontSize: 12 }}>
              {attempts.slice(0, 4).map((a) => (
                <div key={a.attemptNumber + a.timestamp} className="ml-kv">
                  <span>Attempt #{a.attemptNumber} ({a.outcome})</span>
                  <span>{a.score.total} pts • {a.distanceM.toFixed(1)}m • {a.targetsInspected} targets</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
          <button type="button" className="ml-btn" onClick={onRetryFresh}>Retry Mission</button>
          <button type="button" className="ml-btn-primary" style={{ width: 'auto', padding: '10px 24px' }} onClick={onExit}>
            Return to Opportunity Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};
