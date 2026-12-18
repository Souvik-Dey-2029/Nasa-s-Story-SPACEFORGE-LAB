import { useEffect } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { OrbitLoader } from '../components/OrbitLoader';
import { SpaceforgeTheme } from '../constants/theme';

const ONBOARDING_KEY = 'spaceforge_onboarding_done';

export default function SplashScreen() {
  const router = useRouter();

  useEffect(() => {
    let active = true;
    const init = async () => {
      let done = false;
      if (Platform.OS === 'web' && typeof window !== 'undefined') {
        try {
          done = window.localStorage.getItem(ONBOARDING_KEY) === '1';
        } catch {
          done = false;
        }
      }
      if (!active) return;
      setTimeout(() => {
        if (active) router.replace(done ? '/(tabs)' : '/(tabs)');
      }, 350);
    };
    init();
    return () => {
      active = false;
    };
  }, [router]);

  return (
    <View style={styles.container}>
      <View style={styles.center}>
        <OrbitLoader size={64} />
        <Text style={styles.brand}>SPACEFORGE</Text>
        <Text style={styles.tagline}>Aerospace Engineering Lab</Text>
      </View>
      <Text style={styles.status}>Initializing workspace...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SpaceforgeTheme.colors.canvas,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 64,
    paddingHorizontal: 24,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  brand: {
    color: SpaceforgeTheme.colors.textPrimary,
    fontSize: 26,
    fontWeight: '700',
    letterSpacing: 2.2,
    marginTop: 8,
  },
  tagline: {
    color: SpaceforgeTheme.colors.cyan,
    fontSize: 14,
    fontWeight: '500',
    letterSpacing: 0.4,
  },
  status: {
    color: SpaceforgeTheme.colors.textMuted,
    fontSize: 12,
    fontFamily: SpaceforgeTheme.fonts.mono,
  },
});
