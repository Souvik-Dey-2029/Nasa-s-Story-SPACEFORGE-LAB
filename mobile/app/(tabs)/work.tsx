import { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { SpaceforgeTheme } from '../../constants/theme';
import {
  deleteExperiment,
  listExperiments,
  saveExperiment,
  type SavedExperiment,
} from '../../services/storage/experimentsDb';

type WorkFilter = 'All' | 'Viable' | 'Deficit';

export default function MyWorkScreen() {
  const router = useRouter();
  const [items, setItems] = useState<SavedExperiment[]>([]);
  const [filter, setFilter] = useState<WorkFilter>('All');

  const load = useCallback(async () => {
    const data = await listExperiments();
    setItems(data);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const handleDuplicate = async (exp: SavedExperiment) => {
    const now = new Date().toISOString();
    await saveExperiment({
      ...exp,
      id: `exp-${Date.now()}`,
      name: `${exp.name} (Copy)`,
      createdAt: now,
      updatedAt: now,
    });
    load();
  };

  const handleDelete = (exp: SavedExperiment) => {
    Alert.alert('Delete Experiment', `Delete "${exp.name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteExperiment(exp.id);
          load();
        },
      },
    ]);
  };

  if (items.length === 0) {
    return (
      <View style={styles.emptyWrap}>
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>No saved experiments yet</Text>
          <Text style={styles.emptyDesc}>
            Experiments saved in the Engineering Lab are stored locally on this device.
          </Text>
          <Pressable
            style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
            onPress={() => router.push('/(tabs)/lab')}
            accessibilityRole="button"
          >
            <Text style={styles.primaryBtnText}>Start Your First Experiment</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const filtered = items.filter((item) => {
    if (filter === 'Viable') return item.result.viable;
    if (filter === 'Deficit') return !item.result.viable;
    return true;
  });

  return (
    <View style={styles.container}>
      <View style={styles.filterRow}>
        {(['All', 'Viable', 'Deficit'] as WorkFilter[]).map((f) => {
          const active = filter === f;
          return (
            <Pressable
              key={f}
              onPress={() => setFilter(f)}
              style={[styles.pill, active && styles.pillActive]}
              accessibilityRole="button"
            >
              <Text style={[styles.pillText, active && styles.pillTextActive]}>{f}</Text>
            </Pressable>
          );
        })}
      </View>

      <FlatList
        contentContainerStyle={styles.list}
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardTop}>
              <Text style={styles.title}>{item.name}</Text>
              <View
                style={[
                  styles.statusPill,
                  item.result.viable ? styles.statusSuccess : styles.statusDanger,
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    {
                      color: item.result.viable
                        ? SpaceforgeTheme.colors.success
                        : SpaceforgeTheme.colors.danger,
                    },
                  ]}
                >
                  {item.result.viable ? 'Viable' : 'Deficit'}
                </Text>
              </View>
            </View>
            <Text style={styles.meta}>
              {item.roverName} · {item.result.finalSocPct.toFixed(1)}% SOC ·{' '}
              {new Date(item.updatedAt).toLocaleDateString()}
            </Text>
            <View style={styles.actions}>
              <Pressable
                style={styles.actionBtn}
                onPress={() => handleDuplicate(item)}
                accessibilityRole="button"
              >
                <Text style={styles.actionText}>Duplicate</Text>
              </Pressable>
              <Pressable
                style={[styles.actionBtn, styles.deleteBtn]}
                onPress={() => handleDelete(item)}
                accessibilityRole="button"
              >
                <Text style={styles.deleteText}>Delete</Text>
              </Pressable>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SpaceforgeTheme.colors.canvas,
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: SpaceforgeTheme.spacing.lg,
    paddingTop: SpaceforgeTheme.spacing.md,
    gap: 8,
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: SpaceforgeTheme.radii.pill,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    backgroundColor: SpaceforgeTheme.colors.surface,
  },
  pillActive: {
    backgroundColor: SpaceforgeTheme.colors.brandBlue,
    borderColor: SpaceforgeTheme.colors.brandBlue,
  },
  pillText: {
    color: SpaceforgeTheme.colors.textSecondary,
    fontSize: 13,
    fontWeight: '600',
  },
  pillTextActive: {
    color: SpaceforgeTheme.colors.white,
  },
  list: {
    padding: SpaceforgeTheme.spacing.lg,
    gap: 12,
  },
  emptyWrap: {
    flex: 1,
    backgroundColor: SpaceforgeTheme.colors.canvas,
    justifyContent: 'center',
    padding: SpaceforgeTheme.spacing.lg,
  },
  emptyCard: {
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    borderRadius: SpaceforgeTheme.radii.card,
    padding: 24,
    gap: 10,
  },
  emptyTitle: {
    color: SpaceforgeTheme.colors.textPrimary,
    fontSize: 18,
    fontWeight: '600',
  },
  emptyDesc: {
    color: SpaceforgeTheme.colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  primaryBtn: {
    marginTop: 6,
    backgroundColor: SpaceforgeTheme.colors.brandBlue,
    borderRadius: SpaceforgeTheme.radii.button,
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pressed: {
    opacity: 0.85,
  },
  primaryBtnText: {
    color: SpaceforgeTheme.colors.white,
    fontSize: 14,
    fontWeight: '600',
  },
  card: {
    backgroundColor: SpaceforgeTheme.colors.card,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    borderRadius: SpaceforgeTheme.radii.card,
    padding: 16,
    gap: 8,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  title: {
    flex: 1,
    color: SpaceforgeTheme.colors.textPrimary,
    fontSize: 16,
    fontWeight: '600',
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: SpaceforgeTheme.radii.pill,
  },
  statusSuccess: {
    backgroundColor: SpaceforgeTheme.colors.successSoft,
  },
  statusDanger: {
    backgroundColor: SpaceforgeTheme.colors.dangerSoft,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  meta: {
    color: SpaceforgeTheme.colors.textSecondary,
    fontSize: 13,
    fontFamily: SpaceforgeTheme.fonts.mono,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  actionBtn: {
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    backgroundColor: SpaceforgeTheme.colors.backgroundSecondary,
    borderRadius: SpaceforgeTheme.radii.sm,
    paddingHorizontal: 14,
    paddingVertical: 8,
    minHeight: 38,
    justifyContent: 'center',
  },
  actionText: {
    color: SpaceforgeTheme.colors.textPrimary,
    fontSize: 13,
    fontWeight: '600',
  },
  deleteBtn: {
    backgroundColor: SpaceforgeTheme.colors.dangerSoft,
  },
  deleteText: {
    color: SpaceforgeTheme.colors.danger,
    fontSize: 13,
    fontWeight: '600',
  },
});
