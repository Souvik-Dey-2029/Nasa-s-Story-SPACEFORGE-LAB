import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { MarsEnvironment3D } from './opportunity/MarsEnvironment3D';
import { MarsTrekMapModal } from './opportunity/MarsTrekMapModal';
import { CircularMinimap, NavcamPreviewWidget, WheelStatusWidget } from './opportunity/RoverHudWidgets';
import {
  CaseStudiesModal,
  EngineeringInspectionModal,
  FailureRecoveryModal,
  MissionBriefingOverlay,
  MissionReportModal,
} from './opportunity/MissionOverlays';
import {
  AUTHORED_TARGETS,
  buildFailureRecord,
  computeDeterministicScore,
  computeStepEnergyDeltaPct,
  DEFAULT_REDESIGN,
  loadAttempts,
  sampleDtmElevation,
  sampleDtmSlope,
  saveAttempt,
  SOFT_SAND_ZONES,
  TERRAIN_OBSTACLES,
} from './opportunity/opportunityMissionEngine';
import type {
  ActiveChallengeType,
  CameraPreset,
  CommandQueueStatus,
  ControlMode,
  FailureRecord,
  HiriseDtmDataset,
  MissionAttemptSummary,
  MissionEventItem,
  MissionStage,
  RedesignParams,
  ReplaySnapshot,
  WaypointItem,
  WheelHealthStatus,
} from './opportunity/opportunityMissionTypes';

interface OpportunityMissionControlProps {
  initialSolarIrradiance: number;
  initialBatterySoc: number;
  initialCommsOpen: boolean;
  onExitMission: () => void;
}

function playTone(freq: number, durationSec: number, muted: boolean) {
  if (muted || typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = freq;
    gain.gain.value = 0.04;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + durationSec);
  } catch {
    // ignore audio errors
  }
}

