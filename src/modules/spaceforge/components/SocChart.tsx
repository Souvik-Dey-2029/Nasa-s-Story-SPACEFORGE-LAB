import React from 'react';
import type { DailyStep } from '../../../../packages/spaceforge-core/src/index';

interface SocChartProps {
  timeline: DailyStep[];
  baselineTimeline?: DailyStep[];
  minReservePct: number;
  title?: string;
}

export const SocChart: React.FC<SocChartProps> = ({
  timeline,
  baselineTimeline,
  minReservePct,
  title = 'Battery State of Charge (SOC %) Over Mission',
}) => {
  if (!timeline.length) return null;

  const width = 640;
  const height = 210;
  const padL = 42;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const maxDays = Math.max(timeline.length, baselineTimeline?.length ?? 0, 1);
  const xFor = (dayIdx: number) =>
    padL + (maxDays === 1 ? plotW / 2 : (dayIdx / (maxDays - 1)) * plotW);
  const yFor = (pct: number) => padT + plotH - (Math.max(0, Math.min(100, pct)) / 100) * plotH;

  const mainPoints = timeline.map((d, i) => `${xFor(i)},${yFor(d.socPct)}`).join(' ');
  const basePoints = baselineTimeline
    ? baselineTimeline.map((d, i) => `${xFor(i)},${yFor(d.socPct)}`).join(' ')
    : '';
  const reserveY = yFor(minReservePct);

  return (
    <div className="sf-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <span className="sf-heading" style={{ fontSize: '0.92rem', fontWeight: 600 }}>
          {title}
        </span>
        <div className="sf-mono" style={{ fontSize: '0.72rem', display: 'flex', gap: 12 }}>
          <span style={{ color: 'var(--sf-blue)' }}>● Active</span>
          {baselineTimeline && <span style={{ color: 'var(--sf-gold)' }}>--- Baseline</span>}
          <span style={{ color: 'var(--sf-danger)' }}>-- Reserve ({minReservePct}%)</span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: '100%', height: 'auto', display: 'block' }}
        role="img"
        aria-label={title}
      >
        {/* Grid lines */}
        {[0, 25, 50, 75, 100].map((v) => (
          <g key={v}>
            <line
              x1={padL}
              y1={yFor(v)}
              x2={width - padR}
              y2={yFor(v)}
              stroke="#273446"
              strokeWidth="1"
            />
            <text
              x={padL - 6}
              y={yFor(v) + 4}
              textAnchor="end"
              fill="#98A6B7"
              fontSize="10"
              fontFamily="IBM Plex Mono, monospace"
            >
              {v}%
            </text>
          </g>
        ))}

        {/* Reserve threshold */}
        <line
          x1={padL}
          y1={reserveY}
          x2={width - padR}
          y2={reserveY}
          stroke="#DB6B6B"
          strokeWidth="1.2"
          strokeDasharray="4 4"
        />

        {/* Baseline */}
        {baselineTimeline && (
          <polyline
            fill="none"
            stroke="#D6A85F"
            strokeWidth="1.8"
            strokeDasharray="5 3"
            points={basePoints}
          />
        )}

        {/* Active */}
        <polyline fill="none" stroke="#63A8D8" strokeWidth="2.4" points={mainPoints} />

        {/* Points */}
        {timeline.map((d, i) => (
          <circle
            key={d.day}
            cx={xFor(i)}
            cy={yFor(d.socPct)}
            r="3"
            fill={d.belowReserve ? '#DB6B6B' : '#63A8D8'}
          />
        ))}

        {/* X labels */}
        {timeline.map((d, i) => {
          if (timeline.length > 16 && i % 2 !== 0 && i !== timeline.length - 1) return null;
          return (
            <text
              key={d.day}
              x={xFor(i)}
              y={height - 6}
              textAnchor="middle"
              fill="#98A6B7"
              fontSize="10"
              fontFamily="IBM Plex Mono, monospace"
            >
              S{d.day}
            </text>
          );
        })}
      </svg>
    </div>
  );
};
