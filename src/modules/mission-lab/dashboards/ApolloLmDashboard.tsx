import React, { useState } from 'react';
import { HardwareViewer3D } from '../components/HardwareViewer3D';
import { VisualEngineeringPanel } from '../components/VisualEngineeringPanel';
import { MissionPreparationModal } from '../components/MissionPreparationModal';
import { RadialGauge, ReadinessVisualPanel, RisksVisualPanel, type RiskItem } from '../components/AerospaceVisuals';
import { SpacecraftStatisticsHUD } from '../components/SpacecraftStatisticsHUD';
import {
  APOLLO_LM_HARDWARE_NOTES,
  APOLLO_LM_LIMITATIONS,
  APOLLO_LM_OVERVIEW,
  APOLLO_LM_SYSTEMS,
  APOLLO_LM_VERIFIED_SPECS,
} from '../data/apolloLmData';

type TabId = 'overview' | 'statistics' | 'hardware' | 'systems' | 'requirements' | 'limitations' | 'readiness';

export const ApolloLmDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [showBriefingModal, setShowBriefingModal] = useState(false);

  // User-configurable training inputs
  const [descentPropellantPct, setDescentPropellantPct] = useState<number>(45);
  const [batteryReservePct, setBatteryReservePct] = useState<number>(85);
  const [radarLock, setRadarLock] = useState<boolean>(true);
  const [agcNominal, setAgcNominal] = useState<boolean>(true);
  const [pyroCheck, setPyroCheck] = useState<boolean>(false);

  const readinessChecks = [
    { id: 'prop', label: 'Descent propellant >= 15% (training threshold)', passed: descentPropellantPct >= 15, detail: `${descentPropellantPct}%` },
    { id: 'batt', label: 'Silver-Zinc battery reserve >= 75%', passed: batteryReservePct >= 75, detail: `${batteryReservePct}%` },
    { id: 'radar', label: 'Landing Radar lock acquired', passed: radarLock, detail: radarLock ? 'Locked' : 'No Lock' },
    { id: 'agc', label: 'AGC / PGNCS guidance nominal', passed: agcNominal, detail: agcNominal ? 'Nominal' : 'Alarm' },
    { id: 'pyro', label: 'Ascent stage pyrotechnic check completed', passed: pyroCheck, detail: pyroCheck ? 'Verified' : 'Pending' },
  ];

  const allReady = readinessChecks.every((c) => c.passed);

  const apolloRisks: RiskItem[] = [
    {
      id: 'hover-fuel',
      title: 'Limited Descent Hover Fuel',
      subsystem: 'Descent Propulsion (DPS)',
      severity: 'High',
      limitation: 'Single-use hypergolic propellant; Apollo 11 landed with ~25s of hover fuel left.',
      consequence: 'Fuel exhaustion prior to touchdown requires immediate Ascent Stage abort.',
    },
    {
      id: 'non-rechargeable',
      title: 'Non-Rechargeable Silver-Zinc Batteries',
      subsystem: 'Electrical Power (28 V DC)',
      severity: 'High',
      limitation: 'No solar panels or fuel cells; finite primary battery capacity.',
      consequence: 'Strictly limits lunar surface stay duration and power-heavy operations.',
    },
    {
      id: 'agc-ram',
      title: '2,048-Word AGC RAM Limit',
      subsystem: 'PGNCS / AGC',
      severity: 'Medium',
      limitation: 'Apollo Guidance Computer has only 2K words of erasable RAM.',
      consequence: 'Radar/telemetry overload triggers 1201/1202 executive overflow alarms.',
    },
    {
      id: 'single-aps',
      title: 'Single-String Ascent Engine',
      subsystem: 'Ascent Propulsion (APS)',
      severity: 'High',
      limitation: 'Fixed-thrust ascent engine has no backup engine.',
      consequence: 'Must ignite reliably on first attempt to return crew to lunar orbit.',
    },
  ];

  return (
    <div className="ml-main">
      <div className="ml-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>{APOLLO_LM_OVERVIEW.name}</h1>
            <span className="ml-badge">{APOLLO_LM_OVERVIEW.designation}</span>
            <span className="ml-badge ml-badge-warn">{APOLLO_LM_OVERVIEW.historicalStatus}</span>
          </div>
          <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--ml-muted)' }}>
            {APOLLO_LM_OVERVIEW.destination} • Launched {APOLLO_LM_OVERVIEW.launchDate} • Landed {APOLLO_LM_OVERVIEW.landingDate}
          </p>
        </div>
        <button type="button" className="ml-btn" onClick={() => setActiveTab('readiness')}>
          Readiness ({readinessChecks.filter((c) => c.passed).length}/{readinessChecks.length})
        </button>
      </div>

      <div className="ml-hero-grid">
        <HardwareViewer3D
          modelPath="/models/lunar-module.glb"
          spacecraftName="Apollo Lunar Module (Eagle)"
          singleMeshNote="134-mesh GLB (Descent + Ascent)"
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
              <RadialGauge value={descentPropellantPct} max={100} label="DPS Fuel" unit="%" size={92} color={descentPropellantPct >= 15 ? '#38bdf8' : '#ef4444'} />
              <RadialGauge value={batteryReservePct} max={100} label="AgZn Batt" unit="%" size={92} color={batteryReservePct >= 75 ? '#22c55e' : '#f59e0b'} />
            </div>
            <div className="ml-kv"><span>Landing Radar</span><span>{radarLock ? 'Locked' : 'Offline'}</span></div>
            <div className="ml-kv"><span>AGC / PGNCS</span><span>{agcNominal ? 'Nominal' : 'Alarm'}</span></div>
            <div className="ml-kv" style={{ borderBottom: 'none' }}><span>Ascent Pyro Check</span><span>{pyroCheck ? 'Verified' : 'Not Run'}</span></div>
          </div>

          <div className="ml-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span className="ml-label">Quick Actions</span>
            <button type="button" className="ml-btn-primary" onClick={() => setShowBriefingModal(true)}>Start Mission</button>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <button type="button" className="ml-btn" onClick={() => setActiveTab('systems')}>View Systems</button>
              <button type="button" className="ml-btn" onClick={() => setPyroCheck((v) => !v)}>
                {pyroCheck ? 'Reset Check' : 'Run Pyro Check'}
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
            code: 'LM-5',
            modelName: 'Eagle',
            meterLabel: 'DPS Fuel',
            meterPct: descentPropellantPct,
            ringTitle: 'Mission Readiness',
            ringPct: Math.round((readinessChecks.filter((c) => c.passed).length / readinessChecks.length) * 100),
            ringSublabel: 'Checks Passed',
            primaryMetricLabel: 'LM-5 Wet Launch Mass (Verified)',
            primaryMetricValue: '15,103 kg',
            logRows: [
              { key: 'DPS-ENG', status: descentPropellantPct >= 15 ? 'NOMINAL' : 'FAULT', value: `${descentPropellantPct}%` },
              { key: 'AGZN-28V', status: batteryReservePct >= 75 ? 'NOMINAL' : 'FAULT', value: `${batteryReservePct}%` },
              { key: 'LND-RADR', status: radarLock ? 'READY' : 'FAULT', value: radarLock ? 'LOCKED' : 'NO LOCK' },
              { key: 'AGC-2MHZ', status: agcNominal ? 'NOMINAL' : 'FAULT', value: '2K RAM' },
              { key: 'APS-PYRO', status: pyroCheck ? 'READY' : 'PENDING', value: '15.6 kN' },
            ],
            radarTitle: 'Lunar Descent Readiness Profile',
            radarAxes: [
              { label: 'DPS Fuel', pct: descentPropellantPct },
              { label: 'AgZn Batt', pct: batteryReservePct },
              { label: 'Radar', pct: radarLock ? 95 : 20 },
              { label: 'AGC', pct: agcNominal ? 95 : 20 },
              { label: 'Pyro', pct: pyroCheck ? 95 : 25 },
            ],
            verifiedSpecsCount: APOLLO_LM_VERIFIED_SPECS.length,
            systemsCount: APOLLO_LM_SYSTEMS.length,
            curveTitle: 'Powered Descent Fuel vs. Battery (Training)',
            xLabels: ['PDI', 'High Gate', 'Low Gate', 'Hover', 'Touchdown'],
            curves: [
              { name: 'Descent Fuel (%)', color: '#2dd4bf', points: [95, 65, 42, Math.max(10, descentPropellantPct), Math.max(5, descentPropellantPct - 10)] },
              { name: 'AgZn Battery (%)', color: '#38bdf8', points: [100, 95, 90, batteryReservePct, Math.max(20, batteryReservePct - 8)] },
            ],
            profileNoteTitle: 'Apollo 11 LM-5 Summary',
            profileNoteText:
              'Landed at Mare Tranquillitatis on July 20, 1969 with ~25 seconds of hover fuel remaining. Ascent stage returned crew to Command Module Columbia.',
            kpis: [
              { signalId: 'SPEC-01', label: 'DPS Max Thrust', value: '45.04', unit: 'kN', source: 'NASA/Grumman' },
              { signalId: 'SPEC-02', label: 'APS Fixed Thrust', value: '15.6', unit: 'kN', source: 'NASA/Grumman' },
              { signalId: 'SPEC-03', label: 'Electrical Bus', value: '28', unit: 'V DC', source: 'NASA/Grumman', alert: !radarLock || !agcNominal },
            ],
          }}
        />
      )}

      {activeTab === 'overview' && (
        <div className="ml-grid-4">
          <div className="ml-card">
            <span className="ml-label">Key Information</span>
            <p style={{ fontSize: 13, lineHeight: 1.5, marginTop: 8 }}>{APOLLO_LM_OVERVIEW.missionPurpose}</p>
            <div className="ml-kv"><span>Ascent</span><span>{APOLLO_LM_OVERVIEW.ascentDate}</span></div>
          </div>
          <div className="ml-card">
            <span className="ml-label">Verified Specifications</span>
            <div style={{ marginTop: 8 }}>
              {APOLLO_LM_VERIFIED_SPECS.map((s) => (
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
              {APOLLO_LM_LIMITATIONS.map((item) => <li key={item} style={{ marginBottom: 6 }}>{item}</li>)}
            </ul>
          </div>
          <div className="ml-card">
            <span className="ml-label">Mission Achievements</span>
            <ul style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: 12, lineHeight: 1.5 }}>
              {APOLLO_LM_OVERVIEW.achievements.map((ach) => <li key={ach} style={{ marginBottom: 6 }}>{ach}</li>)}
            </ul>
          </div>
        </div>
      )}

      {activeTab === 'hardware' && (
        <div className="ml-card">
          <span className="ml-label">3D Hardware Explorer — Component Guide</span>
          <div className="ml-grid-2" style={{ marginTop: 12 }}>
            {APOLLO_LM_HARDWARE_NOTES.map((part) => (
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
          systems={APOLLO_LM_SYSTEMS}
          powerFlow={{
            sourceLabel: 'Silver-Zinc Batteries',
            sourceValue: '28 V DC',
            sourceNumeric: 28,
            sourceMax: 32,
            sourceUnit: 'V',
            storageLabel: 'Descent + Ascent Packs',
            storagePct: batteryReservePct,
            loadsLabel: 'AGC • Radar • ECS • DPS/APS',
            commsPath: 'S-Band → Manned Space Flight Network',
            commsStatus: radarLock ? 'Radar + S-Band Nominal' : 'Radar Unlocked',
          }}
        />
      )}

      {activeTab === 'requirements' && (
        <div className="ml-card">
          <span className="ml-label">Visual Engineering Requirements (User-Configurable Training Inputs)</span>
          <div className="ml-grid-2" style={{ marginTop: 12 }}>
            <div className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: 13 }}>Descent Propellant</strong>
                <span className={`ml-badge ${descentPropellantPct >= 15 ? 'ml-badge-ok' : 'ml-badge-fail'}`}>
                  {descentPropellantPct >= 15 ? 'PASS' : 'FAIL'} ({descentPropellantPct}% / 15% min)
                </span>
              </div>
              <div className="ml-gauge-track">
                <div className="ml-gauge-fill" style={{ width: `${descentPropellantPct}%`, background: descentPropellantPct >= 15 ? 'var(--ml-cyan)' : 'var(--ml-red)' }} />
              </div>
              <input type="range" min={0} max={100} value={descentPropellantPct} onChange={(e) => setDescentPropellantPct(Number(e.target.value))} style={{ width: '100%', marginTop: 8 }} />
              <div style={{ fontSize: 11, color: 'var(--ml-muted)', marginTop: 4 }}>Required for powered descent braking and final lunar hover.</div>
            </div>

            <div className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: 13 }}>Silver-Zinc Battery Reserve</strong>
                <span className={`ml-badge ${batteryReservePct >= 75 ? 'ml-badge-ok' : 'ml-badge-fail'}`}>
                  {batteryReservePct >= 75 ? 'PASS' : 'FAIL'} ({batteryReservePct}% / 75% min)
                </span>
              </div>
              <div className="ml-gauge-track">
                <div className="ml-gauge-fill" style={{ width: `${batteryReservePct}%`, background: batteryReservePct >= 75 ? 'var(--ml-green)' : 'var(--ml-red)' }} />
              </div>
              <input type="range" min={10} max={100} value={batteryReservePct} onChange={(e) => setBatteryReservePct(Number(e.target.value))} style={{ width: '100%', marginTop: 8 }} />
              <div style={{ fontSize: 11, color: 'var(--ml-muted)', marginTop: 4 }}>Primary non-rechargeable 28 V DC power for avionics & life support.</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 12 }}>
            <button type="button" className={`ml-btn ${radarLock ? 'is-active' : ''}`} onClick={() => setRadarLock((v) => !v)}>
              Landing Radar: {radarLock ? 'Locked' : 'No Lock'}
            </button>
            <button type="button" className={`ml-btn ${agcNominal ? 'is-active' : ''}`} onClick={() => setAgcNominal((v) => !v)}>
              AGC / PGNCS: {agcNominal ? 'Nominal' : 'Alarm'}
            </button>
            <button type="button" className={`ml-btn ${pyroCheck ? 'is-active' : ''}`} onClick={() => setPyroCheck((v) => !v)}>
              Ascent Pyro Check: {pyroCheck ? 'Passed' : 'Pending'}
            </button>
          </div>
        </div>
      )}

      {activeTab === 'limitations' && <RisksVisualPanel risks={apolloRisks} />}

      {activeTab === 'readiness' && <ReadinessVisualPanel checks={readinessChecks} />}

      {showBriefingModal && (
        <MissionPreparationModal
          onClose={() => setShowBriefingModal(false)}
          config={{
            spacecraftName: APOLLO_LM_OVERVIEW.name,
            historicalContext: 'Apollo 11 LM-5 Eagle landed at Tranquility Base on July 20, 1969 with ~25 seconds of hover fuel remaining.',
            missionType: 'Crewed Lunar Lander (2-Stage)',
            environment: APOLLO_LM_OVERVIEW.destination,
            objective: APOLLO_LM_OVERVIEW.missionPurpose,
            mainChallenge: 'Managing throttleable DPS descent propellant, Landing Radar lock, and AGC guidance during powered descent.',
            successCriteria: [
              'Descent propellant >= 15% reserve.',
              'Silver-Zinc battery reserve >= 75%.',
              'Landing Radar lock & AGC/PGNCS nominal.',
            ],
            secondaryObjectives: [
              'Monitor AGC executive overflow alarms.',
              'Preserve Ascent Stage separation readiness.',
            ],
            missionPlan: [
              { stage: 'Stage 1', title: 'Powered Descent Initiation', task: 'Ignite 45.04 kN DPS engine and verify PGNCS trajectory.', constraint: 'DPS fuel >= 15% reserve', decisionPoint: 'Abort via APS if propellant or guidance fails.' },
              { stage: 'Stage 2', title: 'Landing Radar & Approach', task: 'Acquire surface altitude/velocity lock and scan landing zone.', constraint: 'Radar locked + AGC nominal', decisionPoint: 'Redesignate landing point to avoid boulders.' },
              { stage: 'Stage 3', title: 'Terminal Hover & Touchdown', task: 'Touch down gently on 4 landing legs and verify ascent readiness.', constraint: 'AgZn battery >= 75%', decisionPoint: 'Cut engine on contact light; verify pyro stage.' },
            ],
            systems: APOLLO_LM_SYSTEMS,
            checks: [
              { id: 'prop', label: 'Descent Propellant Reserve', status: descentPropellantPct >= 15 ? 'PASS' : 'FAILED', detail: `${descentPropellantPct}%`, resolution: 'Increase descent propellant >= 15% in Step 3.', required: true },
              { id: 'batt', label: 'Silver-Zinc Battery Reserve', status: batteryReservePct >= 75 ? 'PASS' : 'FAILED', detail: `${batteryReservePct}%`, resolution: 'Increase battery reserve >= 75% in Step 3.', required: true },
              { id: 'radar', label: 'Landing Radar Lock', status: radarLock ? 'PASS' : 'FAILED', detail: radarLock ? 'Locked' : 'No Lock', resolution: 'Acquire Landing Radar lock in Step 3.', required: true },
              { id: 'agc', label: 'AGC / PGNCS Guidance', status: agcNominal ? 'PASS' : 'FAILED', detail: agcNominal ? 'Nominal' : 'Alarm', resolution: 'Clear AGC alarm in Step 3.', required: true },
              { id: 'pyro', label: 'Ascent Stage Pyro Check', status: pyroCheck ? 'PASS' : 'PENDING', detail: pyroCheck ? 'Verified' : 'Pending', resolution: 'Run Ascent Pyro Check in Step 3.', required: true },
            ],
            renderResourceControls: () => (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <label className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>Descent Propellant: {descentPropellantPct}%</div>
                  <input type="range" min={0} max={100} value={descentPropellantPct} onChange={(e) => setDescentPropellantPct(Number(e.target.value))} style={{ width: '100%', marginTop: 6 }} />
                </label>
                <label className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>Battery Reserve: {batteryReservePct}%</div>
                  <input type="range" min={10} max={100} value={batteryReservePct} onChange={(e) => setBatteryReservePct(Number(e.target.value))} style={{ width: '100%', marginTop: 6 }} />
                </label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button type="button" className={`ml-btn ${radarLock ? 'is-active' : ''}`} onClick={() => setRadarLock((v) => !v)}>Radar: {radarLock ? 'Locked' : 'No Lock'}</button>
                  <button type="button" className={`ml-btn ${agcNominal ? 'is-active' : ''}`} onClick={() => setAgcNominal((v) => !v)}>AGC: {agcNominal ? 'Nominal' : 'Alarm'}</button>
                  <button type="button" className={`ml-btn ${pyroCheck ? 'is-active' : ''}`} onClick={() => setPyroCheck((v) => !v)}>Pyro Check: {pyroCheck ? 'Passed' : 'Pending'}</button>
                </div>
              </div>
            ),
            briefing: {
              startingConditions: `Descent Propellant ${descentPropellantPct}%, Battery ${batteryReservePct}%, Radar ${radarLock ? 'Locked' : 'Unlocked'}.`,
              constraints: 'Non-rechargeable AgZn batteries; single-use hypergolic descent fuel; 2K words AGC RAM.',
              expectedChallenges: 'Boulders at landing site, executive overflow alarms, and tight hover fuel margins.',
              availableResources: '45.04 kN DPS, 15.6 kN APS, PGNCS/AGC, Landing Radar, 28 V DC batteries.',
            },
          }}
        />
      )}
    </div>
  );
};
