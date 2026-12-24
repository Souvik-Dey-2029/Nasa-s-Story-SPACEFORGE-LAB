import React, { Component, Suspense, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { Html, OrbitControls, Stage } from '@react-three/drei';
import { AnimatePresence } from 'framer-motion';
import * as THREE from 'three';
import {
  calculateCircularOrbit,
  compareRoverConfigs,
  COMPONENT_CATALOG,
  DEFAULT_ROVER_CONFIG,
  DEFAULT_ROVER_DESIGN,
  evaluateRescueScenario,
  evaluateRoverDesign,
  generateMentorExplanation,
  ORBITAL_PRESETS,
  RESCUE_SCENARIOS,
  type ComponentCategory,
  type ExperimentRecord,
  type RescueDecision,
  type RescueScenario,
  type RoverConfig,
  type RoverDesign,
} from '../../../../packages/spaceforge-core/src/index';
import { SPACECRAFT_CATALOG, type SpacecraftCatalogItem } from '../explorer/modelCatalog';
import { SocChart } from '../components/SocChart';
import { exportExperimentJson } from '../data/storage';
import type { PlaygroundMode } from '../layouts/SpaceforgeLayout';
import { computeModelVisualFeedback } from './modelInteractionMap';
import { OrbitScene3D } from './OrbitScene3D';
import { getHardwareProfile } from './hardwareCompatibility';
import { PlaygroundModelInstance } from './visualization/PlaygroundModelInstance';
import { PlaygroundIntro } from './components/PlaygroundIntro';

interface EngineeringPlaygroundPageProps {
  initialMode?: PlaygroundMode;
  experiments: ExperimentRecord[];
  onSaveExperiment: (record: ExperimentRecord) => void;
  onDeleteExperiment: (id: string) => void;
}

class ViewportErrorBoundary extends Component<
  { children: ReactNode; modelName: string },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidUpdate(prevProps: { modelName: string }) {
    if (prevProps.modelName !== this.props.modelName && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 32, textAlign: 'center', color: '#F0EDE5' }}>
          <div style={{ fontSize: 11, color: '#D4774E', fontFamily: 'var(--sf-font-mono)', textTransform: 'uppercase' }}>
            3D Viewport Fallback
          </div>
          <p style={{ marginTop: 8, fontSize: 13, color: '#A8B2B8' }}>
            Unable to render {this.props.modelName} in WebGL.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

function ViewportLoader({ name }: { name: string }) {
  return (
    <Html center>
      <div
        style={{
          padding: '8px 14px',
          borderRadius: 4,
          background: 'rgba(11, 17, 32, 0.92)',
          border: '1px solid rgba(212, 119, 78, 0.45)',
          color: '#F8FAFC',
          fontFamily: 'var(--sf-font-mono)',
          fontSize: 12,
          whiteSpace: 'nowrap',
        }}
      >
        Loading {name}...
      </div>
    </Html>
  );
}

const MODES: { id: PlaygroundMode; num: string; label: string }[] = [
  { id: 'energy', num: '01', label: 'ENERGY' },
  { id: 'rescue', num: '02', label: 'RESCUE' },
  { id: 'orbit', num: '03', label: 'ORBIT' },
  { id: 'design', num: '04', label: 'DESIGN' },
  { id: 'saved', num: '05', label: 'SAVED WORK' },
];

const DESIGN_CATEGORIES: { key: ComponentCategory; label: string; field: keyof RoverDesign }[] = [
  { key: 'chassis', label: 'Chassis', field: 'chassisId' },
  { key: 'solar', label: 'Solar Array', field: 'solarId' },
  { key: 'battery', label: 'Battery Pack', field: 'batteryId' },
  { key: 'mobility', label: 'Mobility', field: 'mobilityId' },
  { key: 'payload', label: 'Science Payload', field: 'payloadId' },
  { key: 'comms', label: 'Communications', field: 'commsId' },
];

export const EngineeringPlaygroundPage: React.FC<EngineeringPlaygroundPageProps> = ({
  initialMode = 'energy',
  experiments,
  onSaveExperiment,
  onDeleteExperiment,
}) => {
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return sessionStorage.getItem('sf_playground_intro_seen') !== '1';
  });

  const handleIntroComplete = () => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('sf_playground_intro_seen', '1');
    }
    setShowIntro(false);
  };

  const [mode, setMode] = useState<PlaygroundMode>(initialMode);
  const [selectedCraft, setSelectedCraft] = useState<SpacecraftCatalogItem>(
    () => SPACECRAFT_CATALOG.find((c) => c.id === 'opportunity') ?? SPACECRAFT_CATALOG[0]
  );
  const profile = useMemo(() => getHardwareProfile(selectedCraft.id), [selectedCraft.id]);

  const [autoRotate, setAutoRotate] = useState(true);
  const [cameraKey, setCameraKey] = useState(0);
  const [orbitPaused, setOrbitPaused] = useState(false);

  // Progressive disclosure states
  const [showEnergyAdvanced, setShowEnergyAdvanced] = useState(false);
  const [showFormulaInfo, setShowFormulaInfo] = useState(false);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  // Mode 1: Energy
  const [baseline, setBaseline] = useState<RoverConfig>(DEFAULT_ROVER_CONFIG);
  const [energyConfig, setEnergyConfig] = useState<RoverConfig>(DEFAULT_ROVER_CONFIG);
  const [energyRunCount, setEnergyRunCount] = useState(0);

  // Mode 2: Rescue
  const [scenario, setScenario] = useState<RescueScenario>(RESCUE_SCENARIOS[0]);
  const [decision, setDecision] = useState<RescueDecision>(RESCUE_SCENARIOS[0].recommendedDecision);
  const [rescueRunCount, setRescueRunCount] = useState(0);

  // Mode 3: Orbit
  const [orbitBody, setOrbitBody] = useState<'earth' | 'mars'>('earth');
  const [altitudeKm, setAltitudeKm] = useState<number>(408);

  // Mode 4: Design
  const [design, setDesign] = useState<RoverDesign>(DEFAULT_ROVER_DESIGN);
  const [activeDesignCategory, setActiveDesignCategory] = useState<ComponentCategory | null>(null);

  // Mode 5: Saved Work
  const [expTitle, setExpTitle] = useState('');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [compareIds, setCompareIds] = useState<[string | null, string | null]>([null, null]);

  const handleSelectCraft = (next: SpacecraftCatalogItem) => {
    setSelectedCraft(next);
    const nextProfile = getHardwareProfile(next.id);
    if (nextProfile.energyProfile) {
      setBaseline(nextProfile.energyProfile.config);
      setEnergyConfig(nextProfile.energyProfile.config);
    }
    if (nextProfile.orbitProfile?.supported) {
      setOrbitBody(nextProfile.orbitProfile.defaultBody);
      setAltitudeKm(nextProfile.orbitProfile.defaultAltitudeKm);
    }
    if (nextProfile.designProfile.supported && nextProfile.designProfile.designType === 'lander') {
      const custom = nextProfile.designProfile.customComponents;
      setDesign({
        name: `${next.name.split('(')[0].trim()} Configuration`,
        chassisId: custom?.chassis?.[0]?.id ?? DEFAULT_ROVER_DESIGN.chassisId,
        solarId: custom?.solar?.[0]?.id ?? DEFAULT_ROVER_DESIGN.solarId,
        batteryId: custom?.battery?.[0]?.id ?? DEFAULT_ROVER_DESIGN.batteryId,
        mobilityId: '',
        payloadId: custom?.payload?.[0]?.id ?? DEFAULT_ROVER_DESIGN.payloadId,
        commsId: custom?.comms?.[0]?.id ?? DEFAULT_ROVER_DESIGN.commsId,
      });
    } else if (nextProfile.designProfile.supported && nextProfile.designProfile.designType === 'rover') {
      setDesign({ ...DEFAULT_ROVER_DESIGN, name: `${next.name.split('—')[0].trim()} Custom` });
    }
  };

  const energyComparison = useMemo(
    () => compareRoverConfigs(baseline, energyConfig),
    [baseline, energyConfig]
  );
  const energyResult = energyComparison.modified;
  const energyGuidance = useMemo(
    () => generateMentorExplanation({ module: 'engineering-lab', config: energyConfig, result: energyResult }),
    [energyConfig, energyResult]
  );

  const rescueOutcome = useMemo(
    () => evaluateRescueScenario(scenario, scenario.defaultFailure, decision),
    [scenario, decision]
  );

  const visualFeedback = useMemo(() => {
    if (mode === 'rescue') {
      const isDust = scenario.id.includes('dust');
      const isComms = scenario.id.includes('comms');
      return computeModelVisualFeedback(energyConfig, rescueOutcome.simulation, {
        dustFactorOverride: isDust ? 0.45 : undefined,
        commsDisabled: isComms && decision.commsHoursPerDay === 0,
      });
    }
    return computeModelVisualFeedback(energyConfig, energyResult);
  }, [mode, scenario.id, decision.commsHoursPerDay, energyConfig, energyResult, rescueOutcome.simulation]);

  const orbitResult = useMemo(
    () => calculateCircularOrbit({ body: orbitBody, altitudeKm }),
    [orbitBody, altitudeKm]
  );
  const orbitPresets = ORBITAL_PRESETS.filter((p) => p.body === orbitBody);

  const designEval = useMemo(() => {
    if (profile.designProfile.designType === 'lander' && profile.designProfile.customComponents) {
      const custom = profile.designProfile.customComponents;
      const selected = [
        custom.chassis?.find((c) => c.id === design.chassisId) ?? custom.chassis?.[0],
        custom.solar?.find((c) => c.id === design.solarId) ?? custom.solar?.[0],
        custom.battery?.find((c) => c.id === design.batteryId) ?? custom.battery?.[0],
        custom.payload?.find((c) => c.id === design.payloadId) ?? custom.payload?.[0],
        custom.comms?.find((c) => c.id === design.commsId) ?? custom.comms?.[0],
      ].filter((c): c is NonNullable<typeof c> => Boolean(c));

      const totalMassKg = selected.reduce((s, c) => s + c.massKg, 0);
      const solarRatedW = selected.find((c) => c.category === 'solar')?.powerW ?? 600;
      const batteryCapacityWh = selected.find((c) => c.category === 'battery')?.capacityWh ?? 1400;
      const peakPowerDrawW = selected
        .filter((c) => c.category !== 'solar')
        .reduce((s, c) => s + (c.powerW ?? 0), 0);
      const warnings: string[] = [];
      if (peakPowerDrawW > solarRatedW * 0.5) {
        warnings.push('Peak lander load exceeds 50% of rated solar output.');
      }
      return { totalMassKg, solarRatedW, batteryCapacityWh, peakPowerDrawW, warnings };
    }
    return evaluateRoverDesign(design);
  }, [design, profile.designProfile]);

  const handleSaveCurrent = () => {
    const title =
      expTitle.trim() || `${selectedCraft.name.split('—')[0].trim()} · ${mode.toUpperCase()}`;
    const record: ExperimentRecord = {
      id: `exp-${Date.now()}`,
      title,
      module: 'engineering-lab',
      createdAt: new Date().toISOString(),
      config: { ...energyConfig },
      result: energyResult,
    };
    onSaveExperiment(record);
    setExpTitle('');
    setSavedNotice(`Saved "${title}"`);
    setTimeout(() => setSavedNotice(null), 2500);
  };

  const handleDuplicateExperiment = (exp: ExperimentRecord) => {
    onSaveExperiment({
      ...exp,
      id: `exp-${Date.now()}`,
      title: `${exp.title} (Copy)`,
      createdAt: new Date().toISOString(),
    });
  };

  const handleTestDesignInEnergy = () => {
    setEnergyConfig((prev) => ({
      ...prev,
      solarPanelRatedW: designEval.solarRatedW,
      batteryCapacityWh: designEval.batteryCapacityWh,
    }));
    setMode('energy');
  };

  const dustPct = Math.round((1 - (energyConfig.environmentalFactor ?? 1)) * 100);

  return (
    <>
      <AnimatePresence>
        {showIntro && <PlaygroundIntro onComplete={handleIntroComplete} />}
      </AnimatePresence>

      <div
        className="sf-playground-shell"
        style={{
          display: 'flex',
          flexDirection: 'column',
          height: 'calc(100vh - 64px)',
          overflow: 'hidden',
          backgroundColor: '#020408',
          color: '#F8FAFC',
        }}
      >
        {/* TOP STRIP */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
            padding: '0.65rem 1.25rem',
            borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
            backgroundColor: '#060A12',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <h1
              style={{
                margin: 0,
                fontSize: '0.95rem',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                fontFamily: 'var(--sf-font-mono)',
                color: '#F8FAFC',
              }}
            >
              Engineering Playground
            </h1>

            <select
              aria-label="Select spacecraft"
              value={selectedCraft.id}
              onChange={(e) => {
                const found = SPACECRAFT_CATALOG.find((c) => c.id === e.target.value);
                if (found) handleSelectCraft(found);
              }}
              style={{
                backgroundColor: '#0F172A',
                color: '#F8FAFC',
                border: '1px solid rgba(255, 255, 255, 0.16)',
                borderRadius: '3px',
                padding: '0.35rem 0.65rem',
                fontFamily: 'var(--sf-font-mono)',
                fontSize: '0.78rem',
              }}
            >
              {SPACECRAFT_CATALOG.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div role="tablist" aria-label="Playground Modes" style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
            {MODES.map((m) => {
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setMode(m.id)}
                  style={{
                    padding: '0.38rem 0.75rem',
                    borderRadius: '3px',
                    border: active ? '1px solid #D4774E' : '1px solid rgba(255, 255, 255, 0.12)',
                    backgroundColor: active ? 'rgba(212, 119, 78, 0.16)' : 'transparent',
                    color: active ? '#FDBA74' : '#94A3B8',
                    fontFamily: 'var(--sf-font-mono)',
                    fontSize: '0.72rem',
                    letterSpacing: '0.08em',
                    cursor: 'pointer',
                  }}
                >
                  {m.num} {m.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* MAIN 60 / 40 SINGLE-SCREEN WORKSPACE */}
        <div
          style={{
            flex: 1,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))',
            minHeight: 0,
          }}
        >
          {/* LEFT (~60%): PRIMARY 3D ENGINEERING VIEWPORT */}
          <div
            style={{
              position: 'relative',
              minHeight: '420px',
              backgroundColor: '#04070E',
              borderRight: '1px solid rgba(255, 255, 255, 0.08)',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Top-left 3D Experiment Telemetry Overlay */}
            <div
              style={{
                position: 'absolute',
                top: '0.85rem',
                left: '0.85rem',
                zIndex: 10,
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0.45rem',
                pointerEvents: 'none',
              }}
            >
              <span
                style={{
                  padding: '0.28rem 0.55rem',
                  backgroundColor: 'rgba(2, 4, 8, 0.78)',
                  border: '1px solid rgba(255, 255, 255, 0.14)',
                  borderRadius: '3px',
                  fontFamily: 'var(--sf-font-mono)',
                  fontSize: '0.7rem',
                  color: '#E2E8F0',
                }}
              >
                {selectedCraft.name.split('—')[0].trim()}
              </span>
              {(mode === 'energy' || mode === 'rescue') && (
                <>
                  <span
                    style={{
                      padding: '0.28rem 0.55rem',
                      backgroundColor: 'rgba(2, 4, 8, 0.78)',
                      border: `1px solid ${dustPct > 25 ? 'rgba(249, 115, 22, 0.5)' : 'rgba(96, 165, 250, 0.35)'}`,
                      borderRadius: '3px',
                      fontFamily: 'var(--sf-font-mono)',
                      fontSize: '0.7rem',
                      color: dustPct > 25 ? '#FDBA74' : '#93C5FD',
                    }}
                  >
                    DUST {dustPct}%
                  </span>
                  <span
                    style={{
                      padding: '0.28rem 0.55rem',
                      backgroundColor: 'rgba(2, 4, 8, 0.78)',
                      border: `1px solid ${energyResult.finalSocPct < 20 ? 'rgba(239, 68, 68, 0.55)' : 'rgba(34, 197, 94, 0.4)'}`,
                      borderRadius: '3px',
                      fontFamily: 'var(--sf-font-mono)',
                      fontSize: '0.7rem',
                      color: energyResult.finalSocPct < 20 ? '#FCA5A5' : '#86EFAC',
                    }}
                  >
                    SOC {energyResult.finalSocPct.toFixed(0)}%
                  </span>
                </>
              )}
              {mode === 'design' && activeDesignCategory && (
                <span
                  style={{
                    padding: '0.28rem 0.55rem',
                    backgroundColor: 'rgba(2, 4, 8, 0.78)',
                    border: '1px solid rgba(212, 119, 78, 0.5)',
                    borderRadius: '3px',
                    fontFamily: 'var(--sf-font-mono)',
                    fontSize: '0.7rem',
                    color: '#FDBA74',
                  }}
                >
                  INSPECTING: {activeDesignCategory.toUpperCase()}
                </span>
              )}
            </div>

            {/* Top-right Camera Controls */}
            <div
              style={{
                position: 'absolute',
                top: '0.85rem',
                right: '0.85rem',
                zIndex: 10,
                display: 'flex',
                gap: '0.4rem',
              }}
            >
              <button
                type="button"
                onClick={() => setAutoRotate((p) => !p)}
                style={{
                  padding: '0.28rem 0.6rem',
                  backgroundColor: 'rgba(2, 4, 8, 0.78)',
                  border: '1px solid rgba(255, 255, 255, 0.16)',
                  borderRadius: '3px',
                  color: autoRotate ? '#60A5FA' : '#94A3B8',
                  fontFamily: 'var(--sf-font-mono)',
                  fontSize: '0.68rem',
                  cursor: 'pointer',
                }}
              >
                {autoRotate ? 'AUTO-ROTATE ON' : 'AUTO-ROTATE OFF'}
              </button>
              <button
                type="button"
                onClick={() => setCameraKey((k) => k + 1)}
                style={{
                  padding: '0.28rem 0.6rem',
                  backgroundColor: 'rgba(2, 4, 8, 0.78)',
                  border: '1px solid rgba(255, 255, 255, 0.16)',
                  borderRadius: '3px',
                  color: '#E2E8F0',
                  fontFamily: 'var(--sf-font-mono)',
                  fontSize: '0.68rem',
                  cursor: 'pointer',
                }}
              >
                RESET CAMERA
              </button>
            </div>

            <div style={{ flex: 1, minHeight: 0 }}>
              <ViewportErrorBoundary modelName={selectedCraft.name}>
                <Canvas
                  key={`${mode === 'orbit' ? `orbit-${orbitBody}` : selectedCraft.id}-${cameraKey}`}
                  camera={mode === 'orbit' ? { position: [0, 3.6, 5.2], fov: 45 } : { position: [2.8, 1.8, 3.0], fov: 42 }}
                  gl={{
                    antialias: true,
                    toneMapping: THREE.ACESFilmicToneMapping,
                    toneMappingExposure: 1.15,
                  }}
                >
                  <hemisphereLight args={['#E2E8F0', '#1E293B', 1.1]} />
                  <ambientLight intensity={0.7} />
                  <directionalLight position={[5, 8, 5]} intensity={2.0} />
                  <directionalLight position={[-5, 4, -4]} intensity={0.9} color="#93C5FD" />
                  {mode === 'orbit' ? (
                    <OrbitScene3D
                      planet={orbitBody}
                      altitudeKm={altitudeKm}
                      orbitalVelocityKmS={orbitPaused ? 0 : orbitResult.orbitalVelocityKmS}
                      orbitalPeriodMin={orbitResult.orbitalPeriodMin}
                      spacecraftId={selectedCraft.id}
                      spacecraftName={selectedCraft.name}
                    />
                  ) : (
                    <Suspense fallback={<ViewportLoader name={selectedCraft.name} />}>
                      <Stage environment={null} intensity={0.5} adjustCamera={1.2}>
                        <PlaygroundModelInstance
                          path={selectedCraft.modelPath}
                          wireframe={false}
                          mode={mode}
                          visualFeedback={visualFeedback}
                          activeDesignCategory={activeDesignCategory}
                        />
                      </Stage>
                    </Suspense>
                  )}
                  <OrbitControls
                    makeDefault
                    autoRotate={autoRotate && mode !== 'orbit'}
                    autoRotateSpeed={0.85}
                    enableDamping
                  />
                </Canvas>
              </ViewportErrorBoundary>
            </div>
          </div>

          {/* RIGHT (~40%): CONTEXTUAL EXPERIMENT PANEL */}
          <div
            style={{
              padding: '0.85rem 1.15rem',
              backgroundColor: '#070B14',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.65rem',
            }}
          >
            {/* MODE 01 — ENERGY */}
            {mode === 'energy' && (
              <>
                <div>
                  <div style={{ fontFamily: 'var(--sf-font-mono)', fontSize: '0.7rem', color: '#D4774E', letterSpacing: '0.12em' }}>
                    01 · ENERGY EXPERIMENT
                  </div>
                  <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.88rem', color: '#94A3B8' }}>
                    Test how solar generation and operating load affect battery survival.
                  </p>
                </div>

                <div style={{ display: 'grid', gap: '0.7rem' }}>
                  <label style={{ display: 'grid', gap: '0.25rem', fontSize: '0.8rem' }}>
                    <span style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Solar Output</span>
                      <span style={{ fontFamily: 'var(--sf-font-mono)', color: '#60A5FA' }}>{energyConfig.solarPanelRatedW} W</span>
                    </span>
                    <input
                      type="range"
                      min={60}
                      max={600}
                      step={10}
                      value={energyConfig.solarPanelRatedW}
                      onChange={(e) => setEnergyConfig((p) => ({ ...p, solarPanelRatedW: Number(e.target.value) }))}
                    />
                  </label>

                  <label style={{ display: 'grid', gap: '0.25rem', fontSize: '0.8rem' }}>
                    <span style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Available Sunlight</span>
                      <span style={{ fontFamily: 'var(--sf-font-mono)', color: '#60A5FA' }}>{energyConfig.effectiveSunlightHours} hrs/day</span>
                    </span>
                    <input
                      type="range"
                      min={1}
                      max={12}
                      step={0.5}
                      value={energyConfig.effectiveSunlightHours}
                      onChange={(e) => setEnergyConfig((p) => ({ ...p, effectiveSunlightHours: Number(e.target.value) }))}
                    />
                  </label>

                  <label style={{ display: 'grid', gap: '0.25rem', fontSize: '0.8rem' }}>
                    <span style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Battery Capacity</span>
                      <span style={{ fontFamily: 'var(--sf-font-mono)', color: '#60A5FA' }}>{energyConfig.batteryCapacityWh} Wh</span>
                    </span>
                    <input
                      type="range"
                      min={200}
                      max={2000}
                      step={50}
                      value={energyConfig.batteryCapacityWh}
                      onChange={(e) => setEnergyConfig((p) => ({ ...p, batteryCapacityWh: Number(e.target.value) }))}
                    />
                  </label>

                  <label style={{ display: 'grid', gap: '0.25rem', fontSize: '0.8rem' }}>
                    <span style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Operating Load (Drive)</span>
                      <span style={{ fontFamily: 'var(--sf-font-mono)', color: '#60A5FA' }}>{energyConfig.driveHoursPerDay} hrs/day</span>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={8}
                      step={0.5}
                      value={energyConfig.driveHoursPerDay}
                      onChange={(e) => setEnergyConfig((p) => ({ ...p, driveHoursPerDay: Number(e.target.value) }))}
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => setShowEnergyAdvanced((p) => !p)}
                    style={{
                      alignSelf: 'flex-start',
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      color: '#94A3B8',
                      fontFamily: 'var(--sf-font-mono)',
                      fontSize: '0.72rem',
                      cursor: 'pointer',
                    }}
                  >
                    {showEnergyAdvanced ? '▾ Hide Advanced (Dust & Formula)' : '▸ Show Advanced (Dust & Formula)'}
                  </button>

                  {showEnergyAdvanced && (
                    <div style={{ padding: '0.65rem', backgroundColor: 'rgba(15, 23, 42, 0.55)', borderRadius: '4px', display: 'grid', gap: '0.5rem' }}>
                      <label style={{ display: 'grid', gap: '0.25rem', fontSize: '0.78rem' }}>
                        <span style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span>Dust Attenuation</span>
                          <span style={{ fontFamily: 'var(--sf-font-mono)', color: '#FDBA74' }}>{dustPct}%</span>
                        </span>
                        <input
                          type="range"
                          min={0}
                          max={70}
                          step={5}
                          value={dustPct}
                          onChange={(e) =>
                            setEnergyConfig((p) => ({ ...p, environmentalFactor: 1 - Number(e.target.value) / 100 }))
                          }
                        />
                      </label>
                      <div style={{ fontFamily: 'var(--sf-font-mono)', fontSize: '0.68rem', color: '#94A3B8' }}>
                        E_gen = P_solar × t_sun × (1 - dust) | ΔE = E_gen - E_load
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setBaseline({ ...energyConfig });
                    setEnergyRunCount((c) => c + 1);
                  }}
                  style={{
                    padding: '0.65rem 1rem',
                    backgroundColor: '#2563EB',
                    color: '#F8FAFC',
                    border: '1px solid #3B82F6',
                    borderRadius: '3px',
                    fontFamily: 'var(--sf-font-mono)',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    letterSpacing: '0.1em',
                    cursor: 'pointer',
                  }}
                >
                  RUN EXPERIMENT {energyRunCount > 0 ? `(#${energyRunCount})` : ''}
                </button>

                {/* Results */}
                <div
                  style={{
                    padding: '0.85rem',
                    backgroundColor: 'rgba(15, 23, 42, 0.5)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '4px',
                    display: 'grid',
                    gap: '0.6rem',
                  }}
                >
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', fontFamily: 'var(--sf-font-mono)', fontSize: '0.72rem' }}>
                    <div>
                      <div style={{ color: '#64748B' }}>GENERATED</div>
                      <div style={{ color: '#86EFAC', fontWeight: 600 }}>{energyResult.dailyGenerationWh.toFixed(0)} Wh</div>
                    </div>
                    <div>
                      <div style={{ color: '#64748B' }}>CONSUMED</div>
                      <div style={{ color: '#FDBA74', fontWeight: 600 }}>{energyResult.dailyConsumptionWh.toFixed(0)} Wh</div>
                    </div>
                    <div>
                      <div style={{ color: '#64748B' }}>FINAL SOC</div>
                      <div style={{ color: energyResult.finalSocPct < 20 ? '#FCA5A5' : '#60A5FA', fontWeight: 600 }}>
                        {energyResult.finalSocPct.toFixed(0)}%
                      </div>
                    </div>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.82rem', color: '#CBD5E1', lineHeight: 1.45 }}>
                    {energyGuidance.summary}
                  </p>
                  <div style={{ height: '72px' }}>
                    <SocChart timeline={energyResult.timeline} minReservePct={20} />
                  </div>
                </div>
              </>
            )}

            {/* MODE 02 — RESCUE */}
            {mode === 'rescue' && (
              <>
                <div>
                  <div style={{ fontFamily: 'var(--sf-font-mono)', fontSize: '0.7rem', color: '#D4774E', letterSpacing: '0.12em' }}>
                    02 · MISSION RESCUE
                  </div>
                  <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.88rem', color: '#94A3B8' }}>
                    {(scenario as { brief?: string }).brief ?? scenario.title}
                  </p>
                </div>

                <label style={{ display: 'grid', gap: '0.3rem', fontSize: '0.8rem' }}>
                  <span>Failure Scenario</span>
                  <select
                    value={scenario.id}
                    onChange={(e) => {
                      const next = RESCUE_SCENARIOS.find((s) => s.id === e.target.value) ?? RESCUE_SCENARIOS[0];
                      setScenario(next);
                      setDecision(next.recommendedDecision);
                    }}
                    style={{
                      backgroundColor: '#0F172A',
                      color: '#F8FAFC',
                      border: '1px solid rgba(255, 255, 255, 0.16)',
                      borderRadius: '3px',
                      padding: '0.45rem',
                      fontSize: '0.8rem',
                    }}
                  >
                    {RESCUE_SCENARIOS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </label>

                <div style={{ display: 'grid', gap: '0.65rem' }}>
                  <label style={{ display: 'grid', gap: '0.25rem', fontSize: '0.8rem' }}>
                    <span style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Drive Hours</span>
                      <span style={{ fontFamily: 'var(--sf-font-mono)', color: '#60A5FA' }}>{decision.driveHoursPerDay} hrs</span>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={6}
                      step={0.5}
                      value={decision.driveHoursPerDay}
                      onChange={(e) => setDecision((d) => ({ ...d, driveHoursPerDay: Number(e.target.value) }))}
                    />
                  </label>

                  <label style={{ display: 'grid', gap: '0.25rem', fontSize: '0.8rem' }}>
                    <span style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Comms Hours</span>
                      <span style={{ fontFamily: 'var(--sf-font-mono)', color: '#60A5FA' }}>{decision.commsHoursPerDay} hrs</span>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={6}
                      step={0.5}
                      value={decision.commsHoursPerDay}
                      onChange={(e) => setDecision((d) => ({ ...d, commsHoursPerDay: Number(e.target.value) }))}
                    />
                  </label>

                  <label style={{ display: 'grid', gap: '0.25rem', fontSize: '0.8rem' }}>
                    <span style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Science Hours</span>
                      <span style={{ fontFamily: 'var(--sf-font-mono)', color: '#60A5FA' }}>{decision.scienceHoursPerDay} hrs</span>
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={8}
                      step={0.5}
                      value={decision.scienceHoursPerDay}
                      onChange={(e) => setDecision((d) => ({ ...d, scienceHoursPerDay: Number(e.target.value) }))}
                    />
                  </label>
                </div>

                <button
                  type="button"
                  onClick={() => setRescueRunCount((c) => c + 1)}
                  style={{
                    padding: '0.65rem 1rem',
                    backgroundColor: '#2563EB',
                    color: '#F8FAFC',
                    border: '1px solid #3B82F6',
                    borderRadius: '3px',
                    fontFamily: 'var(--sf-font-mono)',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    letterSpacing: '0.1em',
                    cursor: 'pointer',
                  }}
                >
                  RUN SIMULATION {rescueRunCount > 0 ? `(#${rescueRunCount})` : ''}
                </button>

                <div
                  style={{
                    padding: '0.85rem',
                    backgroundColor: 'rgba(15, 23, 42, 0.5)',
                    border: `1px solid ${rescueOutcome.reservesMaintained ? 'rgba(34, 197, 94, 0.4)' : 'rgba(239, 68, 68, 0.45)'}`,
                    borderRadius: '4px',
                    display: 'grid',
                    gap: '0.45rem',
                  }}
                >
                  <div style={{ fontFamily: 'var(--sf-font-mono)', fontSize: '0.75rem', fontWeight: 600, color: rescueOutcome.reservesMaintained ? '#86EFAC' : '#FCA5A5' }}>
                    {rescueOutcome.reservesMaintained ? 'MISSION SURVIVED' : 'MISSION CRITICAL FAILURE'} · SOC {rescueOutcome.simulation.finalSocPct.toFixed(0)}%
                  </div>
                  <p style={{ margin: 0, fontSize: '0.82rem', color: '#CBD5E1', lineHeight: 1.45 }}>
                    {rescueOutcome.reservesMaintained
                      ? `Reserves maintained for ${rescueOutcome.daysAchieved} days with critical subsystems operational.`
                      : `Battery reserves depleted after ${rescueOutcome.daysAchieved} days; reduce drive or science load.`}
                  </p>
                </div>
              </>
            )}

            {/* MODE 03 — ORBIT */}
            {mode === 'orbit' && (
              <>
                <div>
                  <div style={{ fontFamily: 'var(--sf-font-mono)', fontSize: '0.7rem', color: '#D4774E', letterSpacing: '0.12em' }}>
                    03 · ORBITAL MECHANICS
                  </div>
                  <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.88rem', color: '#94A3B8' }}>
                    Adjust central body and altitude to observe orbital velocity and period.
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {(['earth', 'mars'] as const).map((b) => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setOrbitBody(b)}
                      style={{
                        flex: 1,
                        padding: '0.5rem',
                        borderRadius: '3px',
                        border: orbitBody === b ? '1px solid #3B82F6' : '1px solid rgba(255,255,255,0.16)',
                        backgroundColor: orbitBody === b ? 'rgba(37, 99, 235, 0.2)' : 'transparent',
                        color: '#F8FAFC',
                        fontFamily: 'var(--sf-font-mono)',
                        fontSize: '0.75rem',
                        textTransform: 'uppercase',
                        cursor: 'pointer',
                      }}
                    >
                      {b}
                    </button>
                  ))}
                </div>

                <label style={{ display: 'grid', gap: '0.25rem', fontSize: '0.8rem' }}>
                  <span style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Orbital Altitude</span>
                    <span style={{ fontFamily: 'var(--sf-font-mono)', color: '#60A5FA' }}>{altitudeKm} km</span>
                  </span>
                  <input
                    type="range"
                    min={180}
                    max={35786}
                    step={20}
                    value={altitudeKm}
                    onChange={(e) => setAltitudeKm(Number(e.target.value))}
                  />
                </label>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                  {orbitPresets.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setAltitudeKm(preset.altitudeKm)}
                      style={{
                        padding: '0.3rem 0.6rem',
                        borderRadius: '3px',
                        border: '1px solid rgba(255,255,255,0.14)',
                        backgroundColor: 'rgba(15, 23, 42, 0.6)',
                        color: '#CBD5E1',
                        fontFamily: 'var(--sf-font-mono)',
                        fontSize: '0.7rem',
                        cursor: 'pointer',
                      }}
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setOrbitPaused((p) => !p)}
                  style={{
                    padding: '0.6rem 1rem',
                    backgroundColor: '#2563EB',
                    color: '#F8FAFC',
                    border: '1px solid #3B82F6',
                    borderRadius: '3px',
                    fontFamily: 'var(--sf-font-mono)',
                    fontSize: '0.78rem',
                    cursor: 'pointer',
                  }}
                >
                  {orbitPaused ? 'RESUME SIMULATION' : 'PAUSE SIMULATION'}
                </button>

                <div
                  style={{
                    padding: '0.85rem',
                    backgroundColor: 'rgba(15, 23, 42, 0.5)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '4px',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: '0.5rem',
                    fontFamily: 'var(--sf-font-mono)',
                    fontSize: '0.75rem',
                  }}
                >
                  <div>
                    <div style={{ color: '#64748B' }}>VELOCITY</div>
                    <div style={{ color: '#60A5FA', fontWeight: 600 }}>{orbitResult.orbitalVelocityKmS.toFixed(2)} km/s</div>
                  </div>
                  <div>
                    <div style={{ color: '#64748B' }}>PERIOD</div>
                    <div style={{ color: '#F8FAFC', fontWeight: 600 }}>{orbitResult.orbitalPeriodMin.toFixed(1)} min</div>
                  </div>
                  <div>
                    <div style={{ color: '#64748B' }}>ORBITS/DAY</div>
                    <div style={{ color: '#86EFAC', fontWeight: 600 }}>{orbitResult.orbitsPerDay.toFixed(1)}</div>
                  </div>
                </div>
              </>
            )}

            {/* MODE 04 — DESIGN */}
            {mode === 'design' && (
              <>
                <div>
                  <div style={{ fontFamily: 'var(--sf-font-mono)', fontSize: '0.7rem', color: '#D4774E', letterSpacing: '0.12em' }}>
                    04 · SPACECRAFT DESIGN
                  </div>
                  <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.88rem', color: '#94A3B8' }}>
                    Configure compatible subsystems and test your design in Energy mode.
                  </p>
                </div>

                <div style={{ display: 'grid', gap: '0.55rem' }}>
                  {DESIGN_CATEGORIES.filter((cat) =>
                    profile.designProfile.designType === 'lander' ? cat.key !== 'mobility' : true
                  ).map((cat) => {
                    const options =
                      profile.designProfile.designType === 'lander' && profile.designProfile.customComponents
                        ? profile.designProfile.customComponents[cat.key as keyof typeof profile.designProfile.customComponents] ?? []
                        : COMPONENT_CATALOG.filter((c) => c.category === cat.key);
                    return (
                      <label key={cat.key} style={{ display: 'grid', gap: '0.2rem', fontSize: '0.78rem' }}>
                        <span style={{ color: '#94A3B8' }}>{cat.label}</span>
                        <select
                          value={design[cat.field]}
                          onFocus={() => setActiveDesignCategory(cat.key)}
                          onChange={(e) => {
                            setActiveDesignCategory(cat.key);
                            setDesign((d) => ({ ...d, [cat.field]: e.target.value }));
                          }}
                          style={{
                            backgroundColor: '#0F172A',
                            color: '#F8FAFC',
                            border: '1px solid rgba(255, 255, 255, 0.16)',
                            borderRadius: '3px',
                            padding: '0.4rem',
                            fontSize: '0.78rem',
                          }}
                        >
                          {options.map((opt) => (
                            <option key={opt.id} value={opt.id}>
                              {opt.name} ({opt.massKg} kg)
                            </option>
                          ))}
                        </select>
                      </label>
                    );
                  })}
                </div>

                <div
                  style={{
                    padding: '0.75rem',
                    backgroundColor: 'rgba(15, 23, 42, 0.5)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                    borderRadius: '4px',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: '0.5rem',
                    fontFamily: 'var(--sf-font-mono)',
                    fontSize: '0.72rem',
                  }}
                >
                  <div>
                    <div style={{ color: '#64748B' }}>MASS</div>
                    <div style={{ color: '#F8FAFC', fontWeight: 600 }}>{designEval.totalMassKg} kg</div>
                  </div>
                  <div>
                    <div style={{ color: '#64748B' }}>SOLAR</div>
                    <div style={{ color: '#86EFAC', fontWeight: 600 }}>{designEval.solarRatedW} W</div>
                  </div>
                  <div>
                    <div style={{ color: '#64748B' }}>PEAK LOAD</div>
                    <div style={{ color: '#FDBA74', fontWeight: 600 }}>{designEval.peakPowerDrawW} W</div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleTestDesignInEnergy}
                  style={{
                    padding: '0.65rem 1rem',
                    backgroundColor: '#2563EB',
                    color: '#F8FAFC',
                    border: '1px solid #3B82F6',
                    borderRadius: '3px',
                    fontFamily: 'var(--sf-font-mono)',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    letterSpacing: '0.1em',
                    cursor: 'pointer',
                  }}
                >
                  TEST THIS DESIGN →
                </button>
              </>
            )}

            {/* MODE 05 — SAVED WORK */}
            {mode === 'saved' && (
              <>
                <div>
                  <div style={{ fontFamily: 'var(--sf-font-mono)', fontSize: '0.7rem', color: '#D4774E', letterSpacing: '0.12em' }}>
                    05 · SAVED WORK
                  </div>
                  <p style={{ margin: '0.25rem 0 0 0', fontSize: '0.88rem', color: '#94A3B8' }}>
                    Save, reopen, duplicate, compare, or export your experiments.
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <input
                    type="text"
                    placeholder="Experiment name..."
                    value={expTitle}
                    onChange={(e) => setExpTitle(e.target.value)}
                    style={{
                      flex: 1,
                      backgroundColor: '#0F172A',
                      color: '#F8FAFC',
                      border: '1px solid rgba(255, 255, 255, 0.16)',
                      borderRadius: '3px',
                      padding: '0.45rem 0.65rem',
                      fontSize: '0.8rem',
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleSaveCurrent}
                    style={{
                      padding: '0.45rem 0.85rem',
                      backgroundColor: '#2563EB',
                      color: '#F8FAFC',
                      border: '1px solid #3B82F6',
                      borderRadius: '3px',
                      fontFamily: 'var(--sf-font-mono)',
                      fontSize: '0.75rem',
                      cursor: 'pointer',
                    }}
                  >
                    SAVE
                  </button>
                </div>

                {savedNotice && (
                  <div style={{ fontFamily: 'var(--sf-font-mono)', fontSize: '0.75rem', color: '#86EFAC' }}>
                    {savedNotice}
                  </div>
                )}

                <div style={{ display: 'grid', gap: '0.55rem', maxHeight: '340px', overflowY: 'auto' }}>
                  {experiments.length === 0 ? (
                    <p style={{ fontSize: '0.82rem', color: '#64748B', margin: 0 }}>
                      No saved experiments yet.
                    </p>
                  ) : (
                    experiments.map((exp) => (
                      <div
                        key={exp.id}
                        style={{
                          padding: '0.65rem',
                          backgroundColor: 'rgba(15, 23, 42, 0.55)',
                          border: '1px solid rgba(255, 255, 255, 0.08)',
                          borderRadius: '4px',
                          display: 'grid',
                          gap: '0.4rem',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong style={{ fontSize: '0.82rem', color: '#F8FAFC' }}>{exp.title}</strong>
                          <span style={{ fontFamily: 'var(--sf-font-mono)', fontSize: '0.68rem', color: '#60A5FA' }}>
                            SOC {exp.result.finalSocPct.toFixed(0)}%
                          </span>
                        </div>
                        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            onClick={() => {
                              setEnergyConfig(exp.config);
                              setBaseline(exp.config);
                              setMode('energy');
                            }}
                            style={{ fontSize: '0.68rem', padding: '0.2rem 0.45rem', cursor: 'pointer' }}
                          >
                            Open
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDuplicateExperiment(exp)}
                            style={{ fontSize: '0.68rem', padding: '0.2rem 0.45rem', cursor: 'pointer' }}
                          >
                            Duplicate
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setCompareIds(([a]) => [exp.id, a === exp.id ? null : a])
                            }
                            style={{ fontSize: '0.68rem', padding: '0.2rem 0.45rem', cursor: 'pointer' }}
                          >
                            Compare
                          </button>
                          <button
                            type="button"
                            onClick={() => exportExperimentJson(exp)}
                            style={{ fontSize: '0.68rem', padding: '0.2rem 0.45rem', cursor: 'pointer' }}
                          >
                            Export
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteExperiment(exp.id)}
                            style={{ fontSize: '0.68rem', padding: '0.2rem 0.45rem', color: '#FCA5A5', cursor: 'pointer' }}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {compareIds[0] && compareIds[1] && (
                  <div style={{ fontFamily: 'var(--sf-font-mono)', fontSize: '0.72rem', color: '#93C5FD' }}>
                    Comparing 2 selected experiments.
                  </div>
                )}
              </>
            )}

            {/* Optional Formula / Assumptions Footer */}
            <div style={{ marginTop: 'auto', paddingTop: '0.5rem', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <button
                type="button"
                onClick={() => setShowFormulaInfo((p) => !p)}
                style={{
                  background: 'none',
                  border: 'none',
                  padding: 0,
                  color: '#64748B',
                  fontFamily: 'var(--sf-font-mono)',
                  fontSize: '0.68rem',
                  cursor: 'pointer',
                }}
              >
                {showFormulaInfo ? '▾ Hide Engineering Assumptions' : '▸ Engineering Assumptions & Units'}
              </button>
              {showFormulaInfo && (
                <p style={{ margin: '0.35rem 0 0 0', fontSize: '0.72rem', color: '#94A3B8', lineHeight: 1.45 }}>
                  Deterministic 24-hour energy balance (Wh), circular two-body orbital mechanics
                  (km/s, min), and NASA/JPL spacecraft catalog parameters.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default EngineeringPlaygroundPage;
