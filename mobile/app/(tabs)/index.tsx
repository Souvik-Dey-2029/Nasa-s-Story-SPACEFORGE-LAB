import { useCallback, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { AppIcon } from '../../components/AppIcons';
import { SnapCarousel } from '../../components/SnapCarousel';
import { HARDWARE_CATALOG, type HardwareItem } from '../../constants/hardwareCatalog';
import { SpaceforgeTheme } from '../../constants/theme';
import { listExperiments, type SavedExperiment } from '../../services/storage/experimentsDb';

export default function HomeScreen() {
  const router = useRouter();
  const [recent, setRecent] = useState<SavedExperiment | null>(null);
  const featured = HARDWARE_CATALOG.filter((h) => Boolean(h.modelFile)).slice(0, 4);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      listExperiments().then((items) => {
        if (active) setRecent(items[0] ?? null);
      });
      return () => {
        active = false;
      };
    }, [])
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.greetingWrap}>
        <Text style={styles.greeting}>Good Morning</Text>
        <Text style={styles.subGreeting}>Continue exploring space.</Text>
      </View>

      {recent ? (
        <View style={styles.section}>
          <Pressable
            style={({ pressed }) => [styles.continueBanner, pressed && styles.pressed]}
            onPress={() => router.push('/(tabs)/work')}
            accessibilityRole="button"
          >
            <View style={styles.continueIcon}>
              <AppIcon name="lab" size={20} color={SpaceforgeTheme.colors.electricBlue} />
            </View>
            <View style={styles.continueBody}>
              <Text style={styles.continueLabel}>Continue Experiment</Text>
              <Text style={styles.continueTitle} numberOfLines={1}>
                {recent.name}
              </Text>
              <Text style={styles.continueSub} numberOfLines={1}>
                {recent.roverName} · {recent.result.finalSocPct.toFixed(1)}% SOC
              </Text>
            </View>
            <AppIcon name="chevron-right" size={18} color={SpaceforgeTheme.colors.electricBlue} />
          </Pressable>
        </View>
      ) : null}

      <View style={styles.quickRow}>
        <Pressable
          style={({ pressed }) => [styles.quickCard, pressed && styles.pressed]}
          onPress={() => router.push('/(tabs)/explore')}
          accessibilityRole="button"
        >
          <View style={styles.quickIcon}>
            <AppIcon name="explore" size={20} color={SpaceforgeTheme.colors.electricBlue} />
          </View>
          <Text style={styles.quickLabel}>Explore Hardware</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.quickCard, pressed && styles.pressed]}
          onPress={() => router.push('/(tabs)/lab')}
          accessibilityRole="button"
        >
          <View style={styles.quickIcon}>
            <AppIcon name="lab" size={20} color={SpaceforgeTheme.colors.cyan} />
          </View>
          <Text style={styles.quickLabel}>Engineering Lab</Text>
        </Pressable>

        <Pressable
          style={({ pressed }) => [styles.quickCard, pressed && styles.pressed]}
          onPress={() => router.push('/(tabs)/challenges')}
          accessibilityRole="button"
        >
          <View style={styles.quickIcon}>
            <AppIcon name="challenges" size={20} color={SpaceforgeTheme.colors.warning} />
          </View>
          <Text style={styles.quickLabel}>Challenges</Text>
        </Pressable>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Featured Hardware</Text>
        <Pressable onPress={() => router.push('/(tabs)/explore')} accessibilityRole="button">
          <Text style={styles.linkText}>See all</Text>
        </Pressable>
      </View>

      <SnapCarousel<HardwareItem>
        items={featured}
        keyExtractor={(item) => item.id}
        renderItem={(item) => (
          <Pressable
            style={({ pressed }) => [styles.featureCard, pressed && styles.pressed]}
            onPress={() => router.push(`/hardware/${item.id}`)}
            accessibilityRole="button"
          >
            <View style={styles.featureTop}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>
                  {item.category} · {item.year}
                </Text>
              </View>
              {item.modelFile ? (
                <View style={styles.modelPill}>
                  <Text style={styles.modelPillText}>3D</Text>
                </View>
              ) : null}
            </View>
            <Text style={styles.featureTitle} numberOfLines={2}>
              {item.name}
            </Text>
            <Text style={styles.featureMission}>{item.mission}</Text>
            <View style={styles.featureFooter}>
              <Text style={styles.featureMeta}>{item.organization}</Text>
              <AppIcon name="chevron-right" size={16} color={SpaceforgeTheme.colors.electricBlue} />
            </View>
          </Pressable>
        )}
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
    paddingBottom: 28,
    gap: 18,
  },
  greetingWrap: {
    paddingHorizontal: SpaceforgeTheme.spacing.lg,
    paddingTop: SpaceforgeTheme.spacing.lg,
    gap: 2,
  },
  greeting: {
    fontSize: 26,
    fontWeight: '700',
    color: SpaceforgeTheme.colors.textPrimary,
  },
  subGreeting: {
    fontSize: 14,
    color: SpaceforgeTheme.colors.textSecondary,
  },
  section: {
    paddingHorizontal: SpaceforgeTheme.spacing.lg,
  },
  continueBanner: {
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    borderRadius: SpaceforgeTheme.radii.card,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  continueIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: SpaceforgeTheme.colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueBody: {
    flex: 1,
    gap: 2,
  },
  continueLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: SpaceforgeTheme.colors.cyan,
  },
  continueTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: SpaceforgeTheme.colors.textPrimary,
  },
  continueSub: {
    fontSize: 12,
    color: SpaceforgeTheme.colors.textSecondary,
    fontFamily: SpaceforgeTheme.fonts.mono,
  },
  quickRow: {
    paddingHorizontal: SpaceforgeTheme.spacing.lg,
    flexDirection: 'row',
    gap: 10,
  },
  quickCard: {
    flex: 1,
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    borderRadius: SpaceforgeTheme.radii.card,
    padding: 14,
    gap: 10,
    alignItems: 'flex-start',
  },
  quickIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: SpaceforgeTheme.colors.backgroundSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: SpaceforgeTheme.colors.textPrimary,
    lineHeight: 16,
  },
  pressed: {
    opacity: 0.85,
  },
  sectionHeader: {
    paddingHorizontal: SpaceforgeTheme.spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: SpaceforgeTheme.colors.textPrimary,
  },
  linkText: {
    fontSize: 13,
    fontWeight: '600',
    color: SpaceforgeTheme.colors.electricBlue,
  },
  featureCard: {
    backgroundColor: SpaceforgeTheme.colors.card,
    borderRadius: SpaceforgeTheme.radii.card,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    padding: 18,
    gap: 10,
  },
  featureTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  badge: {
    backgroundColor: SpaceforgeTheme.colors.backgroundSecondary,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: SpaceforgeTheme.radii.pill,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: SpaceforgeTheme.colors.textSecondary,
  },
  modelPill: {
    backgroundColor: SpaceforgeTheme.colors.accentSoft,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: SpaceforgeTheme.radii.pill,
  },
  modelPillText: {
    fontSize: 11,
    fontWeight: '700',
    color: SpaceforgeTheme.colors.electricBlue,
    fontFamily: SpaceforgeTheme.fonts.mono,
  },
  featureTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: SpaceforgeTheme.colors.textPrimary,
    lineHeight: 22,
  },
  featureMission: {
    fontSize: 13,
    color: SpaceforgeTheme.colors.cyan,
    fontWeight: '500',
  },
  featureFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  featureMeta: {
    fontSize: 12,
    color: SpaceforgeTheme.colors.textMuted,
  },
});
