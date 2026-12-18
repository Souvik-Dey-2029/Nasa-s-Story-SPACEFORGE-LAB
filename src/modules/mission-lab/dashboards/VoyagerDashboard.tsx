import React, { useState } from 'react';
import { HardwareViewer3D } from '../components/HardwareViewer3D';
import { VisualEngineeringPanel } from '../components/VisualEngineeringPanel';
import { MissionPreparationModal } from '../components/MissionPreparationModal';
import { RadialGauge, ReadinessVisualPanel, RisksVisualPanel, type RiskItem } from '../components/AerospaceVisuals';
import { SpacecraftStatisticsHUD } from '../components/SpacecraftStatisticsHUD';
import {
  VOYAGER_HARDWARE_NOTES,
  VOYAGER_LIMITATIONS,
  VOYAGER_OVERVIEW,
  VOYAGER_SYSTEMS,
  VOYAGER_VERIFIED_SPECS,
} from '../data/voyagerData';

type TabId = 'overview' | 'statistics' | 'hardware' | 'systems' | 'requirements' | 'limitations' | 'readiness';

export const VoyagerDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [showBriefingModal, setShowBriefingModal] = useState(false);

  // User-configurable training inputs (NOT fake live telemetry)
  const [rtgPowerW, setRtgPowerW] = useState<number>(235);
  const [pointingErrorDeg, setPointingErrorDeg] = useState<number>(0.2);
  const [dsnWindowOpen, setDsnWindowOpen] = useState<boolean>(true);
  const [hydrazineNominal, setHydrazineNominal] = useState<boolean>(true);
  const [computerNominal, setComputerNominal] = useState<boolean>(false);

  const readinessChecks = [
    {
      id: 'rtg',
      label: 'RTG power available >= 220 W (training threshold)',
      passed: rtgPowerW >= 220,
      detail: `${rtgPowerW} W`,
    },
    {
      id: 'pointing',
      label: 'HGA pointing error <= 0.5°',
      passed: pointingErrorDeg <= 0.5,
      detail: `${pointingErrorDeg.toFixed(1)}°`,
    },
    {
      id: 'dsn',
      label: 'DSN 70 m track window available',
      passed: dsnWindowOpen,
      detail: dsnWindowOpen ? 'Window open' : 'No DSN track',
    },
    {
      id: 'hydrazine',
      label: 'AACS hydrazine thrusters nominal',
      passed: hydrazineNominal,
      detail: hydrazineNominal ? 'Nominal' : 'Degraded',
    },
    {
      id: 'computer',
      label: 'CCS / FDS memory check completed',
      passed: computerNominal,
      detail: computerNominal ? 'Verified' : 'Pending check',
    },
  ];

  const allReady = readinessChecks.every((c) => c.passed);

  const voyagerRisks: RiskItem[] = [
    {
      id: 'rtg-decay',
      title: 'Irreversible RTG Power Decay',
      subsystem: '3 × MHW-RTG',
      severity: 'High',
      limitation: 'Pu-238 output drops ~4 W/year; no solar or rechargeable battery.',
      consequence: 'Forces sequential shutoff of science instruments and heaters.',
    },
    {
      id: 'light-time',
      title: '>44 Hour Round-Trip Light Time',
      subsystem: 'HGA & DSN 70m Link',
      severity: 'High',
      limitation: '>22 hour one-way signal travel time at >160 AU.',
      consequence: 'No real-time commanding; spacecraft must rely on onboard fault protection.',
    },
    {
      id: 'low-bitrate',
      title: '160 bps Interstellar Downlink',
      subsystem: 'X-Band Telecom',
      severity: 'Medium',
      limitation: 'Extremely low bit rate requires dedicated 70 m DSN dishes.',
      consequence: 'Only compact engineering and particle/field packets can be downlinked.',
    },
    {
      id: 'memory-limit',
      title: '69 KB Total Flight Memory',
      subsystem: 'CCS / FDS / AACS',
      severity: 'Medium',
      limitation: '1970s-era custom flight computers with ~69 KB total memory.',
      consequence: 'Software patches require meticulous memory reallocation and >44h verification.',
    },
  ];

  return (
    <div className="ml-main">
      <div className="ml-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>{VOYAGER_OVERVIEW.name}</h1>
            <span className="ml-badge">{VOYAGER_OVERVIEW.designation}</span>
            <span className="ml-badge ml-badge-ok">{VOYAGER_OVERVIEW.historicalStatus}</span>
          </div>
          <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--ml-muted)' }}>
            {VOYAGER_OVERVIEW.destination} • Launched {VOYAGER_OVERVIEW.launchDate} • {VOYAGER_OVERVIEW.keyMilestones}
          </p>
        </div>
        <button type="button" className="ml-btn" onClick={() => setActiveTab('readiness')}>
          Readiness ({readinessChecks.filter((c) => c.passed).length}/{readinessChecks.length})
        </button>
      </div>

      <div className="ml-hero-grid">
        <HardwareViewer3D
          modelPath="/models/voyager.glb"
          spacecraftName="Voyager 1"
          singleMeshNote="3-mesh GLB (BODY.040, BODY.000, Cube.004)"
        />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="ml-card" style={{ flex: 1 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <span className="ml-label">System Overview</span>
              <span className={`ml-badge ${allReady ? 'ml-badge-ok' : 'ml-badge-warn'}`}>
                {allReady ? 'Training Ready' : 'Checks Pending'}
              </span>
            </div>
            <p style={{ fontSize: 11, color: 'var(--ml-muted)', margin: '0 0 10px' }}>
              Educational training parameters (user-configurable, not live telemetry):
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 10 }}>
              <RadialGauge value={rtgPowerW} max={470} label="RTG Power" unit="W" size={92} color={rtgPowerW >= 220 ? '#38bdf8' : '#ef4444'} />
              <RadialGauge value={Math.max(0, 100 - pointingErrorDeg * 50)} max={100} label="HGA Lock" unit="%" size={92} color={pointingErrorDeg <= 0.5 ? '#22c55e' : '#ef4444'} />
            </div>
            <div className="ml-kv"><span>DSN 70m Link</span><span>{dsnWindowOpen ? '160 bps Ready' : 'Offline'}</span></div>
            <div className="ml-kv"><span>AACS Thrusters</span><span>{hydrazineNominal ? 'Nominal' : 'Degraded'}</span></div>
            <div className="ml-kv" style={{ borderBottom: 'none' }}><span>CCS / FDS</span><span>{computerNominal ? 'Verified' : 'Not Run'}</span></div>
          </div>

          <div className="ml-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span className="ml-label">Quick Actions</span>
            <button type="button" className="ml-btn-primary" onClick={() => setShowBriefingModal(true)}>
              Start Mission
            </button>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <button type="button" className="ml-btn" onClick={() => setActiveTab('systems')}>View Systems</button>
              <button type="button" className="ml-btn" onClick={() => setComputerNominal((v) => !v)}>
                {computerNominal ? 'Reset Check' : 'Run FDS Check'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="ml-tabs" role="tablist">
        {(
          [
            ['overview', 'Overview'],
            ['statistics', 'Statistics HUD'],
            ['hardware', '3D Hardware'],
            ['systems', 'Engineering Systems'],
            ['requirements', 'Operational Requirements'],
            ['limitations', 'Limitations & Risks'],
            ['readiness', 'Mission Readiness'],
          ] as [TabId, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={activeTab === id}
            className={`ml-tab ${activeTab === id ? 'is-active' : ''}`}
            onClick={() => setActiveTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'statistics' && (
        <SpacecraftStatisticsHUD
          data={{
            code: 'VGR-1',
            modelName: 'Voyager 1',
            meterLabel: 'RTG',
            meterPct: Math.round((rtgPowerW / 470) * 100),
            ringTitle: 'Mission Readiness',
            ringPct: Math.round((readinessChecks.filter((c) => c.passed).length / readinessChecks.length) * 100),
            ringSublabel: 'Checks Passed',
            primaryMetricLabel: 'Dry Launch Mass (Verified)',
            primaryMetricValue: '721.9 kg',
            logRows: [
              { key: 'MHW-RTG', status: rtgPowerW >= 220 ? 'NOMINAL' : 'FAULT', value: `${rtgPowerW} W` },
              { key: 'HGA-3.7M', status: pointingErrorDeg <= 0.5 ? 'NOMINAL' : 'FAULT', value: `${pointingErrorDeg.toFixed(1)}°` },
              { key: 'DSN-70M', status: dsnWindowOpen ? 'READY' : 'PENDING', value: '160 bps' },
              { key: 'AACS-THR', status: hydrazineNominal ? 'NOMINAL' : 'FAULT', value: hydrazineNominal ? '16 THR' : 'DEGRADED' },
              { key: 'CCS/FDS', status: computerNominal ? 'READY' : 'PENDING', value: '~69 KB' },
            ],
            radarTitle: 'Interstellar Link & Power Profile',
            radarAxes: [
              { label: 'RTG W', pct: Math.round((rtgPowerW / 470) * 100) },
              { label: 'HGA Lock', pct: Math.max(10, Math.round(100 - pointingErrorDeg * 50)) },
              { label: 'DSN 70m', pct: dsnWindowOpen ? 95 : 20 },
              { label: 'AACS', pct: hydrazineNominal ? 90 : 35 },
              { label: 'CCS/FDS', pct: computerNominal ? 95 : 25 },
            ],
            verifiedSpecsCount: VOYAGER_VERIFIED_SPECS.length,
            systemsCount: VOYAGER_SYSTEMS.length,
            curveTitle: 'RTG Output Decay Across Decades',
            xLabels: ['1977', '1990', '2005', '2015', '2025+'],
            curves: [
              { name: 'RTG Output (%)', color: '#2dd4bf', points: [100, 82, 65, 55, Math.round((rtgPowerW / 470) * 100)] },
              { name: 'Downlink Margin', color: '#38bdf8', points: [98, 88, 72, 58, dsnWindowOpen ? 50 : 18] },
            ],
            profileNoteTitle: 'Interstellar Mission Summary',
            profileNoteText:
              'Launched September 5, 1977. Crossed the heliopause in August 2012 and operates >160 AU from Earth with ~4 W/year Pu-238 RTG power decay.',
            kpis: [
              { signalId: 'SPEC-01', label: 'Distance from Earth', value: '>160', unit: 'AU', source: 'NASA/JPL' },
              { signalId: 'SPEC-02', label: 'Downlink Bitrate', value: '160', unit: 'bps', source: 'NASA DSN' },
              { signalId: 'SPEC-03', label: 'One-Way Light Time', value: '>22', unit: 'hours', source: 'Orbital', alert: !dsnWindowOpen },
            ],
          }}
        />
      )}

      {activeTab === 'overview' && (
        <div className="ml-grid-4">
          <div className="ml-card">
            <span className="ml-label">Key Information</span>
            <p style={{ fontSize: 13, lineHeight: 1.5, marginTop: 8 }}>{VOYAGER_OVERVIEW.missionPurpose}</p>
            <div className="ml-kv"><span>Destination</span><span>{VOYAGER_OVERVIEW.destination}</span></div>
          </div>
          <div className="ml-card">
            <span className="ml-label">Verified Specifications</span>
            <div style={{ marginTop: 8 }}>
              {VOYAGER_VERIFIED_SPECS.map((s) => (
                <div key={s.label} className="ml-kv">
                  <span>{s.label}</span>
                  <span title={s.source}>{s.value} {s.unit}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="ml-card">
            <span className="ml-label">Limitations</span>
            <ul style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: 12, lineHeight: 1.5, color: 'var(--ml-muted)' }}>
              {VOYAGER_LIMITATIONS.slice(0, 4).map((item) => <li key={item} style={{ marginBottom: 6 }}>{item}</li>)}
            </ul>
          </div>
          <div className="ml-card">
            <span className="ml-label">Mission Achievements</span>
            <ul style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: 12, lineHeight: 1.5 }}>
              {VOYAGER_OVERVIEW.achievements.map((ach) => <li key={ach} style={{ marginBottom: 6 }}>{ach}</li>)}
            </ul>
          </div>
        </div>
      )}

      {activeTab === 'hardware' && (
        <div className="ml-card">
          <span className="ml-label">3D Hardware Explorer — Component Guide</span>
          <div className="ml-grid-2" style={{ marginTop: 12 }}>
            {VOYAGER_HARDWARE_NOTES.map((part) => (
              <div key={part.id} className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
                <div style={{ fontWeight: 600, fontSize: 14 }}>{part.name}</div>
                <div style={{ fontSize: 12, color: 'var(--ml-cyan)', marginTop: 2 }}>Location: {part.location}</div>
                <p style={{ fontSize: 12, color: 'var(--ml-muted)', margin: '6px 0 0' }}>{part.purpose}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'systems' && (
        <VisualEngineeringPanel
          systems={VOYAGER_SYSTEMS}
          powerFlow={{
            sourceLabel: '3 × MHW-RTG (Pu-238)',
            sourceValue: `${rtgPowerW} W`,
            sourceNumeric: rtgPowerW,
            sourceMax: 470,
            sourceUnit: 'W',
            storageLabel: '30 V DC Bus (No Battery)',
            storagePct: Math.round((rtgPowerW / 470) * 100),
            loadsLabel: 'HGA • AACS • FDS/CCS',
            commsPath: '3.7 m HGA → DSN 70m',
            commsStatus: dsnWindowOpen ? '160 bps Ready' : 'Offline',
          }}
        />
      )}

      {activeTab === 'requirements' && (
        <div className="ml-card">
          <span className="ml-label">Visual Engineering Requirements (User-Configurable Training Inputs)</span>
          <div className="ml-grid-2" style={{ marginTop: 12 }}>
            <div className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: 13 }}>RTG Power Available</strong>
                <span className={`ml-badge ${rtgPowerW >= 220 ? 'ml-badge-ok' : 'ml-badge-fail'}`}>
                  {rtgPowerW >= 220 ? 'PASS' : 'FAIL'} ({rtgPowerW} / 220 W min)
                </span>
              </div>
              <div className="ml-gauge-track">
                <div className="ml-gauge-fill" style={{ width: `${(rtgPowerW / 470) * 100}%`, background: rtgPowerW >= 220 ? 'var(--ml-cyan)' : 'var(--ml-red)' }} />
              </div>
              <input type="range" min={180} max={470} value={rtgPowerW} onChange={(e) => setRtgPowerW(Number(e.target.value))} style={{ width: '100%', marginTop: 8 }} />
              <div style={{ fontSize: 11, color: 'var(--ml-muted)', marginTop: 4 }}>Pu-238 decay requires sufficient margin for TWTA, heaters, and FDS.</div>
            </div>

            <div className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: 13 }}>HGA Pointing Error</strong>
                <span className={`ml-badge ${pointingErrorDeg <= 0.5 ? 'ml-badge-ok' : 'ml-badge-fail'}`}>
                  {pointingErrorDeg <= 0.5 ? 'PASS' : 'FAIL'} ({pointingErrorDeg.toFixed(1)}° / 0.5° max)
                </span>
              </div>
              <div className="ml-gauge-track">
                <div className="ml-gauge-fill" style={{ width: `${Math.max(10, 100 - (pointingErrorDeg / 1.5) * 100)}%`, background: pointingErrorDeg <= 0.5 ? 'var(--ml-green)' : 'var(--ml-red)' }} />
              </div>
              <input type="range" min={0} max={1.5} step={0.1} value={pointingErrorDeg} onChange={(e) => setPointingErrorDeg(Number(e.target.value))} style={{ width: '100%', marginTop: 8 }} />
              <div style={{ fontSize: 11, color: 'var(--ml-muted)', marginTop: 4 }}>Narrow X-band beam requires tight Earth-pointing accuracy.</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 12 }}>
            <button type="button" className={`ml-btn ${dsnWindowOpen ? 'is-active' : ''}`} onClick={() => setDsnWindowOpen((v) => !v)}>
              DSN 70m Window: {dsnWindowOpen ? 'Open' : 'Closed'}
            </button>
            <button type="button" className={`ml-btn ${hydrazineNominal ? 'is-active' : ''}`} onClick={() => setHydrazineNominal((v) => !v)}>
              Hydrazine: {hydrazineNominal ? 'Nominal' : 'Degraded'}
            </button>
            <button type="button" className={`ml-btn ${computerNominal ? 'is-active' : ''}`} onClick={() => setComputerNominal((v) => !v)}>
              FDS/CCS Check: {computerNominal ? 'Passed' : 'Pending'}
            </button>
          </div>
        </div>
      )}

      {activeTab === 'limitations' && <RisksVisualPanel risks={voyagerRisks} />}

      {activeTab === 'readiness' && <ReadinessVisualPanel checks={readinessChecks} />}

      {showBriefingModal && (
        <MissionPreparationModal
          onClose={() => setShowBriefingModal(false)}
          config={{
            spacecraftName: VOYAGER_OVERVIEW.name,
            historicalContext: 'Launched 1977; crossed the heliopause in August 2012 and continues operating in interstellar space.',
            missionType: 'RTG-Powered Interstellar Probe',
            environment: VOYAGER_OVERVIEW.destination,
            objective: VOYAGER_OVERVIEW.missionPurpose,
            mainChallenge: 'Managing ~4 W/year Pu-238 power decay and >22h one-way light time while keeping HGA locked on Earth.',
            successCriteria: [
              'RTG power available >= 220 W.',
              'HGA pointing error <= 0.5°.',
              'DSN 70m track window open.',
            ],
            secondaryObjectives: [
              'Conserve hydrazine propellant via minimal thruster pulses.',
              'Maintain FDS/CCS memory integrity.',
            ],
            missionPlan: [
              { stage: 'Stage 1', title: 'RTG Power Allocation', task: 'Balance ~4 W/year Pu-238 decay across heaters and instruments.', constraint: 'RTG >= 220 W', decisionPoint: 'Shed non-essential loads if bus voltage margin drops.' },
              { stage: 'Stage 2', title: 'AACS Earth Pointing', task: 'Maintain 3.7 m HGA alignment using hydrazine thrusters.', constraint: 'Pointing error <= 0.5°', decisionPoint: 'Switch thruster branch if clogging degrades attitude.' },
              { stage: 'Stage 3', title: 'DSN 70m Downlink', task: 'Transmit 160 bps interstellar particle/field telemetry.', constraint: '>22h one-way light time', decisionPoint: 'Queue high-priority FDS frames for next 70m pass.' },
            ],
            systems: VOYAGER_SYSTEMS,
            checks: [
              { id: 'rtg', label: 'RTG Power Budget', status: rtgPowerW >= 220 ? 'PASS' : 'FAILED', detail: `${rtgPowerW} W`, resolution: 'Increase RTG power >= 220 W in Step 3.', required: true },
              { id: 'pointing', label: 'HGA Pointing Accuracy', status: pointingErrorDeg <= 0.5 ? 'PASS' : 'FAILED', detail: `${pointingErrorDeg.toFixed(1)}°`, resolution: 'Reduce pointing error <= 0.5° in Step 3.', required: true },
              { id: 'dsn', label: 'DSN 70m Track Window', status: dsnWindowOpen ? 'PASS' : 'FAILED', detail: dsnWindowOpen ? 'Open' : 'Closed', resolution: 'Open DSN 70m window in Step 3.', required: true },
              { id: 'hydrazine', label: 'AACS Hydrazine Thrusters', status: hydrazineNominal ? 'PASS' : 'WARNING', detail: hydrazineNominal ? 'Nominal' : 'Degraded', resolution: 'Switch to nominal thruster branch.', required: false },
              { id: 'fds', label: 'CCS / FDS Memory Check', status: computerNominal ? 'PASS' : 'PENDING', detail: computerNominal ? 'Verified' : 'Pending', resolution: 'Run FDS/CCS check in Step 3.', required: true },
            ],
            renderResourceControls: () => (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <label className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>RTG Power Available: {rtgPowerW} W</div>
                  <input type="range" min={180} max={470} value={rtgPowerW} onChange={(e) => setRtgPowerW(Number(e.target.value))} style={{ width: '100%', marginTop: 6 }} />
                </label>
                <label className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>HGA Pointing Error: {pointingErrorDeg.toFixed(1)}°</div>
                  <input type="range" min={0} max={1.5} step={0.1} value={pointingErrorDeg} onChange={(e) => setPointingErrorDeg(Number(e.target.value))} style={{ width: '100%', marginTop: 6 }} />
                </label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button type="button" className={`ml-btn ${dsnWindowOpen ? 'is-active' : ''}`} onClick={() => setDsnWindowOpen((v) => !v)}>DSN 70m: {dsnWindowOpen ? 'Open' : 'Closed'}</button>
                  <button type="button" className={`ml-btn ${hydrazineNominal ? 'is-active' : ''}`} onClick={() => setHydrazineNominal((v) => !v)}>Hydrazine: {hydrazineNominal ? 'Nominal' : 'Degraded'}</button>
                  <button type="button" className={`ml-btn ${computerNominal ? 'is-active' : ''}`} onClick={() => setComputerNominal((v) => !v)}>FDS/CCS: {computerNominal ? 'Passed' : 'Pending'}</button>
                </div>
              </div>
            ),
            briefing: {
              startingConditions: `RTG ${rtgPowerW} W, Pointing Error ${pointingErrorDeg.toFixed(1)}°, DSN ${dsnWindowOpen ? 'Open' : 'Closed'}.`,
              constraints: '>22h one-way light time; 160 bps downlink; 69 KB total memory.',
              expectedChallenges: 'Irreversible Pu-238 decay requiring heater/instrument load shedding.',
              availableResources: '3 × MHW-RTG, 3.7 m HGA, 16 hydrazine thrusters, CCS/FDS/AACS.',
            },
          }}
        />
      )}
    </div>
  );
};