export const OpportunityMissionControl: React.FC<OpportunityMissionControlProps> = ({
  initialSolarIrradiance,
  initialBatterySoc,
  initialCommsOpen,
  onExitMission,
}) => {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);

  const [dtm, setDtm] = useState<HiriseDtmDataset | null>(null);
  const [stage, setStage] = useState<MissionStage>('briefing');
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(true);
  const [mode, setMode] = useState<ControlMode>('manual');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('third_person');

  const [showLeftHud, setShowLeftHud] = useState(true);
  const [showRightHud, setShowRightHud] = useState(true);
  const [showSystemsModal, setShowSystemsModal] = useState(false);
  const [showCaseStudiesModal, setShowCaseStudiesModal] = useState(false);
  const [showTrekMapModal, setShowTrekMapModal] = useState(false);

  const [params, setParams] = useState<RedesignParams>({
    ...DEFAULT_REDESIGN,
    solarIrradiance: initialSolarIrradiance,
  });

  // Core Simulation State
  const [roverPos, setRoverPos] = useState({ x: 0, z: 0, yaw: 0.25 });
  const [mastPanYaw, setMastPanYaw] = useState(0);
  const [driveInput, setDriveInput] = useState({ throttle: 0, steer: 0 });
  const [speedMs, setSpeedMs] = useState(0);
  const velocityRef = useRef(0);
  const steerVelRef = useRef(0);
  const [wheelStatus, setWheelStatus] = useState<WheelHealthStatus>('NOMINAL');
  const [batterySoc, setBatterySoc] = useState<number>(initialBatterySoc);
  const [distanceM, setDistanceM] = useState<number>(0);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [commsOpen, setCommsOpen] = useState<boolean>(initialCommsOpen);
  const [trailPoints, setTrailPoints] = useState<[number, number][]>([[0, 0]]);
  const [navcamCaptures, setNavcamCaptures] = useState<number>(0);

  // Scientific Exploration & Command Planning
  const [selectedTargetId, setSelectedTargetId] = useState<string>(AUTHORED_TARGETS[0].id);
  const [inspectedTargetIds, setInspectedTargetIds] = useState<string[]>([]);
  const [transmittedIds, setTransmittedIds] = useState<string[]>([]);
  const [waypoints, setWaypoints] = useState<WaypointItem[]>([]);
  const [queueStatus, setQueueStatus] = useState<CommandQueueStatus>('Draft');

  // Challenges, Failure, Diagnosis, Attempts & Replay
  const [activeChallenge, setActiveChallenge] = useState<ActiveChallengeType>('none');
  const [challengesResolved, setChallengesResolved] = useState<number>(0);
  const [activeFailure, setActiveFailure] = useState<FailureRecord | null>(null);
  const [diagnosisCorrect, setDiagnosisCorrect] = useState<boolean>(false);
  const [redesignApplied, setRedesignApplied] = useState<boolean>(false);
  const [attempts, setAttempts] = useState<MissionAttemptSummary[]>(() => loadAttempts());

  const [events, setEvents] = useState<MissionEventItem[]>([
    {
      id: 1,
      sec: 0,
      timeStr: '00:00',
      text: `Deployed on HiRISE PSP_001414_1780 (Victoria Crater region). Solar ${initialSolarIrradiance} W/m², Batt ${Math.round(initialBatterySoc)}%.`,
      kind: 'info',
    },
  ]);

  const [replayFrames, setReplayFrames] = useState<ReplaySnapshot[]>([
    { sec: 0, x: 0, z: 0, yaw: 0.25, batterySoc: initialBatterySoc, eventText: 'Mission Deployed' },
  ]);

  // Load real NASA HiRISE DTM JSON
  useEffect(() => {
    let active = true;
    Promise.all([
      fetch('/data/meridiani_victoria_dtm_full.json').then((r) => {
        if (!r.ok) throw new Error('HiRISE DTM metadata unavailable');
        return r.json() as Promise<HiriseDtmDataset>;
      }),
      fetch('/data/meridiani_victoria_dtm_2m.bin').then((r) => {
        if (!r.ok) throw new Error('HiRISE DTM elevation grid unavailable');
        return r.arrayBuffer();
      }),
    ])
      .then(([metadata, buffer]) => {
        const heights = new Float32Array(buffer);
        if (heights.length !== metadata.gridSizeX! * metadata.gridSizeZ!) {
          throw new Error('HiRISE DTM elevation grid dimensions do not match metadata');
        }
        if (active) setDtm({ ...metadata, heights });
      })
      .catch(() => {
        // fallback handled gracefully
      });
    return () => {
      active = false;
    };
  }, []);

  const formatTime = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  const recordEvent = (text: string, kind: MissionEventItem['kind'] = 'info', snapPos = roverPos, snapBatt = batterySoc) => {
    setEvents((prev) => [{ id: Date.now() + Math.random(), sec: elapsedSec, timeStr: formatTime(elapsedSec), text, kind }, ...prev].slice(0, 40));
    setReplayFrames((prev) => [...prev, { sec: elapsedSec, x: snapPos.x, z: snapPos.z, yaw: snapPos.yaw, batterySoc: snapBatt, eventText: text }].slice(-80));
  };

  // Keyboard WASD / Arrows / Space Brake / Q & E Mast Pan
  useEffect(() => {
    if (stage !== 'simulation' || paused) return;
    const keys = new Set<string>();
    const sync = () => {
      if (keys.has('Space')) {
        setDriveInput({ throttle: 0, steer: 0 });
        setSpeedMs(0);
        return;
      }
      const f = keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0;
      const b = keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0;
      const l = keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0;
      const r = keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0;
      setDriveInput({ throttle: f - b, steer: l - r });
    };
    const onDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyQ') setMastPanYaw((y) => Math.min(1.2, y + 0.12));
      if (e.code === 'KeyE') setMastPanYaw((y) => Math.max(-1.2, y - 0.12));
      keys.add(e.code);
      sync();
    };
    const onUp = (e: KeyboardEvent) => {
      keys.delete(e.code);
      sync();
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, [stage, paused]);

  const triggerFailure = (type: ActiveChallengeType, currentBatt: number) => {
    const rec = buildFailureRecord(type, elapsedSec, currentBatt);
    setActiveFailure(rec);
    setStage('failure_recovery');
    setDriveInput({ throttle: 0, steer: 0 });
    setSpeedMs(0);
    setWheelStatus('HALTED');
    if (queueStatus === 'Executing') setQueueStatus('Failed');
    playTone(220, 0.35, muted);
    recordEvent(`FAILURE: ${rec.title}`, 'failure', roverPos, currentBatt);
  };

  const { slopeDeg } = useMemo(
    () => sampleDtmSlope(dtm, roverPos.x, roverPos.z, roverPos.yaw),
    [dtm, roverPos.x, roverPos.z, roverPos.yaw],
  );
  const elevationM = useMemo(
    () => sampleDtmElevation(dtm, roverPos.x, roverPos.z),
    [dtm, roverPos.x, roverPos.z],
  );

  // Main Deterministic Simulation Loop (10 Hz)
  useEffect(() => {
    if (stage !== 'simulation' || paused) return;

    const secTimer = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);

    const simTimer = window.setInterval(() => {
      const dt = 0.05;
      const isExecutingPlan = mode === 'planning' && queueStatus === 'Executing' && waypoints.length > 0;
      const isManualDriving = mode === 'manual' && (driveInput.throttle !== 0 || driveInput.steer !== 0);

      const slopeSpeedFactor = Math.max(0.55, 1 - slopeDeg / 45);
      const maxSpeed = 7.5 * params.maxDrivePowerScale * slopeSpeedFactor;
      const targetVel = isExecutingPlan ? maxSpeed : driveInput.throttle * maxSpeed;
      const accelRate = driveInput.throttle === 0 && !isExecutingPlan ? 9.5 : 8.0;
      velocityRef.current += (targetVel - velocityRef.current) * Math.min(1, accelRate * dt);
      if (Math.abs(velocityRef.current) < 0.03 && targetVel === 0) velocityRef.current = 0;

      const targetSteer = mode === 'manual' ? driveInput.steer * 2.2 : 0;
      steerVelRef.current += (targetSteer - steerVelRef.current) * Math.min(1, 10.0 * dt);
      if (Math.abs(steerVelRef.current) < 0.02 && targetSteer === 0) steerVelRef.current = 0;

      const isMoving =
        isExecutingPlan ||
        isManualDriving ||
        Math.abs(velocityRef.current) > 0.04 ||
        Math.abs(steerVelRef.current) > 0.03;

      const deltaBatt = computeStepEnergyDeltaPct({
        speedMs: Math.abs(velocityRef.current),
        slopeDeg,
        solarIrradiance: params.solarIrradiance,
        drivePowerScale: params.maxDrivePowerScale,
        dustStorm: activeChallenge === 'dust_storm',
        dtSec: dt,
      });

      setBatterySoc((prev) => {
        const next = Math.max(8, Math.min(100, Number((prev + deltaBatt).toFixed(2))));
        if (next <= 12) {
          triggerFailure('low_energy', next);
        } else if (next <= params.batteryReserveFloorPct && activeChallenge === 'none') {
          setActiveChallenge('low_energy');
          recordEvent(`Warning: Battery dropped below ${params.batteryReserveFloorPct}% reserve floor.`, 'warn', roverPos, next);
        }
        return next;
      });

      if (!isMoving) {
        setSpeedMs(0);
        setWheelStatus(slopeDeg > 18 ? 'LOAD_HIGH' : 'NOMINAL');
        return;
      }

      setRoverPos((prev) => {
        let nextYaw = prev.yaw;
        let step = 0;

        if (isExecutingPlan && waypoints[0]) {
          const wp = waypoints[0];
          const dx = wp.x - prev.x;
          const dz = wp.z - prev.z;
          const dist = Math.hypot(dx, dz);
          if (dist < 1.2) {
            setWaypoints((w) => {
              const rest = w.slice(1);
              if (rest.length === 0) {
                setQueueStatus('Completed');
                recordEvent('Planned waypoint sequence completed.', 'success', prev, batterySoc);
              }
              return rest;
            });
            velocityRef.current = 0;
            setSpeedMs(0);
            return prev;
          }
          const desiredYaw = Math.atan2(dx, dz);
          let diff = ((desiredYaw - prev.yaw + Math.PI) % (Math.PI * 2)) - Math.PI;
          if (diff < -Math.PI) diff += Math.PI * 2;
          nextYaw = prev.yaw + diff * Math.min(1, 3.5 * dt);
          step = velocityRef.current * dt;
        } else {
          nextYaw = prev.yaw + steerVelRef.current * dt;
          step = velocityRef.current * dt;
        }

        const bound = 28;
        const nx = Math.max(-bound, Math.min(bound, prev.x + Math.sin(nextYaw) * step));
        const nz = Math.max(-bound, Math.min(bound, prev.z + Math.cos(nextYaw) * step));

        const hitBoulder = TERRAIN_OBSTACLES.some((o) => Math.hypot(nx - o.x, nz - o.z) < o.radius + 0.7);
        if (hitBoulder) {
          velocityRef.current = 0;
          setSpeedMs(0);
          setWheelStatus('HALTED');
          if (isExecutingPlan) setQueueStatus('Interrupted');
          return { ...prev, yaw: nextYaw };
        }

        const inSand = SOFT_SAND_ZONES.some((s) => Math.hypot(nx - s.x, nz - s.z) < s.radius);
        if (inSand) {
          setWheelStatus('SLIP');
          if (params.maxDrivePowerScale > 0.78) {
            triggerFailure('mobility_slip', batterySoc);
            return prev;
          }
        } else {
          setWheelStatus(slopeDeg > 18 ? 'LOAD_HIGH' : 'NOMINAL');
        }

        setSpeedMs(Number(Math.abs(velocityRef.current).toFixed(2)));
        if (Math.abs(step) > 0.001) {
          setDistanceM((d) => Number((d + Math.abs(step)).toFixed(1)));
          setTrailPoints((pts) => {
            const last = pts[pts.length - 1];
            if (!last || Math.hypot(nx - last[0], nz - last[1]) >= 1.0) {
              return [...pts, [nx, nz] as [number, number]].slice(-200);
            }
            return pts;
          });
        }
        return { x: nx, z: nz, yaw: nextYaw };
      });
    }, 50);

    return () => {
      window.clearInterval(secTimer);
      window.clearInterval(simTimer);
    };
  }, [stage, paused, mode, queueStatus, waypoints, driveInput, params, activeChallenge, batterySoc, slopeDeg]);

  const selectedTarget = AUTHORED_TARGETS.find((t) => t.id === selectedTargetId) ?? AUTHORED_TARGETS[0];
  const distToTarget = Math.hypot(roverPos.x - selectedTarget.x, roverPos.z - selectedTarget.z);
  const inRange = distToTarget <= 3.6;
  const alreadyInspected = inspectedTargetIds.includes(selectedTarget.id);
  const pendingTransmit = inspectedTargetIds.filter((id) => !transmittedIds.includes(id));

  const plannedDistance = useMemo(() => {
    if (waypoints.length === 0) return 0;
    let total = Math.hypot(waypoints[0].x - roverPos.x, waypoints[0].z - roverPos.z);
    for (let i = 1; i < waypoints.length; i++) {
      total += Math.hypot(waypoints[i].x - waypoints[i - 1].x, waypoints[i].z - waypoints[i - 1].z);
    }
    return total;
  }, [waypoints, roverPos.x, roverPos.z]);

  const handleInspectTarget = () => {
    if (!inRange || alreadyInspected) return;
    setBatterySoc((b) => Math.max(8, Number((b - 4).toFixed(1))));
    setInspectedTargetIds((prev) => [...prev, selectedTarget.id]);
    playTone(580, 0.15, muted);
    recordEvent(`${selectedTarget.instrumentName} on ${selectedTarget.name}: ${selectedTarget.authoredFinding}`, 'success');
  };

  const handleCaptureNavcam = () => {
    setNavcamCaptures((c) => c + 1);
    setBatterySoc((b) => Math.max(8, Number((b - 0.5).toFixed(1))));
    playTone(640, 0.08, muted);
    recordEvent(`Navcam image captured at (${roverPos.x.toFixed(1)}, ${roverPos.z.toFixed(1)}), HDG ${headingDeg}°.`, 'info');
  };

  const handleTransmit = () => {
    if (!commsOpen) {
      setActiveChallenge('comms_blackout');
      recordEvent('UHF Relay offline — command queued until communication window opens.', 'warn');
      return;
    }
    if (pendingTransmit.length === 0) return;
    setBatterySoc((b) => Math.max(8, Number((b - 2).toFixed(1))));
    setTransmittedIds((prev) => [...prev, ...pendingTransmit]);
    playTone(720, 0.18, muted);
    recordEvent(`Transmitted ${pendingTransmit.length} science package(s) via Mars Orbiter UHF.`, 'success');
  };

  const handleResolveChallenge = () => {
    if (activeChallenge === 'none') return;
    if (activeChallenge === 'comms_blackout') setCommsOpen(true);
    setChallengesResolved((c) => c + 1);
    recordEvent(`Engineering challenge resolved: ${activeChallenge.replace('_', ' ')}.`, 'success');
    setActiveChallenge('none');
  };

  const score = computeDeterministicScore({
    targetsInspected: inspectedTargetIds.length,
    transmittedCount: transmittedIds.length,
    batterySoc,
    reserveFloorPct: params.batteryReserveFloorPct,
    challengesResolved,
    diagnosisCorrect,
    redesignApplied,
  });

  const handleFinishToReport = (diagOk = diagnosisCorrect) => {
    const finalScore = computeDeterministicScore({
      targetsInspected: inspectedTargetIds.length,
      transmittedCount: transmittedIds.length,
      batterySoc,
      reserveFloorPct: params.batteryReserveFloorPct,
      challengesResolved,
      diagnosisCorrect: diagOk,
      redesignApplied,
    });
    const summary: MissionAttemptSummary = {
      attemptNumber: attempts.length + 1,
      timestamp: new Date().toLocaleTimeString(),
      outcome: activeFailure ? (redesignApplied ? 'Recovered' : 'Failed') : 'Completed',
      distanceM,
      targetsInspected: inspectedTargetIds.length,
      finalBatterySoc: Math.round(batterySoc),
      score: finalScore,
      redesignUsed: params,
    };
    setAttempts(saveAttempt(summary));
    setStage('debrief_report');
  };

  const headingDeg = Math.round((((roverPos.yaw * 180) / Math.PI) % 360 + 360) % 360);

  const objectives = [
    { id: 'deploy', label: '1. Land & deploy on HiRISE terrain', done: stage !== 'briefing' },
    { id: 'explore', label: '2. Drive > 5 m across Victoria Crater region', done: distanceM >= 5 },
    { id: 'inspect', label: '3. Investigate geological target', done: inspectedTargetIds.length > 0 },
    { id: 'navcam', label: '4. Capture Navcam surface image', done: navcamCaptures > 0 },
    { id: 'transmit', label: '5. Transmit science data via UHF', done: transmittedIds.length > 0 },
    { id: 'energy', label: `6. Keep battery >= ${params.batteryReserveFloorPct}%`, done: batterySoc >= params.batteryReserveFloorPct },
  ];

  return (
    <div className="ml-fs-root">
      {/* FULL-SCREEN 3D HIRISE MARS ENVIRONMENT */}
      <div className="ml-fs-canvas">
        <MarsEnvironment3D
          dtm={dtm}
          roverPos={roverPos}
          mastPanYaw={mastPanYaw}
          cameraPreset={cameraPreset}
          selectedTargetId={selectedTargetId}
          inspectedTargetIds={inspectedTargetIds}
          waypoints={waypoints}
          trailPoints={trailPoints}
          dustStormActive={activeChallenge === 'dust_storm'}
          controlsRef={controlsRef}
          onSelectTarget={(id) => {
            setSelectedTargetId(id);
            const t = AUTHORED_TARGETS.find((x) => x.id === id);
            if (t) {
              recordEvent(`Target selected: ${t.name} (${t.recommendedInstrument.toUpperCase()})`, 'info');
              if (mode === 'planning') {
                setWaypoints((w) => [...w, { id: `wp-${Date.now()}`, x: t.x, z: t.z, label: t.name, targetId: t.id }]);
                setQueueStatus('Ready for Review');
              }
            }
          }}
          onTerrainClick={(tx, tz) => {
            if (mode !== 'planning') return;
            setWaypoints((w) => [...w, { id: `wp-${Date.now()}`, x: tx, z: tz, label: `WP (${tx}, ${tz})` }]);
            setQueueStatus('Ready for Review');
            recordEvent(`Added waypoint at (${tx}, ${tz})`, 'info');
          }}
        />
        {cameraPreset === 'first_person' && (
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              transform: 'translate(-50%, -50%)',
              width: 34,
              height: 34,
              border: '1px solid rgba(226, 232, 240, 0.55)',
              borderRadius: 4,
              pointerEvents: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <span style={{ width: 4, height: 4, borderRadius: '50%', background: 'rgba(56, 189, 248, 0.85)' }} />
          </div>
        )}
      </div>

      {/* TOP BAR */}
      <div className="ml-fs-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <strong style={{ fontSize: 13, color: 'var(--ml-cyan)', letterSpacing: '0.06em' }}>
            SPACEFORGE • OPPORTUNITY ROVER
          </strong>
          <span className="ml-badge">{dtm ? `HiRISE ${dtm.datasetId}` : 'Loading DTM...'}</span>
          <span className="ml-badge">Victoria Crater traverse region · not landing site</span>
          <span className="ml-badge ml-badge-warn">Simulated</span>
          <span className="ml-badge">SOL TIME {formatTime(elapsedSec)}</span>
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
          <button type="button" className={`ml-btn ${mode === 'manual' ? 'is-active' : ''}`} onClick={() => setMode('manual')}>
            Manual Drive
          </button>
          <button type="button" className={`ml-btn ${mode === 'planning' ? 'is-active' : ''}`} onClick={() => setMode('planning')}>
            Mission Planning
          </button>
          <button type="button" className="ml-btn" onClick={() => setPaused((p) => !p)}>
            {paused ? 'Resume' : 'Pause'}
          </button>
          <button type="button" className="ml-btn" onClick={() => setMuted((m) => !m)}>
            {muted ? 'Audio: Off' : 'Audio: On'}
          </button>
          <button type="button" className="ml-btn" onClick={() => setShowSystemsModal(true)}>Systems</button>
          <button type="button" className="ml-btn" onClick={() => setShowTrekMapModal(true)}>Mars Trek Map</button>
          <button type="button" className="ml-btn" onClick={() => setShowCaseStudiesModal(true)}>Case Studies</button>
          <button type="button" className="ml-btn is-active" onClick={() => handleFinishToReport()}>Debrief & Report</button>
          <button type="button" className="ml-btn" onClick={onExitMission}>Exit</button>
        </div>
      </div>

      {/* TOP-LEFT: MISSION OBJECTIVES & COMMAND QUEUE */}
      <div className="ml-fs-left">
        <div className="ml-fs-glass">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="ml-label">Mission Objectives ({objectives.filter((o) => o.done).length}/{objectives.length})</span>
            <button type="button" className="ml-btn" style={{ padding: '2px 6px', fontSize: 10 }} onClick={() => setShowLeftHud((v) => !v)}>
              {showLeftHud ? 'Hide' : 'Show'}
            </button>
          </div>
          {showLeftHud && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 5, marginTop: 8 }}>
              {objectives.map((o) => (
                <div key={o.id} style={{ fontSize: 11, color: o.done ? 'var(--ml-green)' : 'var(--ml-muted)' }}>
                  {o.done ? '✓' : '○'} {o.label}
                </div>
              ))}
            </div>
          )}
        </div>

        {showLeftHud && mode === 'planning' && (
          <div className="ml-fs-glass">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="ml-label">Command Queue</span>
              <span className="ml-badge">{queueStatus}</span>
            </div>
            <div style={{ fontSize: 11, color: 'var(--ml-muted)', marginTop: 6 }}>
              Click terrain or a target beacon to add waypoints ({waypoints.length} queued, {plannedDistance.toFixed(1)} m).
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
              <button type="button" className="ml-btn" disabled={waypoints.length === 0} onClick={() => setQueueStatus('Approved')}>Approve</button>
              <button
                type="button"
                className="ml-btn is-active"
                disabled={waypoints.length === 0 || queueStatus === 'Draft'}
                onClick={() => {
                  setQueueStatus('Executing');
                  recordEvent(`Executing ${waypoints.length} planned waypoint(s).`, 'info');
                }}
              >
                Execute
              </button>
              <button type="button" className="ml-btn" onClick={() => { setWaypoints([]); setQueueStatus('Draft'); }}>Clear</button>
            </div>
          </div>
        )}
      </div>

      {/* TOP-RIGHT: ROVER TELEMETRY & CHALLENGES */}
      <div className="ml-fs-right">
        <div className="ml-fs-glass">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="ml-label">Rover Telemetry (Simulated)</span>
            <button type="button" className="ml-btn" style={{ padding: '2px 6px', fontSize: 10 }} onClick={() => setShowRightHud((v) => !v)}>
              {showRightHud ? 'Hide' : 'Show'}
            </button>
          </div>
          {showRightHud && (
            <div style={{ marginTop: 6 }}>
              <div className="ml-kv"><span>Speed</span><strong>{speedMs.toFixed(2)} m/s</strong></div>
              <div className="ml-kv"><span>Heading</span><span>{headingDeg}°</span></div>
              <div className="ml-kv"><span>Position</span><span>({roverPos.x.toFixed(1)}, {roverPos.z.toFixed(1)}) • {elevationM.toFixed(1)}m</span></div>
              <div className="ml-kv"><span>Battery</span><strong style={{ color: batterySoc <= 25 ? 'var(--ml-red)' : 'var(--ml-green)' }}>{Math.round(batterySoc)}%</strong></div>
              <div className="ml-kv"><span>Distance Traveled</span><span>{distanceM.toFixed(1)} m</span></div>
              <div className="ml-kv"><span>Terrain Slope</span><span>{slopeDeg.toFixed(1)}°</span></div>
              <div className="ml-kv" style={{ borderBottom: 'none' }}>
                <span>Signal (UHF)</span>
                <span style={{ color: commsOpen ? 'var(--ml-cyan)' : 'var(--ml-red)' }}>{commsOpen ? 'Good' : 'Blackout'}</span>
              </div>
            </div>
          )}
        </div>

        {showRightHud && (
          <div className="ml-fs-glass">
            <span className="ml-label">Target & Challenge Controls</span>
            <div style={{ fontSize: 12, fontWeight: 600, marginTop: 6 }}>{selectedTarget.name} ({distToTarget.toFixed(1)} m)</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
              <button
                type="button"
                className="ml-btn is-active"
                disabled={!inRange || alreadyInspected}
                style={{ opacity: !inRange || alreadyInspected ? 0.5 : 1 }}
                onClick={handleInspectTarget}
              >
                {alreadyInspected ? 'Inspected' : inRange ? `Run ${selectedTarget.recommendedInstrument.toUpperCase()}` : 'Move < 3.6m'}
              </button>
              {pendingTransmit.length > 0 && (
                <button type="button" className="ml-btn is-active" onClick={handleTransmit}>
                  Transmit ({pendingTransmit.length})
                </button>
              )}
            </div>

            {activeChallenge !== 'none' ? (
              <div style={{ marginTop: 8 }}>
                <div className="ml-badge ml-badge-fail" style={{ marginBottom: 6 }}>ACTIVE: {activeChallenge.toUpperCase()}</div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <button type="button" className="ml-btn is-active" onClick={handleResolveChallenge}>Resolve</button>
                  <button type="button" className="ml-btn" onClick={() => triggerFailure(activeChallenge, batterySoc)}>Diagnosis Lab</button>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 8 }}>
                <button type="button" className="ml-btn" onClick={() => { setActiveChallenge('dust_storm'); recordEvent('Dust Storm: Solar irradiance dropped to 35%.', 'warn'); }}>Dust Storm</button>
                <button type="button" className="ml-btn" onClick={() => { setCommsOpen(false); setActiveChallenge('comms_blackout'); recordEvent('Comms Blackout: UHF relay interrupted.', 'warn'); }}>Comms Loss</button>
                <button type="button" className="ml-btn" onClick={() => triggerFailure('low_energy', batterySoc)}>Failure Lab</button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* BOTTOM BAR: MINIMAP + CAMERA/MOVEMENT/WHEELS + NAVCAM */}
      <div className="ml-fs-bottom">
        <CircularMinimap
          roverPos={roverPos}
          trailPoints={trailPoints}
          waypoints={waypoints}
          selectedTargetId={selectedTargetId}
          inspectedTargetIds={inspectedTargetIds}
          distanceToTarget={distToTarget}
        />

        <div className="ml-fs-glass" style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
          {/* Camera Modes */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            <span className="ml-label">Camera Mode</span>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
              {(
                [
                  ['first_person', 'First Person'],
                  ['third_person', 'Third Person'],
                  ['top_down', 'Top Down'],
                  ['closeup', 'Close-Up'],
                ] as [CameraPreset, string][]
              ).map(([id, lbl]) => (
                <button
                  key={id}
                  type="button"
                  className={`ml-btn ${cameraPreset === id ? 'is-active' : ''}`}
                  style={{ padding: '5px 8px', fontSize: 11 }}
                  onClick={() => setCameraPreset(id)}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          {/* WASD & Touch Drive Controls */}
          <div className="ml-mc-pad">
            <div />
            <button
              type="button"
              className="ml-btn"
              onMouseDown={() => setDriveInput({ throttle: 1, steer: 0 })}
              onMouseUp={() => setDriveInput({ throttle: 0, steer: 0 })}
              onMouseLeave={() => setDriveInput({ throttle: 0, steer: 0 })}
              onTouchStart={() => setDriveInput({ throttle: 1, steer: 0 })}
              onTouchEnd={() => setDriveInput({ throttle: 0, steer: 0 })}
            >
              W
            </button>
            <div />
            <button
              type="button"
              className="ml-btn"
              onMouseDown={() => setDriveInput({ throttle: 0.6, steer: 1 })}
              onMouseUp={() => setDriveInput({ throttle: 0, steer: 0 })}
              onTouchStart={() => setDriveInput({ throttle: 0.6, steer: 1 })}
              onTouchEnd={() => setDriveInput({ throttle: 0, steer: 0 })}
            >
              A
            </button>
            <button type="button" className="ml-btn is-active" onClick={() => setDriveInput({ throttle: 0, steer: 0 })}>
              STOP
            </button>
            <button
              type="button"
              className="ml-btn"
              onMouseDown={() => setDriveInput({ throttle: 0.6, steer: -1 })}
              onMouseUp={() => setDriveInput({ throttle: 0, steer: 0 })}
              onTouchStart={() => setDriveInput({ throttle: 0.6, steer: -1 })}
              onTouchEnd={() => setDriveInput({ throttle: 0, steer: 0 })}
            >
              D
            </button>
            <div />
            <button
              type="button"
              className="ml-btn"
              onMouseDown={() => setDriveInput({ throttle: -1, steer: 0 })}
              onMouseUp={() => setDriveInput({ throttle: 0, steer: 0 })}
              onMouseLeave={() => setDriveInput({ throttle: 0, steer: 0 })}
              onTouchStart={() => setDriveInput({ throttle: -1, steer: 0 })}
              onTouchEnd={() => setDriveInput({ throttle: 0, steer: 0 })}
            >
              S
            </button>
            <div />
          </div>

          <WheelStatusWidget status={wheelStatus} slopeDeg={slopeDeg} />

          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 110 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--ml-muted)' }}>
              <span>Drive Power</span>
              <span>{Math.round(params.maxDrivePowerScale * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={1.0}
              step={0.05}
              value={params.maxDrivePowerScale}
              onChange={(e) => setParams((p) => ({ ...p, maxDrivePowerScale: Number(e.target.value) }))}
            />
          </div>
        </div>

        <NavcamPreviewWidget
          capturedCount={navcamCaptures}
          headingDeg={headingDeg}
          onCapture={handleCaptureNavcam}
        />
      </div>

      {/* MODALS & OVERLAYS */}
      {stage === 'briefing' && (
        <MissionBriefingOverlay
          solarIrradiance={params.solarIrradiance}
          batterySoc={batterySoc}
          onDeploy={() => setStage('simulation')}
          onExit={onExitMission}
        />
      )}

      {showSystemsModal && (
        <EngineeringInspectionModal
          batterySoc={batterySoc}
          solarIrradiance={params.solarIrradiance}
          commsOpen={commsOpen}
          onClose={() => setShowSystemsModal(false)}
        />
      )}

      {showCaseStudiesModal && <CaseStudiesModal onClose={() => setShowCaseStudiesModal(false)} />}

      {showTrekMapModal && (
        <MarsTrekMapModal
          roverX={roverPos.x}
          roverZ={roverPos.z}
          onClose={() => setShowTrekMapModal(false)}
        />
      )}

      {stage === 'failure_recovery' && activeFailure && (
        <FailureRecoveryModal
          failure={activeFailure}
          currentParams={params}
          onRetryWithRedesign={(nextParams, diagOk) => {
            setParams(nextParams);
            setDiagnosisCorrect(diagOk);
            setRedesignApplied(true);
            setBatterySoc(Math.max(60, initialBatterySoc));
            setRoverPos({ x: 0, z: 0, yaw: 0.25 });
            setActiveChallenge('none');
            setActiveFailure(null);
            setStage('simulation');
            recordEvent(`Mission retried with redesigned parameters (Drive ${Math.round(nextParams.maxDrivePowerScale * 100)}%, Solar ${nextParams.solarIrradiance} W/m²).`, 'success');
          }}
          onFinishToReport={(diagOk) => handleFinishToReport(diagOk)}
        />
      )}

      {stage === 'debrief_report' && (
        <MissionReportModal
          distanceM={distanceM}
          targetsInspected={inspectedTargetIds.length}
          batterySoc={batterySoc}
          score={score}
          events={events}
          replayFrames={replayFrames}
          attempts={attempts}
          onRetryFresh={() => {
            setRoverPos({ x: 0, z: 0, yaw: 0.25 });
            setBatterySoc(initialBatterySoc);
            setDistanceM(0);
            setElapsedSec(0);
            setInspectedTargetIds([]);
            setTransmittedIds([]);
            setWaypoints([]);
            setTrailPoints([[0, 0]]);
            setNavcamCaptures(0);
            setActiveChallenge('none');
            setActiveFailure(null);
            setStage('simulation');
          }}
          onExit={onExitMission}
        />
      )}
    </div>
  );
};
