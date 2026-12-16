import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ModelViewer3D } from '../../components/ModelViewer3D';
import { HARDWARE_CATALOG } from '../../constants/hardwareCatalog';
import { SpaceforgeTheme } from '../../constants/theme';

type DetailTab = 'Overview' | 'Systems' | 'Specs' | 'Mission';
const TABS: DetailTab[] = ['Overview', 'Systems', 'Specs', 'Mission'];

export default function HardwareDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = HARDWARE_CATALOG.find((h) => h.id === id) ?? HARDWARE_CATALOG[0];
  const [activeTab, setActiveTab] = useState<DetailTab>('Overview');

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <ModelViewer3D modelFile={item.modelFile} modelName={item.name} height={280} />

      <View style={styles.tabBar}>
        {TABS.map((tab) => {
          const active = activeTab === tab;
          return (
            <Pressable
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[styles.tabItem, active && styles.tabItemActive]}
              accessibilityRole="button"
            >
              <Text style={[styles.tabText, active && styles.tabTextActive]}>{tab}</Text>
            </Pressable>
          );
        })}
      </View>

      {activeTab === 'Overview' && (
        <View style={styles.section}>
          <Text style={styles.title}>{item.name}</Text>
          <Text style={styles.subtitle}>
            {item.mission} · {item.year}
          </Text>
          <Text style={styles.body}>{item.description}</Text>
        </View>
      )}

      {activeTab === 'Systems' && (
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>PRIMARY SYSTEMS</Text>
          {item.specs.map((s) => (
            <View key={s.label} style={styles.specRow}>
              <Text style={styles.specLabel}>{s.label}</Text>
              <Text style={styles.specValue}>{s.value}</Text>
            </View>
          ))}
        </View>
      )}

      {activeTab === 'Specs' && (
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>VERIFIED SPECIFICATIONS</Text>
          <View style={styles.specRow}>
            <Text style={styles.specLabel}>Organization</Text>
            <Text style={styles.specValue}>{item.organization}</Text>
          </View>
          <View style={styles.specRow}>
            <Text style={styles.specLabel}>Category</Text>
            <Text style={styles.specValue}>{item.category}</Text>
          </View>
          <View style={styles.specRow}>
            <Text style={styles.specLabel}>3D Asset</Text>
            <Text style={styles.specValue}>{item.modelFile ? 'Available (.glb)' : 'Unavailable'}</Text>
          </View>
        </View>
      )}

      {activeTab === 'Mission' && (
        <View style={styles.card}>
          <Text style={styles.sectionLabel}>MISSION PROVENANCE</Text>
          <Text style={styles.body}>{item.attribution}</Text>
        </View>
      )}

      <Pressable
        style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
        onPress={() =>
          router.push(item.relatedChallengeId ? '/(tabs)/challenges' : '/(tabs)/lab')
        }
        accessibilityRole="button"
      >
        <Text style={styles.primaryBtnText}>Try an Engineering Challenge</Text>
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
    padding: SpaceforgeTheme.spacing.lg,
    paddingBottom: 36,
    gap: 16,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: SpaceforgeTheme.colors.backgroundSecondary,
    borderRadius: SpaceforgeTheme.radii.input,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    padding: 4,
    gap: 4,
  },
  tabItem: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
  },
  tabItemActive: {
    backgroundColor: SpaceforgeTheme.colors.surface,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: SpaceforgeTheme.colors.textMuted,
  },
  tabTextActive: {
    color: SpaceforgeTheme.colors.textPrimary,
  },
  section: {
    gap: 6,
  },
  title: {
    color: SpaceforgeTheme.colors.textPrimary,
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 28,
  },
  subtitle: {
    color: SpaceforgeTheme.colors.cyan,
    fontSize: 13,
    fontWeight: '600',
  },
  body: {
    color: SpaceforgeTheme.colors.textSecondary,
    fontSize: 14,
    lineHeight: 21,
  },
  card: {
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    borderRadius: SpaceforgeTheme.radii.card,
    padding: 16,
    gap: 12,
  },
  sectionLabel: {
    color: SpaceforgeTheme.colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.1,
  },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  specLabel: {
    color: SpaceforgeTheme.colors.textSecondary,
    fontSize: 13,
  },
  specValue: {
    color: SpaceforgeTheme.colors.textPrimary,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'right',
    flexShrink: 1,
  },
  primaryBtn: {
    backgroundColor: SpaceforgeTheme.colors.brandBlue,
    borderRadius: SpaceforgeTheme.radii.button,
    minHeight: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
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
