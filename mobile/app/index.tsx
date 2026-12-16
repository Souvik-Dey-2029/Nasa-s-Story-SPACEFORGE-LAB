import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SpaceforgeTheme } from '../constants/theme';

export default function HomeScreen() {
  const router = useRouter();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.eyebrow}>ORBITAL WORKSPACE</Text>
      <Text style={styles.heading}>UNDERSTAND SPACE.{'\n'}EXPERIMENT WITH{'\n'}ENGINEERING.</Text>
      <Text style={styles.body}>
        Explore historic space systems, test orbital parameters, and review your saved experiments.
      </Text>

      <View style={styles.section}>
        <TouchableOpacity
          style={styles.primaryCard}
          onPress={() => router.push('/explore')}
          accessibilityRole="button"
        >
          <Text style={styles.cardTitle}>Explore Systems</Text>
          <Text style={styles.cardSub}>Browse orbital &amp; mission engineering tools</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.card}
          onPress={() => router.push('/work')}
          accessibilityRole="button"
        >
          <Text style={styles.cardTitle}>Saved Work</Text>
          <Text style={styles.cardSub}>Continue where you left off</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SpaceforgeTheme.colors.background,
  },
  content: {
    padding: SpaceforgeTheme.spacing.lg,
    gap: SpaceforgeTheme.spacing.md,
  },
  eyebrow: {
    color: SpaceforgeTheme.colors.accent,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.8,
  },
  heading: {
    color: SpaceforgeTheme.colors.textPrimary,
    fontSize: 30,
    fontWeight: '700',
    lineHeight: 34,
    letterSpacing: -0.5,
  },
  body: {
    color: SpaceforgeTheme.colors.textSecondary,
    fontSize: 15,
    lineHeight: 22,
  },
  section: {
    marginTop: SpaceforgeTheme.spacing.md,
    gap: SpaceforgeTheme.spacing.md,
  },
  primaryCard: {
    backgroundColor: SpaceforgeTheme.colors.surfaceElevated,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.accent,
    borderRadius: SpaceforgeTheme.radius,
    padding: SpaceforgeTheme.spacing.md,
  },
  card: {
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    borderRadius: SpaceforgeTheme.radius,
    padding: SpaceforgeTheme.spacing.md,
  },
  cardTitle: {
    color: SpaceforgeTheme.colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  cardSub: {
    color: SpaceforgeTheme.colors.textSecondary,
    fontSize: 13,
  },
});
