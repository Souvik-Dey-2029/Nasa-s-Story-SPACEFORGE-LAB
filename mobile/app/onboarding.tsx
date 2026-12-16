import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppIcon, type IconName } from '../components/AppIcons';
import { SpaceforgeTheme } from '../constants/theme';

const ONBOARDING_KEY = 'spaceforge_onboarding_done';

const SLIDES: {
  id: string;
  icon: IconName;
  eyebrow: string;
  title: string;
  body: string;
}[] = [
  {
    id: 'explore',
    icon: 'explore',
    eyebrow: '01 · 3D HARDWARE',
    title: 'Explore Real Space Hardware.',
    body: 'Inspect NASA rovers, landers, and deep-space probes in an interactive 3D viewport.',
  },
  {
    id: 'systems',
    icon: 'lab',
    eyebrow: '02 · ENGINEERING LAB',
    title: 'Understand Engineering Systems.',
    body: 'Simulate solar generation, drive power, and battery state of charge across Martian sols.',
  },
  {
    id: 'challenges',
    icon: 'challenges',
    eyebrow: '03 · MISSION RESCUE',
    title: 'Solve Mission Challenges.',
    body: 'Respond to dust storms, power deficits, and terrain constraints with real engineering.',
  },
];

export default function OnboardingScreen() {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const slide = SLIDES[index];
  const isLast = index === SLIDES.length - 1;

  const finish = () => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(ONBOARDING_KEY, '1');
      } catch {
        // ignore storage errors
      }
    }
    router.replace('/(tabs)');
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Text style={styles.brand}>SPACEFORGE LAB</Text>
        <Pressable onPress={finish} style={styles.skipBtn} accessibilityRole="button">
          <Text style={styles.skipText}>Skip</Text>
        </Pressable>
      </View>

      <View style={styles.heroCard}>
        <View style={styles.iconRing}>
          <AppIcon name={slide.icon} size={44} color={SpaceforgeTheme.colors.electricBlue} />
        </View>
        <Text style={styles.eyebrow}>{slide.eyebrow}</Text>
        <Text style={styles.title}>{slide.title}</Text>
        <Text style={styles.body}>{slide.body}</Text>
      </View>

      <View style={styles.footer}>
        <View style={styles.dots}>
          {SLIDES.map((s, idx) => (
            <View
              key={s.id}
              style={[styles.dot, idx === index ? styles.dotActive : styles.dotInactive]}
            />
          ))}
        </View>

        <Pressable
          style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
          onPress={() => (isLast ? finish() : setIndex((i) => i + 1))}
          accessibilityRole="button"
        >
          <Text style={styles.primaryBtnText}>{isLast ? 'Enter Lab' : 'Continue'}</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SpaceforgeTheme.colors.canvas,
    paddingHorizontal: SpaceforgeTheme.spacing.lg,
    paddingTop: 52,
    paddingBottom: 36,
    justifyContent: 'space-between',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: {
    color: SpaceforgeTheme.colors.textSecondary,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.4,
  },
  skipBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    minHeight: 40,
    justifyContent: 'center',
  },
  skipText: {
    color: SpaceforgeTheme.colors.textSecondary,
    fontSize: 14,
    fontWeight: '600',
  },
  heroCard: {
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    borderRadius: SpaceforgeTheme.radii.card,
    padding: 28,
    gap: 14,
    alignItems: 'flex-start',
  },
  iconRing: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: SpaceforgeTheme.colors.accentSoft,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  eyebrow: {
    color: SpaceforgeTheme.colors.cyan,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    fontFamily: SpaceforgeTheme.fonts.mono,
  },
  title: {
    color: SpaceforgeTheme.colors.textPrimary,
    fontSize: 26,
    fontWeight: '700',
    lineHeight: 32,
  },
  body: {
    color: SpaceforgeTheme.colors.textSecondary,
    fontSize: 15,
    lineHeight: 22,
  },
  footer: {
    gap: 20,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  dotActive: {
    width: 22,
    backgroundColor: SpaceforgeTheme.colors.electricBlue,
  },
  dotInactive: {
    width: 6,
    backgroundColor: SpaceforgeTheme.colors.border,
  },
  primaryBtn: {
    backgroundColor: SpaceforgeTheme.colors.brandBlue,
    borderRadius: SpaceforgeTheme.radii.button,
    minHeight: 52,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pressed: {
    opacity: 0.88,
  },
  primaryBtnText: {
    color: SpaceforgeTheme.colors.white,
    fontSize: 15,
    fontWeight: '600',
  },
});
