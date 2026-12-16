import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  RESCUE_SCENARIOS,
  evaluateRescueScenario,
  type RescueOutcome,
} from '../../../packages/spaceforge-core/src/index';
import { SpaceforgeTheme } from '../../constants/theme';

export default function ChallengesScreen() {
  const [results, setResults] = useState<Record<string, RescueOutcome>>({});

  const handleRunChallenge = (scenarioId: string) => {
    const scenario = RESCUE_SCENARIOS.find((s) => s.id === scenarioId);
    if (!scenario) return;
    const evaluation = evaluateRescueScenario(
      scenario,
      scenario.defaultFailure,
      scenario.recommendedDecision
    );
    setResults((prev) => ({ ...prev, [scenarioId]: evaluation }));
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.sectionLabel}>DETERMINISTIC MISSION CHALLENGES</Text>
      {RESCUE_SCENARIOS.map((sc) => {
        const evalRes = results[sc.id];
        return (
          <View key={sc.id} style={styles.card}>
            <Text style={styles.title}>{sc.title}</Text>
            <Text style={styles.desc}>{sc.briefing}</Text>
            <Text style={styles.constraint}>Objective: {sc.missionObjective}</Text>

            <Pressable
              style={styles.btn}
              onPress={() => handleRunChallenge(sc.id)}
              accessibilityRole="button"
            >
              <Text style={styles.btnText}>RUN CHALLENGE</Text>
            </Pressable>

            {evalRes && (
              <View style={styles.resultBox}>
                <Text
                  style={[
                    styles.status,
                    {
                      color: evalRes.objectiveCompleted
                        ? SpaceforgeTheme.colors.success
                        : SpaceforgeTheme.colors.danger,
                    },
                  ]}
                >
                  {evalRes.objectiveCompleted ? 'OBJECTIVE COMPLETED' : 'OBJECTIVE FAILED'} ·{' '}
                  {evalRes.daysAchieved}/{sc.targetDays} Days
                </Text>
                <Text style={styles.desc}>{evalRes.consequences.join(' ')}</Text>
              </View>
            )}
          </View>
        );
      })}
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
  title: { color: SpaceforgeTheme.colors.textPrimary, fontSize: 16, fontWeight: '700' },
  desc: { color: SpaceforgeTheme.colors.textSecondary, fontSize: 13, lineHeight: 19 },
  constraint: { color: SpaceforgeTheme.colors.accent, fontSize: 12, fontWeight: '600' },
  btn: {
    marginTop: 4,
    backgroundColor: SpaceforgeTheme.colors.surfaceElevated,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.accent,
    borderRadius: SpaceforgeTheme.radius,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnText: { color: SpaceforgeTheme.colors.accent, fontSize: 12, fontWeight: '700', letterSpacing: 0.8 },
  resultBox: {
    marginTop: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: SpaceforgeTheme.colors.border,
    gap: 4,
  },
  status: { fontSize: 13, fontWeight: '700' },
});
