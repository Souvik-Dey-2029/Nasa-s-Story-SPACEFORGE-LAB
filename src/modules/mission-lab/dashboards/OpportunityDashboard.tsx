import React, { useState } from 'react';
import { HardwareViewer3D } from '../components/HardwareViewer3D';
import { VisualEngineeringPanel } from '../components/VisualEngineeringPanel';
import { MissionPreparationModal } from '../components/MissionPreparationModal';
import { RadialGauge, ReadinessVisualPanel, RisksVisualPanel, type RiskItem } from '../components/AerospaceVisuals';
import { SpacecraftStatisticsHUD } from '../components/SpacecraftStatisticsHUD';
import { OpportunityMissionControl } from '../missions/OpportunityMissionControl';
import {
  OPPORTUNITY_HARDWARE_NOTES,
  OPPORTUNITY_LIMITATIONS,
  OPPORTUNITY_OVERVIEW,
  OPPORTUNITY_SYSTEMS,
  OPPORTUNITY_VERIFIED_SPECS,
} from '../data/opportunityData';

type TabId =
  | 'overview'
  | 'statistics'
  | 'hardware'
  | 'systems'
  | 'requirements'
  | 'limitations'
  | 'readiness';

export const OpportunityDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [showBriefingModal, setShowBriefingModal] = useState(false);
  const [inMissionControl, setInMissionControl] = useState(false);

  // User-configurable training inputs (NOT fake live telemetry)
  const [solarIrradiance, setSolarIrradiance] = useState<number>(320); // W/m²
  const [batterySoc, setBatterySoc] = useState<number>(80); // %
  const [commsWindowOpen, setCommsWindowOpen] = useState<boolean>(true);
  const [terrainClear, setTerrainClear] = useState<boolean>(true);
  const [systemCheckPassed, setSystemCheckPassed] = useState<boolean>(false);

  const readinessChecks = [
    {
      id: 'solar',
      label: 'Solar irradiance >= 250 W/m² (training threshold)',
      passed: solarIrradiance >= 250,
      detail: `Current input: ${solarIrradiance} W/m²`,
    },
    {
      id: 'battery',
      label: 'Battery State of Charge >= 70% (training threshold)',
      passed: batterySoc >= 70,
      detail: `Current input: ${batterySoc}%`,
    },
    {
      id: 'comms',
      label: 'Earth / Orbiter communication window available',
      passed: commsWindowOpen,
      detail: commsWindowOpen ? 'Window open' : 'No relay window',
    },
    {
      id: 'terrain',
      label: 'Clear terrain & safe slope (< 20°)',
      passed: terrainClear,
      detail: terrainClear ? 'Path clear' : 'Hazard / steep slope',
    },
    {
      id: 'syscheck',
      label: 'Pre-drive subsystem check completed',
      passed: systemCheckPassed,
      detail: systemCheckPassed ? 'Checked by operator' : 'Pending operator check',
    },
  ];

  const allReady = readinessChecks.every((c) => c.passed);

  if (inMissionControl) {
    return (
      <OpportunityMissionControl
        initialSolarIrradiance={solarIrradiance}
        initialBatterySoc={batterySoc}
        initialCommsOpen={commsWindowOpen}
        onExitMission={() => setInMissionControl(false)}
      />
    );
  }

  const opportunityRisks: RiskItem[] = [
    {
      id: 'dust-power',
      title: 'Dust Storm Solar Loss',
      subsystem: 'Solar Power Array',
      severity: 'High',
      limitation: 'No direct sunlight = severely reduced power; cannot clean own solar panels.',
      consequence: 'Battery depletion and loss of overnight survival heaters (ended mission in 2018).',
    },
    {
      id: 'light-delay',
      title: '4–24 Min Light-Time Latency',
      subsystem: 'Communication (UHF / X-Band)',
      severity: 'Medium',
      limitation: '4–24 minute one-way signal delay between Mars and Earth.',
      consequence: 'Real-time joystick driving is impossible; rover must rely on autonomous hazard avoidance.',
    },
    {
      id: 'slow-drive',
      title: 'Low Traverse Speed (~5 cm/s)',
      subsystem: 'Mobility & Rocker-Bogie',
      severity: 'Low',
      limitation: 'Maximum flat-ground speed is ~5 cm/s (~0.18 km/h).',
      consequence: 'Multi-kilometer traverses require weeks/months of careful sol-by-sol planning.',
    },
    {
      id: 'battery-aging',
      title: 'Thermal Cycle Battery Degradation',
      subsystem: 'Li-Ion Battery & Thermal',
      severity: 'Medium',
      limitation: 'Battery capacity degrades over thousands of Martian day/night thermal cycles.',
      consequence: 'Reduced overnight energy margin for electronics survival.',
    },
  ];

  return (
    <div className="ml-main">
      {/* Header */}
      <div className="ml-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>{OPPORTUNITY_OVERVIEW.name}</h1>
            <span className="ml-badge">{OPPORTUNITY_OVERVIEW.designation}</span>
            <span className="ml-badge ml-badge-warn">{OPPORTUNITY_OVERVIEW.historicalStatus}</span>
          </div>
          <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--ml-muted)' }}>
            {OPPORTUNITY_OVERVIEW.destination} • Launched {OPPORTUNITY_OVERVIEW.launchDate} • Landed {OPPORTUNITY_OVERVIEW.landingDate}
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="ml-btn" onClick={() => setActiveTab('readiness')}>
            Readiness ({readinessChecks.filter((c) => c.passed).length}/{readinessChecks.length})
          </button>
        </div>
      </div>

      {/* Hero: 3D Viewer + System Overview & Quick Actions */}
      <div className="ml-hero-grid">
        <HardwareViewer3D
          modelPath="/models/opportunity.glb"
          spacecraftName="Opportunity Rover (MER-B)"
          singleMeshNote="Single-mesh GLB (Cube.000)"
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
              Educational training parameters (user-configurable, not live NASA telemetry):
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 10 }}>
              <RadialGauge value={solarIrradiance} max={600} label="Solar" unit="W/m²" size={92} color={solarIrradiance >= 250 ? '#38bdf8' : '#ef4444'} />
              <RadialGauge value={batterySoc} max={100} label="Battery" unit="%" size={92} color={batterySoc >= 70 ? '#22c55e' : '#f59e0b'} />
            </div>
            <div className="ml-kv">
              <span>Comms Link</span>
              <span>{commsWindowOpen ? 'UHF / X-band Ready' : 'Offline'}</span>
            </div>
            <div className="ml-kv">
              <span>Mobility</span>
              <span>{terrainClear ? '6-Wheel Nominal' : 'Terrain Hazard'}</span>
            </div>
            <div className="ml-kv" style={{ borderBottom: 'none' }}>
              <span>System Check</span>
              <span>{systemCheckPassed ? 'Verified' : 'Not Run'}</span>
            </div>
          </div>

          <div className="ml-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <span className="ml-label">Quick Actions</span>
            <button
              type="button"
              className="ml-btn-primary"
              onClick={() => setShowBriefingModal(true)}
            >
              Start Mission
            </button>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <button
                type="button"
                className="ml-btn"
                onClick={() => setActiveTab('systems')}
              >
                View Systems
              </button>
              <button
                type="button"
                className="ml-btn"
                onClick={() => setSystemCheckPassed((v) => !v)}
              >
                {systemCheckPassed ? 'Reset Check' : 'Run Sys Check'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="ml-tabs" role="tablist" aria-label="Opportunity Dashboard Sections">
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

      {/* Tab Content */}
      {activeTab === 'statistics' && (
        <SpacecraftStatisticsHUD
          data={{
            code: 'MER-B',
            modelName: 'Opportunity',
            meterLabel: 'Battery',
            meterPct: batterySoc,
            ringTitle: 'Mission Readiness',
            ringPct: Math.round((readinessChecks.filter((c) => c.passed).length / readinessChecks.length) * 100),
            ringSublabel: 'Checks Passed',
            primaryMetricLabel: 'Total Traverse Distance (Verified)',
            primaryMetricValue: '45.16 km',
            logRows: [
              { key: 'SOLAR-ARR', status: solarIrradiance >= 250 ? 'NOMINAL' : 'FAULT', value: `${solarIrradiance} W/m²` },
              { key: 'LI-ION', status: batterySoc >= 70 ? 'NOMINAL' : 'FAULT', value: `${batterySoc}%` },
              { key: 'UHF/X-BND', status: commsWindowOpen ? 'READY' : 'PENDING', value: commsWindowOpen ? 'OPEN' : 'CLOSED' },
              { key: 'BOGIE-6W', status: terrainClear ? 'NOMINAL' : 'FAULT', value: terrainClear ? '5 cm/s' : 'HAZARD' },
              { key: 'RAD6000', status: systemCheckPassed ? 'READY' : 'PENDING', value: '20 MHz' },
            ],
            radarTitle: 'Rover Capability Profile',
            radarAxes: [
              { label: 'Solar', pct: Math.min(100, Math.round((solarIrradiance / 600) * 100)) },
              { label: 'Battery', pct: batterySoc },
              { label: 'Comms', pct: commsWindowOpen ? 90 : 20 },
              { label: 'Mobility', pct: terrainClear ? 90 : 35 },
              { label: 'SysCheck', pct: systemCheckPassed ? 95 : 25 },
            ],
            verifiedSpecsCount: OPPORTUNITY_VERIFIED_SPECS.length,
            systemsCount: OPPORTUNITY_SYSTEMS.length,
            curveTitle: 'Sol Solar vs. Battery Profile (Training)',
            xLabels: ['06:00', '10:00', '14:00', '18:00', '00:00'],
            curves: [
              { name: 'Solar Input', color: '#2dd4bf', points: [10, Math.round((solarIrradiance / 600) * 85), Math.round((solarIrradiance / 600) * 95), 25, 0] },
              { name: 'Battery SoC', color: '#38bdf8', points: [Math.max(20, batterySoc - 20), batterySoc, Math.min(100, batterySoc + 10), batterySoc, Math.max(15, batterySoc - 15)] },
            ],
            profileNoteTitle: 'MER-B Historical Summary',
            profileNoteText:
              'Launched July 7, 2003 and landed January 25, 2004 at Meridiani Planum. Designed for 90 sols, Opportunity operated for 5,111 sols (14+ Earth years) until a 2018 global dust storm.',
            kpis: [
              { signalId: 'SPEC-01', label: 'BOL Solar Peak Output', value: '~140', unit: 'W (~900 Wh/sol)', source: 'NASA/JPL' },
              { signalId: 'SPEC-02', label: 'Operational Duration', value: '5,111', unit: 'sols', source: 'NASA/JPL' },
              { signalId: 'SPEC-03', label: 'One-Way Light Time', value: '4–24', unit: 'min', source: 'Orbital', alert: !commsWindowOpen },
            ],
          }}
        />
      )}

      {activeTab === 'overview' && (
        <div className="ml-grid-4">
          <div className="ml-card">
            <span className="ml-label">Key Information</span>
            <p style={{ fontSize: 13, lineHeight: 1.5, marginTop: 8 }}>
              {OPPORTUNITY_OVERVIEW.missionPurpose}
            </p>
            <div className="ml-kv"><span>Destination</span><span>{OPPORTUNITY_OVERVIEW.destination}</span></div>
            <div className="ml-kv"><span>End of Mission</span><span>{OPPORTUNITY_OVERVIEW.endOfMission}</span></div>
          </div>

          <div className="ml-card">
            <span className="ml-label">Verified Specifications</span>
            <div style={{ marginTop: 8 }}>
              {OPPORTUNITY_VERIFIED_SPECS.map((s) => (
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
              {OPPORTUNITY_LIMITATIONS.slice(0, 4).map((item) => (
                <li key={item} style={{ marginBottom: 6 }}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="ml-card">
            <span className="ml-label">Mission Achievements</span>
            <ul style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: 12, lineHeight: 1.5 }}>
              {OPPORTUNITY_OVERVIEW.achievements.map((ach) => (
                <li key={ach} style={{ marginBottom: 6 }}>{ach}</li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {activeTab === 'hardware' && (
        <div className="ml-card">
          <span className="ml-label">3D Hardware Explorer — Component Guide</span>
          <p style={{ fontSize: 13, color: 'var(--ml-muted)', marginTop: 6 }}>
            Note: <code>/models/opportunity.glb</code> is a single-mesh model (<code>Cube.000</code>), so individual sub-meshes cannot be highlighted independently. Use the guide below to locate each real subsystem on the 3D model.
          </p>
          <div className="ml-grid-2" style={{ marginTop: 12 }}>
            {OPPORTUNITY_HARDWARE_NOTES.map((part) => (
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
          systems={OPPORTUNITY_SYSTEMS}
          powerFlow={{
            sourceLabel: 'GaAs Solar Arrays',
            sourceValue: `${solarIrradiance} W/m²`,
            sourceNumeric: solarIrradiance,
            sourceMax: 600,
            sourceUnit: 'W/m²',
            storageLabel: '2 × 8 Ah Li-Ion',
            storagePct: batterySoc,
            loadsLabel: 'Drive • Science • WEB Heaters',
            commsPath: 'UHF Orbiter / X-Band',
            commsStatus: commsWindowOpen ? 'Window Open' : 'Offline',
          }}
        />
      )}

      {activeTab === 'requirements' && (
        <div className="ml-card">
          <span className="ml-label">Visual Engineering Requirements (User-Configurable Training Inputs)</span>
          <div className="ml-grid-2" style={{ marginTop: 12 }}>
            <div className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: 13 }}>Solar Irradiance</strong>
                <span className={`ml-badge ${solarIrradiance >= 250 ? 'ml-badge-ok' : 'ml-badge-fail'}`}>
                  {solarIrradiance >= 250 ? 'PASS' : 'FAIL'} ({solarIrradiance} / 250 W/m² min)
                </span>
              </div>
              <div className="ml-gauge-track">
                <div className="ml-gauge-fill" style={{ width: `${Math.min(100, (solarIrradiance / 600) * 100)}%`, background: solarIrradiance >= 250 ? 'var(--ml-cyan)' : 'var(--ml-red)' }} />
              </div>
              <input type="range" min={50} max={600} value={solarIrradiance} onChange={(e) => setSolarIrradiance(Number(e.target.value))} style={{ width: '100%', marginTop: 8 }} />
              <div style={{ fontSize: 11, color: 'var(--ml-muted)', marginTop: 4 }}>Needed to charge Li-Ion batteries and run daytime science/driving.</div>
            </div>

            <div className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong style={{ fontSize: 13 }}>Battery State of Charge</strong>
                <span className={`ml-badge ${batterySoc >= 70 ? 'ml-badge-ok' : 'ml-badge-fail'}`}>
                  {batterySoc >= 70 ? 'PASS' : 'FAIL'} ({batterySoc}% / 70% min)
                </span>
              </div>
              <div className="ml-gauge-track">
                <div className="ml-gauge-fill" style={{ width: `${batterySoc}%`, background: batterySoc >= 70 ? 'var(--ml-green)' : 'var(--ml-red)' }} />
              </div>
              <input type="range" min={10} max={100} value={batterySoc} onChange={(e) => setBatterySoc(Number(e.target.value))} style={{ width: '100%', marginTop: 8 }} />
              <div style={{ fontSize: 11, color: 'var(--ml-muted)', marginTop: 4 }}>Required to survive -90 °C Martian nights via WEB heaters.</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 12 }}>
            <button type="button" className={`ml-btn ${commsWindowOpen ? 'is-active' : ''}`} onClick={() => setCommsWindowOpen((v) => !v)}>
              Comms Window: {commsWindowOpen ? 'Open' : 'Closed'}
            </button>
            <button type="button" className={`ml-btn ${terrainClear ? 'is-active' : ''}`} onClick={() => setTerrainClear((v) => !v)}>
              Terrain: {terrainClear ? 'Clear' : 'Hazard'}
            </button>
            <button type="button" className={`ml-btn ${systemCheckPassed ? 'is-active' : ''}`} onClick={() => setSystemCheckPassed((v) => !v)}>
              System Check: {systemCheckPassed ? 'Passed' : 'Pending'}
            </button>
          </div>
        </div>
      )}

      {activeTab === 'limitations' && <RisksVisualPanel risks={opportunityRisks} />}

      {activeTab === 'readiness' && <ReadinessVisualPanel checks={readinessChecks} />}

      {/* START MISSION Briefing Modal */}
      {showBriefingModal && (
        <MissionPreparationModal
          onClose={() => setShowBriefingModal(false)}
          config={{
            spacecraftName: OPPORTUNITY_OVERVIEW.name,
            historicalContext: `${OPPORTUNITY_OVERVIEW.designation} operated 5,111 sols on Mars (2004–2018) before a global dust storm ended contact.`,
            missionType: 'Solar-Powered Surface Rover',
            environment: OPPORTUNITY_OVERVIEW.destination,
            objective: OPPORTUNITY_OVERVIEW.missionPurpose,
            mainChallenge: 'Balancing solar energy generation, overnight thermal survival, and mobility under dust-storm opacity.',
            successCriteria: [
              'Maintain battery SoC >= 70% before drive operations.',
              'Ensure solar irradiance >= 250 W/m².',
              'Verify orbiter/Earth communication window.',
            ],
            secondaryObjectives: [
              'Preserve overnight thermal margin for Warm Electronics Box.',
              'Avoid soft-sand slip hazards on crater rims.',
            ],
            missionPlan: [
              { stage: 'Stage 1', title: 'Morning Solar Wakeup', task: 'Verify solar array charging and WEB battery temperature.', constraint: 'Irradiance >= 250 W/m²', decisionPoint: 'Delay drive if dust opacity lowers solar output.' },
              { stage: 'Stage 2', title: 'Autonomous Traverse', task: 'Drive toward geological target using Hazcam/Navcam.', constraint: 'Max speed 5 cm/s', decisionPoint: 'Halt or reroute if slope or slip exceeds threshold.' },
              { stage: 'Stage 3', title: 'Science & UHF Relay', task: 'Run Pancam/APXS and downlink via Mars Odyssey/MRO.', constraint: '4–24 min light time', decisionPoint: 'Prioritize telemetry packets before overnight sleep.' },
            ],
            systems: OPPORTUNITY_SYSTEMS,
            checks: [
              { id: 'solar', label: 'Solar Power Availability', status: solarIrradiance >= 250 ? 'PASS' : 'FAILED', detail: `${solarIrradiance} W/m²`, resolution: 'Increase solar irradiance >= 250 W/m² in Step 3.', required: true },
              { id: 'battery', label: 'Battery Reserve', status: batterySoc >= 70 ? 'PASS' : 'FAILED', detail: `${batterySoc}%`, resolution: 'Charge battery >= 70% in Step 3.', required: true },
              { id: 'comms', label: 'Communication Window', status: commsWindowOpen ? 'PASS' : 'FAILED', detail: commsWindowOpen ? 'Open' : 'Closed', resolution: 'Open Comms Window in Step 3.', required: true },
              { id: 'terrain', label: 'Mobility & Terrain', status: terrainClear ? 'PASS' : 'WARNING', detail: terrainClear ? 'Clear' : 'Hazard', resolution: 'Clear terrain hazard if possible.', required: false },
              { id: 'syscheck', label: 'Pre-Drive System Check', status: systemCheckPassed ? 'PASS' : 'PENDING', detail: systemCheckPassed ? 'Verified' : 'Pending', resolution: 'Run System Check in Step 3.', required: true },
            ],
            renderResourceControls: () => (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <label className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>Solar Irradiance: {solarIrradiance} W/m²</div>
                  <input type="range" min={50} max={600} value={solarIrradiance} onChange={(e) => setSolarIrradiance(Number(e.target.value))} style={{ width: '100%', marginTop: 6 }} />
                </label>
                <label className="ml-card" style={{ background: 'var(--ml-surface-2)' }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>Battery SoC: {batterySoc}%</div>
                  <input type="range" min={10} max={100} value={batterySoc} onChange={(e) => setBatterySoc(Number(e.target.value))} style={{ width: '100%', marginTop: 6 }} />
                </label>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button type="button" className={`ml-btn ${commsWindowOpen ? 'is-active' : ''}`} onClick={() => setCommsWindowOpen((v) => !v)}>Comms: {commsWindowOpen ? 'Open' : 'Closed'}</button>
                  <button type="button" className={`ml-btn ${terrainClear ? 'is-active' : ''}`} onClick={() => setTerrainClear((v) => !v)}>Terrain: {terrainClear ? 'Clear' : 'Hazard'}</button>
                  <button type="button" className={`ml-btn ${systemCheckPassed ? 'is-active' : ''}`} onClick={() => setSystemCheckPassed((v) => !v)}>Sys Check: {systemCheckPassed ? 'Passed' : 'Pending'}</button>
                </div>
              </div>
            ),
            onLaunchMission: () => {
              setShowBriefingModal(false);
              setInMissionControl(true);
            },
            briefing: {
              startingConditions: `Solar ${solarIrradiance} W/m², Battery ${batterySoc}%, Comms ${commsWindowOpen ? 'Open' : 'Closed'}.`,
              constraints: '4–24 min one-way light time; max speed ~5 cm/s; overnight WEB heating required.',
              expectedChallenges: 'Dust accumulation, steep crater slopes, and limited orbiter relay passes.',
              availableResources: 'Dual GaAs solar wings, 2 × 8 Ah Li-Ion batteries, UHF/X-band comms.',
            },
          }}
        />
      )}
    </div>
  );
};
