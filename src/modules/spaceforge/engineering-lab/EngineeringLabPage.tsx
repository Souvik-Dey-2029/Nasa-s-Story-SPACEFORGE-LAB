import React, { useMemo, useState } from 'react';
import {
  compareRoverConfigs,
  DEFAULT_ROVER_CONFIG,
  generateMentorExplanation,
  getDayLengthHours,
  type ExperimentRecord,
  type RoverConfig,
} from '../../../../packages/spaceforge-core/src/index';
import { SocChart } from '../components/SocChart';

interface EngineeringLabPageProps {
  onSaveExperiment: (record: ExperimentRecord) => void;
  initialConfig?: RoverConfig;
}

export const EngineeringLabPage: React.FC<EngineeringLabPageProps> = ({
  onSaveExperiment,
  initialConfig,
}) => {
  const [baseline] = useState<RoverConfig>(() => initialConfig ?? DEFAULT_ROVER_CONFIG);
  const [config, setConfig] = useState<RoverConfig>(() => initialConfig ?? DEFAULT_ROVER_CONFIG);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [hasRun, setHasRun] = useState(true);
  const [expTitle, setExpTitle] = useState('');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const dayLength = getDayLengthHours(config);
  const comparison = useMemo(() => compareRoverConfigs(baseline, config), [baseline, config]);
  const result = comparison.modified;

  const guidance = useMemo(
    () =>
      generateMentorExplanation({
        module: 'engineering-lab',
        config,
        result,
      }),
    [config, result]
  );

  const updateField = <K extends keyof RoverConfig>(key: K, value: RoverConfig[K]) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
    setSavedNotice(null);
  };

  const handleApplyImprovement = () => {
    setConfig((prev) => ({
      ...prev,
      solarPanelRatedW: Math.round(prev.solarPanelRatedW * 1.25),
      driveHoursPerDay: Math.max(1.0, Number((prev.driveHoursPerDay * 0.85).toFixed(1))),
    }));
    setHasRun(true);
  };

  const handleSave = () => {
    const title = expTitle.trim() || `${config.name} (${config.environment === 'earth' ? 'Earth' : 'Mars'})`;
    const record: ExperimentRecord = {
      id: `exp-${Date.now()}`,
      title,
      module: 'engineering-lab',
      createdAt: new Date().toISOString(),
      config,
      result,
      notes: guidance.summary,
    };
    onSaveExperiment(record);
    setExpTitle('');
    setSavedNotice(`Saved "${title}" to My Work.`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <span className="sf-eyebrow">Deterministic Power &amp; Energy Workbench</span>
          <h1 className="sf-h2" style={{ marginTop: 4 }}>Rover Engineering Workshop</h1>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <button
            type="button"
            className="sf-btn sf-btn-secondary sf-btn-sm"
            onClick={() => setConfig(baseline)}
          >
            Restore Baseline
          </button>
          <button
            type="button"
            className="sf-btn sf-btn-primary sf-btn-sm"
            onClick={() => setHasRun(true)}
          >
            Run Simulation
          </button>
        </div>
      </div>

      <div className="sf-workbench">
        {/* Left: Configuration Controls */}
        <section className="sf-surface" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div>
            <span className="sf-eyebrow">1. Configure Systems</span>
            <div style={{ marginTop: 10 }}>
              <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 4 }}>
                Configuration Name
              </label>
              <input
                type="text"
                className="sf-input"
                value={config.name}
                onChange={(e) => updateField('name', e.target.value)}
              />
            </div>
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 6 }}>
              Mission Environment (Day / Sol Length)
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <button
                type="button"
                className={`sf-btn sf-btn-sm ${config.environment !== 'earth' ? 'sf-btn-primary' : 'sf-btn-secondary'}`}
                onClick={() => updateField('environment', 'mars')}
              >
                Mars Sol (24.66 h)
              </button>
              <button
                type="button"
                className={`sf-btn sf-btn-sm ${config.environment === 'earth' ? 'sf-btn-primary' : 'sf-btn-secondary'}`}
                onClick={() => updateField('environment', 'earth')}
              >
                Earth Day (24.00 h)
              </button>
            </div>
          </div>

          {/* Main Controls */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600 }}>
                <span>Solar Panel Rated Output</span>
                <span className="sf-mono">{config.solarPanelRatedW} W</span>
              </div>
              <input
                type="range"
                className="sf-range"
                min={40}
                max={400}
                step={5}
                value={config.solarPanelRatedW}
                onChange={(e) => updateField('solarPanelRatedW', Number(e.target.value))}
              />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600 }}>
                <span>Effective Sunlight</span>
                <span className="sf-mono">{config.effectiveSunlightHours} hrs</span>
              </div>
              <input
                type="range"
                className="sf-range"
                min={1}
                max={14}
                step={0.1}
                value={config.effectiveSunlightHours}
                onChange={(e) => updateField('effectiveSunlightHours', Number(e.target.value))}
              />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600 }}>
                <span>Drive Operating Hours</span>
                <span className="sf-mono">{config.driveHoursPerDay} hrs/{config.environment === 'earth' ? 'day' : 'sol'}</span>
              </div>
              <input
                type="range"
                className="sf-range"
                min={0}
                max={Math.floor(dayLength)}
                step={0.5}
                value={config.driveHoursPerDay}
                onChange={(e) => updateField('driveHoursPerDay', Number(e.target.value))}
              />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 600 }}>
                <span>Mission Duration</span>
                <span className="sf-mono">{config.missionDurationDays} {config.environment === 'earth' ? 'days' : 'sols'}</span>
              </div>
              <input
                type="range"
                className="sf-range"
                min={3}
                max={60}
                step={1}
                value={config.missionDurationDays}
                onChange={(e) => updateField('missionDurationDays', Number(e.target.value))}
              />
            </div>
          </div>

          <button
            type="button"
            className="sf-btn sf-btn-ghost sf-btn-sm"
            onClick={() => setShowAdvanced((s) => !s)}
          >
            {showAdvanced ? 'Hide Advanced Parameters ▲' : 'Show Advanced Parameters ▼'}
          </button>

          {showAdvanced && (
            <div className="sf-surface-soft" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Battery Capacity (Wh)</label>
                  <input
                    type="number"
                    className="sf-input"
                    min={100}
                    max={5000}
                    value={config.batteryCapacityWh}
                    onChange={(e) => updateField('batteryCapacityWh', Math.max(100, Number(e.target.value)))}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Env. Derating (0.1–1.0)</label>
                  <input
                    type="number"
                    className="sf-input"
                    min={0.1}
                    max={1}
                    step={0.05}
                    value={config.environmentalFactor}
                    onChange={(e) => updateField('environmentalFactor', Number(e.target.value))}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Science Power (W)</label>
                  <input
                    type="number"
                    className="sf-input"
                    min={0}
                    max={300}
                    value={config.sciencePowerW}
                    onChange={(e) => updateField('sciencePowerW', Number(e.target.value))}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 600 }}>Min Reserve (%)</label>
                  <input
                    type="number"
                    className="sf-input"
                    min={5}
                    max={50}
                    value={config.minReservePct}
                    onChange={(e) => updateField('minReservePct', Number(e.target.value))}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Save Experiment */}
          <div style={{ paddingTop: 14, borderTop: '1px solid var(--sf-border)', display: 'flex', flexDirection: 'column', gap: 8 }}>
            <input
              type="text"
              className="sf-input"
              placeholder="Experiment title (optional)..."
              value={expTitle}
              onChange={(e) => setExpTitle(e.target.value)}
            />
            <button type="button" className="sf-btn sf-btn-primary" onClick={handleSave}>
              Save Experiment to My Work
            </button>
            {savedNotice && (
              <div className="sf-mono" style={{ fontSize: 12, color: 'var(--sf-success)' }}>
                {savedNotice}
              </div>
            )}
          </div>
        </section>

        {/* Right: Results, Chart, Baseline Comparison, Engineering Guidance */}
        <section style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {hasRun && (
            <>
              {/* Mission Result Banner */}
              <div className="sf-surface" style={{ padding: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <span className="sf-eyebrow">2. Mission Result</span>
                  <h2 className="sf-h3" style={{ marginTop: 4 }}>
                    {result.viable
                      ? 'Mission Energy Budget Viable'
                      : 'Mission Energy Reserve Violated / Depleted'}
                  </h2>
                </div>
                <span className={`sf-badge ${result.viable ? 'sf-badge-success' : 'sf-badge-danger'}`}>
                  {result.viable ? 'HEALTHY OPERATION' : 'DEFICIT / RESERVE BREACH'}
                </span>
              </div>

              {/* KPI Row */}
              <div className="sf-kpi-row">
                <div className="sf-kpi-card">
                  <div className="sf-kpi-label">Solar Generation</div>
                  <div className="sf-kpi-value">{result.dailyGenerationWh} Wh</div>
                  <div className="sf-mono" style={{ fontSize: 11, color: 'var(--sf-ink-muted)' }}>
                    Δ {comparison.deltaDailyGenWh >= 0 ? '+' : ''}{comparison.deltaDailyGenWh} Wh vs baseline
                  </div>
                </div>
                <div className="sf-kpi-card">
                  <div className="sf-kpi-label">Energy Consumption</div>
                  <div className="sf-kpi-value">{result.dailyConsumptionWh} Wh</div>
                  <div className="sf-mono" style={{ fontSize: 11, color: 'var(--sf-ink-muted)' }}>
                    Δ {comparison.deltaDailyConsWh >= 0 ? '+' : ''}{comparison.deltaDailyConsWh} Wh vs baseline
                  </div>
                </div>
                <div className="sf-kpi-card">
                  <div className="sf-kpi-label">Net Daily Balance</div>
                  <div
                    className="sf-kpi-value"
                    style={{ color: result.netDailyEnergyWh >= 0 ? 'var(--sf-success)' : 'var(--sf-danger)' }}
                  >
                    {result.netDailyEnergyWh >= 0 ? '+' : ''}{result.netDailyEnergyWh} Wh
                  </div>
                  <div className="sf-mono" style={{ fontSize: 11, color: 'var(--sf-ink-muted)' }}>
                    Margin: {result.energyMarginPct}%
                  </div>
                </div>
                <div className="sf-kpi-card">
                  <div className="sf-kpi-label">Endurance / Final SOC</div>
                  <div className="sf-kpi-value">{result.estimatedEnduranceDays}d · {result.finalSocPct}%</div>
                  <div className="sf-mono" style={{ fontSize: 11, color: 'var(--sf-ink-muted)' }}>
                    Min SOC: {result.minSocPct}%
                  </div>
                </div>
              </div>

              {/* Battery Timeline */}
              <div className="sf-surface" style={{ padding: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <div>
                    <span className="sf-eyebrow">3. Daily Energy-Budget Model</span>
                    <h3 className="sf-h3" style={{ marginTop: 2 }}>Battery State of Charge (SOC %)</h3>
                  </div>
                  <span className="sf-mono" style={{ fontSize: 11, color: 'var(--sf-ink-muted)' }}>
                    Reserve threshold: {config.minReservePct}%
                  </span>
                </div>
                <SocChart timeline={result.timeline} minReservePct={config.minReservePct} />
              </div>

              {/* Engineering Guidance */}
              <div className="sf-surface" style={{ padding: 22, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <span className="sf-eyebrow">4. Simulation Analysis</span>
                    <h3 className="sf-h3" style={{ marginTop: 2 }}>Why This Happened</h3>
                  </div>
                  {!result.viable && (
                    <button
                      type="button"
                      className="sf-btn sf-btn-primary sf-btn-sm"
                      onClick={handleApplyImprovement}
                    >
                      Apply +25% Solar &amp; -15% Drive
                    </button>
                  )}
                </div>
                <p style={{ margin: 0, fontSize: 14, color: 'var(--sf-ink)' }}>{guidance.summary}</p>
                {guidance.recommendations.length > 0 && (
                  <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: 'var(--sf-ink-muted)' }}>
                    {guidance.recommendations.map((rec: string, i: number) => (
                      <li key={i}>{rec}</li>
                    ))}
                  </ul>
                )}
                <div className="sf-mono" style={{ fontSize: 11, color: 'var(--sf-ink-muted)' }}>
                  Model: E_gen = P_rated × H_sun × F_env | E_cons = Σ(P_i × t_i) | Day = {dayLength} h
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
};
