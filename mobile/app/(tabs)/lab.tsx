import { useState } from 'react';
import { useRouter } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Slider from '@react-native-community/slider';
import {
  DEFAULT_ROVER_CONFIG,
  simulateRoverPower,
  type RoverConfig,
  type RoverSimulationResult,
} from '../../../packages/spaceforge-core/src/index';
import { AppIcon } from '../../components/AppIcons';
import { OrbitLoader } from '../../components/OrbitLoader';
import { HARDWARE_CATALOG } from '../../constants/hardwareCatalog';
import { SpaceforgeTheme } from '../../constants/theme';
import { saveExperiment } from '../../services/storage/experimentsDb';

type LabStep = 1 | 2 | 3 | 4;
const STEPS: { id: LabStep; label: string }[] = [
  { id: 1, label: 'Select' },
  { id: 2, label: 'Configure' },
  { id: 3, label: 'Run' },
  { id: 4, label: 'Results' },
];

const ROVER_OPTIONS = HARDWARE_CATALOG.filter((h) => h.category === 'Mars').slice(0, 4);

export default function EngineeringLabScreen() {
  const router = useRouter();
  const [step, setStep] = useState<LabStep>(1);
  const [selectedId, setSelectedId] = useState<string>(ROVER_OPTIONS[0]?.id ?? 'opportunity');
  const [config, setConfig] = useState<RoverConfig>(DEFAULT_ROVER_CONFIG);
  const [result, setResult] = useState<RoverSimulationResult | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [expName, setExpName] = useState('Rover Energy Test');
  const [running, setRunning] = useState(false);

  const selectedHardware = ROVER_OPTIONS.find((h) => h.id === selectedId) ?? ROVER_OPTIONS[0];

  const handleRun = () => {
    if (running) return;
    setRunning(true);
    setStep(3);
    try {
      const sim = simulateRoverPower({
        ...config,
        name: selectedHardware?.name ?? config.name,
      });
      setResult(sim);
      setStep(4);
    } finally {
      setRunning(false);
    }
  };

  const handleSave = async () => {
    const sim = result ?? simulateRoverPower(config);
    const now = new Date().toISOString();
    await saveExperiment({
      id: `exp-${Date.now()}`,
      name: expName.trim() || 'Untitled Experiment',
      roverName: selectedHardware?.name ?? config.name ?? 'Custom Rover',
      config,
      result: sim,
      createdAt: now,
      updatedAt: now,
    });
    Alert.alert('Saved', 'Experiment saved to My Work.');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.stepper}>
        {STEPS.map((s) => {
          const active = step === s.id;
          const done = step > s.id;
          return (
            <View key={s.id} style={styles.stepItem}>
              <View
                style={[
                  styles.stepCircle,
                  active && styles.stepCircleActive,
                  done && styles.stepCircleDone,
                ]}
              >
                <Text style={styles.stepNum}>{s.id}</Text>
              </View>
              <Text style={[styles.stepLabel, active && styles.stepLabelActive]}>{s.label}</Text>
            </View>
          );
        })}
      </View>

      {step === 1 && (
        <View style={styles.section}>
          <Pressable
            onPress={() => router.push('/mission-lab')}
            style={[styles.selectCard, { borderColor: SpaceforgeTheme.colors.steelBlue, backgroundColor: SpaceforgeTheme.colors.tealSoft }]}
            accessibilityRole="button"
          >
            <View style={styles.selectBody}>
              <Text style={[styles.selectTitle, { color: SpaceforgeTheme.colors.steelBlue }]}>
                Open Mission Lab Dashboards
              </Text>
              <Text style={styles.selectSub}>
                Opportunity, Voyager 1, InSight & Apollo LM subsystems
              </Text>
            </View>
            <AppIcon name="chevron-right" size={18} color={SpaceforgeTheme.colors.steelBlue} />
          </Pressable>
          <Text style={styles.heading}>Choose a Rover</Text>
          {ROVER_OPTIONS.map((item) => {
            const selected = item.id === selectedId;
            return (
              <Pressable
                key={item.id}
                onPress={() => setSelectedId(item.id)}
                style={[styles.selectCard, selected && styles.selectCardActive]}
                accessibilityRole="button"
              >
                <View style={styles.selectBody}>
                  <Text style={styles.selectTitle}>{item.name}</Text>
                  <Text style={styles.selectSub}>
                    {item.mission} · {item.year}
                  </Text>
                </View>
                {selected ? (
                  <View style={styles.checkCircle}>
                    <AppIcon name="check" size={14} color={SpaceforgeTheme.colors.white} />
                  </View>
                ) : null}
              </Pressable>
            );
          })}
          <Pressable
            style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
            onPress={() => setStep(2)}
            accessibilityRole="button"
          >
            <Text style={styles.primaryBtnText}>Next</Text>
          </Pressable>
        </View>
      )}

      {step === 2 && (
        <View style={styles.section}>
          <View style={styles.rowBetween}>
            <Text style={styles.heading}>Configure Mission</Text>
            <Pressable onPress={() => setStep(1)} accessibilityRole="button">
              <Text style={styles.linkText}>Change rover</Text>
            </Pressable>
          </View>

          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.label}>Solar Panel Output</Text>
              <Text style={styles.value}>{config.solarPanelRatedW} W</Text>
            </View>
            <Slider
              minimumValue={20}
              maximumValue={400}
              step={5}
              value={config.solarPanelRatedW}
              onValueChange={(v) => setConfig((c) => ({ ...c, solarPanelRatedW: v }))}
              minimumTrackTintColor={SpaceforgeTheme.colors.electricBlue}
              maximumTrackTintColor={SpaceforgeTheme.colors.border}
              thumbTintColor={SpaceforgeTheme.colors.electricBlue}
            />

            <View style={styles.rowBetween}>
              <Text style={styles.label}>Effective Sunlight</Text>
              <Text style={styles.value}>{config.effectiveSunlightHours.toFixed(1)} hrs/day</Text>
            </View>
            <Slider
              minimumValue={0}
              maximumValue={12}
              step={0.5}
              value={config.effectiveSunlightHours}
              onValueChange={(v) => setConfig((c) => ({ ...c, effectiveSunlightHours: v }))}
              minimumTrackTintColor={SpaceforgeTheme.colors.electricBlue}
              maximumTrackTintColor={SpaceforgeTheme.colors.border}
              thumbTintColor={SpaceforgeTheme.colors.electricBlue}
            />

            <View style={styles.rowBetween}>
              <Text style={styles.label}>Drive Operating Time</Text>
              <Text style={styles.value}>{config.driveHoursPerDay.toFixed(1)} hrs/day</Text>
            </View>
            <Slider
              minimumValue={0}
              maximumValue={10}
              step={0.5}
              value={config.driveHoursPerDay}
              onValueChange={(v) => setConfig((c) => ({ ...c, driveHoursPerDay: v }))}
              minimumTrackTintColor={SpaceforgeTheme.colors.electricBlue}
              maximumTrackTintColor={SpaceforgeTheme.colors.border}
              thumbTintColor={SpaceforgeTheme.colors.electricBlue}
            />

            <View style={styles.rowBetween}>
              <Text style={styles.label}>Battery Capacity</Text>
              <Text style={styles.value}>{config.batteryCapacityWh} Wh</Text>
            </View>
            <Slider
              minimumValue={100}
              maximumValue={2000}
              step={50}
              value={config.batteryCapacityWh}
              onValueChange={(v) => setConfig((c) => ({ ...c, batteryCapacityWh: v }))}
              minimumTrackTintColor={SpaceforgeTheme.colors.electricBlue}
              maximumTrackTintColor={SpaceforgeTheme.colors.border}
              thumbTintColor={SpaceforgeTheme.colors.electricBlue}
            />
          </View>

          <Pressable
            style={styles.advancedToggle}
            onPress={() => setShowAdvanced((s) => !s)}
            accessibilityRole="button"
          >
            <Text style={styles.advancedText}>
              {showAdvanced ? 'Hide Advanced Settings' : 'Advanced Settings'}
            </Text>
          </Pressable>

          {showAdvanced && (
            <View style={styles.card}>
              <View style={styles.rowBetween}>
                <Text style={styles.label}>Mission Duration</Text>
                <Text style={styles.value}>{config.missionDurationDays} sols</Text>
              </View>
              <Slider
                minimumValue={1}
                maximumValue={30}
                step={1}
                value={config.missionDurationDays}
                onValueChange={(v) => setConfig((c) => ({ ...c, missionDurationDays: v }))}
                minimumTrackTintColor={SpaceforgeTheme.colors.cyan}
                maximumTrackTintColor={SpaceforgeTheme.colors.border}
                thumbTintColor={SpaceforgeTheme.colors.cyan}
              />

              <View style={styles.rowBetween}>
                <Text style={styles.label}>Dust Attenuation</Text>
                <Text style={styles.value}>{Math.round(config.environmentalFactor * 100)}%</Text>
              </View>
              <Slider
                minimumValue={0.2}
                maximumValue={1.0}
                step={0.05}
                value={config.environmentalFactor}
                onValueChange={(v) =>
                  setConfig((c) => ({ ...c, environmentalFactor: Number(v.toFixed(2)) }))
                }
                minimumTrackTintColor={SpaceforgeTheme.colors.cyan}
                maximumTrackTintColor={SpaceforgeTheme.colors.border}
                thumbTintColor={SpaceforgeTheme.colors.cyan}
              />
            </View>
          )}

          <Pressable
            style={({ pressed }) => [styles.primaryBtn, (pressed || running) && styles.pressed]}
            onPress={handleRun}
            disabled={running}
            accessibilityRole="button"
          >
            <Text style={styles.primaryBtnText}>Run Simulation</Text>
          </Pressable>
        </View>
      )}

      {step === 3 && (
        <View style={styles.loadingStage}>
          <OrbitLoader label="Simulating Mission..." dark size={56} />
          <Text style={styles.loadingNote}>Calculating power generation & battery state</Text>
        </View>
      )}

      {step === 4 && result && (
        <View style={styles.section}>
          <View
            style={[
              styles.statusBanner,
              result.viable ? styles.statusSuccess : styles.statusDanger,
            ]}
          >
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
              {result.viable ? 'MISSION VIABLE' : 'ENERGY DEFICIT'}
            </Text>
            <Text style={styles.statusSub}>
              {result.warnings[0] ??
                (result.viable
                  ? 'The rover completes the mission with sufficient energy reserve.'
                  : 'Daily consumption exceeds solar generation.')}
            </Text>
          </View>

          <View style={styles.metricGrid}>
            <View style={styles.metricBox}>
              <Text style={styles.metricLabel}>Daily Generation</Text>
              <Text style={styles.metricVal}>{result.dailyGenerationWh.toFixed(1)} Wh</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricLabel}>Daily Consumption</Text>
              <Text style={styles.metricVal}>{result.dailyConsumptionWh.toFixed(1)} Wh</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricLabel}>Mission Duration</Text>
              <Text style={styles.metricVal}>{result.timeline.length} sols</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricLabel}>Final Battery</Text>
              <Text style={styles.metricVal}>{result.finalSocPct.toFixed(1)}%</Text>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.chartLabel}>Battery State of Charge (SOC)</Text>
            <View style={styles.chartRow}>
              {result.timeline.slice(0, 14).map((pt) => (
                <View key={pt.day} style={styles.barCol}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        height: Math.max(4, Math.round((pt.socPct / 100) * 64)),
                        backgroundColor:
                          pt.socPct > 30
                            ? SpaceforgeTheme.colors.electricBlue
                            : SpaceforgeTheme.colors.danger,
                      },
                    ]}
                  />
                </View>
              ))}
            </View>
          </View>

          <TextInput
            style={styles.nameInput}
            value={expName}
            onChangeText={setExpName}
            placeholder="Experiment name"
            placeholderTextColor={SpaceforgeTheme.colors.textMuted}
          />

          <View style={styles.actionRow}>
            <Pressable
              style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}
              onPress={() => setStep(2)}
              accessibilityRole="button"
            >
              <Text style={styles.secondaryBtnText}>Improve Design</Text>
            </Pressable>
            <Pressable
              style={({ pressed }) => [styles.primaryBtnFlex, pressed && styles.pressed]}
              onPress={handleSave}
              accessibilityRole="button"
            >
              <Text style={styles.primaryBtnText}>Save Experiment</Text>
            </Pressable>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SpaceforgeTheme.colors.canvas,
  },
  content: {
    padding: SpaceforgeTheme.spacing.lg,
    paddingBottom: 36,
    gap: 18,
  },
  stepper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: SpaceforgeTheme.colors.backgroundSecondary,
    borderRadius: SpaceforgeTheme.radii.card,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    padding: 12,
  },
  stepItem: {
    alignItems: 'center',
    gap: 4,
    flex: 1,
  },
  stepCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepCircleActive: {
    backgroundColor: SpaceforgeTheme.colors.brandBlue,
    borderColor: SpaceforgeTheme.colors.electricBlue,
  },
  stepCircleDone: {
    backgroundColor: SpaceforgeTheme.colors.success,
    borderColor: SpaceforgeTheme.colors.success,
  },
  stepNum: {
    color: SpaceforgeTheme.colors.textPrimary,
    fontSize: 12,
    fontWeight: '700',
    fontFamily: SpaceforgeTheme.fonts.mono,
  },
  stepLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: SpaceforgeTheme.colors.textMuted,
  },
  stepLabelActive: {
    color: SpaceforgeTheme.colors.textPrimary,
  },
  section: {
    gap: 12,
  },
  heading: {
    fontSize: 18,
    fontWeight: '600',
    color: SpaceforgeTheme.colors.textPrimary,
  },
  linkText: {
    fontSize: 13,
    fontWeight: '600',
    color: SpaceforgeTheme.colors.electricBlue,
  },
  selectCard: {
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    borderRadius: SpaceforgeTheme.radii.card,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  selectCardActive: {
    borderColor: SpaceforgeTheme.colors.electricBlue,
    backgroundColor: SpaceforgeTheme.colors.card,
  },
  selectBody: {
    flex: 1,
    gap: 2,
  },
  selectTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: SpaceforgeTheme.colors.textPrimary,
  },
  selectSub: {
    fontSize: 12,
    color: SpaceforgeTheme.colors.textSecondary,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: SpaceforgeTheme.colors.brandBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    borderRadius: SpaceforgeTheme.radii.card,
    padding: 16,
    gap: 10,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: SpaceforgeTheme.colors.textPrimary,
  },
  value: {
    fontSize: 14,
    fontWeight: '600',
    color: SpaceforgeTheme.colors.electricBlue,
    fontFamily: SpaceforgeTheme.fonts.mono,
  },
  advancedToggle: {
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    borderRadius: SpaceforgeTheme.radii.input,
    padding: 14,
  },
  advancedText: {
    fontSize: 14,
    fontWeight: '600',
    color: SpaceforgeTheme.colors.textPrimary,
  },
  primaryBtn: {
    backgroundColor: SpaceforgeTheme.colors.brandBlue,
    borderRadius: SpaceforgeTheme.radii.button,
    minHeight: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryBtnFlex: {
    flex: 1,
    backgroundColor: SpaceforgeTheme.colors.brandBlue,
    borderRadius: SpaceforgeTheme.radii.button,
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
  primaryBtnText: {
    color: SpaceforgeTheme.colors.white,
    fontSize: 15,
    fontWeight: '600',
  },
  loadingStage: {
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderRadius: SpaceforgeTheme.radii.card,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    padding: 36,
    alignItems: 'center',
    gap: 12,
  },
  loadingNote: {
    color: SpaceforgeTheme.colors.textSecondary,
    fontSize: 13,
  },
  statusBanner: {
    borderRadius: SpaceforgeTheme.radii.card,
    padding: 16,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    gap: 4,
  },
  statusSuccess: {
    backgroundColor: SpaceforgeTheme.colors.successSoft,
  },
  statusDanger: {
    backgroundColor: SpaceforgeTheme.colors.dangerSoft,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  statusSub: {
    fontSize: 13,
    lineHeight: 19,
    color: SpaceforgeTheme.colors.textPrimary,
  },
  metricGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  metricBox: {
    flexBasis: '47%',
    flexGrow: 1,
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    borderRadius: SpaceforgeTheme.radii.card,
    padding: 14,
    gap: 4,
  },
  metricLabel: {
    fontSize: 12,
    color: SpaceforgeTheme.colors.textSecondary,
  },
  metricVal: {
    fontSize: 17,
    fontWeight: '700',
    color: SpaceforgeTheme.colors.textPrimary,
    fontFamily: SpaceforgeTheme.fonts.mono,
  },
  chartLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: SpaceforgeTheme.colors.textPrimary,
  },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    height: 76,
    gap: 4,
    backgroundColor: SpaceforgeTheme.colors.backgroundSecondary,
    borderRadius: SpaceforgeTheme.radii.sm,
    paddingHorizontal: 8,
    paddingBottom: 8,
    paddingTop: 8,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  barFill: {
    width: '100%',
    borderRadius: 3,
  },
  nameInput: {
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    borderRadius: SpaceforgeTheme.radii.input,
    paddingHorizontal: 14,
    minHeight: 46,
    color: SpaceforgeTheme.colors.textPrimary,
    fontSize: 14,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  secondaryBtn: {
    flex: 1,
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    borderRadius: SpaceforgeTheme.radii.button,
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  secondaryBtnText: {
    color: SpaceforgeTheme.colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
});
