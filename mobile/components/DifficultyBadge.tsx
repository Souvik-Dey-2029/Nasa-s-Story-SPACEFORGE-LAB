import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SpaceforgeTheme } from '../constants/theme';

export type DifficultyLevel = 'Easy' | 'Medium' | 'Hard';

export function DifficultyBadge({ level }: { level: DifficultyLevel }) {
  const palette =
    level === 'Easy'
      ? { bg: SpaceforgeTheme.colors.successSoft, fg: SpaceforgeTheme.colors.success }
      : level === 'Medium'
        ? { bg: SpaceforgeTheme.colors.warningSoft, fg: SpaceforgeTheme.colors.warning }
        : { bg: SpaceforgeTheme.colors.dangerSoft, fg: SpaceforgeTheme.colors.danger };

  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }]}>
      <Text style={[styles.text, { color: palette.fg }]}>{level}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: SpaceforgeTheme.radii.pill,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 11,
    fontWeight: '700',
  },
});
