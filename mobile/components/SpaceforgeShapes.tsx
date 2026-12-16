import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SpaceforgeTheme } from '../constants/theme';

interface EnterKeyButtonProps {
  label: string;
  onPress: () => void;
}

export function EnterKeyButton({ label, onPress }: EnterKeyButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.enterKey,
        pressed && { transform: [{ translateY: 2 }], borderBottomWidth: 1 },
      ]}
    >
      <Text style={styles.enterText}>{label}</Text>
      <View style={styles.returnBadge}>
        <Text style={styles.returnArrow}>↵</Text>
      </View>
    </Pressable>
  );
}

interface CapsuleButtonProps {
  label: string;
  onPress: () => void;
}

export function CapsuleButton({ label, onPress }: CapsuleButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.capsule, pressed && { opacity: 0.75 }]}
    >
      <Text style={styles.capsuleText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  enterKey: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 52,
    paddingHorizontal: 20,
    backgroundColor: SpaceforgeTheme.colors.textPrimary,
    borderRadius: 6,
    borderBottomWidth: 4,
    borderBottomColor: SpaceforgeTheme.colors.accent,
  },
  enterText: {
    color: SpaceforgeTheme.colors.background,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  returnBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    backgroundColor: SpaceforgeTheme.colors.accent,
    borderRadius: 4,
  },
  returnArrow: {
    color: SpaceforgeTheme.colors.background,
    fontSize: 16,
    fontWeight: '700',
  },
  capsule: {
    minHeight: 46,
    paddingHorizontal: 20,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    backgroundColor: SpaceforgeTheme.colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  capsuleText: {
    color: SpaceforgeTheme.colors.textPrimary,
    fontSize: 14,
    fontWeight: '600',
  },
});
