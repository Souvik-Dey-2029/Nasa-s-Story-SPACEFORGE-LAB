import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SpaceforgeTheme } from '../constants/theme';
import { SpacecraftDashboard } from '../mission-lab/SpacecraftDashboard';
import { SPACECRAFT_REGISTRY } from '../mission-lab/data/spacecraftRegistry';
import type { SpacecraftId } from '../mission-lab/types';

export default function MissionLabScreen() {
  const [selectedId, setSelectedId] = useState<SpacecraftId>('opportunity');

  const selectedSpacecraft = useMemo(
    () => SPACECRAFT_REGISTRY.find((item) => item.id === selectedId) ?? SPACECRAFT_REGISTRY[0],
    [selectedId]
  );

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.banner}>
        <Text style={styles.kicker}>MISSION LAB</Text>
        <Text style={styles.title}>Spacecraft Engineering Dashboards</Text>
        <Text style={styles.subtitle}>
          Inspect subsystems, sourced specifications, failure modes, and 3D hardware for historic NASA missions.
        </Text>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.selectorRow}
      >
        {SPACECRAFT_REGISTRY.map((item) => {
          const active = item.id === selectedId;
          return (
            <Pressable
              key={item.id}
              onPress={() => setSelectedId(item.id)}
              style={[styles.selectorCard, active && styles.selectorCardActive]}
            >
              <Text style={[styles.selectorName, active && styles.selectorNameActive]}>
                {item.name}
              </Text>
              <Text style={[styles.selectorSub, active && styles.selectorSubActive]}>
                {item.destination}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <SpacecraftDashboard key={selectedSpacecraft.id} spacecraft={selectedSpacecraft} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: SpaceforgeTheme.colors.canvas,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
    gap: 16,
  },
  banner: {
    gap: 4,
  },
  kicker: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.9,
    color: SpaceforgeTheme.colors.terracotta,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: SpaceforgeTheme.colors.ink,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: SpaceforgeTheme.colors.textSecondary,
  },
  selectorRow: {
    gap: 10,
    paddingVertical: 2,
  },
  selectorCard: {
    minWidth: 165,
    padding: 12,
    borderRadius: SpaceforgeTheme.radii.card,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    backgroundColor: SpaceforgeTheme.colors.surface,
    gap: 3,
  },
  selectorCardActive: {
    backgroundColor: SpaceforgeTheme.colors.steelBlue,
    borderColor: SpaceforgeTheme.colors.steelBlue,
  },
  selectorName: {
    fontSize: 14,
    fontWeight: '700',
    color: SpaceforgeTheme.colors.ink,
  },
  selectorNameActive: {
    color: SpaceforgeTheme.colors.white,
  },
  selectorSub: {
    fontSize: 12,
    color: SpaceforgeTheme.colors.textSecondary,
  },
  selectorSubActive: {
    color: SpaceforgeTheme.colors.tealSoft,
  },
});
