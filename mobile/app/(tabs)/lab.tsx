import { useCallback, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import Slider from '@react-native-community/slider';
import { useFocusEffect } from 'expo-router';
import {
  DEFAULT_ROVER_CONFIG,
  RESCUE_SCENARIOS,
  simulateRoverPower,
  type RoverConfig,
  type RoverSimulationResult,
} from '../../../packages/spaceforge-core/src/index';
import { ModelViewer3D } from '../../components/ModelViewer3D';
import { HARDWARE_CATALOG } from '../../constants/hardwareCatalog';
import { SpaceforgeTheme } from '../../constants/theme';
import {
  deleteExperiment,
  listExperiments,
  saveExperiment,
  type SavedExperiment,
} from '../../services/storage/experimentsDb';

type PlaygroundMode = 'ENERGY' | 'RESCUE' | 'ORBIT' | 'DESIGN' | 'SAVED';
const MODES: PlaygroundMode[] = ['ENERGY', 'RESCUE', 'ORBIT', 'DESIGN', 'SAVED'];

const PLAYGROUND_MODELS = HARDWARE_CATALOG.filter((h) => Boolean(h.modelFile));

const CHASSIS_OPTS = [
  { label: 'Lightweight', mass: 85, power: 15 },
  { label: 'Standard MER', mass: 120, power: 20 },
  { label: 'Heavy Science', mass: 175, power: 30 },
];
const SOLAR_OPTS = [
  { label: 'Standard 110W', watts: 110, mass: 18 },
  { label: 'High-Eff 140W', watts: 140, mass: 22 },
  { label: 'Dual Wing 190W', watts: 190, mass: 30 },
];
const BATTERY_OPTS = [
  { label: '700 Wh Li-ion', wh: 700, mass: 14 },
  { label: '900 Wh Li-ion', wh: 900, mass: 18 },
  { label: '1200 Wh Hi-Cap', wh: 1200, mass: 24 },
];

export default function EngineeringPlaygroundScreen() {
  const [mode, setMode] = useState<PlaygroundMode>('ENERGY');
  const [selectedId, setSelectedId] = useState<string>(PLAYGROUND_MODELS[0]?.id ?? 'opportunity');
  const selectedHardware =
    PLAYGROUND_MODELS.find((h) => h.id === selectedId) ?? PLAYGROUND_MODELS[0];

  // ENERGY mode state
  const [config, setConfig] = useState<RoverConfig>(DEFAULT_ROVER_CONFIG);
  const [energyResult, setEnergyResult] = useState<RoverSimulationResult | null>(null);
  const [expName, setExpName] = useState('Rover Energy Test');

  // RESCUE mode state
  const [rescueIdx, setRescueIdx] = useState(0);
  const rescueScenario = RESCUE_SCENARIOS[rescueIdx] ?? RESCUE_SCENARIOS[0];
  const [rescueDriveHrs, setRescueDriveHrs] = useState(2);
  const [rescueScienceHrs, setRescueScienceHrs] = useState(3);
  const [rescueResult, setRescueResult] = useState<RoverSimulationResult | null>(null);

  // ORBIT mode state
  const [planet, setPlanet] = useState<'Earth' | 'Mars'>('Mars');
  const [altitudeKm, setAltitudeKm] = useState(400);

  // DESIGN mode state
  const [chassisIdx, setChassisIdx] = useState(0);
  const [solarIdx, setSolarIdx] = useState(1);
  const [batteryIdx, setBatteryIdx] = useState(1);

  // SAVED mode state
  const [savedItems, setSavedItems] = useState<SavedExperiment[]>([]);

  const loadSaved = useCallback(() => {
    listExperiments().then(setSavedItems);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadSaved();
    }, [loadSaved])
  );

  const orbitMetrics = useMemo(() => {
    const mu = planet === 'Earth' ? 398600.4418 : 42828.37; // km^3/s^2
    const radius = (planet === 'Earth' ? 6371 : 3389.5) + altitudeKm;
    const velocityKmS = Math.sqrt(mu / radius);
    const periodSec = 2 * Math.PI * Math.sqrt(Math.pow(radius, 3) / mu);
    const periodHr = periodSec / 3600;
    const revsPerDay = 24 / periodHr;
    return { velocityKmS, periodHr, revsPerDay };
  }, [planet, altitudeKm]);

  const designMetrics = useMemo(() => {
    const c = CHASSIS_OPTS[chassisIdx];
    const s = SOLAR_OPTS[solarIdx];
    const b = BATTERY_OPTS[batteryIdx];
    return {
      totalMass: c.mass + s.mass + b.mass + 42,
      peakPower: s.watts,
      batteryWh: b.wh,
      compatible: s.watts >= c.power * 3,
    };
  }, [chassisIdx, solarIdx, batteryIdx]);

  const handleRunEnergy = () => {
    const sim = simulateRoverPower({
      ...config,
      name: selectedHardware?.name ?? config.name,
    });
    setEnergyResult(sim);
  };

  const handleSaveEnergy = async () => {
    const sim = energyResult ?? simulateRoverPower(config);
    const now = new Date().toISOString();
    await saveExperiment({
      id: `exp-${Date.now()}`,
      name: expName.trim() || 'Untitled Experiment',
      roverName: selectedHardware?.name ?? 'Custom Rover',
      config,
      result: sim,
      createdAt: now,
      updatedAt: now,
    });
    loadSaved();
    Alert.alert('Saved', 'Experiment saved to Playground → Saved.');
  };

  const handleRunRescue = () => {
    const sim = simulateRoverPower({
      ...DEFAULT_ROVER_CONFIG,
      driveHoursPerDay: rescueDriveHrs,
      scienceHoursPerDay: rescueScienceHrs,
    });
    setRescueResult(sim);
  };

  const handleTransferDesign = () => {
    setConfig((prev) => ({
      ...prev,
      solarPanelRatedW: designMetrics.peakPower,
      batteryCapacityWh: designMetrics.batteryWh,
    }));
    setMode('ENERGY');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Screen 9: Workspace Header + Spacecraft Selector + 3D Viewport */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.modelPills}>
        {PLAYGROUND_MODELS.slice(0, 6).map((m) => {
          const active = m.id === selectedId;
          return (
            <Pressable
              key={m.id}
              onPress={() => setSelectedId(m.id)}
              style={[styles.modelPill, active && styles.modelPillActive]}
            >
              <Text style={[styles.modelPillText, active && styles.modelPillTextActive]}>{m.name}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <ModelViewer3D
        modelFile={selectedHardware?.modelFile}
        modelName={selectedHardware?.name ?? 'Spacecraft'}
        height={210}
      />

      {/* 5-Mode Selector */}
      <View style={styles.modeBar}>
        {MODES.map((m) => {
          const active = mode === m;
          return (
            <Pressable
              key={m}
              onPress={() => setMode(m)}
              style={[styles.modeBtn, active && styles.modeBtnActive]}
            >
              <Text style={[styles.modeText, active && styles.modeTextActive]}>{m}</Text>
            </Pressable>
          );
        })}
      </View>

      {/* SCREEN 10: ENERGY MODE */}
      {mode === 'ENERGY' && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Energy Simulation</Text>
          <TextInput
            style={styles.input}
            value={expName}
            onChangeText={setExpName}
            placeholder="Experiment name"
            placeholderTextColor={SpaceforgeTheme.colors.textSecondary}
          />

          <View style={styles.sliderRow}>
            <Text style={styles.label}>Solar Output: {Math.round(config.solarPanelRatedW)} W</Text>
            <Slider
              minimumValue={60}
              maximumValue={240}
              value={config.solarPanelRatedW}
              onValueChange={(v) => setConfig((p) => ({ ...p, solarPanelRatedW: Math.round(v) }))}
              minimumTrackTintColor={SpaceforgeTheme.colors.primaryOrange}
              thumbTintColor={SpaceforgeTheme.colors.primaryOrange}
            />
          </View>

          <View style={styles.sliderRow}>
            <Text style={styles.label}>Sunlight: {config.effectiveSunlightHours.toFixed(1)} hrs/sol</Text>
            <Slider
              minimumValue={2}
              maximumValue={10}
              value={config.effectiveSunlightHours}
              onValueChange={(v) => setConfig((p) => ({ ...p, effectiveSunlightHours: Number(v.toFixed(1)) }))}
              minimumTrackTintColor={SpaceforgeTheme.colors.primaryOrange}
              thumbTintColor={SpaceforgeTheme.colors.primaryOrange}
            />
          </View>

          <View style={styles.sliderRow}>
            <Text style={styles.label}>Battery Capacity: {Math.round(config.batteryCapacityWh)} Wh</Text>
            <Slider
              minimumValue={400}
              maximumValue={1600}
              value={config.batteryCapacityWh}
              onValueChange={(v) => setConfig((p) => ({ ...p, batteryCapacityWh: Math.round(v) }))}
              minimumTrackTintColor={SpaceforgeTheme.colors.technicalTeal}
              thumbTintColor={SpaceforgeTheme.colors.technicalTeal}
            />
          </View>

          <View style={styles.sliderRow}>
            <Text style={styles.label}>Drive Hours: {config.driveHoursPerDay.toFixed(1)} hrs/sol</Text>
            <Slider
              minimumValue={0}
              maximumValue={6}
              value={config.driveHoursPerDay}
              onValueChange={(v) => setConfig((p) => ({ ...p, driveHoursPerDay: Number(v.toFixed(1)) }))}
              minimumTrackTintColor={SpaceforgeTheme.colors.technicalTeal}
              thumbTintColor={SpaceforgeTheme.colors.technicalTeal}
            />
          </View>

          <Pressable style={styles.primaryBtn} onPress={handleRunEnergy}>
            <Text style={styles.primaryBtnText}>Run Simulation</Text>
          </Pressable>

          {energyResult && (
            <View style={styles.metricsGrid}>
              <View style={styles.metricBox}>
                <Text style={styles.metricLabel}>Final SOC</Text>
                <Text style={styles.metricVal}>{energyResult.finalSocPct.toFixed(1)}%</Text>
              </View>
              <View style={styles.metricBox}>
                <Text style={styles.metricLabel}>Min SOC</Text>
                <Text style={styles.metricVal}>{energyResult.minSocPct.toFixed(1)}%</Text>
              </View>
              <View style={styles.metricBox}>
                <Text style={styles.metricLabel}>Viability</Text>
                <Text style={styles.metricVal}>{energyResult.viable ? 'VIABLE' : 'AT RISK'}</Text>
              </View>
            </View>
          )}

          <Pressable style={styles.secondaryBtn} onPress={handleSaveEnergy}>
            <Text style={styles.secondaryBtnText}>Save Experiment</Text>
          </Pressable>
        </View>
      )}

      {/* SCREEN 11: RESCUE MODE */}
      {mode === 'RESCUE' && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Mission Rescue</Text>
          <View style={styles.chipRow}>
            {RESCUE_SCENARIOS.map((sc, idx) => (
              <Pressable
                key={sc.id}
                onPress={() => {
                  setRescueIdx(idx);
                  setRescueResult(null);
                }}
                style={[styles.chip, rescueIdx === idx && styles.chipActive]}
              >
                <Text style={[styles.chipText, rescueIdx === idx && styles.chipTextActive]}>
                  {sc.title}
                </Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.body}>{rescueScenario?.briefing}</Text>

          <View style={styles.sliderRow}>
            <Text style={styles.label}>Drive Hours: {rescueDriveHrs.toFixed(1)} hrs</Text>
            <Slider
              minimumValue={0}
              maximumValue={5}
              value={rescueDriveHrs}
              onValueChange={(v) => setRescueDriveHrs(Number(v.toFixed(1)))}
              minimumTrackTintColor={SpaceforgeTheme.colors.primaryOrange}
              thumbTintColor={SpaceforgeTheme.colors.primaryOrange}
            />
          </View>

          <View style={styles.sliderRow}>
            <Text style={styles.label}>Science Hours: {rescueScienceHrs.toFixed(1)} hrs</Text>
            <Slider
              minimumValue={0}
              maximumValue={6}
              value={rescueScienceHrs}
              onValueChange={(v) => setRescueScienceHrs(Number(v.toFixed(1)))}
              minimumTrackTintColor={SpaceforgeTheme.colors.technicalTeal}
              thumbTintColor={SpaceforgeTheme.colors.technicalTeal}
            />
          </View>

          <Pressable style={styles.primaryBtn} onPress={handleRunRescue}>
            <Text style={styles.primaryBtnText}>Run Rescue Simulation</Text>
          </Pressable>

          {rescueResult && (
            <View
              style={[
                styles.statusBanner,
                {
                  backgroundColor: rescueResult.viable
                    ? SpaceforgeTheme.colors.successSoft
                    : SpaceforgeTheme.colors.dangerSoft,
                },
              ]}
            >
              <Text style={styles.statusTitle}>
                {rescueResult.viable ? 'Mission Successful' : 'Mission Failed'} · Final SOC:{' '}
                {rescueResult.finalSocPct.toFixed(1)}%
              </Text>
            </View>
          )}
        </View>
      )}

      {/* SCREEN 12: ORBIT MODE */}
      {mode === 'ORBIT' && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Orbital Experiment</Text>
          <View style={styles.chipRow}>
            {(['Earth', 'Mars'] as const).map((p) => (
              <Pressable
                key={p}
                onPress={() => setPlanet(p)}
                style={[styles.chip, planet === p && styles.chipActive]}
              >
                <Text style={[styles.chipText, planet === p && styles.chipTextActive]}>{p}</Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.sliderRow}>
            <Text style={styles.label}>Altitude: {Math.round(altitudeKm)} km</Text>
            <Slider
              minimumValue={200}
              maximumValue={2000}
              value={altitudeKm}
              onValueChange={(v) => setAltitudeKm(Math.round(v))}
              minimumTrackTintColor={SpaceforgeTheme.colors.primaryOrange}
              thumbTintColor={SpaceforgeTheme.colors.primaryOrange}
            />
          </View>

          <View style={styles.metricsGrid}>
            <View style={styles.metricBox}>
              <Text style={styles.metricLabel}>Velocity</Text>
              <Text style={styles.metricVal}>{orbitMetrics.velocityKmS.toFixed(2)} km/s</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricLabel}>Period</Text>
              <Text style={styles.metricVal}>{orbitMetrics.periodHr.toFixed(2)} hr</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricLabel}>Orbits/Day</Text>
              <Text style={styles.metricVal}>{orbitMetrics.revsPerDay.toFixed(1)}</Text>
            </View>
          </View>
        </View>
      )}

      {/* SCREEN 13: DESIGN MODE */}
      {mode === 'DESIGN' && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Rover Design Studio</Text>
          <Text style={styles.label}>Chassis</Text>
          <View style={styles.chipRow}>
            {CHASSIS_OPTS.map((c, idx) => (
              <Pressable
                key={c.label}
                onPress={() => setChassisIdx(idx)}
                style={[styles.chip, chassisIdx === idx && styles.chipActive]}
              >
                <Text style={[styles.chipText, chassisIdx === idx && styles.chipTextActive]}>{c.label}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>Solar Array</Text>
          <View style={styles.chipRow}>
            {SOLAR_OPTS.map((s, idx) => (
              <Pressable
                key={s.label}
                onPress={() => setSolarIdx(idx)}
                style={[styles.chip, solarIdx === idx && styles.chipActive]}
              >
                <Text style={[styles.chipText, solarIdx === idx && styles.chipTextActive]}>{s.label}</Text>
              </Pressable>
            ))}
          </View>

          <Text style={styles.label}>Battery</Text>
          <View style={styles.chipRow}>
            {BATTERY_OPTS.map((b, idx) => (
              <Pressable
                key={b.label}
                onPress={() => setBatteryIdx(idx)}
                style={[styles.chip, batteryIdx === idx && styles.chipActive]}
              >
                <Text style={[styles.chipText, batteryIdx === idx && styles.chipTextActive]}>{b.label}</Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.metricsGrid}>
            <View style={styles.metricBox}>
              <Text style={styles.metricLabel}>Total Mass</Text>
              <Text style={styles.metricVal}>{designMetrics.totalMass} kg</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricLabel}>Peak Power</Text>
              <Text style={styles.metricVal}>{designMetrics.peakPower} W</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricLabel}>Status</Text>
              <Text style={styles.metricVal}>{designMetrics.compatible ? 'OK' : 'CHECK'}</Text>
            </View>
          </View>

          <Pressable style={styles.primaryBtn} onPress={handleTransferDesign}>
            <Text style={styles.primaryBtnText}>Transfer to Energy Mode</Text>
          </Pressable>
        </View>
      )}

      {/* SCREEN 14: SAVED WORK */}
      {mode === 'SAVED' && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>My Experiments</Text>
          {savedItems.length === 0 ? (
            <Text style={styles.body}>No saved experiments yet. Run an Energy simulation and save it.</Text>
          ) : (
            savedItems.map((item) => (
              <View key={item.id} style={styles.savedRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.savedTitle}>{item.name}</Text>
                  <Text style={styles.savedSub}>
                    {item.roverName} · {item.result.finalSocPct.toFixed(1)}% SOC
                  </Text>
                </View>
                <Pressable
                  onPress={() => {
                    setConfig(item.config);
                    setEnergyResult(item.result);
                    setMode('ENERGY');
                  }}
                  style={styles.smallBtn}
                >
                  <Text style={styles.smallBtnText}>Open</Text>
                </Pressable>
                <Pressable
                  onPress={() => Share.share({ message: JSON.stringify(item, null, 2) })}
                  style={styles.smallBtn}
                >
                  <Text style={styles.smallBtnText}>JSON</Text>
                </Pressable>
                <Pressable
                  onPress={async () => {
                    await deleteExperiment(item.id);
                    loadSaved();
                  }}
                  style={styles.smallBtn}
                >
                  <Text style={[styles.smallBtnText, { color: SpaceforgeTheme.colors.danger }]}>Del</Text>
                </Pressable>
              </View>
            ))
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: SpaceforgeTheme.colors.canvas },
  content: { padding: 16, paddingBottom: 32, gap: 14 },
  modelPills: { gap: 8, paddingVertical: 2 },
  modelPill: {
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  modelPillActive: {
    backgroundColor: SpaceforgeTheme.colors.lightOrange,
    borderColor: SpaceforgeTheme.colors.primaryOrange,
  },
  modelPillText: { color: SpaceforgeTheme.colors.textSecondary, fontSize: 12, fontWeight: '600' },
  modelPillTextActive: { color: SpaceforgeTheme.colors.primaryOrange },
  modeBar: {
    flexDirection: 'row',
    backgroundColor: SpaceforgeTheme.colors.surfaceMuted,
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  modeBtn: { flex: 1, minHeight: 36, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  modeBtnActive: { backgroundColor: SpaceforgeTheme.colors.surface },
  modeText: { color: SpaceforgeTheme.colors.textSecondary, fontSize: 11, fontWeight: '700' },
  modeTextActive: { color: SpaceforgeTheme.colors.primaryOrange },
  card: {
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    padding: 16,
    gap: 12,
  },
  cardTitle: { color: SpaceforgeTheme.colors.textPrimary, fontSize: 18, fontWeight: '700' },
  input: {
    backgroundColor: SpaceforgeTheme.colors.canvas,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: SpaceforgeTheme.colors.textPrimary,
    fontSize: 14,
  },
  sliderRow: { gap: 4 },
  label: { color: SpaceforgeTheme.colors.textPrimary, fontSize: 13, fontWeight: '600' },
  body: { color: SpaceforgeTheme.colors.textSecondary, fontSize: 13, lineHeight: 19 },
  primaryBtn: {
    backgroundColor: SpaceforgeTheme.colors.primaryOrange,
    borderRadius: 12,
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { color: SpaceforgeTheme.colors.white, fontSize: 14, fontWeight: '700' },
  secondaryBtn: {
    backgroundColor: SpaceforgeTheme.colors.backgroundSecondary,
    borderRadius: 12,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: { color: SpaceforgeTheme.colors.textPrimary, fontSize: 13, fontWeight: '600' },
  metricsGrid: { flexDirection: 'row', gap: 8 },
  metricBox: {
    flex: 1,
    backgroundColor: SpaceforgeTheme.colors.backgroundSecondary,
    borderRadius: 12,
    padding: 10,
    gap: 4,
  },
  metricLabel: { color: SpaceforgeTheme.colors.textSecondary, fontSize: 11, fontWeight: '600' },
  metricVal: {
    color: SpaceforgeTheme.colors.textPrimary,
    fontSize: 15,
    fontWeight: '700',
    fontFamily: SpaceforgeTheme.fonts.mono,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    backgroundColor: SpaceforgeTheme.colors.backgroundSecondary,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
  },
  chipActive: {
    backgroundColor: SpaceforgeTheme.colors.lightOrange,
    borderColor: SpaceforgeTheme.colors.primaryOrange,
  },
  chipText: { color: SpaceforgeTheme.colors.textSecondary, fontSize: 12, fontWeight: '600' },
  chipTextActive: { color: SpaceforgeTheme.colors.primaryOrange },
  statusBanner: { borderRadius: 12, padding: 12 },
  statusTitle: { color: SpaceforgeTheme.colors.textPrimary, fontSize: 13, fontWeight: '700' },
  savedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: SpaceforgeTheme.colors.border,
  },
  savedTitle: { color: SpaceforgeTheme.colors.textPrimary, fontSize: 14, fontWeight: '600' },
  savedSub: { color: SpaceforgeTheme.colors.textSecondary, fontSize: 12 },
  smallBtn: {
    backgroundColor: SpaceforgeTheme.colors.backgroundSecondary,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  smallBtnText: { color: SpaceforgeTheme.colors.textPrimary, fontSize: 12, fontWeight: '600' },
});
