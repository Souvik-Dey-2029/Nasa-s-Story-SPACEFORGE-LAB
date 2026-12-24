import React, { useMemo, useState } from 'react';
import {
  runEnergyParameterSweep,
  runEnergySensitivityAnalysis,
  runEnergySimulation,
  runMonteCarloEnergy,
  runOrbitalSimulation,
  runPropulsionSimulation,
  runThermalSimulation,
  validateSpacecraftDesign,
  type EnergySimInput,
} from '../engine/simulationEngine';
import type { SpacecraftEngineeringProfile } from '../data/spacecraftEngineeringProfiles';
import type { PlaygroundMode } from '../../layouts/SpaceforgeLayout';

interface SimulationLabPanelProps {
  profile: SpacecraftEngineeringProfile;
  mode: PlaygroundMode;
  energyInput: EnergySimInput;
  onChangeEnergyInput: (next: EnergySimInput) => void;
  orbitBody: 'earth' | 'moon' | 'mars';
  orbitAltKm: number;
  orbitEccentricity: number;
  orbitDeltaVMS: number;
}

export const SimulationLabPanel: React.FC<SimulationLabPanelProps> = ({
  profile,
  mode,
  energyInput,
  onChangeEnergyInput,
  orbitBody,
  orbitAltKm,
  orbitEccentricity,
  orbitDeltaVMS,
}) => {
  const [complexity, setComplexity] = useState<'beginner' | 'engineer'>('beginner');
  const [activeAdvancedTab, setActiveAdvancedTab] = useState<'none' | 'sweep' | 'sensitivity' | 'montecarlo'>('none');

  const energyResult = useMemo(() => runEnergySimulation(energyInput), [energyInput]);
  const orbitalResult = useMemo(
    () =>
      runOrbitalSimulation({
        centralBody: orbitBody,
        altitudeKm: orbitAltKm,
        inclinationDeg: 28.5,
        eccentricity: orbitEccentricity,
        spacecraftMassKg: profile.approxMassKg,
        manoeuvreDeltaVMS: orbitDeltaVMS,
      }),
    [orbitBody, orbitAltKm, orbitEccentricity, profile.approxMassKg, orbitDeltaVMS]
  );

  const thermalResult = useMemo(
    () =>
      runThermalSimulation({
        ambientTempC: orbitBody === 'mars' ? -60 : orbitBody === 'moon' ? -110 : -10,
        internalPowerDissipationW: energyInput.electronicsPowerW + energyInput.commsPowerW,
        heaterPowerW: 25,
        minOperatingTempC: profile.thermalLimitsC.min,
        maxOperatingTempC: profile.thermalLimitsC.max,
      }),
    [orbitBody, energyInput.electronicsPowerW, energyInput.commsPowerW, profile.thermalLimitsC]
  );

  const propulsionResult = useMemo(() => {
    if (!profile.defaultPropulsionInput) return null;
    return runPropulsionSimulation(profile.defaultPropulsionInput);
  }, [profile.defaultPropulsionInput]);

  const designValidation = useMemo(
    () =>
      validateSpacecraftDesign({
        totalMassKg: profile.approxMassKg,
        maxAllowableMassKg: profile.approxMassKg * 1.15,
        payloadMassKg: profile.defaultPropulsionInput?.payloadMassKg ?? profile.approxMassKg * 0.12,
        maxPayloadMassKg: profile.approxMassKg * 0.25,
        availablePowerW: energyResult.instantaneousPowerW,
        requiredPowerW: energyInput.electronicsPowerW + energyInput.commsPowerW + energyInput.sciencePowerW,
        dailyGeneratedWh: energyResult.dailyGeneratedWh,
        dailyConsumedWh: energyResult.dailyConsumedWh,
        propulsionEnabled: profile.hasPropulsion,
        deltaVMS: propulsionResult?.deltaVMS,
        requiredDeltaVMS: profile.hasPropulsion ? 1200 : undefined,
      }),
    [profile, energyResult, energyInput, propulsionResult]
  );

  const sweepPoints = useMemo(() => {
    if (activeAdvancedTab !== 'sweep') return [];
    const minCap = Math.max(100, Math.round(energyInput.batteryCapacityWh * 0.5));
    const maxCap = Math.round(energyInput.batteryCapacityWh * 1.8);
    return runEnergyParameterSweep(energyInput, 'batteryCapacityWh', minCap, maxCap, 6);
  }, [activeAdvancedTab, energyInput]);

  const sensitivityItems = useMemo(() => {
    if (activeAdvancedTab !== 'sensitivity') return [];
    return runEnergySensitivityAnalysis(energyInput);
  }, [activeAdvancedTab, energyInput]);

  const monteCarlo = useMemo(() => {
    if (activeAdvancedTab !== 'montecarlo') return null;
    return runMonteCarloEnergy(energyInput, 50, 42);
  }, [activeAdvancedTab, energyInput]);

  return (
    <div
      style={{
        marginTop: 16,
        padding: 14,
        borderRadius: 10,
        background: '#202B35',
        border: '1px solid rgba(113, 137, 154, 0.28)',
        color: '#F0EDE5',
      }}
    >
      {/* Header + Progressive Complexity Toggle */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <div>
          <div style={{ fontSize: 10, fontFamily: 'var(--sf-font-mono)', color: '#D4774E', letterSpacing: '0.08em' }}>
            PHYSICS ENGINE v2.0 · {profile.powerArchitecture.toUpperCase()}
          </div>
          <div style={{ fontSize: 12, color: '#A8B2B8', marginTop: 2 }}>
            {profile.mission} · {profile.destination}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 4, background: '#111820', padding: 3, borderRadius: 6 }}>
          {(['beginner', 'engineer'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setComplexity(lvl)}
              style={{
                padding: '4px 10px',
                fontSize: 11,
                fontFamily: 'var(--sf-font-mono)',
                borderRadius: 4,
                border: 'none',
                cursor: 'pointer',
                background: complexity === lvl ? '#D4774E' : 'transparent',
                color: complexity === lvl ? '#111820' : '#A8B2B8',
                fontWeight: complexity === lvl ? 700 : 400,
              }}
            >
              {lvl.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* GLB Limitation / Component Mapping Note */}
      <div
        style={{
          marginTop: 10,
          padding: '8px 10px',
          borderRadius: 6,
          background: '#111820',
          fontSize: 11,
          color: '#A8B2B8',
          borderLeft: '3px solid #71899A',
        }}
      >
        <strong style={{ color: '#F0EDE5' }}>3D Asset Note:</strong> {profile.glbLimitationNote}
      </div>

      {/* Engineer Mode: Detailed Physics Readout */}
      {complexity === 'engineer' && (
        <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 8 }}>
          <div style={{ background: '#111820', padding: 8, borderRadius: 6 }}>
            <div style={{ fontSize: 10, color: '#A8B2B8' }}>INSTANT POWER</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#E5B96B' }}>{energyResult.instantaneousPowerW} W</div>
          </div>
          <div style={{ background: '#111820', padding: 8, borderRadius: 6 }}>
            <div style={{ fontSize: 10, color: '#A8B2B8' }}>ENERGY MARGIN</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: energyResult.energyMarginPct >= 0 ? '#39C8C0' : '#EF4444' }}>
              {energyResult.energyMarginPct > 0 ? '+' : ''}
              {energyResult.energyMarginPct}%
            </div>
          </div>
          <div style={{ background: '#111820', padding: 8, borderRadius: 6 }}>
            <div style={{ fontSize: 10, color: '#A8B2B8' }}>THERMAL EST.</div>
            <div style={{ fontSize: 14, fontWeight: 700, color: thermalResult.status === 'NOMINAL' ? '#39C8C0' : '#EF4444' }}>
              {thermalResult.estimatedComponentTempC}°C ({thermalResult.status})
            </div>
          </div>
          <div style={{ background: '#111820', padding: 8, borderRadius: 6 }}>
            <div style={{ fontSize: 10, color: '#A8B2B8' }}>DESIGN STATUS</div>
            <div style={{ fontSize: 12, fontWeight: 700, color: designValidation.status === 'Feasible' ? '#39C8C0' : '#E5B96B' }}>
              {designValidation.status}
            </div>
          </div>
        </div>
      )}

      {/* Engineer Mode: Dust & Efficiency Controls for Solar Craft */}
      {complexity === 'engineer' && profile.hasSolarArrays && (
        <div style={{ marginTop: 10, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <label style={{ fontSize: 11, color: '#A8B2B8' }}>
            Dust Accumulation ({Math.round(energyInput.dustAccumulation * 100)}%)
            <input
              type="range"
              min={0}
              max={0.85}
              step={0.05}
              value={energyInput.dustAccumulation}
              onChange={(e) => onChangeEnergyInput({ ...energyInput, dustAccumulation: Number(e.target.value) })}
              style={{ width: '100%', accentColor: '#D4774E' }}
            />
          </label>
          <label style={{ fontSize: 11, color: '#A8B2B8' }}>
            Array Orientation ({Math.round(energyInput.orientationFactor * 100)}%)
            <input
              type="range"
              min={0.3}
              max={1}
              step={0.05}
              value={energyInput.orientationFactor}
              onChange={(e) => onChangeEnergyInput({ ...energyInput, orientationFactor: Number(e.target.value) })}
              style={{ width: '100%', accentColor: '#E5B96B' }}
            />
          </label>
        </div>
      )}

      {/* Explanation Panel */}
      <div style={{ marginTop: 12, padding: 10, borderRadius: 6, background: '#111820', fontSize: 11, lineHeight: 1.5 }}>
        <div style={{ fontWeight: 700, color: '#E5B96B', marginBottom: 4 }}>CAUSE &amp; EFFECT EXPLANATION</div>
        {mode === 'orbit' ? (
          <div style={{ color: '#A8B2B8' }}>
            <strong style={{ color: '#F0EDE5' }}>Governing Equation:</strong> v = √(μ/r), T = 2π√(r³/μ). At {orbitAltKm} km around{' '}
            {orbitBody.toUpperCase()}, circular velocity is <strong style={{ color: '#F0EDE5' }}>{orbitalResult.circularVelocityKmS} km/s</strong> and
            period is <strong style={{ color: '#F0EDE5' }}>{orbitalResult.orbitalPeriodMin} min</strong> ({orbitalResult.classification}).
          </div>
        ) : (
          <div style={{ color: '#A8B2B8' }}>
            <strong style={{ color: '#F0EDE5' }}>Governing Equation:</strong> P_gen = P_rated × Illum × Orient × η × (1 - Dust). Current net
            energy is <strong style={{ color: '#F0EDE5' }}>{energyResult.netDailyEnergyWh} Wh/day</strong>, yielding{' '}
            <strong style={{ color: '#F0EDE5' }}>{energyResult.finalSocPct}%</strong> final SOC.
          </div>
        )}
      </div>

      {/* Advanced Experimentation (Engineer Mode) */}
      {complexity === 'engineer' && (
        <div style={{ marginTop: 12 }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {(
              [
                { id: 'sweep', label: 'Parameter Sweep' },
                { id: 'sensitivity', label: 'Sensitivity Analysis' },
                { id: 'montecarlo', label: 'Monte Carlo (50x)' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveAdvancedTab(activeAdvancedTab === tab.id ? 'none' : tab.id)}
                style={{
                  padding: '4px 8px',
                  fontSize: 10,
                  fontFamily: 'var(--sf-font-mono)',
                  borderRadius: 4,
                  border: '1px solid rgba(113,137,154,0.4)',
                  background: activeAdvancedTab === tab.id ? '#293744' : '#111820',
                  color: activeAdvancedTab === tab.id ? '#E5B96B' : '#A8B2B8',
                  cursor: 'pointer',
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeAdvancedTab === 'sweep' && (
            <div style={{ marginTop: 8, padding: 8, background: '#111820', borderRadius: 6, fontSize: 11 }}>
              <div style={{ color: '#E5B96B', fontWeight: 700, marginBottom: 4 }}>Battery Capacity Sweep (Wh → Final SOC %)</div>
              {sweepPoints.map((pt) => (
                <div key={pt.paramValue} style={{ display: 'flex', justifyContent: 'space-between', color: '#A8B2B8' }}>
                  <span>{pt.paramValue} Wh</span>
                  <span style={{ color: pt.viable ? '#39C8C0' : '#EF4444' }}>{pt.finalSocPct}% SOC</span>
                </div>
              ))}
            </div>
          )}

          {activeAdvancedTab === 'sensitivity' && (
            <div style={{ marginTop: 8, padding: 8, background: '#111820', borderRadius: 6, fontSize: 11 }}>
              <div style={{ color: '#E5B96B', fontWeight: 700, marginBottom: 4 }}>Ranked Sensitivity (±20% Perturbation)</div>
              {sensitivityItems.map((item) => (
                <div key={item.parameter} style={{ display: 'flex', justifyContent: 'space-between', color: '#A8B2B8' }}>
                  <span>{item.label}</span>
                  <span style={{ color: '#F0EDE5' }}>Δ {item.impactOnSocPct}% SOC</span>
                </div>
              ))}
            </div>
          )}

          {activeAdvancedTab === 'montecarlo' && monteCarlo && (
            <div style={{ marginTop: 8, padding: 8, background: '#111820', borderRadius: 6, fontSize: 11 }}>
              <div style={{ color: '#E5B96B', fontWeight: 700, marginBottom: 4 }}>
                Probabilistic Monte Carlo ({monteCarlo.trials} trials, ±15% illum / ±10% dust)
              </div>
              <div style={{ color: '#A8B2B8' }}>
                Best: <strong style={{ color: '#39C8C0' }}>{monteCarlo.bestCaseSocPct}%</strong> · Median:{' '}
                <strong style={{ color: '#F0EDE5' }}>{monteCarlo.medianSocPct}%</strong> · Worst:{' '}
                <strong style={{ color: '#EF4444' }}>{monteCarlo.worstCaseSocPct}%</strong> · Viable:{' '}
                <strong style={{ color: '#E5B96B' }}>{monteCarlo.viableProbabilityPct}%</strong>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
