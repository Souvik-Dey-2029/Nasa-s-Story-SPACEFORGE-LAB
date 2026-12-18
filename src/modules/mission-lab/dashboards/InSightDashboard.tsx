import React, { useState } from 'react';
import { HardwareViewer3D } from '../components/HardwareViewer3D';
import { VisualEngineeringPanel } from '../components/VisualEngineeringPanel';
import { MissionPreparationModal } from '../components/MissionPreparationModal';
import { RadialGauge, ReadinessVisualPanel, RisksVisualPanel, type RiskItem } from '../components/AerospaceVisuals';
import { SpacecraftStatisticsHUD } from '../components/SpacecraftStatisticsHUD';
import {
  INSIGHT_HARDWARE_NOTES,
  INSIGHT_LIMITATIONS,
  INSIGHT_OVERVIEW,
  INSIGHT_SYSTEMS,
  INSIGHT_VERIFIED_SPECS,
} from '../data/insightData';

type TabId = 'overview' | 'statistics' | 'hardware' | 'systems' | 'requirements' | 'limitations' | 'readiness';

export const InSightDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [showBriefingModal, setShowBriefingModal] = useState(false);

  // User-configurable training inputs
  const [solarOutputW, setSolarOutputW] = useState<number>(420);
  const [batterySoc, setBatterySoc] = useState<number>(78);
  const [wtsDeployed, setWtsDeployed] = useState<boolean>(true);
  const [relayOpen, setRelayOpen] = useState<boolean>(true);
  const [levelCheck, setLevelCheck] = useState<boolean>(false);

  const readinessChecks = [
    { id: 'solar', label: 'Solar array output >= 250 W (training threshold)', passed: solarOutputW >= 250, detail: `${solarOutputW} W` },
    { id: 'battery', label: 'Battery SoC >= 65% (training threshold)', passed: batterySoc >= 65, detail: `${batterySoc}%` },
    { id: 'wts', label: 'SEIS Wind & Thermal Shield deployed', passed: wtsDeployed, detail: wtsDeployed ? 'Deployed' : 'Not Deployed' },
    { id: 'relay', label: 'UHF orbiter relay window open', passed: relayOpen, detail: relayOpen ? 'Open' : 'Closed' },
    { id: 'level', label: 'Lander leveling & deck check completed', passed: levelCheck, detail: levelCheck ? 'Verified' : 'Pending' },
  ];

  const allReady = readinessChecks.every((c) => c.passed);

  const insightRisks: RiskItem[] = [
    {
      id: 'stationary-dust',
      title: 'Stationary Solar Dust Accumulation',
      subsystem: 'Dual Circular Solar Arrays',
      severity: 'High',
      limitation: 'Stationary lander cannot drive to wind-swept slopes or wipe its panels.',
      consequence: 'Dust coating steadily reduced solar output until mission end in Dec 2022.',
    },
    {
      id: 'hp3-soil',
      title: 'Cohesive Regolith Penetration Failure',
      subsystem: 'HP3 Heat Flow Probe',
      severity: 'Medium',
      limitation: 'Martian duricrust lacked expected soil friction for self-hammering.',
      consequence: 'HP3 could not reach target 3–5 m depth and was retired in Jan 2021.',
    },
    {
      id: 'wind-noise',
      title: 'Wind & Thermal Seismic Noise',
      subsystem: 'SEIS Seismometer',
      severity: 'Medium',
      limitation: 'Ultra-sensitive pendulums detect Martian wind gusts and temperature swings.',
      consequence: 'Requires Wind & Thermal Shield (WTS) and quiet lander state for clean data.',
    },
    {
      id: 'relay-windows',
      title: 'Scheduled UHF Relay Windows',
      subsystem: 'UHF / X-Band Comms',
      severity: 'Low',
      limitation: 'Cannot transmit continuously; relies on Mars orbiter overhead passes.',
      consequence: 'Data downlink is queued between scheduled orbiter passes.',
    },
  ];

  return (
    <div className="ml-main">
      <div className="ml-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>{INSIGHT_OVERVIEW.name}</h1>
            <span className="ml-badge">Planetary Geophysics</span>
            <span className="ml-badge ml-badge-warn">{INSIGHT_OVERVIEW.historicalStatus}</span>
          </div>
          <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--ml-muted)' }}>
            {INSIGHT_OVERVIEW.destination} • Launched {INSIGHT_OVERVIEW.launchDate} • Landed {INSIGHT_OVERVIEW.landingDate}
          </p>
        </div>
        <button type="button" className="ml-btn" onClick={() => setActiveTab('readiness')}>
          Readiness ({readinessChecks.filter((c) => c.passed).length}/{readinessChecks.length})
        </button>
      </div>

      <div className="ml-hero-grid">
        <HardwareViewer3D
          modelPath="/models/insight.glb"
          spacecraftName="InSight Lander"
          singleMeshNote="6-mesh GLB"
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
              <RadialGauge value={solarOutputW} max={700} label="Solar" unit="W" size={92} color={solarOutputW >= 250 ? '#38bdf8' : '#ef4444'} />
              <RadialGauge value={batterySoc} max={100} label="Battery" unit="%" size={92} color={batterySoc >= 65 ? '#22c55e' : '#f59e0b'} />
            </div>
            <div className="ml-kv"><span>SEIS Shield</span><span>{wtsDeployed ? 'Deployed' : 'Stowed'}</span></div>
            <div className="ml-kv"><span>UHF Relay</span><span>{relayOpen ? 'Window Open' : 'Offline'}</span></div>
            <div className="ml-kv" style={{ borderBottom: 'none' }}><span>Level Check</span><span>{levelCheck ? 'Verified' : 'Not Run'}</span></div>
          </div>

          <div className="ml-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span className="ml-label">Quick Actions</span>
            <button type="button" className="ml-btn-primary" onClick={() => setShowBriefingModal(true)}>Start Mission</button>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <button type="button" className="ml-btn" onClick={() => setActiveTab('systems')}>View Systems</button>
              <button type="button" className="ml-btn" onClick={() => setLevelCheck((v) => !v)}>
                {levelCheck ? 'Reset Check' : 'Run Level Check'}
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
            code: 'INS-18',
            modelName: 'InSight',
            meterLabel: 'Battery',
            meterPct: batterySoc,
            ringTitle: 'Mission Readiness',
            ringPct: Math.round((readinessChecks.filter((c) => c.passed).length / readinessChecks.length) * 100),
            ringSublabel: 'Checks Passed',
            primaryMetricLabel: 'Marsquakes Detected (Verified)',
            primaryMetricValue: '1,300+',
            logRows: [
              { key: 'SOLAR-2X', status: solarOutputW >= 250 ? 'NOMINAL' : 'FAULT', value: `${solarOutputW} W` },
              { key: 'LI-ION', status: batterySoc >= 65 ? 'NOMINAL' : 'FAULT', value: `${batterySoc}%` },
              { key: 'SEIS-WTS', status: wtsDeployed ? 'READY' : 'PENDING', value: wtsDeployed ? 'SHIELDED' : 'EXPOSED' },
              { key: 'UHF-REL', status: relayOpen ? 'READY' : 'PENDING', value: relayOpen ? 'OPEN' : 'CLOSED' },
              { key: 'IDA-ARM', status: levelCheck ? 'NOMINAL' : 'PENDING', value: '2.4 m' },
            ],
            radarTitle: 'Geophysical Lander Capability',
            radarAxes: [
              { label: 'Solar W', pct: Math.round((solarOutputW / 700) * 100) },
              { label: 'Battery', pct: batterySoc },
              { label: 'SEIS WTS', pct: wtsDeployed ? 95 : 30 },
              { label: 'UHF Link', pct: relayOpen ? 90 : 20 },
              { label: 'Level', pct: levelCheck ? 95 : 25 },
            ],
            verifiedSpecsCount: INSIGHT_VERIFIED_SPECS.length,
            systemsCount: INSIGHT_SYSTEMS.length,
            curveTitle: 'Solar Output vs. Battery Reserve (Training)',
            xLabels: ['Sol 1', 'Sol 400', 'Sol 800', 'Sol 1200', 'Current'],
            curves: [
              { name: 'Solar Array (%)', color: '#2dd4bf', points: [95, 76, 58, 34, Math.round((solarOutputW / 700) * 100)] },
              { name: 'Battery SoC (%)', color: '#38bdf8', points: [92, 85, 78, 60, batterySoc] },
            ],
            profileNoteTitle: 'Elysium Planitia Summary',
            profileNoteText:
              'Landed November 26, 2018. Operated 1,440+ sols until December 2022, mapping Mars’s crust, mantle, and liquid core via SEIS.',
            kpis: [
              { signalId: 'SPEC-01', label: 'Lander Mass', value: '358', unit: 'kg', source: 'NASA/JPL' },
              { signalId: 'SPEC-02', label: 'BOL Solar Output', value: '600–700', unit: 'W', source: 'NASA/JPL' },
              { signalId: 'SPEC-03', label: 'IDA Arm Reach', value: '2.4', unit: 'm', source: 'NASA/JPL', alert: !wtsDeployed },
            ],
          }}
        />
      )}

      {activeTab === 'overview' && (
        <div className="ml-grid-4">
          <div className="ml-card">
            <span className="ml-label">Key Information</span>
            <p style={{ fontSize: 13, lineHeight: 1.5, marginTop: 8 }}>{INSIGHT_OVERVIEW.missionPurpose}</p>
            <div className="ml-kv"><span>End of Mission</span><span>{INSIGHT_OVERVIEW.endOfMission}</span></div>
          </div>
          <div className="ml-card">
            <span className="ml-label">Verified Specifications</span>
            <div style={{ marginTop: 8 }}>
              {INSIGHT_VERIFIED_SPECS.map((s) => (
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
              {INSIGHT_LIMITATIONS.map((item) => <li key={item} style={{ marginBottom: 6 }}>{item}</li>)}
            </ul>
          </div>
          <div className="ml-card">
            <span className="ml-label">Mission Achievements</span>
            <ul style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: 12, lineHeight: 1.5 }}>
              {INSIGHT_OVERVIEW.achievements.map((ach) => <li key={ach} style={{ marginBottom: 6 }}>{ach}</li>)}
            </ul>
          </div>
        </div>
      )}

      {activeTab === 'hardware' && (
        <div className="ml-card">
          <span className="ml-label">3D Hardware Explorer — Component Guide</span>
          <div className="ml-grid-2" style={{ marginTop: 12 }}>
            {INSIGHT_HARDWARE_NOTES.map((part) => (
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
          systems={INSIGHT_SYSTEMS}
          powerFlow={{
            sourceLabel: 'Dual 2.15m Solar Arrays',
            sourceValue: `${solarOutputW} W`,
            sourceNumeric: solarOutputW,
            sourceMax: 700,
            sourceUnit: 'W',
            storageLabel: 'Li-Ion Battery',
            storagePct: batterySoc,
            loadsLabel: 'SEIS • HP3 • Thermal • UHF',
            commsPath: 'UHF Orbiter / X-Band',
            commsStatus: relayOpen ? 'Window Open' : 'Offline',
          }}
        />
      )}

      {activeTab === 'requirements' && (
        <div className="ml-card">
          <span className="ml-label">Visual Engineering Requirements (User-Configurable Training Inputs)</span>
          <div className="ml-grid-2" style={{ marginTop: 12 }}>
            <div className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: 13 }}>Solar Array Output</strong>
                <span className={`ml-badge ${solarOutputW >= 250 ? 'ml-badge-ok' : 'ml-badge-fail'}`}>
                  {solarOutputW >= 250 ? 'PASS' : 'FAIL'} ({solarOutputW} / 250 W min)
                </span>
              </div>
              <div className="ml-gauge-track">
                <div className="ml-gauge-fill" style={{ width: `${(solarOutputW / 700) * 100}%`, background: solarOutputW >= 250 ? 'var(--ml-cyan)' : 'var(--ml-red)' }} />
              </div>
              <input type="range" min={50} max={700} value={solarOutputW} onChange={(e) => setSolarOutputW(Number(e.target.value))} style={{ width: '100%', marginTop: 8 }} />
              <div style={{ fontSize: 11, color: 'var(--ml-muted)', marginTop: 4 }}>Powers SEIS continuous monitoring and overnight survival heaters.</div>
            </div>

            <div className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: 13 }}>Battery State of Charge</strong>
                <span className={`ml-badge ${batterySoc >= 65 ? 'ml-badge-ok' : 'ml-badge-fail'}`}>
                  {batterySoc >= 65 ? 'PASS' : 'FAIL'} ({batterySoc}% / 65% min)
                </span>
              </div>
              <div className="ml-gauge-track">
                <div className="ml-gauge-fill" style={{ width: `${batterySoc}%`, background: batterySoc >= 65 ? 'var(--ml-green)' : 'var(--ml-red)' }} />
              </div>
              <input type="range" min={10} max={100} value={batterySoc} onChange={(e) => setBatterySoc(Number(e.target.value))} style={{ width: '100%', marginTop: 8 }} />
              <div style={{ fontSize: 11, color: 'var(--ml-muted)', marginTop: 4 }}>Bridges Martian night and dust-storm power dips.</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 12 }}>
            <button type="button" className={`ml-btn ${wtsDeployed ? 'is-active' : ''}`} onClick={() => setWtsDeployed((v) => !v)}>
              SEIS Shield: {wtsDeployed ? 'Deployed' : 'Not Deployed'}
            </button>
            <button type="button" className={`ml-btn ${relayOpen ? 'is-active' : ''}`} onClick={() => setRelayOpen((v) => !v)}>
              UHF Relay: {relayOpen ? 'Open' : 'Closed'}
            </button>
            <button type="button" className={`ml-btn ${levelCheck ? 'is-active' : ''}`} onClick={() => setLevelCheck((v) => !v)}>
              Level Check: {levelCheck ? 'Passed' : 'Pending'}
            </button>
          </div>
        </div>
      )}

      {activeTab === 'limitations' && <RisksVisualPanel risks={insightRisks} />}

      {activeTab === 'readiness' && <ReadinessVisualPanel checks={readinessChecks} />}

      {showBriefingModal && (
        <MissionPreparationModal
          onClose={() => setShowBriefingModal(false)}
          config={{
            spacecraftName: INSIGHT_OVERVIEW.name,
            historicalContext: 'Operated at Elysium Planitia (2018–2022), detecting over 1,300 marsquakes before dust covered its solar arrays.',
            missionType: 'Stationary Geophysical Lander',
            environment: INSIGHT_OVERVIEW.destination,
            objective: INSIGHT_OVERVIEW.missionPurpose,
            mainChallenge: 'Maintaining solar power under dust accumulation while keeping SEIS seismometer thermally stable and wind-shielded.',
            successCriteria: [
              'Solar array output >= 250 W.',
              'Battery SoC >= 65%.',
              'SEIS Wind & Thermal Shield deployed.',
            ],
            secondaryObjectives: [
              'Maintain quiet lander state during seismic windows.',
              'Buffer waveform data for UHF orbiter relays.',
            ],
            missionPlan: [
              { stage: 'Stage 1', title: 'Solar & Thermal Check', task: 'Assess dust-impacted solar output and battery reserve.', constraint: 'Solar >= 250 W', decisionPoint: 'Enter low-power mode if dust reduces array output.' },
              { stage: 'Stage 2', title: 'SEIS Recording Window', task: 'Monitor marsquakes and meteorite impacts under WTS shield.', constraint: 'WTS deployed', decisionPoint: 'Pause deck activity to prevent seismic noise.' },
              { stage: 'Stage 3', title: 'UHF Orbiter Relay', task: 'Uplink commands and downlink seismic waveforms.', constraint: 'Scheduled orbiter pass', decisionPoint: 'Trim non-critical telemetry if battery < 65%.' },
            ],
            systems: INSIGHT_SYSTEMS,
            checks: [
              { id: 'solar', label: 'Solar Array Output', status: solarOutputW >= 250 ? 'PASS' : 'FAILED', detail: `${solarOutputW} W`, resolution: 'Increase solar output >= 250 W in Step 3.', required: true },
              { id: 'battery', label: 'Battery Reserve', status: batterySoc >= 65 ? 'PASS' : 'FAILED', detail: `${batterySoc}%`, resolution: 'Increase battery SoC >= 65% in Step 3.', required: true },
              { id: 'wts', label: 'SEIS Wind & Thermal Shield', status: wtsDeployed ? 'PASS' : 'WARNING', detail: wtsDeployed ? 'Deployed' : 'Stowed', resolution: 'Deploy WTS over SEIS for clean seismic data.', required: false },
              { id: 'relay', label: 'UHF Orbiter Relay', status: relayOpen ? 'PASS' : 'FAILED', detail: relayOpen ? 'Open' : 'Closed', resolution: 'Open UHF relay window in Step 3.', required: true },
              { id: 'level', label: 'Lander Leveling Check', status: levelCheck ? 'PASS' : 'PENDING', detail: levelCheck ? 'Verified' : 'Pending', resolution: 'Run Level Check in Step 3.', required: true },
            ],
            renderResourceControls: () => (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <label className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>Solar Array Output: {solarOutputW} W</div>
                  <input type="range" min={50} max={700} value={solarOutputW} onChange={(e) => setSolarOutputW(Number(e.target.value))} style={{ width: '100%', marginTop: 6 }} />
                </label>
                <label className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>Battery SoC: {batterySoc}%</div>
                  <input type="range" min={10} max={100} value={batterySoc} onChange={(e) => setBatterySoc(Number(e.target.value))} style={{ width: '100%', marginTop: 6 }} />
                </label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button type="button" className={`ml-btn ${wtsDeployed ? 'is-active' : ''}`} onClick={() => setWtsDeployed((v) => !v)}>SEIS Shield: {wtsDeployed ? 'Deployed' : 'Stowed'}</button>
                  <button type="button" className={`ml-btn ${relayOpen ? 'is-active' : ''}`} onClick={() => setRelayOpen((v) => !v)}>UHF Relay: {relayOpen ? 'Open' : 'Closed'}</button>
                  <button type="button" className={`ml-btn ${levelCheck ? 'is-active' : ''}`} onClick={() => setLevelCheck((v) => !v)}>Level Check: {levelCheck ? 'Passed' : 'Pending'}</button>
                </div>
              </div>
            ),
            briefing: {
              startingConditions: `Solar ${solarOutputW} W, Battery ${batterySoc}%, WTS ${wtsDeployed ? 'Deployed' : 'Stowed'}.`,
              constraints: 'Stationary lander; cannot drive to wind-swept slopes or clean panels.',
              expectedChallenges: 'Dust accumulation on arrays and Martian wind noise on SEIS.',
              availableResources: 'Dual 2.15 m solar arrays, Li-Ion battery, SEIS, IDA arm, UHF relay.',
            },
          }}
        />
      )}
    </div>
  );
};
