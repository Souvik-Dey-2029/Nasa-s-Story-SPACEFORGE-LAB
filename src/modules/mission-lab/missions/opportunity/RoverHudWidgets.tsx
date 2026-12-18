import React from 'react';
import { AUTHORED_TARGETS, PLAYABLE_SPAN_M } from './opportunityMissionEngine';
import type { WaypointItem, WheelHealthStatus } from './opportunityMissionTypes';

interface MinimapProps {
  roverPos: { x: number; z: number; yaw: number };
  trailPoints: [number, number][];
  waypoints: WaypointItem[];
  selectedTargetId: string;
  inspectedTargetIds: string[];
  distanceToTarget: number;
}

export const CircularMinimap: React.FC<MinimapProps> = ({
  roverPos,
  trailPoints,
  waypoints,
  selectedTargetId,
  inspectedTargetIds,
  distanceToTarget,
}) => {
  const size = 148;
  const toMap = (x: number, z: number) => ({
    mx: ((x + PLAYABLE_SPAN_M / 2) / PLAYABLE_SPAN_M) * size,
    my: ((z + PLAYABLE_SPAN_M / 2) / PLAYABLE_SPAN_M) * size,
  });

  const rover = toMap(roverPos.x, roverPos.z);
  const headingDeg = (roverPos.yaw * 180) / Math.PI;

  const trailStr = trailPoints
    .map(([x, z]) => {
      const p = toMap(x, z);
      return `${p.mx.toFixed(1)},${p.my.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="ml-fs-glass" style={{ padding: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <div style={{ fontSize: 10, color: 'var(--ml-amber)', fontWeight: 600, alignSelf: 'flex-start' }}>
        Target: {distanceToTarget.toFixed(1)} m
      </div>
      <div
        style={{
          position: 'relative',
          width: size,
          height: size,
          borderRadius: '50%',
          overflow: 'hidden',
          border: '2px solid rgba(56, 189, 248, 0.45)',
          backgroundImage: 'url(/textures/meridiani_victoria_ortho_full.jpg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <svg width={size} height={size} style={{ position: 'absolute', inset: 0 }}>
          {trailPoints.length >= 2 && (
            <polyline points={trailStr} fill="none" stroke="#22c55e" strokeWidth={1.6} strokeDasharray="3 2" />
          )}
          {waypoints.map((wp) => {
            const p = toMap(wp.x, wp.z);
            return <circle key={wp.id} cx={p.mx} cy={p.my} r={2.8} fill="#38bdf8" />;
          })}
          {AUTHORED_TARGETS.map((t) => {
            const p = toMap(t.x, t.z);
            const done = inspectedTargetIds.includes(t.id);
            const sel = t.id === selectedTargetId;
            return (
              <circle
                key={t.id}
                cx={p.mx}
                cy={p.my}
                r={sel ? 4.5 : 3.2}
                fill={done ? '#22c55e' : sel ? '#38bdf8' : '#f59e0b'}
                stroke="#050914"
                strokeWidth={1}
              />
            );
          })}
          {/* Rover Heading Cone & Marker */}
          <g transform={`translate(${rover.mx}, ${rover.my}) rotate(${headingDeg})`}>
            <polygon points="0,-16 -7,0 7,0" fill="rgba(56, 189, 248, 0.28)" />
            <circle cx={0} cy={0} r={4} fill="#38bdf8" stroke="#fff" strokeWidth={1.2} />
          </g>
        </svg>
        <span style={{ position: 'absolute', top: 3, left: '50%', transform: 'translateX(-50%)', fontSize: 9, fontWeight: 700, color: '#e2e8f0' }}>N</span>
        <span style={{ position: 'absolute', bottom: 3, left: '50%', transform: 'translateX(-50%)', fontSize: 9, fontWeight: 700, color: '#e2e8f0' }}>S</span>
        <span style={{ position: 'absolute', left: 4, top: '50%', transform: 'translateY(-50%)', fontSize: 9, fontWeight: 700, color: '#e2e8f0' }}>W</span>
        <span style={{ position: 'absolute', right: 4, top: '50%', transform: 'translateY(-50%)', fontSize: 9, fontWeight: 700, color: '#e2e8f0' }}>E</span>
      </div>
    </div>
  );
};

export const WheelStatusWidget: React.FC<{ status: WheelHealthStatus; slopeDeg: number }> = ({
  status,
  slopeDeg,
}) => {
  const wheels = ['L1', 'L2', 'L3', 'R1', 'R2', 'R3'];
  const color =
    status === 'HALTED'
      ? '#ef4444'
      : status === 'SLIP' || status === 'LOAD_HIGH'
        ? '#f59e0b'
        : '#22c55e';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--ml-muted)' }}>
        <span>Wheel Status</span>
        <span style={{ color }}>{status} ({slopeDeg.toFixed(1)}°)</span>
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        {wheels.map((w) => (
          <div key={w} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
            <span style={{ width: 12, height: 12, borderRadius: '50%', background: color, boxShadow: `0 0 6px ${color}` }} />
            <span style={{ fontSize: 10, fontFamily: 'ui-monospace, monospace' }}>{w}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const NavcamPreviewWidget: React.FC<{
  capturedCount: number;
  headingDeg: number;
  onCapture: () => void;
}> = ({ capturedCount, headingDeg, onCapture }) => (
  <div className="ml-fs-glass" style={{ width: 205, padding: 8, display: 'flex', flexDirection: 'column', gap: 6 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 10 }}>
      <span style={{ fontWeight: 600 }}>Navcam (Front)</span>
      <span style={{ color: 'var(--ml-muted)' }}>HDG {headingDeg}° • {capturedCount} IMG</span>
    </div>
    <div
      style={{
        height: 82,
        borderRadius: 6,
        overflow: 'hidden',
        border: '1px solid var(--ml-border)',
        backgroundImage: 'url(/textures/opportunity_victoria_pancam.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: `${(headingDeg / 360) * 100}% center`,
        filter: 'grayscale(100%) contrast(1.15)',
      }}
    />
    <button type="button" className="ml-btn is-active" style={{ padding: '4px 8px', fontSize: 11 }} onClick={onCapture}>
      Capture Navcam Image
    </button>
  </div>
);
