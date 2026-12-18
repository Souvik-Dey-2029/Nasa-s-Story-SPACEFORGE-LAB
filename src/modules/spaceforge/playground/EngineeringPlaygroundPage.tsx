import React, { Component, Suspense, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { Html, OrbitControls, Stage, useGLTF } from '@react-three/drei';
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
import { computeModelVisualFeedback, type VisualFeedbackState } from './modelInteractionMap';
import { OrbitScene3D } from './OrbitScene3D';
import { getHardwareProfile } from './hardwareCompatibility';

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
            Unable to render {this.props.modelName} in WebGL. Select another spacecraft or continue running simulations.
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
          padding: '10px 16px',
          borderRadius: 8,
          background: 'rgba(17, 24, 32, 0.92)',
          border: '1px solid rgba(212, 119, 78, 0.45)',
          color: '#F0EDE5',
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

function ViewportModel({
  path,
  wireframe,
  mode,
  visualFeedback,
  activeDesignCategory,
}: {
  path: string;
  wireframe: boolean;
  mode: PlaygroundMode;
  visualFeedback: VisualFeedbackState;
  activeDesignCategory: ComponentCategory | null;
}) {
  const { scene } = useGLTF(path);
  const origRef = React.useRef<Map<string, { emissiveHex: number; emissiveIntensity: number }>>(new Map());

  // Clone scene and all materials so Playground effects never mutate the shared useGLTF cache
  const clonedScene = useMemo(() => {
    const clone = scene.clone(true);
    origRef.current.clear();
    clone.traverse((obj: any) => {
      if (obj.isMesh && obj.material) {
        if (Array.isArray(obj.material)) {
          obj.material = obj.material.map((m: any) => m.clone());
          const first = obj.material[0];
          if (first) {
            origRef.current.set(obj.uuid, {
              emissiveHex: first.emissive ? first.emissive.getHex() : 0x000000,
              emissiveIntensity: first.emissiveIntensity ?? 0,
            });
          }
        } else {
          obj.material = obj.material.clone();
          origRef.current.set(obj.uuid, {
            emissiveHex: obj.material.emissive ? obj.material.emissive.getHex() : 0x000000,
            emissiveIntensity: obj.material.emissiveIntensity ?? 0,
          });
        }
      }
    });
    return clone;
  }, [scene]);

  // Dispose cloned materials on unmount or model switch
  useEffect(() => {
    return () => {
      clonedScene.traverse((obj: any) => {
        if (obj.isMesh && obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m: any) => m.dispose?.());
          } else {
            obj.material.dispose?.();
          }
        }
      });
    };
  }, [clonedScene]);

  useEffect(() => {
    const categoryKeywords: Record<ComponentCategory, RegExp> = {
      solar: /solar|panel|array|wing/i,
      mobility: /wheel|bogie|rocker|suspension|rover_wheel/i,
      chassis: /chassis|deck|body|bus|frame|hull/i,
      comms: /dish|antenna|hga|uhf|comms/i,
      payload: /arm|seis|camera|mast|instrument|sensor|payload/i,
      battery: /batt|power/i,
    };

    clonedScene.traverse((obj: any) => {
      if (obj.isMesh && obj.material) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        const orig = origRef.current.get(obj.uuid) ?? { emissiveHex: 0x000000, emissiveIntensity: 0 };
        const name = `${obj.name || ''} ${obj.parent?.name || ''}`;

        mats.forEach((mat: any) => {
          mat.wireframe = wireframe;
          if ((mode === 'energy' || mode === 'rescue') && categoryKeywords.solar.test(name)) {
            mat.emissive?.set(visualFeedback.solarHighlightColor);
            mat.emissiveIntensity = visualFeedback.solarEmissiveIntensity;
          } else if (mode === 'design' && activeDesignCategory && categoryKeywords[activeDesignCategory]?.test(name)) {
            mat.emissive?.set('#39C8C0');
            mat.emissiveIntensity = 0.5;
          } else {
            mat.emissive?.setHex(orig.emissiveHex);
            mat.emissiveIntensity = orig.emissiveIntensity;
          }
        });
      }
    });
  }, [clonedScene, wireframe, mode, visualFeedback, activeDesignCategory]);

  return <primitive object={clonedScene} />;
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
  const [mode, setMode] = useState<PlaygroundMode>(initialMode);
  const [selectedCraft, setSelectedCraft] = useState<SpacecraftCatalogItem>(
    () => SPACECRAFT_CATALOG.find((c) => c.id === 'opportunity') ?? SPACECRAFT_CATALOG[0]
  );
  const profile = useMemo(() => getHardwareProfile(selectedCraft.id), [selectedCraft.id]);
  const isModeSupported = profile.supportedModes.includes(mode);

  const [wireframe, setWireframe] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [cameraKey, setCameraKey] = useState(0);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  // Mode 1: Energy Simulation state
  const [baseline, setBaseline] = useState<RoverConfig>(DEFAULT_ROVER_CONFIG);
  const [energyConfig, setEnergyConfig] = useState<RoverConfig>(DEFAULT_ROVER_CONFIG);
  const [expTitle, setExpTitle] = useState('');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  // Sync hardware profile when spacecraft changes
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
  // Mode 2: Mission Rescue state
  const [scenario, setScenario] = useState<RescueScenario>(RESCUE_SCENARIOS[0]);
  const [decision, setDecision] = useState<RescueDecision>(RESCUE_SCENARIOS[0].recommendedDecision);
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

  // Mode 3: Orbital Experiment state
  const [orbitBody, setOrbitBody] = useState<'earth' | 'mars'>('earth');
  const [altitudeKm, setAltitudeKm] = useState<number>(408);
  const orbitResult = useMemo(
    () => calculateCircularOrbit({ body: orbitBody, altitudeKm }),
    [orbitBody, altitudeKm]
  );
  const orbitPresets = ORBITAL_PRESETS.filter((p) => p.body === orbitBody);

  // Mode 4: Design Studio state
  const [design, setDesign] = useState<RoverDesign>(DEFAULT_ROVER_DESIGN);
  const [activeDesignCategory, setActiveDesignCategory] = useState<ComponentCategory | null>(null);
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
      const peakPowerDrawW = selected.filter((c) => c.category !== 'solar').reduce((s, c) => s + (c.powerW ?? 0), 0);
      const warnings: string[] = [];
      if (peakPowerDrawW > solarRatedW * 0.5) {
        warnings.push('Peak lander load exceeds 50% of rated solar output; Mars dust may tighten margin.');
      }
      if (totalMassKg > 360) {
        warnings.push(`Total lander mass (${totalMassKg} kg) approaches cruise-stage margin.`);
      }
      return {
        totalMassKg,
        solarRatedW,
        batteryCapacityWh,
        peakPowerDrawW,
        compatible: warnings.length === 0,
        warnings,
        selectedComponents: selected,
      };
    }
    return evaluateRoverDesign(design);
  }, [design, profile.designProfile]);

  // Mode 5: Saved Work state
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleSaveEnergy = () => {
    const title = expTitle.trim() || `${selectedCraft.name.split('—')[0].trim()} · ${(energyConfig.environment ?? 'mars').toUpperCase()}`;
    const record: ExperimentRecord = {
      id: `exp-${Date.now()}`,
      title,
      module: 'engineering-lab',
      createdAt: new Date().toISOString(),
      config: energyConfig,
      result: energyResult,
      notes: `[craft:${selectedCraft.id}] ${energyGuidance.summary}`,
    };
    onSaveExperiment(record);
    setExpTitle('');
    setSavedNotice(`Saved "${title}" to Saved Work.`);
  };

  const handleSendDesignToEnergy = () => {
    setEnergyConfig((prev) => ({
      ...prev,
      name: design.name,
      solarPanelRatedW: designEval.solarRatedW,
      batteryCapacityWh: designEval.batteryCapacityWh,
    }));
    setSavedNotice(null);
    setMode('energy');
  };

  const handleResumeExperiment = (exp: ExperimentRecord) => {
    const match = exp.notes?.match(/^\[craft:([^\]]+)\]/);
    if (match) {
      const craft = SPACECRAFT_CATALOG.find((c) => c.id === match[1]);
      if (craft) setSelectedCraft(craft);
    }
    setEnergyConfig(exp.config);
    setMode('energy');
  };

  const handleDuplicateExperiment = (exp: ExperimentRecord) => {
    const copy: ExperimentRecord = {
      ...exp,
      id: `exp-${Date.now()}`,
      title: `${exp.title} (Copy)`,
      createdAt: new Date().toISOString(),
    };
    onSaveExperiment(copy);
  };

  // Visual orbit scaling
  const planetRadiusPx = orbitBody === 'earth' ? 52 : 40;
  const maxOrbitPx = 135;
  const normalizedAlt = Math.min(1, Math.log10(1 + altitudeKm) / Math.log10(1 + 40000));
  const orbitRadiusPx = planetRadiusPx + 14 + normalizedAlt * (maxOrbitPx - planetRadiusPx - 14);

  return (
    <div
      style={{
        background: '#111820',
        color: '#F0EDE5',
        borderRadius: 16,
        padding: 24,
        border: '1px solid rgba(113, 137, 154, 0.25)',
        display: 'flex',
        flexDirection: 'column',
        gap: 20,
      }}
    >
      {/* Top Bar: Hardware Selector + Mode Selector */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 16,
          paddingBottom: 16,
          borderBottom: '1px solid rgba(113, 137, 154, 0.2)',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ fontSize: 11, fontFamily: 'var(--sf-font-mono)', color: '#D4774E', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
            SPACEFORGE Engineering Playground
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <label
              htmlFor="pg-spacecraft-select"
              style={{ fontSize: 11, fontFamily: 'var(--sf-font-mono)', color: '#A8B2B8', textTransform: 'uppercase' }}
            >
              Select Spacecraft
            </label>
            <select
              id="pg-spacecraft-select"
              value={selectedCraft.id}
              onChange={(e) => {
                const next = SPACECRAFT_CATALOG.find((c) => c.id === e.target.value);
                if (next) handleSelectCraft(next);
              }}
              style={{
                padding: '8px 12px',
                borderRadius: 8,
                border: '1px solid rgba(113, 137, 154, 0.35)',
                background: '#202B35',
                color: '#F0EDE5',
                fontFamily: 'var(--sf-font-mono)',
                fontSize: 12,
                cursor: 'pointer',
              }}
            >
              {SPACECRAFT_CATALOG.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} ({item.launchYear})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 5-Mode Selector */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }} role="tablist" aria-label="Engineering Modes">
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
                  padding: '8px 14px',
                  borderRadius: 8,
                  border: active ? '1px solid #D4774E' : '1px solid rgba(113, 137, 154, 0.25)',
                  background: active ? 'rgba(212, 119, 78, 0.18)' : '#202B35',
                  color: active ? '#F0EDE5' : '#A8B2B8',
                  fontFamily: 'var(--sf-font-mono)',
                  fontSize: 12,
                  fontWeight: active ? 600 : 500,
                  cursor: 'pointer',
                }}
              >
                <span style={{ color: active ? '#E5B96B' : '#71899A', marginRight: 6 }}>{m.num}</span>
                {m.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Workspace: Central 3D Viewport + Context-Sensitive Mode Panel */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.15fr) minmax(340px, 1fr)',
          gap: 20,
          alignItems: 'stretch',
        }}
      >
        {/* Left: Central 3D GLB Viewport */}
        <section
          aria-label="Central 3D Hardware Viewport"
          style={{
            background: '#202B35',
            borderRadius: 12,
            border: '1px solid rgba(113, 137, 154, 0.22)',
            display: 'flex',
            flexDirection: 'column',
            minHeight: 480,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '14px 18px',
              borderBottom: '1px solid rgba(113, 137, 154, 0.18)',
              flexWrap: 'wrap',
              gap: 8,
            }}
          >
            <div>
              <div style={{ fontSize: 11, fontFamily: 'var(--sf-font-mono)', color: '#E5B96B' }}>
                {selectedCraft.mission} · {selectedCraft.destination}
              </div>
              <div style={{ fontSize: 15, fontWeight: 600, color: '#F0EDE5' }}>{selectedCraft.name}</div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                type="button"
                onClick={() => setWireframe((w) => !w)}
                style={{
                  padding: '6px 10px',
                  borderRadius: 6,
                  border: '1px solid rgba(113, 137, 154, 0.3)',
                  background: wireframe ? 'rgba(212, 119, 78, 0.2)' : '#293744',
                  color: '#F0EDE5',
                  fontSize: 11,
                  fontFamily: 'var(--sf-font-mono)',
                  cursor: 'pointer',
                }}
              >
                {wireframe ? 'Solid' : 'Wireframe'}
              </button>
              <button
                type="button"
                onClick={() => setAutoRotate((r) => !r)}
                style={{
                  padding: '6px 10px',
                  borderRadius: 6,
                  border: '1px solid rgba(113, 137, 154, 0.3)',
                  background: autoRotate ? 'rgba(212, 119, 78, 0.2)' : '#293744',
                  color: '#F0EDE5',
                  fontSize: 11,
                  fontFamily: 'var(--sf-font-mono)',
                  cursor: 'pointer',
                }}
              >
                {autoRotate ? 'Pause' : 'Spin'}
              </button>
              <button
                type="button"
                onClick={() => setCameraKey((k) => k + 1)}
                style={{
                  padding: '6px 10px',
                  borderRadius: 6,
                  border: '1px solid rgba(113, 137, 154, 0.3)',
                  background: '#293744',
                  color: '#F0EDE5',
                  fontSize: 11,
                  fontFamily: 'var(--sf-font-mono)',
                  cursor: 'pointer',
                }}
              >
                Reset
              </button>
            </div>
          </div>

          <div style={{ flex: 1, minHeight: 360, position: 'relative' }}>
            {visualFeedback.dustOpacity > 0.02 && (mode === 'energy' || mode === 'rescue') && (
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: 0,
                  pointerEvents: 'none',
                  background: `radial-gradient(circle, rgba(212, 119, 78, ${visualFeedback.dustOpacity * 0.35}) 0%, rgba(17, 24, 32, ${visualFeedback.dustOpacity * 0.55}) 100%)`,
                  zIndex: 2,
                }}
              />
            )}
            <ViewportErrorBoundary modelName={selectedCraft.name}>
              <Canvas
                key={`${mode === 'orbit' ? `orbit-${orbitBody}` : selectedCraft.id}-${cameraKey}`}
                camera={mode === 'orbit' ? { position: [0, 3.6, 5.2], fov: 45 } : { position: [2.8, 1.8, 3.0], fov: 42 }}
                dpr={[1, 1.75]}
              >
                <Suspense fallback={<ViewportLoader name={selectedCraft.name} />}>
                  <ambientLight intensity={0.85} />
                  <directionalLight position={[5, 8, 5]} intensity={1.4} />
                  {mode === 'orbit' ? (
                    <OrbitScene3D
                      planet={orbitBody}
                      altitudeKm={altitudeKm}
                      orbitalVelocityKmS={orbitResult.orbitalVelocityKmS}
                      orbitalPeriodMin={orbitResult.orbitalPeriodMin}
                      spacecraftId={selectedCraft.id}
                      spacecraftName={selectedCraft.name}
                    />
                  ) : (
                    <Stage environment={null} intensity={0.6} adjustCamera={1.2}>
                      <ViewportModel
                        path={selectedCraft.modelPath}
                        wireframe={wireframe}
                        mode={mode}
                        visualFeedback={visualFeedback}
                        activeDesignCategory={activeDesignCategory}
                      />
                    </Stage>
                  )}
                </Suspense>
                <OrbitControls autoRotate={mode !== 'orbit' && autoRotate} autoRotateSpeed={0.6} />
              </Canvas>
            </ViewportErrorBoundary>
          </div>

          {(mode === 'energy' || mode === 'rescue') && (
            <div
              style={{
                padding: '10px 18px',
                borderTop: '1px solid rgba(113, 137, 154, 0.18)',
                background: '#17202A',
                display: 'grid',
                gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                gap: 10,
                fontSize: 11,
                fontFamily: 'var(--sf-font-mono)',
              }}
            >
              <div>
                <div style={{ color: '#A8B2B8' }}>SOLAR FLOW</div>
                <div style={{ color: visualFeedback.solarHighlightColor, fontWeight: 600 }}>
                  {Math.round(visualFeedback.energyFlowRate * 100)}%
                </div>
              </div>
              <div>
                <div style={{ color: '#A8B2B8' }}>BATTERY SOC</div>
                <div style={{ color: visualFeedback.batteryStatusColor, fontWeight: 600 }}>
                  {visualFeedback.batteryFillPct.toFixed(0)}%
                </div>
              </div>
              <div>
                <div style={{ color: '#A8B2B8' }}>MOBILITY</div>
                <div style={{ color: '#F0EDE5', fontWeight: 600 }}>
                  {visualFeedback.mobilityLoadLevel.toUpperCase()}
                </div>
              </div>
              <div>
                <div style={{ color: '#A8B2B8' }}>COMMS</div>
                <div style={{ color: visualFeedback.commsActive ? '#39C8C0' : '#A8B2B8', fontWeight: 600 }}>
                  {visualFeedback.commsActive ? 'ACTIVE' : 'STANDBY'}
                </div>
              </div>
            </div>
          )}

          <div
            style={{
              padding: '10px 18px',
              borderTop: '1px solid rgba(113, 137, 154, 0.18)',
              fontSize: 11,
              color: '#A8B2B8',
              display: 'flex',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 8,
            }}
          >
            <span>{selectedCraft.sourceNote}</span>
            <span style={{ fontFamily: 'var(--sf-font-mono)', color: '#71899A' }}>
              Drag to orbit · Scroll to zoom
            </span>
          </div>
        </section>

        {/* Right: Context-Sensitive Engineering Mode Panel */}
        <section
          aria-label="Engineering Mode Controls and Results"
          style={{
            background: '#202B35',
            borderRadius: 12,
            border: '1px solid rgba(113, 137, 154, 0.22)',
            padding: 20,
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
            maxHeight: 680,
            overflowY: 'auto',
          }}
        >
          {!isModeSupported ? (
            <div
              style={{
                padding: 18,
                borderRadius: 12,
                background: 'rgba(212, 119, 78, 0.1)',
                border: '1px solid rgba(212, 119, 78, 0.4)',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}
            >
              <div style={{ fontSize: 11, fontFamily: 'var(--sf-font-mono)', color: '#E5B96B', textTransform: 'uppercase' }}>
                Hardware Compatibility Notice · {profile.typeLabel}
              </div>
              <h2 style={{ fontSize: 17, margin: 0, color: '#F0EDE5' }}>
                {selectedCraft.name} is not compatible with {MODES.find((m) => m.id === mode)?.label} mode
              </h2>
              <p style={{ margin: 0, fontSize: 13, color: '#D1D5DB', lineHeight: 1.5 }}>
                {profile.incompatibilityReasons[mode]?.reason ??
                  `This spacecraft (${profile.typeLabel}) does not support ${mode} experiments.`}
              </p>
              {profile.incompatibilityReasons[mode]?.recommendedCraftId && (() => {
                const recId = profile.incompatibilityReasons[mode]!.recommendedCraftId;
                const recCraft = SPACECRAFT_CATALOG.find((c) => c.id === recId);
                if (!recCraft) return null;
                return (
                  <button
                    type="button"
                    onClick={() => handleSelectCraft(recCraft)}
                    style={{
                      alignSelf: 'flex-start',
                      padding: '9px 14px',
                      borderRadius: 8,
                      border: 'none',
                      background: '#39C8C0',
                      color: '#0D1318',
                      fontWeight: 600,
                      fontSize: 12,
                      cursor: 'pointer',
                    }}
                  >
                    Switch to {recCraft.name}
                  </button>
                );
              })()}
            </div>
          ) : (
            <>
          {/* MODE 1: ENERGY */}
          {mode === 'energy' && (
            <>
              <div>
                <div style={{ fontSize: 11, fontFamily: 'var(--sf-font-mono)', color: '#D4774E' }}>
                  MODE 01 · DETERMINISTIC POWER SIMULATION
                </div>
                <h2 style={{ fontSize: 18, margin: '4px 0 0', color: '#F0EDE5' }}>Energy Simulation</h2>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <label style={{ fontSize: 12, color: '#A8B2B8' }}>
                  Solar Output ({energyConfig.solarPanelRatedW} W)
                  <input
                    type="range"
                    min={40}
                    max={400}
                    step={5}
                    value={energyConfig.solarPanelRatedW}
                    onChange={(e) => setEnergyConfig((p) => ({ ...p, solarPanelRatedW: Number(e.target.value) }))}
                    style={{ width: '100%' }}
                  />
                </label>
                <label style={{ fontSize: 12, color: '#A8B2B8' }}>
                  Sunlight ({energyConfig.effectiveSunlightHours} h)
                  <input
                    type="range"
                    min={1}
                    max={14}
                    step={0.5}
                    value={energyConfig.effectiveSunlightHours}
                    onChange={(e) => setEnergyConfig((p) => ({ ...p, effectiveSunlightHours: Number(e.target.value) }))}
                    style={{ width: '100%' }}
                  />
                </label>
                <label style={{ fontSize: 12, color: '#A8B2B8' }}>
                  Battery ({energyConfig.batteryCapacityWh} Wh)
                  <input
                    type="range"
                    min={200}
                    max={2500}
                    step={50}
                    value={energyConfig.batteryCapacityWh}
                    onChange={(e) => setEnergyConfig((p) => ({ ...p, batteryCapacityWh: Number(e.target.value) }))}
                    style={{ width: '100%' }}
                  />
                </label>
                <label style={{ fontSize: 12, color: '#A8B2B8' }}>
                  Drive Hours ({energyConfig.driveHoursPerDay} h/day)
                  <input
                    type="range"
                    min={0}
                    max={10}
                    step={0.5}
                    value={energyConfig.driveHoursPerDay}
                    onChange={(e) => setEnergyConfig((p) => ({ ...p, driveHoursPerDay: Number(e.target.value) }))}
                    style={{ width: '100%' }}
                  />
                </label>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                <div style={{ background: '#293744', padding: 10, borderRadius: 8 }}>
                  <div style={{ fontSize: 10, color: '#A8B2B8', fontFamily: 'var(--sf-font-mono)' }}>GENERATED/DAY</div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: '#E5B96B' }}>
                    {energyResult.dailyGenerationWh.toFixed(0)} Wh
                  </div>
                </div>
                <div style={{ background: '#293744', padding: 10, borderRadius: 8 }}>
                  <div style={{ fontSize: 10, color: '#A8B2B8', fontFamily: 'var(--sf-font-mono)' }}>CONSUMED/DAY</div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: '#F0EDE5' }}>
                    {energyResult.dailyConsumptionWh.toFixed(0)} Wh
                  </div>
                </div>
                <div style={{ background: '#293744', padding: 10, borderRadius: 8 }}>
                  <div style={{ fontSize: 10, color: '#A8B2B8', fontFamily: 'var(--sf-font-mono)' }}>VIABILITY</div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: energyResult.viable ? '#39C8C0' : '#D4774E' }}>
                    {energyResult.viable ? 'VIABLE' : 'DEPLETED'}
                  </div>
                </div>
              </div>

              <div style={{ background: '#111820', padding: 10, borderRadius: 8 }}>
                <SocChart timeline={energyResult.timeline} minReservePct={energyConfig.minReservePct} />
              </div>

              <div style={{ background: '#293744', padding: 12, borderRadius: 8, fontSize: 12, color: '#F0EDE5' }}>
                <strong style={{ color: '#E5B96B' }}>Engineering Interpretation:</strong> {energyGuidance.summary}
              </div>

              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <input
                  type="text"
                  placeholder="Experiment title (optional)"
                  value={expTitle}
                  onChange={(e) => setExpTitle(e.target.value)}
                  style={{
                    flex: 1,
                    padding: '8px 10px',
                    borderRadius: 6,
                    border: '1px solid rgba(113, 137, 154, 0.3)',
                    background: '#111820',
                    color: '#F0EDE5',
                    fontSize: 12,
                  }}
                />
                <button
                  type="button"
                  onClick={handleSaveEnergy}
                  style={{
                    padding: '8px 14px',
                    borderRadius: 6,
                    border: 'none',
                    background: '#D4774E',
                    color: '#111820',
                    fontWeight: 600,
                    fontSize: 12,
                    cursor: 'pointer',
                  }}
                >
                  Save Experiment
                </button>
              </div>
              {savedNotice && <div style={{ fontSize: 12, color: '#E5B96B' }}>{savedNotice}</div>}
            </>
          )}

          {/* MODE 2: RESCUE */}
          {mode === 'rescue' && (
            <>
              <div>
                <div style={{ fontSize: 11, fontFamily: 'var(--sf-font-mono)', color: '#D4774E' }}>
                  MODE 02 · MISSION RESCUE SCENARIOS
                </div>
                <h2 style={{ fontSize: 18, margin: '4px 0 0', color: '#F0EDE5' }}>Mission Challenges</h2>
              </div>

              <select
                aria-label="Select Mission Challenge"
                value={scenario.id}
                onChange={(e) => {
                  const next = RESCUE_SCENARIOS.find((s) => s.id === e.target.value);
                  if (next) {
                    setScenario(next);
                    setDecision(next.recommendedDecision);
                  }
                }}
                style={{
                  padding: '8px 12px',
                  borderRadius: 8,
                  border: '1px solid rgba(113, 137, 154, 0.35)',
                  background: '#293744',
                  color: '#F0EDE5',
                  fontSize: 13,
                }}
              >
                {RESCUE_SCENARIOS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title} — {s.subtitle}
                  </option>
                ))}
              </select>

              <p style={{ margin: 0, fontSize: 13, color: '#A8B2B8' }}>{scenario.briefing}</p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <label style={{ fontSize: 12, color: '#A8B2B8' }}>
                  Drive Hours ({decision.driveHoursPerDay} h)
                  <input
                    type="range"
                    min={0}
                    max={8}
                    step={0.5}
                    value={decision.driveHoursPerDay}
                    onChange={(e) => setDecision((d) => ({ ...d, driveHoursPerDay: Number(e.target.value) }))}
                    style={{ width: '100%' }}
                  />
                </label>
                <label style={{ fontSize: 12, color: '#A8B2B8' }}>
                  Science Hours ({decision.scienceHoursPerDay} h)
                  <input
                    type="range"
                    min={0}
                    max={8}
                    step={0.5}
                    value={decision.scienceHoursPerDay}
                    onChange={(e) => setDecision((d) => ({ ...d, scienceHoursPerDay: Number(e.target.value) }))}
                    style={{ width: '100%' }}
                  />
                </label>
              </div>

              <div style={{ background: '#293744', padding: 12, borderRadius: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, fontFamily: 'var(--sf-font-mono)', color: '#A8B2B8' }}>OUTCOME</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: rescueOutcome.objectiveCompleted ? '#39C8C0' : '#D4774E' }}>
                    {rescueOutcome.objectiveCompleted ? 'MISSION SAVED' : 'MISSION FAILED'}
                  </span>
                </div>
                <p style={{ margin: '6px 0 0', fontSize: 12, color: '#F0EDE5' }}>
                  {rescueOutcome.daysAchieved} / {scenario.targetDays} sols · Final SOC {rescueOutcome.simulation.finalSocPct}% ·{' '}
                  {rescueOutcome.reservesMaintained ? 'Reserves maintained.' : 'Reserve threshold breached.'}
                </p>
              </div>

              <div style={{ background: '#111820', padding: 10, borderRadius: 8 }}>
                <SocChart timeline={rescueOutcome.simulation.timeline} minReservePct={scenario.baseConfig.minReservePct} />
              </div>
            </>
          )}

          {/* MODE 3: ORBIT */}
          {mode === 'orbit' && (
            <>
              <div>
                <div style={{ fontSize: 11, fontFamily: 'var(--sf-font-mono)', color: '#D4774E' }}>
                  MODE 03 · CIRCULAR ORBITAL MECHANICS
                </div>
                <h2 style={{ fontSize: 18, margin: '4px 0 0', color: '#F0EDE5' }}>Orbital Experiment</h2>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <button
                  type="button"
                  onClick={() => {
                    setOrbitBody('earth');
                    setAltitudeKm(408);
                  }}
                  style={{
                    padding: '8px 12px',
                    borderRadius: 6,
                    border: '1px solid rgba(113, 137, 154, 0.3)',
                    background: orbitBody === 'earth' ? '#D4774E' : '#293744',
                    color: orbitBody === 'earth' ? '#111820' : '#F0EDE5',
                    fontWeight: 600,
                    fontSize: 12,
                    cursor: 'pointer',
                  }}
                >
                  Earth
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOrbitBody('mars');
                    setAltitudeKm(300);
                  }}
                  style={{
                    padding: '8px 12px',
                    borderRadius: 6,
                    border: '1px solid rgba(113, 137, 154, 0.3)',
                    background: orbitBody === 'mars' ? '#D4774E' : '#293744',
                    color: orbitBody === 'mars' ? '#111820' : '#F0EDE5',
                    fontWeight: 600,
                    fontSize: 12,
                    cursor: 'pointer',
                  }}
                >
                  Mars
                </button>
              </div>

              <label style={{ fontSize: 12, color: '#A8B2B8' }}>
                Orbital Altitude: <strong style={{ color: '#F0EDE5' }}>{altitudeKm.toLocaleString()} km</strong>
                <input
                  type="range"
                  min={150}
                  max={orbitBody === 'earth' ? 36000 : 20000}
                  step={10}
                  value={altitudeKm}
                  onChange={(e) => setAltitudeKm(Number(e.target.value))}
                  style={{ width: '100%' }}
                />
              </label>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {orbitPresets.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setAltitudeKm(p.altitudeKm)}
                    style={{
                      padding: '4px 10px',
                      borderRadius: 6,
                      border: '1px solid rgba(113, 137, 154, 0.3)',
                      background: '#293744',
                      color: '#E5B96B',
                      fontSize: 11,
                      cursor: 'pointer',
                    }}
                  >
                    {p.name}
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'center', padding: 8, background: '#111820', borderRadius: 8 }}>
                <svg width="280" height="280" viewBox="-150 -150 300 300" aria-label="Circular Orbit Visualization">
                  <circle cx="0" cy="0" r={orbitRadiusPx} fill="none" stroke="#71899A" strokeDasharray="4 4" strokeWidth="1.5" />
                  <circle cx="0" cy="0" r={planetRadiusPx} fill={orbitBody === 'earth' ? '#2563EB' : '#C2410C'} />
                  <circle cx={orbitRadiusPx} cy="0" r="6" fill="#E5B96B" />
                </svg>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                <div style={{ background: '#293744', padding: 10, borderRadius: 8 }}>
                  <div style={{ fontSize: 10, color: '#A8B2B8', fontFamily: 'var(--sf-font-mono)' }}>VELOCITY</div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: '#E5B96B' }}>
                    {orbitResult.orbitalVelocityKmS.toFixed(2)} km/s
                  </div>
                </div>
                <div style={{ background: '#293744', padding: 10, borderRadius: 8 }}>
                  <div style={{ fontSize: 10, color: '#A8B2B8', fontFamily: 'var(--sf-font-mono)' }}>PERIOD</div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: '#F0EDE5' }}>
                    {orbitResult.orbitalPeriodMin.toFixed(1)} min
                  </div>
                </div>
                <div style={{ background: '#293744', padding: 10, borderRadius: 8 }}>
                  <div style={{ fontSize: 10, color: '#A8B2B8', fontFamily: 'var(--sf-font-mono)' }}>REV / DAY</div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: '#F0EDE5' }}>
                    {orbitResult.orbitsPerDay.toFixed(1)}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* MODE 4: DESIGN */}
          {mode === 'design' && (
            <>
              <div>
                <div style={{ fontSize: 11, fontFamily: 'var(--sf-font-mono)', color: '#D4774E' }}>
                  MODE 04 · SUBSYSTEM CONFIGURATION
                </div>
                <h2 style={{ fontSize: 18, margin: '4px 0 0', color: '#F0EDE5' }}>Design Studio</h2>
              </div>

              <div style={{ fontSize: 11, color: '#A8B2B8', background: 'rgba(17, 24, 32, 0.5)', padding: '8px 10px', borderRadius: 8 }}>
                {profile.designProfile.assemblyNote}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                {DESIGN_CATEGORIES.filter((cat) =>
                  profile.designProfile.supportedCategories.includes(cat.key)
                ).map((cat) => {
                  const options =
                    profile.designProfile.customComponents?.[cat.key] ??
                    COMPONENT_CATALOG.filter((c) => c.category === cat.key);
                  return (
                    <label
                      key={cat.key}
                      onMouseEnter={() => setActiveDesignCategory(cat.key)}
                      onMouseLeave={() => setActiveDesignCategory(null)}
                      style={{ fontSize: 11, color: '#A8B2B8', display: 'flex', flexDirection: 'column', gap: 4 }}
                    >
                      {cat.label}
                      <select
                        value={design[cat.field]}
                        onFocus={() => setActiveDesignCategory(cat.key)}
                        onBlur={() => setActiveDesignCategory(null)}
                        onChange={(e) => setDesign((d) => ({ ...d, [cat.field]: e.target.value }))}
                        style={{
                          padding: '6px 8px',
                          borderRadius: 6,
                          border: '1px solid rgba(113, 137, 154, 0.3)',
                          background: '#293744',
                          color: '#F0EDE5',
                          fontSize: 12,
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

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
                <div style={{ background: '#293744', padding: 10, borderRadius: 8 }}>
                  <div style={{ fontSize: 10, color: '#A8B2B8', fontFamily: 'var(--sf-font-mono)' }}>TOTAL MASS</div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: '#F0EDE5' }}>{designEval.totalMassKg} kg</div>
                </div>
                <div style={{ background: '#293744', padding: 10, borderRadius: 8 }}>
                  <div style={{ fontSize: 10, color: '#A8B2B8', fontFamily: 'var(--sf-font-mono)' }}>SOLAR / PEAK</div>
                  <div style={{ fontSize: 15, fontWeight: 600, color: '#E5B96B' }}>
                    {designEval.solarRatedW} W / {designEval.peakPowerDrawW} W
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSendDesignToEnergy}
                style={{
                  padding: '10px 14px',
                  borderRadius: 8,
                  border: 'none',
                  background: '#D4774E',
                  color: '#111820',
                  fontWeight: 600,
                  fontSize: 13,
                  cursor: 'pointer',
                }}
              >
                Send Configuration to Energy Mode →
              </button>
            </>
          )}

          {/* MODE 5: SAVED WORK */}
          {mode === 'saved' && (
            <>
              <div>
                <div style={{ fontSize: 11, fontFamily: 'var(--sf-font-mono)', color: '#D4774E' }}>
                  MODE 05 · BROWSER LOCALSTORAGE LIBRARY
                </div>
                <h2 style={{ fontSize: 18, margin: '4px 0 0', color: '#F0EDE5' }}>Saved Experiments</h2>
              </div>

              {experiments.length === 0 ? (
                <div style={{ background: '#293744', padding: 24, borderRadius: 8, textAlign: 'center' }}>
                  <p style={{ margin: 0, fontSize: 13, color: '#A8B2B8' }}>
                    No saved experiments yet. Run a simulation in Energy mode and click Save Experiment.
                  </p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {experiments.map((exp) => (
                    <div
                      key={exp.id}
                      style={{
                        background: '#293744',
                        padding: 12,
                        borderRadius: 8,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 8,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong style={{ fontSize: 13, color: '#F0EDE5' }}>{exp.title}</strong>
                        <span style={{ fontSize: 11, color: exp.result.viable ? '#39C8C0' : '#D4774E', fontFamily: 'var(--sf-font-mono)' }}>
                          {exp.result.viable ? 'VIABLE' : 'DEPLETED'}
                        </span>
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                        <button
                          type="button"
                          onClick={() => handleResumeExperiment(exp)}
                          style={{ padding: '4px 10px', borderRadius: 6, border: 'none', background: '#D4774E', color: '#111820', fontSize: 11, fontWeight: 600, cursor: 'pointer' }}
                        >
                          Open in Energy
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicateExperiment(exp)}
                          style={{ padding: '4px 10px', borderRadius: 6, border: '1px solid rgba(113,137,154,0.35)', background: 'transparent', color: '#F0EDE5', fontSize: 11, cursor: 'pointer' }}
                        >
                          Duplicate
                        </button>
                        <button
                          type="button"
                          onClick={() => exportExperimentJson(exp)}
                          style={{ padding: '4px 10px', borderRadius: 6, border: '1px solid rgba(113,137,154,0.35)', background: 'transparent', color: '#E5B96B', fontSize: 11, cursor: 'pointer' }}
                        >
                          Export JSON
                        </button>
                        {confirmDeleteId === exp.id ? (
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteExperiment(exp.id);
                              setConfirmDeleteId(null);
                            }}
                            style={{ padding: '4px 10px', borderRadius: 6, border: 'none', background: '#B91C1C', color: '#fff', fontSize: 11, cursor: 'pointer' }}
                          >
                            Confirm Delete
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(exp.id)}
                            style={{ padding: '4px 10px', borderRadius: 6, border: '1px solid rgba(113,137,154,0.35)', background: 'transparent', color: '#A8B2B8', fontSize: 11, cursor: 'pointer' }}
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
            </>
          )}
        </section>
      </div>
    </div>
  );
};
