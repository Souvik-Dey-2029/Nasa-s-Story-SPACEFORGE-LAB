import { useCallback, useState } from 'react';
import { Dimensions, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { SpaceforgeTheme } from '../../constants/theme';
import { HARDWARE_CATALOG } from '../../constants/hardwareCatalog';
import { listExperiments, type SavedExperiment } from '../../services/storage/experimentsDb';
import { CapsuleButton, EnterKeyButton } from '../../components/SpaceforgeShapes';

const CARD_WIDTH = Dimensions.get('window').width - 64;

export default function HomeScreen() {
  const router = useRouter();
  const [recent, setRecent] = useState<SavedExperiment | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const featured = HARDWARE_CATALOG.slice(0, 4);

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
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>SPACEFORGE LAB</Text>
        <Text style={styles.heading}>Explore space hardware. Experiment with engineering. Understand missions.</Text>
      </View>

      {recent && (
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>CONTINUE EXPERIMENTING</Text>
          <Pressable
            style={styles.recentCard}
            onPress={() => router.push('/(tabs)/work')}
            accessibilityRole="button"
          >
            <Text style={styles.cardTitle}>{recent.name}</Text>
            <Text style={styles.cardSub}>
              {recent.roverName} · {recent.result.viable ? 'Viable' : 'Energy Deficit'} ·{' '}
              {recent.result.finalSocPct.toFixed(1)}% SOC
            </Text>
          </Pressable>
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>QUICK ACTIONS</Text>
        <EnterKeyButton
          label="Start Engineering Lab"
          onPress={() => router.push('/(tabs)/lab')}
        />
        <CapsuleButton
          label="Explore Space Hardware"
          onPress={() => router.push('/(tabs)/explore')}
        />
        <CapsuleButton
          label="Try a Mission Challenge"
          onPress={() => router.push('/(tabs)/challenges')}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>FEATURED HARDWARE</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={CARD_WIDTH + 12}
          decelerationRate="fast"
          contentContainerStyle={{ gap: 12 }}
          onMomentumScrollEnd={(e) => {
            const idx = Math.round(e.nativeEvent.contentOffset.x / (CARD_WIDTH + 12));
            setActiveSlide(Math.max(0, Math.min(featured.length - 1, idx)));
          }}
        >
          {featured.map((item) => (
            <Pressable
              key={item.id}
              style={[styles.card, { width: CARD_WIDTH }]}
              onPress={() => router.push(`/hardware/${item.id}`)}
              accessibilityRole="button"
            >
              <Text style={styles.eyebrow}>
                {item.category.toUpperCase()} · {item.year}
              </Text>
              <Text style={styles.cardTitle}>{item.name}</Text>
              <Text style={styles.cardSub} numberOfLines={2}>
                {item.description}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
        <View style={styles.dots}>
          {featured.map((item, i) => (
            <View
              key={item.id}
              style={[styles.dot, i === activeSlide && styles.dotActive]}
            />
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: SpaceforgeTheme.colors.background },
  content: { padding: 20, gap: 24 },
  hero: { gap: 8 },
  eyebrow: {
    color: SpaceforgeTheme.colors.accent,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.6,
  },
  heading: {
    color: SpaceforgeTheme.colors.textPrimary,
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 28,
  },
  section: { gap: 10 },
  sectionLabel: {
    color: SpaceforgeTheme.colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.4,
  },
  primaryBtn: {
    backgroundColor: SpaceforgeTheme.colors.textPrimary,
    borderRadius: SpaceforgeTheme.radius,
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  primaryBtnText: {
    color: SpaceforgeTheme.colors.background,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  secondaryBtn: {
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    borderRadius: SpaceforgeTheme.radius,
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  secondaryBtnText: {
    color: SpaceforgeTheme.colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
  recentCard: {
    backgroundColor: SpaceforgeTheme.colors.surfaceElevated,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.accent,
    borderRadius: SpaceforgeTheme.radius,
    padding: 16,
    gap: 4,
  },
  card: {
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    borderRadius: SpaceforgeTheme.radius,
    padding: 16,
    gap: 4,
  },
  cardTitle: { color: SpaceforgeTheme.colors.textPrimary, fontSize: 15, fontWeight: '600' },
  cardSub: { color: SpaceforgeTheme.colors.textSecondary, fontSize: 13 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 4 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: SpaceforgeTheme.colors.border },
  dotActive: { width: 16, backgroundColor: SpaceforgeTheme.colors.accent },
});
