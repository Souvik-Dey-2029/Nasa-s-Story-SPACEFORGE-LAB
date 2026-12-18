import React from 'react';

export interface HudLogRow {
  key: string;
  status: 'NOMINAL' | 'READY' | 'PENDING' | 'FAULT';
  value: string;
}

export interface HudRadarAxis {
  label: string;
  pct: number; // 0-100
}

export interface HudCurveSeries {
  name: string;
  color: string;
  points: number[]; // 0-100 normalized values across xLabels
}

export interface HudKpiCard {
  signalId: string;
  label: string;
  value: string;
  unit: string;
  source: string;
  alert?: boolean;
}

export interface SpacecraftHudData {
  code: string;
  modelName: string;
  meterLabel: string;
  meterPct: number;
  ringTitle: string;
  ringPct: number;
  ringSublabel: string;
  primaryMetricLabel: string;
  primaryMetricValue: string;
  logRows: HudLogRow[];
  radarTitle: string;
  radarAxes: HudRadarAxis[];
  verifiedSpecsCount: number;
  systemsCount: number;
  curveTitle: string;
  xLabels: string[];
  curves: HudCurveSeries[];
  profileNoteTitle: string;
  profileNoteText: string;
  kpis: HudKpiCard[];
}

export const SpacecraftStatisticsHUD: React.FC<{ data: SpacecraftHudData }> = ({ data }) => {
  const totalTicks = 48;
  const activeTicks = Math.round((Math.max(0, Math.min(100, data.ringPct)) / 100) * totalTicks);
  const meterSegments = 16;
  const activeMeterSegments = Math.round(
    (Math.max(0, Math.min(100, data.meterPct)) / 100) * meterSegments,
  );

  // 5-axis radar geometry (180x180 viewBox, center 90,90, radius 62)
  const cx = 90;
  const cy = 90;
  const maxR = 60;
  const axisCount = data.radarAxes.length;

  const getPoint = (idx: number, radius: number) => {
    const angle = (Math.PI * 2 * idx) / axisCount - Math.PI / 2;
    return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
  };

  const polygonPoints = (scale: number) =>
    data.radarAxes
      .map((_, i) => getPoint(i, maxR * scale).map((n) => n.toFixed(1)).join(','))
      .join(' ');

  const dataPolygonPoints = data.radarAxes
    .map((ax, i) =>
      getPoint(i, maxR * (Math.max(5, Math.min(100, ax.pct)) / 100))
        .map((n) => n.toFixed(1))
        .join(','),
    )
    .join(' ');

  // Curve SVG path builder (280x120)
  const buildCurvePath = (pts: number[]) => {
    if (pts.length === 0) return '';
    const w = 280;
    const h = 110;
    const padX = 12;
    const padY = 12;
    const stepX = (w - padX * 2) / Math.max(1, pts.length - 1);
    const coords = pts.map((v, i) => {
      const x = padX + i * stepX;
      const y = h - padY - (Math.max(0, Math.min(100, v)) / 100) * (h - padY * 2);
      return { x, y };
    });
    return coords.reduce((acc, pt, i) => {
      if (i === 0) return `M ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
      const prev = coords[i - 1];
      const midX = ((prev.x + pt.x) / 2).toFixed(1);
      return `${acc} C ${midX} ${prev.y.toFixed(1)}, ${midX} ${pt.y.toFixed(1)}, ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
    }, '');
  };

  return (
    <div>
      <div className="ml-hud-grid">
        {/* LEFT COLUMN: Segmented Meter + Subsystem Log + Segmented Ring */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="ml-hud-panel">
            <div className="ml-hud-title">
              <span>Telemetry Matrix</span>
              <span>{data.code}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '92px 1fr', gap: 12, alignItems: 'start' }}>
              <div>
                <div
                  style={{
                    border: '1px solid rgba(45, 212, 191, 0.45)',
                    padding: '6px 4px',
                    textAlign: 'center',
                    fontFamily: 'ui-monospace, monospace',
                    fontSize: 12,
                    fontWeight: 700,
                    color: '#e2e8f0',
                    marginBottom: 8,
                  }}
                >
                  {data.code}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column-reverse', gap: 3 }}>
                  {Array.from({ length: meterSegments }).map((_, idx) => {
                    const active = idx < activeMeterSegments;
                    return (
                      <div
                        key={idx}
                        style={{
                          height: 5,
                          background: active ? '#2dd4bf' : 'rgba(148, 163, 184, 0.16)',
                        }}
                      />
                    );
                  })}
                </div>
                <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 6, textAlign: 'center' }}>
                  {data.meterLabel}: {Math.round(data.meterPct)}%
                </div>
              </div>

              <table className="ml-hud-log-table">
                <tbody>
                  {data.logRows.map((row) => {
                    const isGood = row.status === 'NOMINAL' || row.status === 'READY';
                    return (
                      <tr key={row.key} className={isGood ? 'ml-hud-log-row-ok' : 'ml-hud-log-row-warn'}>
                        <td>{row.key}</td>
                        <td>{row.status}</td>
                        <td style={{ textAlign: 'right' }}>{row.value}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="ml-hud-panel" style={{ textAlign: 'center' }}>
            <div className="ml-hud-title">
              <span>{data.ringTitle}</span>
              <span>{Math.round(data.ringPct)}%</span>
            </div>
            <div style={{ position: 'relative', width: 176, height: 176, margin: '6px auto' }}>
              <svg width={176} height={176} viewBox="0 0 176 176">
                {Array.from({ length: totalTicks }).map((_, i) => {
                  const angle = (i / totalTicks) * 360 - 90;
                  const active = i < activeTicks;
                  return (
                    <rect
                      key={i}
                      x={86.5}
                      y={8}
                      width={3}
                      height={14}
                      rx={1}
                      fill={active ? '#2dd4bf' : 'rgba(148, 163, 184, 0.2)'}
                      transform={`rotate(${angle} 88 88)`}
                    />
                  );
                })}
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
                <div style={{ fontSize: 30, fontWeight: 700, fontFamily: 'ui-monospace, monospace', color: '#f8fafc' }}>
                  {Math.round(data.ringPct)}%
                </div>
                <div style={{ fontSize: 11, color: '#94a3b8' }}>{data.ringSublabel}</div>
              </div>
            </div>
            <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 6 }}>{data.primaryMetricLabel}</div>
            <div className="ml-hud-kpi-val" style={{ fontSize: 20 }}>{data.primaryMetricValue}</div>
          </div>
        </div>

        {/* CENTER COLUMN: 5-Axis Radar Capability Profile */}
        <div className="ml-hud-panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div className="ml-hud-title">
            <span>{data.radarTitle}</span>
            <span>{data.modelName}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '12px 0' }}>
            <svg width={260} height={240} viewBox="0 0 180 180">
              {[0.33, 0.66, 1].map((s) => (
                <polygon
                  key={s}
                  points={polygonPoints(s)}
                  fill="none"
                  stroke="rgba(45, 212, 191, 0.22)"
                  strokeWidth={0.8}
                />
              ))}
              {data.radarAxes.map((ax, i) => {
                const [x, y] = getPoint(i, maxR);
                const [lx, ly] = getPoint(i, maxR + 16);
                return (
                  <g key={ax.label}>
                    <line x1={cx} y1={cy} x2={x} y2={y} stroke="rgba(45, 212, 191, 0.18)" strokeWidth={0.7} />
                    <text
                      x={lx}
                      y={ly}
                      fill="#94a3b8"
                      fontSize="7"
                      textAnchor="middle"
                      dominantBaseline="middle"
                    >
                      {ax.label}
                    </text>
                  </g>
                );
              })}
              <polygon
                points={dataPolygonPoints}
                fill="rgba(45, 212, 191, 0.24)"
                stroke="#2dd4bf"
                strokeWidth={1.6}
              />
            </svg>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, borderTop: '1px solid rgba(45, 212, 191, 0.2)', paddingTop: 12 }}>
            <div>
              <div style={{ fontSize: 11, color: '#94a3b8' }}>Verified NASA Specs</div>
              <div className="ml-hud-kpi-val" style={{ fontSize: 20 }}>{data.verifiedSpecsCount}</div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: '#94a3b8' }}>Engineering Systems</div>
              <div className="ml-hud-kpi-val" style={{ fontSize: 20 }}>{data.systemsCount}</div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Profile Curve + Spacecraft Engineering Summary */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="ml-hud-panel">
            <div className="ml-hud-title">
              <span>{data.curveTitle}</span>
              <span>PROFILE</span>
            </div>
            <svg width="100%" viewBox="0 0 280 115">
              {[25, 55, 85].map((y) => (
                <line key={y} x1={10} y1={y} x2={270} y2={y} stroke="rgba(148, 163, 184, 0.14)" strokeWidth={0.7} />
              ))}
              {data.curves.map((c) => (
                <path
                  key={c.name}
                  d={buildCurvePath(c.points)}
                  fill="none"
                  stroke={c.color}
                  strokeWidth={2.2}
                />
              ))}
            </svg>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#94a3b8', padding: '0 8px' }}>
              {data.xLabels.map((lbl) => (
                <span key={lbl}>{lbl}</span>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 10 }}>
              {data.curves.map((c) => (
                <span key={c.name} style={{ fontSize: 11, color: c.color, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <span style={{ width: 8, height: 8, borderRadius: 99, background: c.color }} />
                  {c.name}
                </span>
              ))}
            </div>
          </div>

          <div className="ml-hud-panel" style={{ flex: 1 }}>
            <div className="ml-hud-title">
              <span>{data.profileNoteTitle}</span>
              <span>VERIFIED</span>
            </div>
            <p style={{ fontSize: 12, color: '#cbd5e1', lineHeight: 1.6, margin: 0 }}>
              {data.profileNoteText}
            </p>
          </div>
        </div>
      </div>

      {/* BOTTOM 3-COLUMN KPI SIGNAL STRIP */}
      <div className="ml-hud-kpi-row">
        {data.kpis.map((kpi) => (
          <div key={kpi.signalId} className="ml-hud-panel">
            <div className="ml-hud-title">
              <span>{kpi.signalId}</span>
              <span>{kpi.source}</span>
            </div>
            <div style={{ fontSize: 12, color: '#94a3b8' }}>{kpi.label}</div>
            <div className={`ml-hud-kpi-val ${kpi.alert ? 'is-alert' : ''}`}>
              {kpi.value} <span style={{ fontSize: 13, color: '#94a3b8' }}>{kpi.unit}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
