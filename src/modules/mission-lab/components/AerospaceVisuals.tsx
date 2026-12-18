import React from 'react';

interface RadialGaugeProps {
  value: number;
  max?: number;
  label: string;
  unit?: string;
  sublabel?: string;
  size?: number;
  color?: string;
}

export const RadialGauge: React.FC<RadialGaugeProps> = ({
  value,
  max = 100,
  label,
  unit = '%',
  sublabel,
  size = 118,
  color = '#38bdf8',
}) => {
  const pct = Math.max(0, Math.min(100, (value / Math.max(1, max)) * 100));
  const stroke = 9;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (pct / 100) * circumference;

  return (
    <div className="ml-gauge-card">
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(148, 163, 184, 0.16)"
            strokeWidth={stroke}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            strokeLinecap="round"
          />
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span style={{ fontSize: size > 130 ? 24 : 18, fontWeight: 700, lineHeight: 1.1 }}>
            {Math.round(value)}
            <span style={{ fontSize: 11, color: 'var(--ml-muted)', marginLeft: 2 }}>{unit}</span>
          </span>
          {sublabel && (
            <span style={{ fontSize: 10, color: 'var(--ml-muted)', marginTop: 2 }}>{sublabel}</span>
          )}
        </div>
      </div>
      <div style={{ fontSize: 12, fontWeight: 600, marginTop: 8 }}>{label}</div>
    </div>
  );
};

export interface RiskItem {
  id: string;
  title: string;
  subsystem: string;
  severity: 'High' | 'Medium' | 'Low';
  limitation: string;
  consequence: string;
}

export const RisksVisualPanel: React.FC<{ risks: RiskItem[] }> = ({ risks }) => (
  <div className="ml-grid-2">
    {risks.map((r) => {
      const sevClass =
        r.severity === 'High' ? 'sev-high' : r.severity === 'Medium' ? 'sev-medium' : 'sev-low';
      const badgeClass =
        r.severity === 'High'
          ? 'ml-badge-fail'
          : r.severity === 'Medium'
            ? 'ml-badge-warn'
            : '';
      return (
        <div key={r.id} className={`ml-risk-card ${sevClass}`}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <strong style={{ fontSize: 14 }}>{r.title}</strong>
            <span className={`ml-badge ${badgeClass}`}>{r.severity} Risk</span>
          </div>
          <div>
            <span className="ml-badge">Affected: {r.subsystem}</span>
          </div>
          <div style={{ fontSize: 12, color: 'var(--ml-muted)', lineHeight: 1.5 }}>
            <strong style={{ color: 'var(--ml-ink)' }}>Limitation:</strong> {r.limitation}
          </div>
          <div style={{ fontSize: 12, color: 'var(--ml-muted)', lineHeight: 1.5 }}>
            <strong style={{ color: 'var(--ml-amber)' }}>Consequence:</strong> {r.consequence}
          </div>
        </div>
      );
    })}
  </div>
);

export interface ReadinessItem {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
  category?: string;
}

export const ReadinessVisualPanel: React.FC<{ checks: ReadinessItem[] }> = ({ checks }) => {
  const passedCount = checks.filter((c) => c.passed).length;
  const failedCount = checks.length - passedCount;
  const pct = Math.round((passedCount / Math.max(1, checks.length)) * 100);
  const allReady = failedCount === 0;

  return (
    <div className="ml-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="ml-readiness-hero">
        <RadialGauge
          value={pct}
          max={100}
          label={allReady ? 'Ready for Training' : 'Checks Incomplete'}
          sublabel={`${passedCount}/${checks.length} Passed`}
          size={150}
          color={allReady ? '#22c55e' : '#f59e0b'}
        />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <span className="ml-label">Mission Readiness Summary (Driven by Training Inputs)</span>
            <span className={`ml-badge ${allReady ? 'ml-badge-ok' : 'ml-badge-fail'}`}>
              {allReady ? 'READY FOR TRAINING' : 'NOT READY'}
            </span>
          </div>
          <div className="ml-stat-strip">
            <div className="ml-card" style={{ background: 'var(--ml-surface-2)', padding: 10 }}>
              <div className="ml-label">Completed</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--ml-green)' }}>{passedCount}</div>
            </div>
            <div className="ml-card" style={{ background: 'var(--ml-surface-2)', padding: 10 }}>
              <div className="ml-label">Failed / Pending</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: failedCount > 0 ? 'var(--ml-red)' : 'var(--ml-muted)' }}>{failedCount}</div>
            </div>
            <div className="ml-card" style={{ background: 'var(--ml-surface-2)', padding: 10 }}>
              <div className="ml-label">Total Checks</div>
              <div style={{ fontSize: 20, fontWeight: 700 }}>{checks.length}</div>
            </div>
            <div className="ml-card" style={{ background: 'var(--ml-surface-2)', padding: 10 }}>
              <div className="ml-label">Readiness</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--ml-cyan)' }}>{pct}%</div>
            </div>
          </div>
        </div>
      </div>

      <div className="ml-grid-2">
        {checks.map((chk) => (
          <div key={chk.id} className="ml-card" style={{ background: 'var(--ml-surface-2)', padding: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{chk.label}</span>
              <span className={`ml-badge ${chk.passed ? 'ml-badge-ok' : 'ml-badge-fail'}`}>
                {chk.passed ? 'PASS' : 'FAIL'}
              </span>
            </div>
            <div style={{ fontSize: 12, color: 'var(--ml-muted)', marginTop: 6 }}>{chk.detail}</div>
            <div className="ml-gauge-track">
              <div
                className="ml-gauge-fill"
                style={{ width: chk.passed ? '100%' : '25%', background: chk.passed ? 'var(--ml-green)' : 'var(--ml-red)' }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
