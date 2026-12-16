import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { SpaceforgeTheme } from '../constants/theme';
import { clearAllExperiments } from '../services/storage/experimentsDb';

export default function SettingsScreen() {
  const handleReset = () => {
    Alert.alert('Clear Saved Work', 'Delete all locally saved experiments?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear All',
        style: 'destructive',
        onPress: async () => {
          await clearAllExperiments();
          Alert.alert('Cleared', 'All saved experiments have been removed.');
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.row}>
        <Text style={styles.label}>Application</Text>
        <Text style={styles.value}>SPACEFORGE LAB Mobile</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Version</Text>
        <Text style={styles.value}>0.1.0 (Expo SDK 52)</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.label}>Storage</Text>
        <Text style={styles.value}>Local SQLite</Text>
      </View>

      <Pressable style={styles.dangerBtn} onPress={handleReset} accessibilityRole="button">
        <Text style={styles.dangerText}>CLEAR ALL SAVED EXPERIMENTS</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: SpaceforgeTheme.colors.background, padding: 20, gap: 10 },
  row: {
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    borderRadius: SpaceforgeTheme.radius,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: { color: SpaceforgeTheme.colors.textSecondary, fontSize: 14 },
  value: { color: SpaceforgeTheme.colors.textPrimary, fontSize: 14, fontWeight: '600' },
  dangerBtn: {
    marginTop: 12,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.danger,
    borderRadius: SpaceforgeTheme.radius,
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dangerText: { color: SpaceforgeTheme.colors.danger, fontSize: 12, fontWeight: '700' },
});
