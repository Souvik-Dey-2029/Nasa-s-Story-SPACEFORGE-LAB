import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import {
  RESCUE_SCENARIOS,
  evaluateRescueScenario,
  type RescueOutcome,
  type RescueScenario,
} from '../../../packages/spaceforge-core/src/index';
import { SnapCarousel } from '../../components/SnapCarousel';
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
      <View style={styles.header}>
        <Text style={styles.overline}>MISSION RESCUE</Text>
        <Text style={styles.heading}>Featured Challenges</Text>
      </View>

      <SnapCarousel<RescueScenario>
        items={RESCUE_SCENARIOS}
        keyExtractor={(sc) => sc.id}
        renderItem={(sc) => {
          const evalRes = results[sc.id];
          return (
            <View style={styles.featureCard}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>SCENARIO</Text>
              </View>
              <Text style={styles.cardTitle}>{sc.title}</Text>
              <Text style={styles.objective} numberOfLines={2}>
                {sc.missionObjective}
              </Text>

              {evalRes ? (
                <View style={styles.resultBox}>
                  <Text
                    style={[
                      styles.resultMetric,
                      {
                        color: evalRes.objectiveCompleted
                          ? SpaceforgeTheme.colors.success
                          : SpaceforgeTheme.colors.danger,
                      },
                    ]}
                  >
                    {evalRes.objectiveCompleted ? 'COMPLETED' : 'FAILED'} · {evalRes.daysAchieved}d ·{' '}
                    {evalRes.simulation.finalSocPct.toFixed(1)}% SOC
                  </Text>
                </View>
              ) : null}

              <Pressable
                style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
                onPress={() => handleRunChallenge(sc.id)}
                accessibilityRole="button"
              >
                <Text style={styles.primaryBtnText}>
                  {evalRes ? 'Re-run Challenge' : 'Start Challenge'}
                </Text>
              </Pressable>
            </View>
          );
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SpaceforgeTheme.colors.canvas,
  },
  content: {
    paddingBottom: 32,
    gap: 16,
  },
  header: {
    paddingHorizontal: SpaceforgeTheme.spacing.lg,
    paddingTop: SpaceforgeTheme.spacing.lg,
    gap: 4,
  },
  overline: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.1,
    color: SpaceforgeTheme.colors.cyan,
  },
  heading: {
    fontSize: 22,
    fontWeight: '700',
    color: SpaceforgeTheme.colors.textPrimary,
  },
  featureCard: {
    backgroundColor: SpaceforgeTheme.colors.card,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    borderRadius: SpaceforgeTheme.radii.card,
    padding: 18,
    gap: 12,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: SpaceforgeTheme.colors.warningSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: SpaceforgeTheme.radii.pill,
  },
  badgeText: {
    color: SpaceforgeTheme.colors.warning,
    fontSize: 11,
    fontWeight: '700',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: SpaceforgeTheme.colors.textPrimary,
  },
  objective: {
    fontSize: 14,
    lineHeight: 20,
    color: SpaceforgeTheme.colors.textSecondary,
  },
  resultBox: {
    backgroundColor: SpaceforgeTheme.colors.backgroundSecondary,
    borderRadius: SpaceforgeTheme.radii.sm,
    padding: 10,
  },
  resultMetric: {
    fontSize: 12,
    fontWeight: '700',
    fontFamily: SpaceforgeTheme.fonts.mono,
  },
  primaryBtn: {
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
    fontSize: 14,
    fontWeight: '600',
  },
});
