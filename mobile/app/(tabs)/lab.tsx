import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Slider from '@react-native-community/slider';
import {
  DEFAULT_ROVER_CONFIG,
  simulateRoverPower,
  type RoverConfig,
  type RoverSimulationResult,
} from '../../../packages/spaceforge-core/src/index';
import { SpaceforgeTheme } from '../../constants/theme';
import { saveExperiment } from '../../services/storage/experimentsDb';
import { EnterKeyButton } from '../../components/SpaceforgeShapes';

export default function EngineeringLabScreen() {
  const [config, setConfig] = useState<RoverConfig>(DEFAULT_ROVER_CONFIG);
  const [result, setResult] = useState<RoverSimulationResult | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [expName, setExpName] = useState('Rover Energy Test');

  const handleRun = () => {
    const sim = simulateRoverPower(config);
    setResult(sim);
  };

  const handleSave = async () => {
    const sim = result ?? simulateRoverPower(config);
    const now = new Date().toISOString();
    await saveExperiment({
      id: `exp-${Date.now()}`,
      name: expName.trim() || 'Untitled Experiment',
      roverName: config.name || 'Custom Rover',
      config,
      result: sim,
      createdAt: now,
      updatedAt: now,
    });
    Alert.alert('Saved', 'Experiment saved to My Work.');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.sectionLabel}>1. PRIMARY PARAMETERS</Text>

      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={styles.label}>Solar Panel Output</Text>
          <Text style={styles.val}>{config.solarPanelRatedW} W</Text>
        </View>
        <Slider
          minimumValue={40}
          maximumValue={400}
          step={10}
          value={config.solarPanelRatedW}
          onValueChange={(v) => setConfig((c) => ({ ...c, solarPanelRatedW: v }))}
          minimumTrackTintColor={SpaceforgeTheme.colors.accent}
          maximumTrackTintColor={SpaceforgeTheme.colors.border}
          thumbTintColor={SpaceforgeTheme.colors.textPrimary}
        />

        <View style={styles.rowBetween}>
          <Text style={styles.label}>Effective Sunlight</Text>
          <Text style={styles.val}>{config.effectiveSunlightHours.toFixed(1)} h/day</Text>
        </View>
        <Slider
          minimumValue={1}
          maximumValue={12}
          step={0.5}
          value={config.effectiveSunlightHours}
          onValueChange={(v) => setConfig((c) => ({ ...c, effectiveSunlightHours: v }))}
          minimumTrackTintColor={SpaceforgeTheme.colors.accent}
          maximumTrackTintColor={SpaceforgeTheme.colors.border}
          thumbTintColor={SpaceforgeTheme.colors.textPrimary}
        />

        <View style={styles.rowBetween}>
          <Text style={styles.label}>Drive Duration</Text>
          <Text style={styles.val}>{config.driveHoursPerDay.toFixed(1)} h/day</Text>
        </View>
        <Slider
          minimumValue={0.5}
          maximumValue={10}
          step={0.5}
          value={config.driveHoursPerDay}
          onValueChange={(v) => setConfig((c) => ({ ...c, driveHoursPerDay: v }))}
          minimumTrackTintColor={SpaceforgeTheme.colors.accent}
          maximumTrackTintColor={SpaceforgeTheme.colors.border}
          thumbTintColor={SpaceforgeTheme.colors.textPrimary}
        />

        <View style={styles.rowBetween}>
          <Text style={styles.label}>Mission Duration</Text>
          <Text style={styles.val}>{config.missionDurationDays} days</Text>
        </View>
        <Slider
          minimumValue={1}
          maximumValue={30}
          step={1}
          value={config.missionDurationDays}
          onValueChange={(v) => setConfig((c) => ({ ...c, missionDurationDays: v }))}
          minimumTrackTintColor={SpaceforgeTheme.colors.accent}
          maximumTrackTintColor={SpaceforgeTheme.colors.border}
          thumbTintColor={SpaceforgeTheme.colors.textPrimary}
        />
      </View>

      <Pressable
        style={styles.toggleBtn}
        onPress={() => setShowAdvanced((s) => !s)}
        accessibilityRole="button"
      >
        <Text style={styles.toggleText}>
          {showAdvanced ? '▲ Hide Advanced Settings' : '▼ Show Advanced Settings'}
        </Text>
      </Pressable>

      {showAdvanced && (
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.label}>Battery Capacity</Text>
            <Text style={styles.val}>{config.batteryCapacityWh} Wh</Text>
          </View>
          <Slider
            minimumValue={100}
            maximumValue={2000}
            step={50}
            value={config.batteryCapacityWh}
            onValueChange={(v) => setConfig((c) => ({ ...c, batteryCapacityWh: v }))}
            minimumTrackTintColor={SpaceforgeTheme.colors.accent}
            maximumTrackTintColor={SpaceforgeTheme.colors.border}
            thumbTintColor={SpaceforgeTheme.colors.textPrimary}
          />
        </View>
      )}

      <EnterKeyButton label="Run Simulation" onPress={handleRun} />

      {result && (
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>SIMULATION RESULT</Text>
          <Text
            style={[
              styles.statusTitle,
              {
                color: result.viable
                  ? SpaceforgeTheme.colors.success
                  : SpaceforgeTheme.colors.danger,
              },
            ]}
          >
            {result.viable ? 'MISSION VIABLE' : `ENERGY DEFICIT (ENDURANCE: ${result.estimatedEnduranceDays.toFixed(1)} DAYS)`}
          </Text>

          <View style={styles.metricsGrid}>
            <Text style={styles.metric}>Generated: {result.dailyGenerationWh.toFixed(1)} Wh/day</Text>
            <Text style={styles.metric}>Consumed: {result.dailyConsumptionWh.toFixed(1)} Wh/day</Text>
            <Text style={styles.metric}>Net Balance: {result.netDailyEnergyWh.toFixed(1)} Wh/day</Text>
            <Text style={styles.metric}>Final SOC: {result.finalSocPct.toFixed(1)}%</Text>
          </View>

          {/* Native Battery SOC Chart */}
          <Text style={[styles.sectionLabel, { marginTop: 10 }]}>BATTERY STATE OF CHARGE (%)</Text>
          <View style={styles.chartRow}>
            {result.timeline.slice(0, 12).map((pt) => (
              <View key={pt.day} style={styles.barCol}>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        height: `${Math.max(4, Math.min(100, pt.socPct))}%`,
                        backgroundColor:
                          pt.socPct > 20
                            ? SpaceforgeTheme.colors.accent
                            : SpaceforgeTheme.colors.danger,
                      },
                    ]}
                  />
                </View>
                <Text style={styles.barLabel}>{pt.day}</Text>
              </View>
            ))}
          </View>

          {result.warnings.length > 0 && (
            <View style={styles.explainBox}>
              <Text style={styles.sectionLabel}>WHY THIS RESULT?</Text>
              <Text style={styles.explainText}>{result.warnings.join(' ')}</Text>
            </View>
          )}

          <TextInput
            style={styles.input}
            value={expName}
            onChangeText={setExpName}
            placeholder="Experiment name"
            placeholderTextColor={SpaceforgeTheme.colors.textMuted}
          />
          <Pressable style={styles.saveBtn} onPress={handleSave} accessibilityRole="button">
            <Text style={styles.saveBtnText}>SAVE TO MY WORK</Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: SpaceforgeTheme.colors.background },
  content: { padding: 20, gap: 14 },
  sectionLabel: { color: SpaceforgeTheme.colors.textMuted, fontSize: 11, fontWeight: '600', letterSpacing: 1.2 },
  card: {
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    borderRadius: SpaceforgeTheme.radius,
    padding: 16,
    gap: 8,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { color: SpaceforgeTheme.colors.textPrimary, fontSize: 14, fontWeight: '500' },
  val: { color: SpaceforgeTheme.colors.accent, fontSize: 14, fontWeight: '700' },
  toggleBtn: { paddingVertical: 8, alignItems: 'center' },
  toggleText: { color: SpaceforgeTheme.colors.accent, fontSize: 12, fontWeight: '600' },
  runBtn: {
    backgroundColor: SpaceforgeTheme.colors.textPrimary,
    borderRadius: SpaceforgeTheme.radius,
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  runBtnText: { color: SpaceforgeTheme.colors.background, fontSize: 14, fontWeight: '700', letterSpacing: 1 },
  statusTitle: { fontSize: 18, fontWeight: '700' },
  metricsGrid: { gap: 4 },
  metric: { color: SpaceforgeTheme.colors.textSecondary, fontSize: 13 },
  chartRow: { flexDirection: 'row', alignItems: 'flex-end', height: 90, gap: 6, paddingTop: 8 },
  barCol: { flex: 1, alignItems: 'center', gap: 4 },
  barTrack: {
    width: '100%',
    height: 64,
    backgroundColor: SpaceforgeTheme.colors.backgroundSecondary,
    justifyContent: 'flex-end',
    borderRadius: 2,
    overflow: 'hidden',
  },
  barFill: { width: '100%' },
  barLabel: { color: SpaceforgeTheme.colors.textMuted, fontSize: 10 },
  explainBox: {
    marginTop: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: SpaceforgeTheme.colors.border,
    gap: 4,
  },
  explainText: { color: SpaceforgeTheme.colors.textSecondary, fontSize: 13, lineHeight: 19 },
  input: {
    marginTop: 8,
    backgroundColor: SpaceforgeTheme.colors.backgroundSecondary,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    borderRadius: SpaceforgeTheme.radius,
    color: SpaceforgeTheme.colors.textPrimary,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  saveBtn: {
    marginTop: 6,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.accent,
    borderRadius: SpaceforgeTheme.radius,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  saveBtnText: { color: SpaceforgeTheme.colors.accent, fontSize: 13, fontWeight: '700' },
});
