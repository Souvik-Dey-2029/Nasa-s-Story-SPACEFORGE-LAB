import { useCallback, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import {
  ContinueExperimentBanner,
  HomeHeader,
  HomeHero,
  QuickActionTile,
} from '../../components/HomeComponents';
import { SnapCarousel } from '../../components/SnapCarousel';
import {
  getHardwareThumbnail,
  HARDWARE_CATALOG,
  type HardwareItem,
} from '../../constants/hardwareCatalog';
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
      <HomeHeader onSettingsPress={() => router.push('/settings')} />

      <HomeHero />

      {recent ? (
        <ContinueExperimentBanner
          title={recent.name}
          subtitle={`${recent.roverName} · ${recent.result.finalSocPct.toFixed(1)}% SOC`}
          onPress={() => router.push('/(tabs)/lab')}
        />
      ) : null}

      <View style={styles.quickRow}>
        <QuickActionTile
          icon="explore"
          label="Explore Hardware"
          tone="steel"
          onPress={() => router.push('/(tabs)/explore')}
        />
        <QuickActionTile
          icon="lab"
          label="Playground"
          tone="terracotta"
          onPress={() => router.push('/(tabs)/lab')}
        />
        <QuickActionTile
          icon="mission"
          label="Mission Lab"
          tone="terracotta"
          onPress={() => router.push('/mission-lab')}
        />
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Featured Hardware</Text>
        <Pressable onPress={() => router.push('/(tabs)/explore')} accessibilityRole="button">
          <Text style={styles.linkText}>View All →</Text>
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
            <Image
              source={getHardwareThumbnail(item)}
              style={styles.featureImage}
              resizeMode="cover"
            />
            <View style={styles.featureOverlay}>
              <Text style={styles.featureTitle} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={styles.featureMeta} numberOfLines={1}>
                {item.mission} · {item.category}
              </Text>
            </View>
          </Pressable>
        )}
      />

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Featured Missions</Text>
        <Pressable onPress={() => router.push('/mission-lab')} accessibilityRole="button">
          <Text style={styles.linkText}>Play →</Text>
        </Pressable>
      </View>

      <Pressable
        style={({ pressed }) => [styles.missionBanner, pressed && styles.pressed]}
        onPress={() => router.push('/mission-lab')}
        accessibilityRole="button"
      >
        <View style={{ flex: 1, gap: 3 }}>
          <Text style={styles.missionBannerTitle}>Opportunity: Meridiani Planum</Text>
          <Text style={styles.missionBannerSub}>
            30-min 3D Mars rover expedition · 6 progressive stages
          </Text>
        </View>
        <Text style={styles.missionBannerCta}>START</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SpaceforgeTheme.colors.canvas,
  },
  content: {
    paddingBottom: 16,
    gap: 12,
  },
  quickRow: {
    paddingHorizontal: SpaceforgeTheme.spacing.lg,
    flexDirection: 'row',
    gap: 10,
  },
  sectionHeader: {
    paddingHorizontal: SpaceforgeTheme.spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: SpaceforgeTheme.colors.ink,
  },
  linkText: {
    fontSize: 13,
    fontWeight: '600',
    color: SpaceforgeTheme.colors.terracotta,
  },
  featureCard: {
    borderRadius: SpaceforgeTheme.radii.card,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    overflow: 'hidden',
    height: 164,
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
    padding: 14,
    backgroundColor: 'rgba(32, 42, 51, 0.78)',
    gap: 2,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: SpaceforgeTheme.colors.white,
  },
  featureMeta: {
    fontSize: 12,
    color: '#D9D9D2',
  },
  pressed: {
    opacity: 0.88,
  },
  missionBanner: {
    marginHorizontal: SpaceforgeTheme.spacing.lg,
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderRadius: SpaceforgeTheme.radii.card,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  missionBannerTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: SpaceforgeTheme.colors.textPrimary,
  },
  missionBannerSub: {
    fontSize: 12,
    color: SpaceforgeTheme.colors.textSecondary,
  },
  missionBannerCta: {
    backgroundColor: SpaceforgeTheme.colors.primaryOrange,
    color: SpaceforgeTheme.colors.white,
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    overflow: 'hidden',
  },
});
