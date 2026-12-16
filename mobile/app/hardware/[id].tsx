import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { HARDWARE_CATALOG } from '../../constants/hardwareCatalog';
import { SpaceforgeTheme } from '../../constants/theme';

export default function HardwareDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = HARDWARE_CATALOG.find((h) => h.id === id) ?? HARDWARE_CATALOG[0];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.eyebrow}>
        {item.category.toUpperCase()} · {item.mission} ({item.year})
      </Text>
      <Text style={styles.title}>{item.name}</Text>
      <Text style={styles.body}>{item.description}</Text>

      <View style={styles.card}>
        <Text style={styles.sectionLabel}>VERIFIED SPECIFICATIONS</Text>
        {item.specs.map((s) => (
          <View key={s.label} style={styles.specRow}>
            <Text style={styles.specLabel}>{s.label}</Text>
            <Text style={styles.specValue}>{s.value}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.attribution}>{item.attribution}</Text>

      {item.relatedChallengeId && (
        <Pressable
          style={styles.challengeBtn}
          onPress={() => router.push('/(tabs)/challenges')}
          accessibilityRole="button"
        >
          <Text style={styles.challengeBtnText}>TRY AN ENGINEERING CHALLENGE</Text>
        </Pressable>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: SpaceforgeTheme.colors.background },
  content: { padding: 20, gap: 16 },
  eyebrow: { color: SpaceforgeTheme.colors.accent, fontSize: 11, fontWeight: '600', letterSpacing: 1.2 },
  title: { color: SpaceforgeTheme.colors.textPrimary, fontSize: 22, fontWeight: '700' },
  body: { color: SpaceforgeTheme.colors.textSecondary, fontSize: 15, lineHeight: 22 },
  card: {
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    borderRadius: SpaceforgeTheme.radius,
    padding: 16,
    gap: 10,
  },
  sectionLabel: { color: SpaceforgeTheme.colors.textMuted, fontSize: 11, fontWeight: '600', letterSpacing: 1.2 },
  specRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  specLabel: { color: SpaceforgeTheme.colors.textSecondary, fontSize: 13 },
  specValue: { color: SpaceforgeTheme.colors.textPrimary, fontSize: 13, fontWeight: '600' },
  attribution: { color: SpaceforgeTheme.colors.textMuted, fontSize: 12, lineHeight: 18 },
  challengeBtn: {
    backgroundColor: SpaceforgeTheme.colors.textPrimary,
    borderRadius: SpaceforgeTheme.radius,
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  challengeBtnText: {
    color: SpaceforgeTheme.colors.background,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
});
