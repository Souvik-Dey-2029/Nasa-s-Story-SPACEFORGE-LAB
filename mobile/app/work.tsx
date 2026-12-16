import { StyleSheet, Text, View } from 'react-native';
import { SpaceforgeTheme } from '../constants/theme';

export default function WorkScreen() {
  return (
    <View style={styles.container}>
      <View style={styles.emptyCard}>
        <Text style={styles.eyebrow}>SAVED WORK</Text>
        <Text style={styles.title}>No saved experiments yet</Text>
        <Text style={styles.body}>
          Experiments created in SPACEFORGE Desktop will appear here once cloud sync is enabled.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SpaceforgeTheme.colors.background,
    padding: SpaceforgeTheme.spacing.lg,
  },
  emptyCard: {
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    borderRadius: SpaceforgeTheme.radius,
    padding: SpaceforgeTheme.spacing.lg,
    gap: 8,
  },
  eyebrow: {
    color: SpaceforgeTheme.colors.textMuted,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.6,
  },
  title: {
    color: SpaceforgeTheme.colors.textPrimary,
    fontSize: 18,
    fontWeight: '600',
  },
  body: {
    color: SpaceforgeTheme.colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
});
