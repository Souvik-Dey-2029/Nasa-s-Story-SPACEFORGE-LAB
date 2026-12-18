import React, { useState } from 'react';
import type { EngineeringSystemSpec } from '../types';
import { RadialGauge } from './AerospaceVisuals';

export interface PowerFlowConfig {
  sourceLabel: string;
  sourceValue: string;
  sourceNumeric: number;
  sourceMax: number;
  sourceUnit: string;
  storageLabel: string;
  storagePct: number;
  loadsLabel: string;
  commsPath: string;
  commsStatus: string;
}

interface VisualEngineeringPanelProps {
  systems: EngineeringSystemSpec[];
  powerFlow: PowerFlowConfig;
}

export const VisualEngineeringPanel: React.FC<VisualEngineeringPanelProps> = ({
  systems,
  powerFlow,
}) => {
  const [expandedId, setExpandedId] = useState<string | null>(systems[0]?.id ?? null);

  const storageColor =
    powerFlow.storagePct >= 70
      ? '#22c55e'
      : powerFlow.storagePct >= 40
        ? '#f59e0b'
        : '#ef4444';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Top Visual Telemetry & Architecture Row */}
      <div className="ml-grid-2">
        <div className="ml-card">
          <span className="ml-label">Power & Energy Architecture (Training Model)</span>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 10 }}>
            <RadialGauge
              value={powerFlow.sourceNumeric}
              max={powerFlow.sourceMax}
              label={powerFlow.sourceLabel}
              unit={powerFlow.sourceUnit}
              sublabel="Primary Source"
              color="#38bdf8"
            />
            <RadialGauge
              value={powerFlow.storagePct}
              max={100}
              label={powerFlow.storageLabel}
              unit="%"
              sublabel="Reserve / Bus"
              color={storageColor}
            />
          </div>
          <div className="ml-flow-row" style={{ marginTop: 10, marginBottom: 0 }}>
            <div className="ml-flow-node">
              <div style={{ fontSize: 11, color: 'var(--ml-muted)' }}>Generation</div>
              <div style={{ fontSize: 12, fontWeight: 600 }}>{powerFlow.sourceValue}</div>
            </div>
            <span className="ml-flow-arrow">→</span>
            <div className="ml-flow-node">
              <div style={{ fontSize: 11, color: 'var(--ml-muted)' }}>Distribution</div>
              <div style={{ fontSize: 12, fontWeight: 600 }}>{powerFlow.loadsLabel}</div>
            </div>
          </div>
        </div>

        <div className="ml-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <span className="ml-label">Communication Link & Connected Subsystems</span>
            <div className="ml-flow-row">
              <div className="ml-flow-node">
                <div style={{ fontSize: 11, color: 'var(--ml-muted)' }}>Spacecraft</div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>Transceiver</div>
              </div>
              <span className="ml-flow-arrow">⇄</span>
              <div className="ml-flow-node">
                <div style={{ fontSize: 11, color: 'var(--ml-muted)' }}>Path</div>
                <div style={{ fontSize: 12, fontWeight: 600 }}>{powerFlow.commsPath}</div>
              </div>
              <span className="ml-flow-arrow">⇄</span>
              <div className="ml-flow-node">
                <div style={{ fontSize: 11, color: 'var(--ml-muted)' }}>Status</div>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--ml-cyan)' }}>
                  {powerFlow.commsStatus}
                </div>
              </div>
            </div>
          </div>

          <div>
            <span className="ml-label">Click a Subsystem Node to Inspect</span>
            <div className="ml-flow-row" style={{ marginBottom: 0 }}>
              {systems.map((sys) => (
                <button
                  key={sys.id}
                  type="button"
                  className={`ml-arch-node ${expandedId === sys.id ? 'is-selected' : ''}`}
                  onClick={() => setExpandedId(sys.id)}
                >
                  <div style={{ fontSize: 10, color: 'var(--ml-cyan)' }}>{sys.category}</div>
                  <div style={{ fontSize: 12, fontWeight: 600 }}>{sys.name}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Expandable Subsystem Cards */}
      <div className="ml-grid-2">
        {systems.map((sys) => {
          const isOpen = expandedId === sys.id;
          return (
            <div
              key={sys.id}
              className="ml-card"
              style={{ borderColor: isOpen ? 'var(--ml-cyan)' : undefined }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <div>
                  <span className="ml-badge">{sys.category}</span>
                  <h2 style={{ margin: '6px 0 0', fontSize: 16 }}>{sys.name}</h2>
                </div>
                <button
                  type="button"
                  className={`ml-btn ${isOpen ? 'is-active' : ''}`}
                  onClick={() => setExpandedId(isOpen ? null : sys.id)}
                >
                  {isOpen ? 'Collapse' : 'Inspect'}
                </button>
              </div>
              <p style={{ fontSize: 13, margin: '8px 0 0', color: 'var(--ml-muted)' }}>{sys.whatItDoes}</p>

              {isOpen && (
                <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid var(--ml-border)', fontSize: 12 }}>
                  <div style={{ marginBottom: 6 }}>
                    <strong>Why needed:</strong> {sys.whyNeeded}
                  </div>
                  <div style={{ marginBottom: 6 }}>
                    <strong>Location:</strong> {sys.location}
                  </div>
                  <div style={{ marginBottom: 8 }}>
                    <strong>How it works:</strong> {sys.howItWorks}
                  </div>
                  {sys.specs.map((sp) => (
                    <div key={sp.label} className="ml-kv">
                      <span>{sp.label} ({sp.kind})</span>
                      <span>{sp.value} {sp.unit} — <em style={{ color: 'var(--ml-muted)' }}>{sp.source}</em></span>
                    </div>
                  ))}
                  <div style={{ marginTop: 8 }}>
                    <strong>Failure modes:</strong> {sys.failureModes.join(' ')}
                  </div>
                  <div style={{ marginTop: 6, color: 'var(--ml-cyan)' }}>
                    <strong>Experiment:</strong> {sys.experimentTitle} — {sys.experimentPrompt}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
