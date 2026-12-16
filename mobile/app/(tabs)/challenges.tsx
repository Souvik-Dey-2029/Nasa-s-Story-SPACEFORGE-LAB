import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  RESCUE_SCENARIOS,
  type RescueScenario,
} from '../../../packages/spaceforge-core/src/index';
import { AppIcon } from '../../components/AppIcons';
import { DifficultyBadge, type DifficultyLevel } from '../../components/DifficultyBadge';
import { SnapCarousel } from '../../components/SnapCarousel';
import { SpaceforgeTheme } from '../../constants/theme';

const DIFFICULTIES: DifficultyLevel[] = ['Medium', 'Easy', 'Hard'];

function getScenarioThumbnail(index: number) {
  if (index === 0) return require('../../assets/images/mars_rover_landscape.jpg');
  if (index === 1) return require('../../assets/images/lunar_lander.jpg');
  return require('../../assets/images/orbital_diagram.jpg');
}

export default function ChallengesScreen() {
  const router = useRouter();

  const handleStartChallenge = (scenario: RescueScenario) => {
    router.push({
      pathname: '/(tabs)/lab',
      params: { challengeId: scenario.id },
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.heading}>Mission Challenges</Text>
        <Text style={styles.subhead}>
          Solve real engineering problems from NASA-inspired missions.
        </Text>
      </View>

      <SnapCarousel<RescueScenario>
        items={RESCUE_SCENARIOS}
        keyExtractor={(sc) => sc.id}
        renderItem={(sc, idx) => (
          <View style={styles.featureCard}>
            <Image
              source={getScenarioThumbnail(idx)}
              style={styles.featureImage}
              resizeMode="cover"
            />
            <View style={styles.featureOverlay}>
              <View style={styles.badgeRow}>
                <DifficultyBadge level={DIFFICULTIES[idx % DIFFICULTIES.length]} />
              </View>
              <Text style={styles.featureTitle} numberOfLines={1}>
                {sc.title}
              </Text>
              <Text style={styles.featureObjective} numberOfLines={2}>
                {sc.missionObjective}
              </Text>
              <Pressable
                style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
                onPress={() => handleStartChallenge(sc)}
                accessibilityRole="button"
              >
                <Text style={styles.primaryBtnText}>Start Challenge →</Text>
              </Pressable>
            </View>
          </View>
        )}
      />

      <View style={styles.listSection}>
        <Text style={styles.sectionTitle}>All Challenges</Text>
        {RESCUE_SCENARIOS.map((sc, idx) => (
          <Pressable
            key={sc.id}
            style={({ pressed }) => [styles.rowCard, pressed && styles.pressed]}
            onPress={() => handleStartChallenge(sc)}
            accessibilityRole="button"
          >
            <Image
              source={getScenarioThumbnail(idx)}
              style={styles.rowThumb}
              resizeMode="cover"
            />
            <View style={styles.rowBody}>
              <Text style={styles.rowTitle} numberOfLines={1}>
                {sc.title}
              </Text>
              <Text style={styles.rowObj} numberOfLines={1}>
                {sc.missionObjective}
              </Text>
            </View>
            <DifficultyBadge level={DIFFICULTIES[idx % DIFFICULTIES.length]} />
            <AppIcon name="chevron-right" size={16} color={SpaceforgeTheme.colors.textMuted} />
          </Pressable>
        ))}
      </View>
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
  heading: {
    fontSize: 26,
    fontWeight: '700',
    color: SpaceforgeTheme.colors.ink,
  },
  subhead: {
    fontSize: 14,
    lineHeight: 20,
    color: SpaceforgeTheme.colors.textSecondary,
  },
  featureCard: {
    borderRadius: SpaceforgeTheme.radii.card,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    overflow: 'hidden',
    height: 250,
    backgroundColor: SpaceforgeTheme.colors.stageDark,
    position: 'relative',
  },
  featureImage: {
    width: '100%',
    height: '100%',
  },
  featureOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    top: 0,
    padding: 18,
    backgroundColor: 'rgba(32, 42, 51, 0.68)',
    justifyContent: 'flex-end',
    gap: 8,
  },
  badgeRow: {
    position: 'absolute',
    top: 14,
    right: 14,
  },
  featureTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: SpaceforgeTheme.colors.white,
  },
  featureObjective: {
    fontSize: 13,
    lineHeight: 18,
    color: '#E6E4DF',
  },
  primaryBtn: {
    marginTop: 4,
    backgroundColor: SpaceforgeTheme.colors.terracotta,
    borderRadius: SpaceforgeTheme.radii.button,
    minHeight: 46,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryBtnText: {
    color: SpaceforgeTheme.colors.white,
    fontSize: 14,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.88,
  },
  listSection: {
    paddingHorizontal: SpaceforgeTheme.spacing.lg,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: SpaceforgeTheme.colors.ink,
    marginBottom: 2,
  },
  rowCard: {
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    borderRadius: SpaceforgeTheme.radii.card,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowThumb: {
    width: 48,
    height: 48,
    borderRadius: 10,
  },
  rowBody: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: SpaceforgeTheme.colors.ink,
  },
  rowObj: {
    fontSize: 12,
    color: SpaceforgeTheme.colors.textSecondary,
  },
});
