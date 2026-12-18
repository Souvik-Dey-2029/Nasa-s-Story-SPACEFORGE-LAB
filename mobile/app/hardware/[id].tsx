import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import Slider from '@react-native-community/slider';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ModelViewer3D } from '../../components/ModelViewer3D';
import { HARDWARE_CATALOG } from '../../constants/hardwareCatalog';
import {
  getComponentsForHardware,
  getExperimentForHardware,
} from '../../constants/hardwareDetailsData';
import { SpaceforgeTheme } from '../../constants/theme';

type DetailTab = 'Overview' | 'Components' | 'Experiment' | 'Your Turn';
const TABS: DetailTab[] = ['Overview', 'Components', 'Experiment', 'Your Turn'];

const CHALLENGE_PROBLEMS = [
  'Dust accumulation on solar panels',
  'Thermal extremes during eclipse/night',
  'High-latency deep-space communication',
];

const CHALLENGE_STRATEGIES = [
  'Electrostatic dust repulsion',
  'Active thermal louver & MLI',
  'High-gain Ka-band array',
];

export default function HardwareDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = HARDWARE_CATALOG.find((h) => h.id === id) ?? HARDWARE_CATALOG[0];
  const [activeTab, setActiveTab] = useState<DetailTab>('Overview');

  // Component Explorer state
  const components = useMemo(() => getComponentsForHardware(item.id, item.name), [item.id, item.name]);
  const [selectedCompId, setSelectedCompId] = useState<string>(components[0]?.id ?? '');

  // Model-Specific Experiment state
  const experiment = useMemo(() => getExperimentForHardware(item.id), [item.id]);
  const [param1, setParam1] = useState<number>(experiment.param1Default);
  const [param2, setParam2] = useState<number>(experiment.param2Default);
  const expResult = useMemo(() => experiment.compute(param1, param2), [experiment, param1, param2]);

  // Student Engineering Challenge state (Screen 8)
  const [problemIdx, setProblemIdx] = useState(0);
  const [strategyIdx, setStrategyIdx] = useState(0);
  const [proposalText, setProposalText] = useState('');
  const [evaluated, setEvaluated] = useState(false);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <ModelViewer3D modelFile={item.modelFile} modelName={item.name} height={270} />

      <View style={styles.tabBar}>
        {TABS.map((tab) => {
          const active = activeTab === tab;
          return (
            <Pressable
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[styles.tabItem, active && styles.tabItemActive]}
              accessibilityRole="button"
            >
              <Text style={[styles.tabText, active && styles.tabTextActive]} numberOfLines={1}>
                {tab}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {activeTab === 'Overview' && (
        <View style={styles.section}>
          <Text style={styles.title}>{item.name}</Text>
          <Text style={styles.subtitle}>
            {item.mission} · {item.year} · {item.organization}
          </Text>
          <Text style={styles.body}>{item.description}</Text>

          <View style={styles.card}>
            <Text style={styles.sectionLabel}>VERIFIED SPECIFICATIONS</Text>
            {item.specs.map((s) => (
              <View key={s.label} style={styles.specRow}>
                <Text style={styles.specLabel}>{s.label}</Text>
                <Text style={styles.specValue}>{s.value}</Text>
              </View>
            ))}
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionLabel}>MISSION PROVENANCE</Text>
            <Text style={styles.body}>{item.attribution}</Text>
          </View>
        </View>
      )}

      {activeTab === 'Components' && (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>SUBSYSTEMS & COMPONENTS</Text>
          {components.map((comp) => {
            const expanded = selectedCompId === comp.id;
            return (
              <Pressable
                key={comp.id}
                onPress={() => setSelectedCompId(comp.id)}
                style={[styles.card, expanded && styles.cardActive]}
                accessibilityRole="button"
              >
                <Text style={styles.compTitle}>{comp.name}</Text>
                <Text style={styles.compPurpose}>{comp.purpose}</Text>
                {expanded && (
                  <View style={styles.compDetails}>
                    <Text style={styles.detailLabel}>How it works</Text>
                    <Text style={styles.detailBody}>{comp.howItWorks}</Text>
                    <Text style={styles.detailLabel}>Materials & Technology</Text>
                    <Text style={styles.detailBody}>{comp.materials}</Text>
                    <Text style={styles.detailLabel}>Engineering Dependencies</Text>
                    <Text style={styles.detailBody}>{comp.dependencies}</Text>
                    <Text style={styles.detailLabel}>Historical Problem</Text>
                    <Text style={styles.detailBody}>{comp.historicalProblem}</Text>
                    <Text style={styles.detailLabel}>Documented Solution</Text>
                    <Text style={styles.detailBody}>{comp.documentedSolution}</Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>
      )}

      {activeTab === 'Experiment' && (
        <View style={styles.section}>
          <View style={styles.card}>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{experiment.modelType}</Text>
            </View>
            <Text style={styles.compTitle}>{experiment.title}</Text>
            <Text style={styles.compPurpose}>{experiment.subtitle}</Text>

            <View style={styles.sliderBlock}>
              <View style={styles.sliderHeader}>
                <Text style={styles.detailLabel}>{experiment.param1Label}</Text>
                <Text style={styles.monoVal}>
                  {param1.toFixed(experiment.param1Max <= 1 ? 2 : 0)} {experiment.param1Unit}
                </Text>
              </View>
              <Slider
                minimumValue={experiment.param1Min}
                maximumValue={experiment.param1Max}
                value={param1}
                onValueChange={setParam1}
                minimumTrackTintColor={SpaceforgeTheme.colors.primaryOrange}
                maximumTrackTintColor={SpaceforgeTheme.colors.border}
                thumbTintColor={SpaceforgeTheme.colors.primaryOrange}
              />
            </View>

            <View style={styles.sliderBlock}>
              <View style={styles.sliderHeader}>
                <Text style={styles.detailLabel}>{experiment.param2Label}</Text>
                <Text style={styles.monoVal}>
                  {param2.toFixed(1)} {experiment.param2Unit}
                </Text>
              </View>
              <Slider
                minimumValue={experiment.param2Min}
                maximumValue={experiment.param2Max}
                value={param2}
                onValueChange={setParam2}
                minimumTrackTintColor={SpaceforgeTheme.colors.technicalTeal}
                maximumTrackTintColor={SpaceforgeTheme.colors.border}
                thumbTintColor={SpaceforgeTheme.colors.technicalTeal}
              />
            </View>

            <View style={styles.resultGrid}>
              <View style={styles.resultBox}>
                <Text style={styles.resultLabel}>{expResult.metric1Label}</Text>
                <Text style={styles.resultValue}>{expResult.metric1Value}</Text>
              </View>
              <View style={styles.resultBox}>
                <Text style={styles.resultLabel}>{expResult.metric2Label}</Text>
                <Text style={styles.resultValue}>{expResult.metric2Value}</Text>
              </View>
            </View>
            <Text style={styles.summaryText}>{expResult.summary}</Text>
          </View>
        </View>
      )}

      {activeTab === 'Your Turn' && (
        <View style={styles.section}>
          <View style={styles.card}>
            <Text style={styles.sectionLabel}>YOUR TURN — CAN YOU IMPROVE THIS DESIGN?</Text>
            <Text style={styles.detailLabel}>1. Select Design Problem</Text>
            <View style={styles.chipRow}>
              {CHALLENGE_PROBLEMS.map((p, idx) => (
                <Pressable
                  key={p}
                  onPress={() => {
                    setProblemIdx(idx);
                    setEvaluated(false);
                  }}
                  style={[styles.chip, problemIdx === idx && styles.chipActive]}
                >
                  <Text style={[styles.chipText, problemIdx === idx && styles.chipTextActive]}>{p}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.detailLabel}>2. Choose Improvement Strategy</Text>
            <View style={styles.chipRow}>
              {CHALLENGE_STRATEGIES.map((s, idx) => (
                <Pressable
                  key={s}
                  onPress={() => {
                    setStrategyIdx(idx);
                    setEvaluated(false);
                  }}
                  style={[styles.chip, strategyIdx === idx && styles.chipActive]}
                >
                  <Text style={[styles.chipText, strategyIdx === idx && styles.chipTextActive]}>{s}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={styles.detailLabel}>3. Your Engineering Reasoning</Text>
            <TextInput
              style={styles.textArea}
              value={proposalText}
              onChangeText={(t) => {
                setProposalText(t);
                setEvaluated(false);
              }}
              placeholder="Explain how your modification improves reliability, mass, or power..."
              placeholderTextColor={SpaceforgeTheme.colors.textSecondary}
              multiline
              numberOfLines={4}
            />

            <Pressable
              style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
              onPress={() => setEvaluated(true)}
              accessibilityRole="button"
            >
              <Text style={styles.primaryBtnText}>Evaluate Idea</Text>
            </Pressable>

            {evaluated && (
              <View style={styles.rubricBox}>
                <Text style={styles.sectionLabel}>EDUCATIONAL RUBRIC FEEDBACK</Text>
                <Text style={styles.detailLabel}>Strengths</Text>
                <Text style={styles.detailBody}>
                  Directly targets "{CHALLENGE_PROBLEMS[problemIdx]}" using {CHALLENGE_STRATEGIES[strategyIdx]}.
                </Text>
                <Text style={styles.detailLabel}>Missing Considerations</Text>
                <Text style={styles.detailBody}>
                  {proposalText.trim().length < 20
                    ? 'Add quantitative mass, power, or thermal budget estimates to strengthen your proposal.'
                    : 'Consider launch-vibration qualification and end-of-life degradation margins.'}
                </Text>
                <Text style={styles.detailLabel}>Engineering Trade-Offs</Text>
                <Text style={styles.detailBody}>
                  Added subsystem mass and power draw must be balanced against payload capacity.
                </Text>
                <Text style={styles.detailLabel}>Suggested Next Experiment</Text>
                <Text style={styles.detailBody}>
                  Test the power margin in Engineering Playground → Energy Mode.
                </Text>
              </View>
            )}
          </View>
        </View>
      )}

      <Pressable
        style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}
        onPress={() => router.push('/(tabs)/lab')}
        accessibilityRole="button"
      >
        <Text style={styles.secondaryBtnText}>Open in Engineering Playground →</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: SpaceforgeTheme.colors.canvas },
  content: { padding: 16, paddingBottom: 32, gap: 16 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: SpaceforgeTheme.colors.surfaceMuted,
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  tabItem: { flex: 1, minHeight: 38, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  tabItemActive: { backgroundColor: SpaceforgeTheme.colors.surface },
  tabText: { color: SpaceforgeTheme.colors.textSecondary, fontSize: 12, fontWeight: '600' },
  tabTextActive: { color: SpaceforgeTheme.colors.primaryOrange },
  section: { gap: 12 },
  title: { color: SpaceforgeTheme.colors.textPrimary, fontSize: 22, fontWeight: '700' },
  subtitle: { color: SpaceforgeTheme.colors.technicalTeal, fontSize: 13, fontWeight: '600' },
  body: { color: SpaceforgeTheme.colors.textSecondary, fontSize: 14, lineHeight: 21 },
  card: {
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    padding: 16,
    gap: 10,
  },
  cardActive: { borderColor: SpaceforgeTheme.colors.primaryOrange },
  sectionLabel: {
    color: SpaceforgeTheme.colors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: SpaceforgeTheme.colors.border,
  },
  specLabel: { color: SpaceforgeTheme.colors.textSecondary, fontSize: 13 },
  specValue: { color: SpaceforgeTheme.colors.textPrimary, fontSize: 13, fontWeight: '600' },
  compTitle: { color: SpaceforgeTheme.colors.textPrimary, fontSize: 16, fontWeight: '700' },
  compPurpose: { color: SpaceforgeTheme.colors.textSecondary, fontSize: 13, lineHeight: 19 },
  compDetails: { marginTop: 6, paddingTop: 10, borderTopWidth: 1, borderTopColor: SpaceforgeTheme.colors.border, gap: 4 },
  detailLabel: { color: SpaceforgeTheme.colors.textPrimary, fontSize: 12, fontWeight: '700', marginTop: 4 },
  detailBody: { color: SpaceforgeTheme.colors.textSecondary, fontSize: 13, lineHeight: 18 },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: SpaceforgeTheme.colors.lightOrange,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: { color: SpaceforgeTheme.colors.primaryOrange, fontSize: 11, fontWeight: '700' },
  sliderBlock: { gap: 4, marginTop: 4 },
  sliderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  monoVal: { color: SpaceforgeTheme.colors.textPrimary, fontSize: 13, fontFamily: SpaceforgeTheme.fonts.mono, fontWeight: '700' },
  resultGrid: { flexDirection: 'row', gap: 10, marginTop: 8 },
  resultBox: {
    flex: 1,
    backgroundColor: SpaceforgeTheme.colors.backgroundSecondary,
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  resultLabel: { color: SpaceforgeTheme.colors.textSecondary, fontSize: 11, fontWeight: '600' },
  resultValue: { color: SpaceforgeTheme.colors.textPrimary, fontSize: 18, fontWeight: '700', fontFamily: SpaceforgeTheme.fonts.mono },
  summaryText: { color: SpaceforgeTheme.colors.technicalTeal, fontSize: 13, fontWeight: '600', marginTop: 4 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    backgroundColor: SpaceforgeTheme.colors.backgroundSecondary,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
  },
  chipActive: { backgroundColor: SpaceforgeTheme.colors.lightOrange, borderColor: SpaceforgeTheme.colors.primaryOrange },
  chipText: { color: SpaceforgeTheme.colors.textSecondary, fontSize: 12, fontWeight: '600' },
  chipTextActive: { color: SpaceforgeTheme.colors.primaryOrange },
  textArea: {
    backgroundColor: SpaceforgeTheme.colors.canvas,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    padding: 12,
    minHeight: 88,
    textAlignVertical: 'top',
    color: SpaceforgeTheme.colors.textPrimary,
    fontSize: 13,
  },
  rubricBox: {
    marginTop: 8,
    padding: 12,
    borderRadius: 12,
    backgroundColor: SpaceforgeTheme.colors.successSoft,
    gap: 4,
  },
  primaryBtn: {
    backgroundColor: SpaceforgeTheme.colors.primaryOrange,
    borderRadius: 12,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  primaryBtnText: { color: SpaceforgeTheme.colors.white, fontSize: 14, fontWeight: '700' },
  secondaryBtn: {
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: { color: SpaceforgeTheme.colors.textPrimary, fontSize: 14, fontWeight: '600' },
  pressed: { opacity: 0.85 },
});
