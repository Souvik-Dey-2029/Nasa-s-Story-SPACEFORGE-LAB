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

export default function MyWorkScreen() {
  const router = useRouter();
  const [items, setItems] = useState<SavedExperiment[]>([]);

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
        <View style={styles.card}>
          <Text style={styles.title}>No saved experiments yet</Text>
          <Text style={styles.desc}>
            Run a rover simulation in the Engineering Lab and save it to revisit it here.
          </Text>
          <Pressable
            style={styles.primaryBtn}
            onPress={() => router.push('/(tabs)/lab')}
            accessibilityRole="button"
          >
            <Text style={styles.primaryBtnText}>GO TO ENGINEERING LAB</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.list}
      data={items}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.title}>{item.name}</Text>
          <Text style={styles.desc}>
            {item.roverName} · {item.result.viable ? 'Viable' : 'Deficit'} ·{' '}
            {item.result.finalSocPct.toFixed(1)}% SOC
          </Text>
          <View style={styles.actions}>
            <Pressable style={styles.actionBtn} onPress={() => handleDuplicate(item)}>
              <Text style={styles.actionText}>Duplicate</Text>
            </Pressable>
            <Pressable style={styles.actionBtn} onPress={() => handleDelete(item)}>
              <Text style={[styles.actionText, { color: SpaceforgeTheme.colors.danger }]}>
                Delete
              </Text>
            </Pressable>
          </View>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: SpaceforgeTheme.colors.background },
  emptyWrap: { flex: 1, backgroundColor: SpaceforgeTheme.colors.background, padding: 20 },
  list: { padding: 20, gap: 12 },
  card: {
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    borderRadius: SpaceforgeTheme.radius,
    padding: 16,
    gap: 8,
  },
  title: { color: SpaceforgeTheme.colors.textPrimary, fontSize: 16, fontWeight: '600' },
  desc: { color: SpaceforgeTheme.colors.textSecondary, fontSize: 13 },
  primaryBtn: {
    marginTop: 6,
    backgroundColor: SpaceforgeTheme.colors.textPrimary,
    borderRadius: SpaceforgeTheme.radius,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  primaryBtnText: { color: SpaceforgeTheme.colors.background, fontSize: 12, fontWeight: '700' },
  actions: { flexDirection: 'row', gap: 12, marginTop: 4 },
  actionBtn: { paddingVertical: 6, paddingHorizontal: 10, borderWidth: 1, borderColor: SpaceforgeTheme.colors.border },
  actionText: { color: SpaceforgeTheme.colors.accent, fontSize: 12, fontWeight: '600' },
});
