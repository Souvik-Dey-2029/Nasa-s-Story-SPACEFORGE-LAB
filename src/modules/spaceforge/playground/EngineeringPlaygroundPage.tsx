import React, { Component, Suspense, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { Html, OrbitControls, Stage, useProgress } from '@react-three/drei';
import { AnimatePresence } from 'framer-motion';
import * as THREE from 'three';
import {
  calculateCircularOrbit,
  compareRoverConfigs,
  DEFAULT_ROVER_CONFIG,
  evaluateRescueScenario,
  generateMentorExplanation,
  ORBITAL_PRESETS,
  RESCUE_SCENARIOS,
  type ExperimentRecord,
  type RescueDecision,
  type RescueScenario,
  type RoverConfig,
} from '../../../../packages/spaceforge-core/src/index';
import { SPACECRAFT_CATALOG, type SpacecraftCatalogItem } from '../explorer/modelCatalog';
import { SocChart } from '../components/SocChart';
import { exportExperimentJson } from '../data/storage';
import type { PlaygroundMode } from '../layouts/SpaceforgeLayout';
import { computeModelVisualFeedback } from './modelInteractionMap';
import { OrbitScene3D } from './OrbitScene3D';
import { PlaygroundModelInstance } from './visualization/PlaygroundModelInstance';
import { PlaygroundIntro } from './components/PlaygroundIntro';
import { AssemblyBuilder } from './assembly/AssemblyBuilder';
import { resolveAssemblyProfile } from './assembly/AssemblyProfiles';
import { validateAssembly } from './assembly/AssemblyValidator';
import { runApolloLandingTest, runOpportunityMobilityTest } from './assembly/AssemblySimulationBridge';
import type { AssemblySubsystem, SpacecraftAssemblyConfig } from './assembly/ComponentLibrary';

interface EngineeringPlaygroundPageProps {
  initialMode?: PlaygroundMode;
  experiments: ExperimentRecord[];
  onSaveExperiment: (record: ExperimentRecord) => void;
  onDeleteExperiment: (id: string) => void;
}

const PALETTE = {
  bg: '#E9E6DF',
  surface: '#F5F2EB',
  surfaceSecondary: '#DCD8CF',
  viewportBg: '#D4D0C7',
  text: '#24231F',
  textMuted: '#716D65',
  border: '#C8C2B8',
  accent: '#C76A3B',
  accentGold: '#B89453',
  success: '#66765C',
  warning: '#B67D40',
  error: '#A94F42',
} as const;

class ViewportErrorBoundary extends Component<
  { children: ReactNode; modelName: string; onRetry: () => void },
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
        <div
          style={{
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 32,
            textAlign: 'center',
            backgroundColor: PALETTE.viewportBg,
            color: PALETTE.text,
          }}
        >
          <div
            style={{
              fontSize: 11,
              color: PALETTE.error,
              fontFamily: 'var(--sf-font-mono)',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              fontWeight: 600,
            }}
          >
            WebGL Viewport Error
          </div>
          <p style={{ marginTop: 8, marginBottom: 16, fontSize: 13, color: PALETTE.textMuted, maxWidth: 360 }}>
            Unable to render {this.props.modelName} in WebGL. Your browser may have lost the graphics context.
          </p>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false });
              this.props.onRetry();
            }}
            style={{
              padding: '0.45rem 1rem',
              backgroundColor: PALETTE.accent,
              color: '#F5F2EB',
              border: 'none',
              borderRadius: '2px',
              fontFamily: 'var(--sf-font-mono)',
              fontSize: '0.72rem',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              cursor: 'pointer',
            }}
          >
            Retry WebGL
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function ViewportLoader({ name }: { name: string }) {
  const { progress, total } = useProgress();
  return (
    <Html center>
      <div
        style={{
          padding: '0.65rem 1.1rem',
          borderRadius: '2px',
          background: PALETTE.surface,
          border: `1px solid ${PALETTE.border}`,
          color: PALETTE.text,
          fontFamily: 'var(--sf-font-mono)',
          fontSize: '0.75rem',
          whiteSpace: 'nowrap',
          boxShadow: '0 4px 16px rgba(36, 35, 31, 0.08)',
        }}
      >
        LOADING {name.toUpperCase()}
        {total > 0 ? ` · ${Math.round(progress)}%` : '...'}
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

export const EngineeringPlaygroundPage: React.FC<EngineeringPlaygroundPageProps> = ({
  initialMode = 'energy',
  experiments,
  onSaveExperiment,
  onDeleteExperiment,
}) => {
  // Always show intro on fresh entry to Engineering Playground
  const [showIntro, setShowIntro] = useState<boolean>(true);
  const [isLoadingEnv, setIsLoadingEnv] = useState<boolean>(false);
  const { active: glLoading, progress: glProgress, total: glTotal } = useProgress();

  const handleIntroComplete = () => {
    setShowIntro(false);
    setIsLoadingEnv(true);
  };

  useEffect(() => {
    if (!isLoadingEnv) return;
    if (!glLoading) {
      const t = window.setTimeout(() => setIsLoadingEnv(false), 320);
      return () => window.clearTimeout(t);
    }
  }, [isLoadingEnv, glLoading]);

  const [mode, setMode] = useState<PlaygroundMode>(initialMode);
  const [experienceLevel, setExperienceLevel] = useState<'beginner' | 'engineer'>('beginner');
  const [selectedCraft, setSelectedCraft] = useState<SpacecraftCatalogItem>(
    () => SPACECRAFT_CATALOG.find((c) => c.id === 'opportunity') ?? SPACECRAFT_CATALOG[0]
  );

  // Viewport controls
  const [autoRotate, setAutoRotate] = useState(true);
  const [cameraKey, setCameraKey] = useState(0);
  const [contextLost, setContextLost] = useState(false);

  // 01: Energy State
  const [solarPowerW, setSolarPowerW] = useState(DEFAULT_ROVER_CONFIG.solarPanelRatedW);
  const [sunlightHours, setSunlightHours] = useState(DEFAULT_ROVER_CONFIG.effectiveSunlightHours);
  const [batteryWh, setBatteryWh] = useState(DEFAULT_ROVER_CONFIG.batteryCapacityWh);
  const [driveHours, setDriveHours] = useState(DEFAULT_ROVER_CONFIG.driveHoursPerDay);
  const [dustPct, setDustPct] = useState(15);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [energyRunCount, setEnergyRunCount] = useState(1);

  // 02: Rescue State
  const [scenario, setScenario] = useState<RescueScenario>(RESCUE_SCENARIOS[0]);
  const [decision, setDecision] = useState<RescueDecision>({
    driveHoursPerDay: 0.5,
    scienceHoursPerDay: 1,
    commsHoursPerDay: 0.5,
    panelUpgradeW: 0,
    batteryUpgradeWh: 0,
  });

  // 03: Orbit State
  const [orbitBody, setOrbitBody] = useState<'earth' | 'mars'>('mars');
  const [altitudeKm, setAltitudeKm] = useState(400);
  const [orbitPaused, setOrbitPaused] = useState(false);

  // 04: Design & Assembly State
  const [activeDesignCategory] = useState<string | null>('solar');
  const assemblyProfile = useMemo(() => resolveAssemblyProfile(selectedCraft.id), [selectedCraft.id]);
  const [assemblyConfig, setAssemblyConfig] = useState<SpacecraftAssemblyConfig>(
    () => resolveAssemblyProfile('opportunity').baseline
  );
  const [designViewMode, setDesignViewMode] = useState<'experimental' | 'original'>('experimental');
  const [selectedSubsystem, setSelectedSubsystem] = useState<AssemblySubsystem | null>('mobility');
  const [mobilitySlopeDeg, setMobilitySlopeDeg] = useState(12);
  const [mobilityCrr, setMobilityCrr] = useState(0.12);

  useEffect(() => {
    setAssemblyConfig(assemblyProfile.baseline);
    setSelectedSubsystem(assemblyProfile.id === 'iss' ? 'power' : 'mobility');
  }, [assemblyProfile]);

  const assemblyMetrics = useMemo(() => validateAssembly(assemblyConfig), [assemblyConfig]);
  const mobilityTest = useMemo(() => {
    if (assemblyConfig.spacecraftId !== 'opportunity') return null;
    return runOpportunityMobilityTest(assemblyConfig.data, assemblyMetrics, {
      slopeDeg: mobilitySlopeDeg,
      crr: mobilityCrr,
    });
  }, [assemblyConfig, assemblyMetrics, mobilitySlopeDeg, mobilityCrr]);
  const landingTest = useMemo(() => {
    if (assemblyConfig.spacecraftId !== 'lunar-module') return null;
    return runApolloLandingTest(assemblyConfig.data, assemblyMetrics);
  }, [assemblyConfig, assemblyMetrics]);

  // 05: Saved Work State
  const [compareIds, setCompareIds] = useState<[string | null, string | null]>([null, null]);

  // Derived Simulations (all original calculations preserved)
  const effectiveConfig: RoverConfig = useMemo(
    () => ({
      ...DEFAULT_ROVER_CONFIG,
      solarPanelRatedW: solarPowerW,
      effectiveSunlightHours: sunlightHours,
      batteryCapacityWh: batteryWh,
      driveHoursPerDay: driveHours,
      environmentalFactor: Math.max(0.1, 1 - dustPct / 100),
      missionDurationDays: 7,
    }),
    [solarPowerW, sunlightHours, batteryWh, driveHours, dustPct]
  );

  const energyResult = useMemo(
    () => compareRoverConfigs(DEFAULT_ROVER_CONFIG, effectiveConfig).modified,
    [effectiveConfig]
  );

  const energyExplanation = useMemo(
    () => generateMentorExplanation({ module: 'engineering-lab', config: effectiveConfig, result: energyResult }),
    [effectiveConfig, energyResult]
  );

  const rescueResult = useMemo(
    () => evaluateRescueScenario(scenario, scenario.defaultFailure, decision),
    [scenario, decision]
  );

  const orbitResult = useMemo(
    () => calculateCircularOrbit({ body: orbitBody, altitudeKm }),
    [orbitBody, altitudeKm]
  );

  const visualFeedback = useMemo(
    () =>
      computeModelVisualFeedback(effectiveConfig, energyResult, {
        dustFactorOverride: Math.max(0.1, 1 - dustPct / 100),
        commsDisabled: mode === 'rescue' && !rescueResult.criticalSubsystemsOperational,
      }),
    [effectiveConfig, energyResult, dustPct, mode, rescueResult.criticalSubsystemsOperational]
  );

  const handleSaveCurrent = () => {
    const id = `exp-${Date.now()}`;
    const record: ExperimentRecord = {
      id,
      title: `${selectedCraft.name.split('—')[0].trim()} · ${mode.toUpperCase()} #${energyRunCount}`,
      module: 'engineering-lab',
      createdAt: new Date().toISOString(),
      config: effectiveConfig,
      result: energyResult,
    };
    onSaveExperiment(record);
    setEnergyRunCount((c) => c + 1);
  };

  const handleLoadExperiment = (rec: ExperimentRecord) => {
    const matchedCraft = SPACECRAFT_CATALOG.find(
      (c) => c.name === (rec as { spacecraft?: string }).spacecraft || rec.title.startsWith(c.name)
    );
    if (matchedCraft) {
      setSelectedCraft(matchedCraft);
    }
    setSolarPowerW(rec.config.solarPanelRatedW);
    setSunlightHours(rec.config.effectiveSunlightHours);
    setBatteryWh(rec.config.batteryCapacityWh);
    setDriveHours(rec.config.driveHoursPerDay);
    setDustPct(Math.round((1 - (rec.config.environmentalFactor ?? 0.85)) * 100));
    setMode('energy');
  };

  const comparedA = experiments.find((e) => e.id === compareIds[0]);
  const comparedB = experiments.find((e) => e.id === compareIds[1]);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        width: '100%',
        backgroundColor: PALETTE.bg,
        color: PALETTE.text,
        position: 'relative',
      }}
    >
      <AnimatePresence>
        {showIntro && <PlaygroundIntro onComplete={handleIntroComplete} />}
      </AnimatePresence>

      {/* Model Loading Overlay after Intro */}
      {!showIntro && isLoadingEnv && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 55,
            backgroundColor: PALETTE.bg,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.75rem',
            padding: '2rem',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              fontFamily: 'var(--sf-font-mono)',
              fontSize: '0.78rem',
              letterSpacing: '0.2em',
              color: PALETTE.accent,
              fontWeight: 600,
            }}
          >
            PREPARING ENGINEERING ENVIRONMENT
          </div>
          <div
            style={{
              fontSize: '1.25rem',
              fontWeight: 600,
              letterSpacing: '-0.01em',
              color: PALETTE.text,
            }}
          >
            LOADING SPACECRAFT MODEL — {selectedCraft.name.split('—')[0].trim().toUpperCase()}
          </div>
          {glTotal > 0 && (
            <div style={{ width: '240px', marginTop: '0.5rem' }}>
              <div
                style={{
                  height: '3px',
                  width: '100%',
                  backgroundColor: PALETTE.border,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${Math.min(100, Math.round(glProgress))}%`,
                    backgroundColor: PALETTE.accent,
                    transition: 'width 0.2s ease',
                  }}
                />
              </div>
              <div
                style={{
                  marginTop: '0.35rem',
                  fontFamily: 'var(--sf-font-mono)',
                  fontSize: '0.7rem',
                  color: PALETTE.textMuted,
                }}
              >
                {Math.round(glProgress)}%
              </div>
            </div>
          )}
        </div>
      )}

      {/* TOP WORKSTATION STRIP */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
          padding: '0.55rem 1.25rem',
          backgroundColor: PALETTE.surface,
          borderBottom: `1px solid ${PALETTE.border}`,
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
          <span
            style={{
              fontFamily: 'var(--sf-font-mono)',
              fontSize: '0.74rem',
              fontWeight: 700,
              letterSpacing: '0.14em',
              color: PALETTE.text,
            }}
          >
            ENGINEERING PLAYGROUND
          </span>
          <select
            aria-label="Select spacecraft model"
            value={selectedCraft.id}
            onChange={(e) => {
              const found = SPACECRAFT_CATALOG.find((c) => c.id === e.target.value);
              if (found) setSelectedCraft(found);
            }}
            style={{
              padding: '0.32rem 0.6rem',
              backgroundColor: PALETTE.bg,
              border: `1px solid ${PALETTE.border}`,
              borderRadius: '2px',
              color: PALETTE.text,
              fontSize: '0.78rem',
              fontFamily: 'var(--sf-font-sans)',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            {SPACECRAFT_CATALOG.map((craft) => (
              <option key={craft.id} value={craft.id}>
                {craft.name}
              </option>
            ))}
          </select>
        </div>

        {/* Mode Tabs */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', flexWrap: 'wrap' }}>
          {MODES.map((m) => {
            const active = mode === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                style={{
                  padding: '0.35rem 0.7rem',
                  backgroundColor: active ? PALETTE.text : 'transparent',
                  color: active ? PALETTE.surface : PALETTE.textMuted,
                  border: `1px solid ${active ? PALETTE.text : 'transparent'}`,
                  borderRadius: '2px',
                  fontFamily: 'var(--sf-font-mono)',
                  fontSize: '0.7rem',
                  fontWeight: active ? 600 : 500,
                  letterSpacing: '0.08em',
                  cursor: 'pointer',
                }}
              >
                {m.num} {m.label}
              </button>
            );
          })}
        </div>

        {/* Beginner / Engineer Toggle */}
        <div
          style={{
            display: 'inline-flex',
            border: `1px solid ${PALETTE.border}`,
            borderRadius: '2px',
            overflow: 'hidden',
          }}
        >
          {(['beginner', 'engineer'] as const).map((lvl) => {
            const active = experienceLevel === lvl;
            return (
              <button
                key={lvl}
                type="button"
                onClick={() => setExperienceLevel(lvl)}
                style={{
                  padding: '0.28rem 0.65rem',
                  backgroundColor: active ? PALETTE.accent : PALETTE.bg,
                  color: active ? PALETTE.surface : PALETTE.textMuted,
                  border: 'none',
                  fontFamily: 'var(--sf-font-mono)',
                  fontSize: '0.68rem',
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                }}
              >
                {lvl}
              </button>
            );
          })}
        </div>
      </div>

      {/* MAIN 60% / 40% WORKSPACE */}
      <div
        className="sf-playground-grid"
        style={{
          flex: 1,
          minHeight: 0,
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 60fr) minmax(0, 40fr)',
        }}
      >
        {/* LEFT (60%): 3D ENGINEERING VIEWPORT */}
        <div
          style={{
            position: 'relative',
            backgroundColor: PALETTE.viewportBg,
            borderRight: `1px solid ${PALETTE.border}`,
            minHeight: '360px',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Minimal Telemetry Overlay */}
          <div
            style={{
              position: 'absolute',
              top: '0.85rem',
              left: '0.85rem',
              zIndex: 10,
              display: 'flex',
              gap: '0.45rem',
              flexWrap: 'wrap',
              pointerEvents: 'none',
            }}
          >
            <span
              style={{
                padding: '0.25rem 0.55rem',
                backgroundColor: PALETTE.surface,
                border: `1px solid ${PALETTE.border}`,
                borderRadius: '2px',
                fontFamily: 'var(--sf-font-mono)',
                fontSize: '0.68rem',
                color: PALETTE.text,
                fontWeight: 600,
              }}
            >
              {selectedCraft.name.split('—')[0].trim().toUpperCase()}
            </span>
            {(mode === 'energy' || mode === 'rescue') && (
              <>
                <span
                  style={{
                    padding: '0.25rem 0.55rem',
                    backgroundColor: PALETTE.surface,
                    border: `1px solid ${dustPct > 25 ? PALETTE.warning : PALETTE.border}`,
                    borderRadius: '2px',
                    fontFamily: 'var(--sf-font-mono)',
                    fontSize: '0.68rem',
                    color: dustPct > 25 ? PALETTE.warning : PALETTE.text,
                  }}
                >
                  DUST {dustPct}%
                </span>
                <span
                  style={{
                    padding: '0.25rem 0.55rem',
                    backgroundColor: PALETTE.surface,
                    border: `1px solid ${energyResult.finalSocPct < 20 ? PALETTE.error : PALETTE.success}`,
                    borderRadius: '2px',
                    fontFamily: 'var(--sf-font-mono)',
                    fontSize: '0.68rem',
                    color: energyResult.finalSocPct < 20 ? PALETTE.error : PALETTE.success,
                    fontWeight: 600,
                  }}
                >
                  SOC {energyResult.finalSocPct.toFixed(0)}%
                </span>
              </>
            )}
            {mode === 'orbit' && (
              <span
                style={{
                  padding: '0.25rem 0.55rem',
                  backgroundColor: PALETTE.surface,
                  border: `1px solid ${PALETTE.border}`,
                  borderRadius: '2px',
                  fontFamily: 'var(--sf-font-mono)',
                  fontSize: '0.68rem',
                  color: PALETTE.text,
                }}
              >
                {orbitBody.toUpperCase()} · {altitudeKm} KM
              </span>
            )}
            {mode === 'design' && activeDesignCategory && (
              <span
                style={{
                  padding: '0.25rem 0.55rem',
                  backgroundColor: PALETTE.surface,
                  border: `1px solid ${PALETTE.accent}`,
                  borderRadius: '2px',
                  fontFamily: 'var(--sf-font-mono)',
                  fontSize: '0.68rem',
                  color: PALETTE.accent,
                  fontWeight: 600,
                }}
              >
                SUBSYSTEM: {activeDesignCategory.toUpperCase()}
              </span>
            )}
          </div>

          {/* Camera Controls */}
          <div
            style={{
              position: 'absolute',
              bottom: '0.85rem',
              right: '0.85rem',
              zIndex: 10,
              display: 'flex',
              gap: '0.45rem',
            }}
          >
            <button
              type="button"
              onClick={() => setAutoRotate((r) => !r)}
              style={{
                padding: '0.32rem 0.65rem',
                backgroundColor: PALETTE.surface,
                border: `1px solid ${autoRotate ? PALETTE.accent : PALETTE.border}`,
                borderRadius: '2px',
                color: autoRotate ? PALETTE.accent : PALETTE.textMuted,
                fontFamily: 'var(--sf-font-mono)',
                fontSize: '0.66rem',
                letterSpacing: '0.06em',
                cursor: 'pointer',
              }}
            >
              AUTO-ROTATE {autoRotate ? 'ON' : 'OFF'}
            </button>
            <button
              type="button"
              onClick={() => setCameraKey((k) => k + 1)}
              style={{
                padding: '0.32rem 0.65rem',
                backgroundColor: PALETTE.surface,
                border: `1px solid ${PALETTE.border}`,
                borderRadius: '2px',
                color: PALETTE.text,
                fontFamily: 'var(--sf-font-mono)',
                fontSize: '0.66rem',
                letterSpacing: '0.06em',
                cursor: 'pointer',
              }}
            >
              RESET CAMERA
            </button>
          </div>

          {contextLost ? (
            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.75rem',
                padding: '2rem',
                textAlign: 'center',
              }}
            >
              <div style={{ fontFamily: 'var(--sf-font-mono)', fontSize: '0.75rem', color: PALETTE.error }}>
                WEBGL CONTEXT LOST
              </div>
              <button
                type="button"
                onClick={() => {
                  setContextLost(false);
                  setCameraKey((k) => k + 1);
                }}
                style={{
                  padding: '0.45rem 1rem',
                  backgroundColor: PALETTE.accent,
                  color: PALETTE.surface,
                  border: 'none',
                  borderRadius: '2px',
                  fontFamily: 'var(--sf-font-mono)',
                  fontSize: '0.72rem',
                  cursor: 'pointer',
                }}
              >
                RESTORE VIEWPORT
              </button>
            </div>
          ) : (
            <div style={{ flex: 1, minHeight: 0 }}>
              <ViewportErrorBoundary
                modelName={selectedCraft.name}
                onRetry={() => setCameraKey((k) => k + 1)}
              >
                <Canvas
                  key={`playground-canvas-${cameraKey}`}
                  camera={
                    mode === 'orbit'
                      ? { position: [0, 3.6, 5.2], fov: 45 }
                      : { position: [2.8, 1.8, 3.0], fov: 42 }
                  }
                  gl={{
                    antialias: true,
                    toneMapping: THREE.ACESFilmicToneMapping,
                    toneMappingExposure: 1.08,
                    powerPreference: 'high-performance',
                  }}
                  onCreated={({ gl }) => {
                    gl.outputColorSpace = THREE.SRGBColorSpace;
                    gl.domElement.addEventListener('webglcontextlost', (e) => {
                      e.preventDefault();
                      setContextLost(true);
                    });
                    gl.domElement.addEventListener('webglcontextrestored', () => {
                      setContextLost(false);
                    });
                  }}
                >
                  <color attach="background" args={[PALETTE.viewportBg]} />
                  <hemisphereLight args={['#F5F2EB', '#8C867B', 1.25]} />
                  <ambientLight intensity={0.65} />
                  <directionalLight position={[5, 8, 5]} intensity={1.85} color="#FFFBF5" />
                  <directionalLight position={[-5, 4, -4]} intensity={0.85} color="#E6ECF5" />
                  {mode === 'orbit' ? (
                    <OrbitScene3D
                      planet={orbitBody}
                      altitudeKm={altitudeKm}
                      orbitalVelocityKmS={orbitPaused ? 0 : orbitResult.orbitalVelocityKmS}
                      orbitalPeriodMin={orbitResult.orbitalPeriodMin}
                      spacecraftId={selectedCraft.id}
                      spacecraftName={selectedCraft.name}
                    />
                  ) : mode === 'design' && designViewMode === 'experimental' ? (
                    <Stage environment={null} intensity={0.55} adjustCamera={1.35}>
                      <AssemblyBuilder
                        config={assemblyConfig}
                        selectedSubsystem={selectedSubsystem}
                        onSelectSubsystem={(sub) => setSelectedSubsystem(sub)}
                      />
                    </Stage>
                  ) : (
                    <Suspense fallback={<ViewportLoader name={selectedCraft.name} />}>
                      <Stage environment={null} intensity={0.55} adjustCamera={1.2}>
                        <PlaygroundModelInstance
                          path={selectedCraft.modelPath}
                          wireframe={false}
                          mode={mode}
                          visualFeedback={visualFeedback}
                          activeDesignCategory={activeDesignCategory}
                          driveHours={driveHours}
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
          )}
        </div>

        {/* RIGHT (40%): ENGINEERING EXPERIMENT PANEL */}
        <div
          style={{
            backgroundColor: PALETTE.surface,
            padding: '1rem 1.25rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem',
            minHeight: 0,
            overflowY: 'auto',
          }}
        >
          {/* 01: ENERGY */}
          {mode === 'energy' && (
            <>
              <div>
                <div style={{ fontFamily: 'var(--sf-font-mono)', fontSize: '0.68rem', color: PALETTE.accent, letterSpacing: '0.12em' }}>
                  01 · ENERGY EXPERIMENT
                </div>
                <h2 style={{ margin: '0.15rem 0 0', fontSize: '1.1rem', fontWeight: 700, color: PALETTE.text }}>
                  Power Generation vs. Mission Load
                </h2>
                <p style={{ margin: '0.15rem 0 0', fontSize: '0.8rem', color: PALETTE.textMuted }}>
                  Balance solar input, battery reserve, and daily drive demand.
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.65rem 1rem' }}>
                <SliderField label="Solar Output" value={solarPowerW} min={40} max={300} step={10} unit="W" onChange={setSolarPowerW} />
                <SliderField label="Sunlight" value={sunlightHours} min={1} max={12} step={0.2} unit="hrs/d" onChange={setSunlightHours} />
                <SliderField label="Battery Capacity" value={batteryWh} min={200} max={2000} step={20} unit="Wh" onChange={setBatteryWh} />
                <SliderField label="Operating Load" value={driveHours} min={0} max={8} step={0.25} unit="hrs/d" onChange={setDriveHours} />
              </div>

              {experienceLevel === 'engineer' && (
                <div>
                  <button
                    type="button"
                    onClick={() => setShowAdvanced((s) => !s)}
                    style={{
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      fontFamily: 'var(--sf-font-mono)',
                      fontSize: '0.68rem',
                      color: PALETTE.accent,
                      cursor: 'pointer',
                      textDecoration: 'underline',
                    }}
                  >
                    {showAdvanced ? 'Hide Advanced Parameters' : 'Show Advanced Parameters (Dust)'}
                  </button>
                  {showAdvanced && (
                    <div style={{ marginTop: '0.5rem', padding: '0.6rem', backgroundColor: PALETTE.bg, border: `1px solid ${PALETTE.border}` }}>
                      <SliderField label="Atmospheric Dust" value={dustPct} min={0} max={90} step={5} unit="%" onChange={setDustPct} />
                    </div>
                  )}
                </div>
              )}

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => setEnergyRunCount((c) => c + 1)}
                  style={{
                    flex: 1,
                    padding: '0.5rem 0.9rem',
                    backgroundColor: PALETTE.accent,
                    color: PALETTE.surface,
                    border: 'none',
                    borderRadius: '2px',
                    fontFamily: 'var(--sf-font-mono)',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    letterSpacing: '0.08em',
                    cursor: 'pointer',
                  }}
                >
                  RUN EXPERIMENT
                </button>
                <button
                  type="button"
                  onClick={handleSaveCurrent}
                  style={{
                    padding: '0.5rem 0.9rem',
                    backgroundColor: PALETTE.bg,
                    color: PALETTE.text,
                    border: `1px solid ${PALETTE.border}`,
                    borderRadius: '2px',
                    fontFamily: 'var(--sf-font-mono)',
                    fontSize: '0.72rem',
                    cursor: 'pointer',
                  }}
                >
                  SAVE
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
                <KpiBox label="GENERATED" value={`${energyResult.dailyGenerationWh.toFixed(0)} Wh`} />
                <KpiBox label="CONSUMED" value={`${energyResult.dailyConsumptionWh.toFixed(0)} Wh`} />
                <KpiBox
                  label="FINAL SOC"
                  value={`${energyResult.finalSocPct.toFixed(0)}%`}
                  tone={energyResult.finalSocPct < 20 ? PALETTE.error : PALETTE.success}
                />
              </div>

              <div style={{ padding: '0.6rem', backgroundColor: PALETTE.bg, border: `1px solid ${PALETTE.border}` }}>
                <SocChart timeline={energyResult.timeline} minReservePct={20} />
              </div>

              <p style={{ margin: 0, fontSize: '0.78rem', color: PALETTE.textMuted, lineHeight: 1.45 }}>
                {energyExplanation.summary}
              </p>
            </>
          )}

          {/* 02: RESCUE */}
          {mode === 'rescue' && (
            <>
              <div>
                <div style={{ fontFamily: 'var(--sf-font-mono)', fontSize: '0.68rem', color: PALETTE.accent, letterSpacing: '0.12em' }}>
                  02 · RESCUE EXPERIMENT
                </div>
                <h2 style={{ margin: '0.15rem 0 0', fontSize: '1.1rem', fontWeight: 700, color: PALETTE.text }}>
                  Anomaly &amp; Recovery Strategy
                </h2>
                <p style={{ margin: '0.15rem 0 0', fontSize: '0.8rem', color: PALETTE.textMuted }}>
                  Select a mission anomaly and test recovery decisions.
                </p>
              </div>

              <div style={{ display: 'grid', gap: '0.55rem' }}>
                <label style={{ fontSize: '0.74rem', fontWeight: 600, color: PALETTE.text }}>
                  Scenario
                  <select
                    value={scenario.id}
                    onChange={(e) => {
                      const found = RESCUE_SCENARIOS.find((s) => s.id === e.target.value);
                      if (found) setScenario(found);
                    }}
                    style={{
                      display: 'block',
                      width: '100%',
                      marginTop: '0.25rem',
                      padding: '0.4rem',
                      backgroundColor: PALETTE.bg,
                      border: `1px solid ${PALETTE.border}`,
                      color: PALETTE.text,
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

                <SliderField label="Dust Level" value={dustPct} min={0} max={90} step={5} unit="%" onChange={setDustPct} />
                <SliderField
                  label="Emergency Drive"
                  value={decision.driveHoursPerDay}
                  min={0}
                  max={4}
                  step={0.25}
                  unit="hrs/d"
                  onChange={(v) => setDecision((d) => ({ ...d, driveHoursPerDay: v }))}
                />

                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={decision.scienceHoursPerDay === 0}
                    onChange={(e) => setDecision((d) => ({ ...d, scienceHoursPerDay: e.target.checked ? 0 : 1 }))}
                  />
                  Pause Science Payload to Conserve Power
                </label>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
                <KpiBox
                  label="SURVIVAL"
                  value={rescueResult.objectiveCompleted ? 'SURVIVED' : 'AT RISK'}
                  tone={rescueResult.objectiveCompleted ? PALETTE.success : PALETTE.error}
                />
                <KpiBox label="FINAL SOC" value={`${rescueResult.simulation.finalSocPct.toFixed(0)}%`} />
                <KpiBox label="DAYS" value={`${rescueResult.daysAchieved}/${scenario.targetDays} d`} />
              </div>

              <p style={{ margin: 0, fontSize: '0.8rem', color: PALETTE.textMuted, lineHeight: 1.45 }}>
                {rescueResult.consequences[0] ?? scenario.missionObjective}
              </p>
            </>
          )}

          {/* 03: ORBIT */}
          {mode === 'orbit' && (
            <>
              <div>
                <div style={{ fontFamily: 'var(--sf-font-mono)', fontSize: '0.68rem', color: PALETTE.accent, letterSpacing: '0.12em' }}>
                  03 · ORBITAL EXPERIMENT
                </div>
                <h2 style={{ margin: '0.15rem 0 0', fontSize: '1.1rem', fontWeight: 700, color: PALETTE.text }}>
                  Circular Orbit Mechanics
                </h2>
                <p style={{ margin: '0.15rem 0 0', fontSize: '0.8rem', color: PALETTE.textMuted }}>
                  Adjust central body and altitude to observe orbital velocity and period.
                </p>
              </div>

              <div style={{ display: 'flex', gap: '0.4rem' }}>
                {(['earth', 'mars'] as const).map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => setOrbitBody(b)}
                    style={{
                      flex: 1,
                      padding: '0.4rem',
                      backgroundColor: orbitBody === b ? PALETTE.accent : PALETTE.bg,
                      color: orbitBody === b ? PALETTE.surface : PALETTE.text,
                      border: `1px solid ${orbitBody === b ? PALETTE.accent : PALETTE.border}`,
                      fontFamily: 'var(--sf-font-mono)',
                      fontSize: '0.72rem',
                      textTransform: 'uppercase',
                      cursor: 'pointer',
                    }}
                  >
                    {b}
                  </button>
                ))}
              </div>

              <SliderField label="Orbital Altitude" value={altitudeKm} min={150} max={36000} step={50} unit="km" onChange={setAltitudeKm} />

              <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                {ORBITAL_PRESETS.slice(0, 3).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setOrbitBody(p.body);
                      setAltitudeKm(p.altitudeKm);
                    }}
                    style={{
                      padding: '0.3rem 0.55rem',
                      backgroundColor: PALETTE.bg,
                      border: `1px solid ${PALETTE.border}`,
                      color: PALETTE.textMuted,
                      fontSize: '0.72rem',
                      cursor: 'pointer',
                    }}
                  >
                    {p.name}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setOrbitPaused((p) => !p)}
                  style={{
                    padding: '0.3rem 0.65rem',
                    backgroundColor: PALETTE.surfaceSecondary,
                    border: `1px solid ${PALETTE.border}`,
                    color: PALETTE.text,
                    fontFamily: 'var(--sf-font-mono)',
                    fontSize: '0.7rem',
                    cursor: 'pointer',
                  }}
                >
                  {orbitPaused ? 'RESUME' : 'PAUSE'}
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
                <KpiBox label="VELOCITY" value={`${orbitResult.orbitalVelocityKmS.toFixed(2)} km/s`} />
                <KpiBox label="PERIOD" value={`${orbitResult.orbitalPeriodMin.toFixed(1)} min`} />
                <KpiBox label="ORBITS/DAY" value={`${orbitResult.orbitsPerDay.toFixed(1)}`} />
              </div>

              <p style={{ margin: 0, fontSize: '0.8rem', color: PALETTE.textMuted, lineHeight: 1.45 }}>
                Higher altitudes reduce gravitational pull, lowering required orbital velocity and increasing orbital period.
              </p>
            </>
          )}

          {/* 04: DESIGN & 3D ASSEMBLY LAB */}
          {mode === 'design' && (
            <>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                <div>
                  <div style={{ fontFamily: 'var(--sf-font-mono)', fontSize: '0.68rem', color: PALETTE.accent, letterSpacing: '0.12em' }}>
                    04 · 3D ASSEMBLY LAB
                  </div>
                  <h2 style={{ margin: '0.15rem 0 0', fontSize: '1.05rem', fontWeight: 700, color: PALETTE.text }}>
                    {assemblyProfile.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setAssemblyConfig(assemblyProfile.baseline)}
                  style={{
                    padding: '0.28rem 0.55rem',
                    backgroundColor: PALETTE.bg,
                    border: `1px solid ${PALETTE.border}`,
                    color: PALETTE.text,
                    fontFamily: 'var(--sf-font-mono)',
                    fontSize: '0.64rem',
                    cursor: 'pointer',
                  }}
                >
                  RESET BASELINE
                </button>
              </div>

              {/* ORIGINAL DESIGN | EXPERIMENTAL DESIGN */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', border: `1px solid ${PALETTE.border}` }}>
                {(['original', 'experimental'] as const).map((vm) => {
                  const active = designViewMode === vm;
                  return (
                    <button
                      key={vm}
                      type="button"
                      onClick={() => setDesignViewMode(vm)}
                      style={{
                        padding: '0.35rem 0.5rem',
                        backgroundColor: active ? PALETTE.text : PALETTE.bg,
                        color: active ? PALETTE.surface : PALETTE.textMuted,
                        border: 'none',
                        fontFamily: 'var(--sf-font-mono)',
                        fontSize: '0.66rem',
                        fontWeight: 600,
                        letterSpacing: '0.06em',
                        cursor: 'pointer',
                      }}
                    >
                      {vm === 'original' ? 'ORIGINAL DESIGN' : 'EXPERIMENTAL DESIGN'}
                    </button>
                  );
                })}
              </div>

              {/* Opportunity Controls */}
              {assemblyConfig.spacecraftId === 'opportunity' && (
                <div style={{ display: 'grid', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    {([4, 6] as const).map((wc) => (
                      <button
                        key={wc}
                        type="button"
                        onClick={() => {
                          setDesignViewMode('experimental');
                          setSelectedSubsystem('mobility');
                          setAssemblyConfig((prev) =>
                            prev.spacecraftId === 'opportunity'
                              ? { ...prev, data: { ...prev.data, wheelCount: wc } }
                              : prev
                          );
                        }}
                        style={{
                          flex: 1,
                          padding: '0.38rem',
                          backgroundColor: assemblyConfig.data.wheelCount === wc ? PALETTE.accent : PALETTE.bg,
                          color: assemblyConfig.data.wheelCount === wc ? PALETTE.surface : PALETTE.text,
                          border: `1px solid ${assemblyConfig.data.wheelCount === wc ? PALETTE.accent : PALETTE.border}`,
                          fontFamily: 'var(--sf-font-mono)',
                          fontSize: '0.7rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        {wc}-WHEEL ASSEMBLY
                      </button>
                    ))}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                    <SliderField
                      label="Wheel Radius"
                      value={Number((assemblyConfig.data.wheelRadiusM * 100).toFixed(1))}
                      min={10}
                      max={20}
                      step={0.5}
                      unit="cm"
                      onChange={(v) =>
                        setAssemblyConfig((p) =>
                          p.spacecraftId === 'opportunity' ? { ...p, data: { ...p.data, wheelRadiusM: v / 100 } } : p
                        )
                      }
                    />
                    <SliderField
                      label="Solar Area"
                      value={assemblyConfig.data.solarAreaM2}
                      min={1.0}
                      max={2.4}
                      step={0.1}
                      unit="m²"
                      onChange={(v) =>
                        setAssemblyConfig((p) =>
                          p.spacecraftId === 'opportunity' ? { ...p, data: { ...p.data, solarAreaM2: v } } : p
                        )
                      }
                    />
                    <SliderField
                      label="Terrain Slope (θ)"
                      value={mobilitySlopeDeg}
                      min={0}
                      max={30}
                      step={1}
                      unit="°"
                      onChange={setMobilitySlopeDeg}
                    />
                    <SliderField
                      label="Rolling Res. (Crr)"
                      value={mobilityCrr}
                      min={0.05}
                      max={0.25}
                      step={0.01}
                      unit=""
                      onChange={setMobilityCrr}
                    />
                  </div>
                </div>
              )}

              {/* InSight Controls */}
              {assemblyConfig.spacecraftId === 'insight' && (
                <div style={{ display: 'grid', gap: '0.5rem' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                    <SliderField
                      label="Solar Fan Angle"
                      value={assemblyConfig.data.solarDeployDeg}
                      min={30}
                      max={180}
                      step={15}
                      unit="°"
                      onChange={(v) =>
                        setAssemblyConfig((p) =>
                          p.spacecraftId === 'insight' ? { ...p, data: { ...p.data, solarDeployDeg: v } } : p
                        )
                      }
                    />
                    <SliderField
                      label="Array Diameter"
                      value={assemblyConfig.data.solarDiameterM}
                      min={1.6}
                      max={2.6}
                      step={0.05}
                      unit="m"
                      onChange={(v) =>
                        setAssemblyConfig((p) =>
                          p.spacecraftId === 'insight' ? { ...p, data: { ...p.data, solarDiameterM: v } } : p
                        )
                      }
                    />
                  </div>
                  <div style={{ display: 'flex', gap: '0.75rem', fontSize: '0.78rem' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={assemblyConfig.data.seismometerInstalled}
                        onChange={(e) =>
                          setAssemblyConfig((p) =>
                            p.spacecraftId === 'insight'
                              ? { ...p, data: { ...p.data, seismometerInstalled: e.target.checked } }
                              : p
                          )
                        }
                      />
                      SEIS Seismometer
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={assemblyConfig.data.roboticArmInstalled}
                        onChange={(e) =>
                          setAssemblyConfig((p) =>
                            p.spacecraftId === 'insight'
                              ? { ...p, data: { ...p.data, roboticArmInstalled: e.target.checked } }
                              : p
                          )
                        }
                      />
                      Robotic Arm
                    </label>
                  </div>
                </div>
              )}

              {/* Apollo LM Controls */}
              {assemblyConfig.spacecraftId === 'lunar-module' && (
                <div style={{ display: 'grid', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    {([4, 6] as const).map((lc) => (
                      <button
                        key={lc}
                        type="button"
                        onClick={() =>
                          setAssemblyConfig((p) =>
                            p.spacecraftId === 'lunar-module' ? { ...p, data: { ...p.data, legCount: lc } } : p
                          )
                        }
                        style={{
                          flex: 1,
                          padding: '0.35rem',
                          backgroundColor: assemblyConfig.data.legCount === lc ? PALETTE.accent : PALETTE.bg,
                          color: assemblyConfig.data.legCount === lc ? PALETTE.surface : PALETTE.text,
                          border: `1px solid ${assemblyConfig.data.legCount === lc ? PALETTE.accent : PALETTE.border}`,
                          fontFamily: 'var(--sf-font-mono)',
                          fontSize: '0.7rem',
                          cursor: 'pointer',
                        }}
                      >
                        {lc} LANDING LEGS
                      </button>
                    ))}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                    <SliderField
                      label="Footpad Dia."
                      value={assemblyConfig.data.footpadDiameterM}
                      min={0.6}
                      max={1.2}
                      step={0.05}
                      unit="m"
                      onChange={(v) =>
                        setAssemblyConfig((p) =>
                          p.spacecraftId === 'lunar-module' ? { ...p, data: { ...p.data, footpadDiameterM: v } } : p
                        )
                      }
                    />
                    <SliderField
                      label="Propellant"
                      value={assemblyConfig.data.propellantMassKg}
                      min={4000}
                      max={9500}
                      step={200}
                      unit="kg"
                      onChange={(v) =>
                        setAssemblyConfig((p) =>
                          p.spacecraftId === 'lunar-module' ? { ...p, data: { ...p.data, propellantMassKg: v } } : p
                        )
                      }
                    />
                  </div>
                </div>
              )}

              {/* ISS Controls */}
              {assemblyConfig.spacecraftId === 'iss' && (
                <div style={{ display: 'grid', gap: '0.5rem' }}>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    {([2, 4] as const).map((wp) => (
                      <button
                        key={wp}
                        type="button"
                        onClick={() =>
                          setAssemblyConfig((p) =>
                            p.spacecraftId === 'iss' ? { ...p, data: { ...p.data, solarWingPairs: wp } } : p
                          )
                        }
                        style={{
                          flex: 1,
                          padding: '0.35rem',
                          backgroundColor: assemblyConfig.data.solarWingPairs === wp ? PALETTE.accent : PALETTE.bg,
                          color: assemblyConfig.data.solarWingPairs === wp ? PALETTE.surface : PALETTE.text,
                          border: `1px solid ${assemblyConfig.data.solarWingPairs === wp ? PALETTE.accent : PALETTE.border}`,
                          fontFamily: 'var(--sf-font-mono)',
                          fontSize: '0.7rem',
                          cursor: 'pointer',
                        }}
                      >
                        {wp * 2} SOLAR WINGS
                      </button>
                    ))}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                    <SliderField
                      label="Truss Segments"
                      value={assemblyConfig.data.trussSegments}
                      min={4}
                      max={8}
                      step={2}
                      unit=""
                      onChange={(v) =>
                        setAssemblyConfig((p) =>
                          p.spacecraftId === 'iss' ? { ...p, data: { ...p.data, trussSegments: v as 4 | 6 | 8 } } : p
                        )
                      }
                    />
                    <SliderField
                      label="Hab Modules"
                      value={assemblyConfig.data.habModules}
                      min={2}
                      max={4}
                      step={1}
                      unit=""
                      onChange={(v) =>
                        setAssemblyConfig((p) =>
                          p.spacecraftId === 'iss' ? { ...p, data: { ...p.data, habModules: v as 2 | 3 | 4 } } : p
                        )
                      }
                    />
                  </div>
                </div>
              )}

              {assemblyConfig.spacecraftId === 'spirit' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  <SliderField
                    label="Winter Slope Tilt"
                    value={assemblyConfig.data.winterTiltDeg}
                    min={0}
                    max={25}
                    step={1}
                    unit="°"
                    onChange={(v: number) =>
                      setAssemblyConfig((p) =>
                        p.spacecraftId === 'spirit' ? { ...p, data: { ...p.data, winterTiltDeg: v } } : p
                      )
                    }
                  />
                  <div style={{ display: 'flex', gap: '0.45rem' }}>
                    <button
                      type="button"
                      onClick={() =>
                        setAssemblyConfig((p) =>
                          p.spacecraftId === 'spirit'
                            ? { ...p, data: { ...p.data, disabledWheelIndex: p.data.disabledWheelIndex === 1 ? null : 1 } }
                            : p
                        )
                      }
                      style={{
                        flex: 1,
                        padding: '0.45rem',
                        fontSize: '0.65rem',
                        fontFamily: "'IBM Plex Mono', monospace",
                        fontWeight: 700,
                        backgroundColor: assemblyConfig.data.disabledWheelIndex === 1 ? PALETTE.error : PALETTE.bg,
                        color: assemblyConfig.data.disabledWheelIndex === 1 ? '#FFF' : PALETTE.text,
                        border: `1px solid ${PALETTE.border}`,
                        cursor: 'pointer',
                      }}
                    >
                      {assemblyConfig.data.disabledWheelIndex === 1 ? 'RF WHEEL: FAILED' : 'RF WHEEL: HEALTHY'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setAssemblyConfig((p) =>
                          p.spacecraftId === 'spirit'
                            ? { ...p, data: { ...p.data, reverseDriveMode: !p.data.reverseDriveMode } }
                            : p
                        )
                      }
                      style={{
                        flex: 1,
                        padding: '0.45rem',
                        fontSize: '0.65rem',
                        fontFamily: "'IBM Plex Mono', monospace",
                        fontWeight: 700,
                        backgroundColor: assemblyConfig.data.reverseDriveMode ? PALETTE.accent : PALETTE.bg,
                        color: assemblyConfig.data.reverseDriveMode ? PALETTE.surface : PALETTE.text,
                        border: `1px solid ${PALETTE.border}`,
                        cursor: 'pointer',
                      }}
                    >
                      {assemblyConfig.data.reverseDriveMode ? 'REVERSE RECOVERY: ON' : 'FORWARD DRIVE'}
                    </button>
                  </div>
                </div>
              )}

              {assemblyConfig.spacecraftId === 'voyager' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  <SliderField
                    label="Mission Elapsed Years"
                    value={assemblyConfig.data.missionYears}
                    min={0}
                    max={55}
                    step={1}
                    unit=" yr"
                    onChange={(v: number) =>
                      setAssemblyConfig((p) =>
                        p.spacecraftId === 'voyager' ? { ...p, data: { ...p.data, missionYears: v } } : p
                      )
                    }
                  />
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                    <SliderField
                      label="Active Instruments"
                      value={assemblyConfig.data.activeInstruments}
                      min={1}
                      max={10}
                      step={1}
                      unit=""
                      onChange={(v: number) =>
                        setAssemblyConfig((p) =>
                          p.spacecraftId === 'voyager' ? { ...p, data: { ...p.data, activeInstruments: v } } : p
                        )
                      }
                    />
                    <SliderField
                      label="HGA Pointing Error"
                      value={assemblyConfig.data.hgaPointingErrorDeg}
                      min={0}
                      max={1.5}
                      step={0.05}
                      unit="°"
                      onChange={(v: number) =>
                        setAssemblyConfig((p) =>
                          p.spacecraftId === 'voyager' ? { ...p, data: { ...p.data, hgaPointingErrorDeg: v } } : p
                        )
                      }
                    />
                  </div>
                </div>
              )}

              {assemblyConfig.spacecraftId === 'kepler' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  <SliderField
                    label="Failed Reaction Wheels"
                    value={assemblyConfig.data.failedWheelCount}
                    min={0}
                    max={2}
                    step={1}
                    unit=""
                    onChange={(v: number) =>
                      setAssemblyConfig((p) =>
                        p.spacecraftId === 'kepler' ? { ...p, data: { ...p.data, failedWheelCount: v as 0 | 1 | 2 } } : p
                      )
                    }
                  />
                  <SliderField
                    label="SRP Disturbance (µN·m)"
                    value={Math.round(assemblyConfig.data.solarPressureTorqueNm * 1e6)}
                    min={5}
                    max={40}
                    step={5}
                    unit=" µN·m"
                    onChange={(v: number) =>
                      setAssemblyConfig((p) =>
                        p.spacecraftId === 'kepler' ? { ...p, data: { ...p.data, solarPressureTorqueNm: v * 1e-6 } } : p
                      )
                    }
                  />
                </div>
              )}

              {assemblyConfig.spacecraftId === 'aqua' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                    <SliderField
                      label="Orbital Altitude"
                      value={assemblyConfig.data.altitudeKm}
                      min={400}
                      max={1000}
                      step={10}
                      unit=" km"
                      onChange={(v: number) =>
                        setAssemblyConfig((p) =>
                          p.spacecraftId === 'aqua' ? { ...p, data: { ...p.data, altitudeKm: v } } : p
                        )
                      }
                    />
                    <SliderField
                      label="Inclination"
                      value={assemblyConfig.data.inclinationDeg}
                      min={90}
                      max={105}
                      step={0.2}
                      unit="°"
                      onChange={(v: number) =>
                        setAssemblyConfig((p) =>
                          p.spacecraftId === 'aqua' ? { ...p, data: { ...p.data, inclinationDeg: v } } : p
                        )
                      }
                    />
                  </div>
                  <SliderField
                    label="Active Instruments"
                    value={assemblyConfig.data.activeInstruments}
                    min={1}
                    max={6}
                    step={1}
                    unit="/6"
                    onChange={(v: number) =>
                      setAssemblyConfig((p) =>
                        p.spacecraftId === 'aqua' ? { ...p, data: { ...p.data, activeInstruments: v } } : p
                      )
                    }
                  />
                </div>
              )}

              {assemblyConfig.spacecraftId === 'apollo-soyuz' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  <SliderField
                    label="Closing Velocity"
                    value={assemblyConfig.data.closingVelocityMS}
                    min={0.05}
                    max={0.5}
                    step={0.05}
                    unit=" m/s"
                    onChange={(v: number) =>
                      setAssemblyConfig((p) =>
                        p.spacecraftId === 'apollo-soyuz' ? { ...p, data: { ...p.data, closingVelocityMS: v } } : p
                      )
                    }
                  />
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                    <SliderField
                      label="Lateral Offset"
                      value={assemblyConfig.data.lateralOffsetM}
                      min={0}
                      max={0.45}
                      step={0.05}
                      unit=" m"
                      onChange={(v: number) =>
                        setAssemblyConfig((p) =>
                          p.spacecraftId === 'apollo-soyuz' ? { ...p, data: { ...p.data, lateralOffsetM: v } } : p
                        )
                      }
                    />
                    <SliderField
                      label="Angular Error"
                      value={assemblyConfig.data.angularMisalignmentDeg}
                      min={0}
                      max={12}
                      step={0.5}
                      unit="°"
                      onChange={(v: number) =>
                        setAssemblyConfig((p) =>
                          p.spacecraftId === 'apollo-soyuz' ? { ...p, data: { ...p.data, angularMisalignmentDeg: v } } : p
                        )
                      }
                    />
                  </div>
                </div>
              )}

              {assemblyConfig.spacecraftId === 'dsn-70m-dish' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                    <SliderField
                      label="Azimuth"
                      value={assemblyConfig.data.azimuthDeg}
                      min={0}
                      max={360}
                      step={5}
                      unit="°"
                      onChange={(v: number) =>
                        setAssemblyConfig((p) =>
                          p.spacecraftId === 'dsn-70m-dish' ? { ...p, data: { ...p.data, azimuthDeg: v } } : p
                        )
                      }
                    />
                    <SliderField
                      label="Elevation"
                      value={assemblyConfig.data.elevationDeg}
                      min={6}
                      max={88}
                      step={2}
                      unit="°"
                      onChange={(v: number) =>
                        setAssemblyConfig((p) =>
                          p.spacecraftId === 'dsn-70m-dish' ? { ...p, data: { ...p.data, elevationDeg: v } } : p
                        )
                      }
                    />
                  </div>
                  <SliderField
                    label="Surface Error (RMS)"
                    value={assemblyConfig.data.surfaceErrorMm}
                    min={0.2}
                    max={3.0}
                    step={0.1}
                    unit=" mm"
                    onChange={(v: number) =>
                      setAssemblyConfig((p) =>
                        p.spacecraftId === 'dsn-70m-dish' ? { ...p, data: { ...p.data, surfaceErrorMm: v } } : p
                      )
                    }
                  />
                </div>
              )}

              {/* Engineering Consequences */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.45rem' }}>
                <KpiBox label="TOTAL MASS" value={`${assemblyMetrics.totalMassKg.toFixed(0)} kg`} />
                <KpiBox label="POWER AVAIL" value={`${assemblyMetrics.availablePowerW} W`} />
                <KpiBox
                  label="STATUS"
                  value={assemblyMetrics.valid ? 'VALID' : 'WARNING'}
                  tone={assemblyMetrics.valid ? PALETTE.success : PALETTE.error}
                />
              </div>

              {/* Simulation Test Results */}
              {mobilityTest && (
                <div style={{ padding: '0.55rem', backgroundColor: PALETTE.bg, border: `1px solid ${PALETTE.border}`, fontSize: '0.74rem' }}>
                  <div style={{ fontFamily: 'var(--sf-font-mono)', fontSize: '0.66rem', color: PALETTE.accent, marginBottom: '0.2rem' }}>
                    MOBILITY TEST · {mobilityTest.passed ? 'PASS' : 'SLIP RISK'} ({mobilityTest.marginPct.toFixed(0)}% MARGIN)
                  </div>
                  <div style={{ color: PALETTE.text }}>
                    F_req: {mobilityTest.fRequiredN.toFixed(0)} N vs Traction: {mobilityTest.availableTractionN.toFixed(0)} N · P_ground: {mobilityTest.groundPressureKPa.toFixed(1)} kPa
                  </div>
                  <div style={{ color: PALETTE.textMuted, marginTop: '0.2rem' }}>{mobilityTest.tradeoffNote}</div>
                </div>
              )}

              {landingTest && (
                <div style={{ padding: '0.55rem', backgroundColor: PALETTE.bg, border: `1px solid ${PALETTE.border}`, fontSize: '0.74rem' }}>
                  <div style={{ fontFamily: 'var(--sf-font-mono)', fontSize: '0.66rem', color: PALETTE.accent, marginBottom: '0.2rem' }}>
                    LANDING TEST · {landingTest.passed ? 'STABLE' : 'OVERLOAD'}
                  </div>
                  <div style={{ color: PALETTE.text }}>
                    Leg Load: {landingTest.maxLegLoadKN.toFixed(1)} kN · {landingTest.stabilityMargin}
                  </div>
                </div>
              )}

              {assemblyMetrics.warnings[0] && (
                <p style={{ margin: 0, fontSize: '0.76rem', color: PALETTE.error }}>
                  {assemblyMetrics.warnings[0]}
                </p>
              )}
            </>
          )}

          {/* 05: SAVED WORK */}
          {mode === 'saved' && (
            <>
              <div>
                <div style={{ fontFamily: 'var(--sf-font-mono)', fontSize: '0.68rem', color: PALETTE.accent, letterSpacing: '0.12em' }}>
                  05 · SAVED WORK
                </div>
                <h2 style={{ margin: '0.15rem 0 0', fontSize: '1.1rem', fontWeight: 700, color: PALETTE.text }}>
                  Experiment Library
                </h2>
                <p style={{ margin: '0.15rem 0 0', fontSize: '0.8rem', color: PALETTE.textMuted }}>
                  Open, compare, duplicate, or remove saved simulation runs.
                </p>
              </div>

              {experiments.length === 0 ? (
                <div style={{ padding: '1rem', backgroundColor: PALETTE.bg, border: `1px solid ${PALETTE.border}`, fontSize: '0.8rem', color: PALETTE.textMuted }}>
                  No saved experiments yet. Run an Energy experiment and click SAVE.
                </div>
              ) : (
                <div style={{ display: 'grid', gap: '0.45rem' }}>
                  {experiments.slice(0, 5).map((exp) => (
                    <div
                      key={exp.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '0.5rem',
                        padding: '0.5rem 0.65rem',
                        backgroundColor: PALETTE.bg,
                        border: `1px solid ${PALETTE.border}`,
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: '0.78rem', fontWeight: 600, color: PALETTE.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {exp.title}
                        </div>
                        <div style={{ fontFamily: 'var(--sf-font-mono)', fontSize: '0.66rem', color: PALETTE.textMuted }}>
                          SOC {exp.result.finalSocPct.toFixed(0)}% · {exp.result.dailyGenerationWh.toFixed(0)} Wh
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '0.3rem', flexShrink: 0 }}>
                        <SmallActionBtn label="Open" onClick={() => handleLoadExperiment(exp)} />
                        <SmallActionBtn
                          label="Compare"
                          onClick={() => setCompareIds(([a]) => [a ?? exp.id, a ? exp.id : null])}
                        />
                        <SmallActionBtn
                          label="Duplicate"
                          onClick={() =>
                            onSaveExperiment({
                              ...exp,
                              id: `exp-${Date.now()}`,
                              title: `${exp.title} (Copy)`,
                              createdAt: new Date().toISOString(),
                            })
                          }
                        />
                        <SmallActionBtn label="Delete" onClick={() => onDeleteExperiment(exp.id)} danger />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {comparedA && comparedB && (
                <div style={{ padding: '0.6rem', backgroundColor: PALETTE.bg, border: `1px solid ${PALETTE.accentGold}`, fontSize: '0.76rem' }}>
                  <strong>Compare:</strong> {comparedA.title} ({comparedA.result.finalSocPct.toFixed(0)}% SOC) vs.{' '}
                  {comparedB.title} ({comparedB.result.finalSocPct.toFixed(0)}% SOC)
                </div>
              )}

              {experiments.length > 0 && (
                <button
                  type="button"
                  onClick={() => exportExperimentJson(experiments[0])}
                  style={{
                    alignSelf: 'flex-start',
                    padding: '0.35rem 0.7rem',
                    backgroundColor: PALETTE.bg,
                    border: `1px solid ${PALETTE.border}`,
                    color: PALETTE.text,
                    fontFamily: 'var(--sf-font-mono)',
                    fontSize: '0.68rem',
                    cursor: 'pointer',
                  }}
                >
                  EXPORT LATEST JSON
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

function SliderField({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (val: number) => void;
}) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem' }}>
        <span style={{ color: PALETTE.text, fontWeight: 500 }}>{label}</span>
        <span style={{ fontFamily: 'var(--sf-font-mono)', color: PALETTE.accent, fontWeight: 600 }}>
          {value} {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ accentColor: PALETTE.accent, width: '100%', cursor: 'pointer' }}
      />
    </label>
  );
}

function KpiBox({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div
      style={{
        padding: '0.45rem 0.6rem',
        backgroundColor: PALETTE.bg,
        border: `1px solid ${PALETTE.border}`,
      }}
    >
      <div style={{ fontFamily: 'var(--sf-font-mono)', fontSize: '0.62rem', color: PALETTE.textMuted, letterSpacing: '0.06em' }}>
        {label}
      </div>
      <div style={{ fontFamily: 'var(--sf-font-mono)', fontSize: '0.92rem', fontWeight: 700, color: tone ?? PALETTE.text }}>
        {value}
      </div>
    </div>
  );
}

function SmallActionBtn({
  label,
  onClick,
  danger,
}: {
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        padding: '0.22rem 0.45rem',
        backgroundColor: PALETTE.surface,
        border: `1px solid ${danger ? PALETTE.error : PALETTE.border}`,
        color: danger ? PALETTE.error : PALETTE.text,
        fontFamily: 'var(--sf-font-mono)',
        fontSize: '0.64rem',
        cursor: 'pointer',
      }}
    >
      {label}
    </button>
  );
}
