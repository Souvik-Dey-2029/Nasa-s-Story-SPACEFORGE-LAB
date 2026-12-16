import React, { useMemo, useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import {
  DEFAULT_ROVER_CONFIG,
  RESCUE_SCENARIOS,
  evaluateRescueScenario,
  simulateRoverPower,
  type ExperimentRecord,
  type RoverConfig,
} from '../../packages/spaceforge-core/src/index';

type MobileTab = 'home' | 'lab' | 'rescue' | 'experiments';

const COLORS = {
  bg: '#0A0E14',
  surface: '#111925',
  elevated: '#182230',
  border: '#273446',
  text: '#F2F5F8',
  muted: '#98A6B7',
  gold: '#D6A85F',
  blue: '#63A8D8',
  success: '#54B88A',
  danger: '#DB6B6B',
};

export default function App() {
  const [tab, setTab] = useState<MobileTab>('home');
  const [config, setConfig] = useState<RoverConfig>(DEFAULT_ROVER_CONFIG);
  const [experiments, setExperiments] = useState<ExperimentRecord[]>([]);

  const [scenarioIdx, setScenarioIdx] = useState(0);
  const scenario = RESCUE_SCENARIOS[scenarioIdx];
  const [rescueDriveHrs, setRescueDriveHrs] = useState(scenario.recommendedDecision.driveHoursPerDay);
  const [rescueScienceHrs, setRescueScienceHrs] = useState(scenario.recommendedDecision.scienceHoursPerDay);

  const labResult = useMemo(() => simulateRoverPower(config), [config]);
  const rescueOutcome = useMemo(
    () =>
      evaluateRescueScenario(scenario, scenario.defaultFailure, {
        driveHoursPerDay: rescueDriveHrs,
        scienceHoursPerDay: rescueScienceHrs,
        commsHoursPerDay: 0.5,
        panelUpgradeW: 0,
        batteryUpgradeWh: 0,
      }),
    [scenario, rescueDriveHrs, rescueScienceHrs]
  );

  const saveCurrentExperiment = () => {
    setExperiments((prev) => [
      {
        id: `mob-${Date.now()}`,
        title: config.name,
        module: 'engineering-lab',
        createdAt: new Date().toISOString(),
        config,
        result: labResult,
      },
      ...prev,
    ]);
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <Text style={styles.brandTitle}>SPACEFORGE LAB</Text>
        <Text style={styles.brandSub}>MOBILE ENGINEERING WORKSPACE</Text>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent}>
        {tab === 'home' && (
          <View style={styles.section}>
            <View style={styles.card}>
              <Text style={styles.badge}>EDUCATIONAL SIMULATION</Text>
              <Text style={styles.h1}>Build. Experiment. Simulate.</Text>
              <Text style={styles.body}>
                Configure rover power budgets, diagnose Mission Rescue crises, and compare
                engineering trade-offs using the shared SPACEFORGE calculation core.
              </Text>
              <Pressable style={styles.btnPrimary} onPress={() => setTab('lab')}>
                <Text style={styles.btnPrimaryText}>Open Engineering Lab</Text>
              </Pressable>
            </View>
          </View>
        )}

        {tab === 'lab' && (
          <View style={styles.section}>
            <View style={styles.card}>
              <Text style={styles.h2}>Rover Power Budget</Text>
              <Text style={styles.mono}>
                Status: {labResult.viable ? 'VIABLE' : 'ENERGY DEFICIT'}
              </Text>
              <Text style={styles.mono}>
                Gen: {labResult.dailyGenerationWh} Wh | Cons: {labResult.dailyConsumptionWh} Wh
              </Text>
              <Text style={styles.mono}>
                Net: {labResult.netDailyEnergyWh} Wh/day | Final SOC: {labResult.finalSocPct}%
              </Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.label}>Solar Panel Rated: {config.solarPanelRatedW} W</Text>
              <View style={styles.row}>
                <Pressable
                  style={styles.btnSecondary}
                  onPress={() =>
                    setConfig((c) => ({ ...c, solarPanelRatedW: Math.max(40, c.solarPanelRatedW - 20) }))
                  }
                >
                  <Text style={styles.btnSecondaryText}>-20 W</Text>
                </Pressable>
                <Pressable
                  style={styles.btnSecondary}
                  onPress={() =>
                    setConfig((c) => ({ ...c, solarPanelRatedW: Math.min(600, c.solarPanelRatedW + 20) }))
                  }
                >
                  <Text style={styles.btnSecondaryText}>+20 W</Text>
                </Pressable>
              </View>

              <Text style={[styles.label, { marginTop: 12 }]}>
                Drive Hours/Sol: {config.driveHoursPerDay} hrs
              </Text>
              <View style={styles.row}>
                <Pressable
                  style={styles.btnSecondary}
                  onPress={() =>
                    setConfig((c) => ({ ...c, driveHoursPerDay: Math.max(0, c.driveHoursPerDay - 0.5) }))
                  }
                >
                  <Text style={styles.btnSecondaryText}>-0.5 hr</Text>
                </Pressable>
                <Pressable
                  style={styles.btnSecondary}
                  onPress={() =>
                    setConfig((c) => ({ ...c, driveHoursPerDay: Math.min(8, c.driveHoursPerDay + 0.5) }))
                  }
                >
                  <Text style={styles.btnSecondaryText}>+0.5 hr</Text>
                </Pressable>
              </View>

              <Pressable style={[styles.btnPrimary, { marginTop: 14 }]} onPress={saveCurrentExperiment}>
                <Text style={styles.btnPrimaryText}>Save Experiment</Text>
              </Pressable>
            </View>
          </View>
        )}

        {tab === 'rescue' && (
          <View style={styles.section}>
            <View style={styles.card}>
              <Text style={styles.h2}>{scenario.title}</Text>
              <Text style={styles.body}>{scenario.briefing}</Text>
              <Text style={styles.mono}>
                Outcome: {rescueOutcome.objectiveCompleted ? 'COMPLETED' : 'AT RISK'} ({rescueOutcome.daysAchieved} sols)
              </Text>
              <View style={[styles.row, { marginTop: 10 }]}>
                {RESCUE_SCENARIOS.map((s, idx) => (
                  <Pressable
                    key={s.id}
                    style={idx === scenarioIdx ? styles.btnPrimary : styles.btnSecondary}
                    onPress={() => setScenarioIdx(idx)}
                  >
                    <Text style={idx === scenarioIdx ? styles.btnPrimaryText : styles.btnSecondaryText}>
                      #{idx + 1}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={styles.card}>
              <Text style={styles.label}>Drive Hours/Sol: {rescueDriveHrs}</Text>
              <View style={styles.row}>
                <Pressable
                  style={styles.btnSecondary}
                  onPress={() => setRescueDriveHrs((h) => Math.max(0, h - 0.5))}
                >
                  <Text style={styles.btnSecondaryText}>-0.5</Text>
                </Pressable>
                <Pressable
                  style={styles.btnSecondary}
                  onPress={() => setRescueDriveHrs((h) => Math.min(5, h + 0.5))}
                >
                  <Text style={styles.btnSecondaryText}>+0.5</Text>
                </Pressable>
              </View>

              <Text style={[styles.label, { marginTop: 12 }]}>Science Hours/Sol: {rescueScienceHrs}</Text>
              <View style={styles.row}>
                <Pressable
                  style={styles.btnSecondary}
                  onPress={() => setRescueScienceHrs((h) => Math.max(0, h - 0.5))}
                >
                  <Text style={styles.btnSecondaryText}>-0.5</Text>
                </Pressable>
                <Pressable
                  style={styles.btnSecondary}
                  onPress={() => setRescueScienceHrs((h) => Math.min(6, h + 0.5))}
                >
                  <Text style={styles.btnSecondaryText}>+0.5</Text>
                </Pressable>
              </View>
            </View>
          </View>
        )}

        {tab === 'experiments' && (
          <View style={styles.section}>
            <View style={styles.card}>
              <Text style={styles.h2}>Saved Experiments ({experiments.length})</Text>
              {experiments.length === 0 ? (
                <Text style={styles.body}>Save an experiment from the Engineering Lab tab.</Text>
              ) : (
                experiments.map((exp) => (
                  <View key={exp.id} style={styles.expItem}>
                    <Text style={styles.label}>{exp.title}</Text>
                    <Text style={styles.mono}>
                      Final SOC: {exp.result.finalSocPct}% · {exp.result.viable ? 'VIABLE' : 'DEFICIT'}
                    </Text>
                  </View>
                ))
              )}
            </View>
          </View>
        )}
      </ScrollView>

      <View style={styles.tabBar}>
        {(
          [
            ['home', 'Home'],
            ['lab', 'Lab'],
            ['rescue', 'Rescue'],
            ['experiments', 'Saved'],
          ] as const
        ).map(([id, label]) => (
          <Pressable
            key={id}
            style={[styles.tabBtn, tab === id && styles.tabBtnActive]}
            onPress={() => setTab(id)}
          >
            <Text style={[styles.tabText, tab === id && styles.tabTextActive]}>{label}</Text>
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  brandTitle: { color: COLORS.text, fontSize: 18, fontWeight: '700', letterSpacing: 1 },
  brandSub: { color: COLORS.gold, fontSize: 11, fontWeight: '600', marginTop: 2 },
  scroll: { flex: 1 },
  scrollContent: { padding: 16 },
  section: { gap: 14 },
  card: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 16,
  },
  badge: { color: COLORS.gold, fontSize: 11, fontWeight: '700', marginBottom: 6 },
  h1: { color: COLORS.text, fontSize: 22, fontWeight: '700', marginBottom: 8 },
  h2: { color: COLORS.text, fontSize: 17, fontWeight: '600', marginBottom: 8 },
  body: { color: COLORS.muted, fontSize: 14, lineHeight: 20, marginBottom: 12 },
  label: { color: COLORS.text, fontSize: 14, fontWeight: '600', marginBottom: 6 },
  mono: { color: COLORS.blue, fontSize: 13, marginBottom: 4 },
  row: { flexDirection: 'row', gap: 10 },
  btnPrimary: {
    backgroundColor: COLORS.gold,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignItems: 'center',
  },
  btnPrimaryText: { color: COLORS.bg, fontWeight: '700', fontSize: 14 },
  btnSecondary: {
    backgroundColor: COLORS.elevated,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 6,
  },
  btnSecondaryText: { color: COLORS.text, fontWeight: '600', fontSize: 13 },
  expItem: {
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginTop: 6,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  tabBtn: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  tabBtnActive: { borderTopWidth: 2, borderTopColor: COLORS.gold },
  tabText: { color: COLORS.muted, fontSize: 13, fontWeight: '600' },
  tabTextActive: { color: COLORS.text },
});
