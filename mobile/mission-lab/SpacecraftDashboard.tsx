import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ModelViewer3D } from '../components/ModelViewer3D';
import { SpaceforgeTheme } from '../constants/theme';
import { APOLLO_LM_HARDWARE_NOTES, APOLLO_LM_SYSTEMS } from './data/apolloLmData';
import { INSIGHT_HARDWARE_NOTES, INSIGHT_SYSTEMS } from './data/insightData';
import { OPPORTUNITY_HARDWARE_NOTES, OPPORTUNITY_SYSTEMS } from './data/opportunityData';
import { VOYAGER_HARDWARE_NOTES, VOYAGER_SYSTEMS } from './data/voyagerData';
import type { EngineeringSystemSpec, HardwareComponentNote, SpacecraftId, SpacecraftRegistryItem } from './types';

interface SpacecraftDashboardProps {
  spacecraft: SpacecraftRegistryItem;
}

const DATASET_BY_ID: Record<
  SpacecraftId,
  { systems: EngineeringSystemSpec[]; components: HardwareComponentNote[] }
> = {
  opportunity: { systems: OPPORTUNITY_SYSTEMS, components: OPPORTUNITY_HARDWARE_NOTES },
  'voyager-1': { systems: VOYAGER_SYSTEMS, components: VOYAGER_HARDWARE_NOTES },
  insight: { systems: INSIGHT_SYSTEMS, components: INSIGHT_HARDWARE_NOTES },
  'apollo-lm': { systems: APOLLO_LM_SYSTEMS, components: APOLLO_LM_HARDWARE_NOTES },
};

export function SpacecraftDashboard({ spacecraft }: SpacecraftDashboardProps) {
  const { systems, components } = useMemo(() => DATASET_BY_ID[spacecraft.id], [spacecraft.id]);
  const [selectedSystemId, setSelectedSystemId] = useState<string>(systems[0]?.id ?? '');
  const [showComponents, setShowComponents] = useState(false);

  const activeSystem = useMemo(
    () => systems.find((s) => s.id === selectedSystemId) ?? systems[0],
    [systems, selectedSystemId]
  );

  const modelFile = spacecraft.modelPath.split('/').pop();

  return (
    <View style={styles.container}>
      {/* Spacecraft Header */}
      <View style={styles.headerCard}>
        <View style={styles.headerTop}>
          <View style={styles.headerText}>
            <Text style={styles.kicker}>{spacecraft.subtitle}</Text>
            <Text style={styles.title}>{spacecraft.name}</Text>
          </View>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{spacecraft.role}</Text>
          </View>
        </View>
        <Text style={styles.destination}>Destination: {spacecraft.destination}</Text>
      </View>

      {/* 3D Hardware Viewport */}
      <ModelViewer3D modelFile={modelFile} modelName={spacecraft.name} height={240} />

      {/* Toggle: Subsystems vs Hardware Components */}
      <View style={styles.modeRow}>
        <Pressable
          onPress={() => setShowComponents(false)}
          style={[styles.modeBtn, !showComponents && styles.modeBtnActive]}
        >
          <Text style={[styles.modeBtnText, !showComponents && styles.modeBtnTextActive]}>
            Engineering Systems ({systems.length})
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setShowComponents(true)}
          style={[styles.modeBtn, showComponents && styles.modeBtnActive]}
        >
          <Text style={[styles.modeBtnText, showComponents && styles.modeBtnTextActive]}>
            Hardware Map ({components.length})
          </Text>
        </Pressable>
      </View>

      {showComponents ? (
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Key Hardware Components</Text>
          {components.map((comp) => (
            <View key={comp.id} style={styles.componentItem}>
              <Text style={styles.componentName}>{comp.name}</Text>
              <Text style={styles.componentLoc}>Location: {comp.location}</Text>
              <Text style={styles.bodyText}>{comp.purpose}</Text>
            </View>
          ))}
        </View>
      ) : (
        <>
          {/* System Selector Pills */}
          <View style={styles.pillRow}>
            {systems.map((sys) => {
              const active = sys.id === activeSystem?.id;
              return (
                <Pressable
                  key={sys.id}
                  onPress={() => setSelectedSystemId(sys.id)}
                  style={[styles.pill, active && styles.pillActive]}
                >
                  <Text style={[styles.pillText, active && styles.pillTextActive]}>
                    {sys.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {activeSystem && (
            <View style={styles.systemContainer}>
              {/* Overview */}
              <View style={styles.card}>
                <Text style={styles.kicker}>{activeSystem.category}</Text>
                <Text style={styles.sectionTitle}>{activeSystem.name}</Text>
                <Text style={styles.label}>What It Does</Text>
                <Text style={styles.bodyText}>{activeSystem.whatItDoes}</Text>
                <Text style={styles.label}>Why Needed</Text>
                <Text style={styles.bodyText}>{activeSystem.whyNeeded}</Text>
                <Text style={styles.label}>Location & How It Works</Text>
                <Text style={styles.bodyText}>
                  {activeSystem.location} — {activeSystem.howItWorks}
                </Text>
              </View>

              {/* Sourced Specs */}
              <View style={styles.card}>
                <Text style={styles.sectionTitle}>Sourced Specifications</Text>
                {activeSystem.specs.map((spec, idx) => (
                  <View key={`${spec.label}-${idx}`} style={styles.specRow}>
                    <View style={styles.specHeader}>
                      <Text style={styles.specLabel}>{spec.label}</Text>
                      <View
                        style={[
                          styles.kindBadge,
                          spec.kind === 'verified' ? styles.kindVerified : styles.kindAssumption,
                        ]}
                      >
                        <Text style={styles.kindText}>{spec.kind.toUpperCase()}</Text>
                      </View>
                    </View>
                    <Text style={styles.specValue}>
                      {spec.value} {spec.unit}
                    </Text>
                    <Text style={styles.specSource}>Source: {spec.source}</Text>
                  </View>
                ))}
              </View>

              {/* Failure Modes & Limitations */}
              <View style={styles.card}>
                <Text style={styles.sectionTitle}>Failure Modes & Risks</Text>
                {activeSystem.failureModes.map((fm, idx) => (
                  <Text key={idx} style={styles.bulletText}>
                    • {fm}
                  </Text>
                ))}
                <Text style={[styles.sectionTitle, { marginTop: 14 }]}>
                  Monitoring Limitations
                </Text>
                {activeSystem.monitoringLimitations.map((ml, idx) => (
                  <Text key={idx} style={styles.bulletText}>
                    • {ml}
                  </Text>
                ))}
              </View>

              {/* Experiment Prompt */}
              <View style={styles.experimentCard}>
                <Text style={styles.kicker}>MISSION LAB EXPERIMENT</Text>
                <Text style={styles.sectionTitle}>{activeSystem.experimentTitle}</Text>
                <Text style={styles.bodyText}>{activeSystem.experimentPrompt}</Text>
              </View>
            </View>
          )}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  headerCard: {
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderRadius: SpaceforgeTheme.radii.card,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    padding: 16,
    gap: 6,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  headerText: {
    flex: 1,
  },
  kicker: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: SpaceforgeTheme.colors.steelBlue,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: SpaceforgeTheme.colors.ink,
    marginTop: 2,
  },
  badge: {
    backgroundColor: SpaceforgeTheme.colors.tealSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: SpaceforgeTheme.radii.pill,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: SpaceforgeTheme.colors.steelBlue,
  },
  destination: {
    fontSize: 13,
    color: SpaceforgeTheme.colors.textSecondary,
  },
  modeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  modeBtn: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: SpaceforgeTheme.radii.button,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    backgroundColor: SpaceforgeTheme.colors.surface,
    alignItems: 'center',
  },
  modeBtnActive: {
    backgroundColor: SpaceforgeTheme.colors.steelBlue,
    borderColor: SpaceforgeTheme.colors.steelBlue,
  },
  modeBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: SpaceforgeTheme.colors.textSecondary,
  },
  modeBtnTextActive: {
    color: SpaceforgeTheme.colors.white,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: SpaceforgeTheme.radii.pill,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    backgroundColor: SpaceforgeTheme.colors.surface,
  },
  pillActive: {
    backgroundColor: SpaceforgeTheme.colors.ink,
    borderColor: SpaceforgeTheme.colors.ink,
  },
  pillText: {
    fontSize: 12,
    fontWeight: '600',
    color: SpaceforgeTheme.colors.textSecondary,
  },
  pillTextActive: {
    color: SpaceforgeTheme.colors.white,
  },
  systemContainer: {
    gap: 14,
  },
  card: {
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderRadius: SpaceforgeTheme.radii.card,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    padding: 16,
    gap: 8,
  },
  experimentCard: {
    backgroundColor: SpaceforgeTheme.colors.accentSoft,
    borderRadius: SpaceforgeTheme.radii.card,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.terracotta,
    padding: 16,
    gap: 6,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: SpaceforgeTheme.colors.ink,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: SpaceforgeTheme.colors.textSecondary,
    marginTop: 6,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  bodyText: {
    fontSize: 14,
    lineHeight: 20,
    color: SpaceforgeTheme.colors.textPrimary,
  },
  bulletText: {
    fontSize: 13,
    lineHeight: 19,
    color: SpaceforgeTheme.colors.textSecondary,
  },
  componentItem: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: SpaceforgeTheme.colors.border,
    gap: 3,
  },
  componentName: {
    fontSize: 14,
    fontWeight: '700',
    color: SpaceforgeTheme.colors.ink,
  },
  componentLoc: {
    fontSize: 12,
    fontWeight: '600',
    color: SpaceforgeTheme.colors.steelBlue,
  },
  specRow: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: SpaceforgeTheme.colors.border,
    gap: 2,
  },
  specHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  specLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: SpaceforgeTheme.colors.ink,
    flex: 1,
  },
  kindBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: SpaceforgeTheme.radii.pill,
  },
  kindVerified: {
    backgroundColor: SpaceforgeTheme.colors.successSoft,
  },
  kindAssumption: {
    backgroundColor: SpaceforgeTheme.colors.warningSoft,
  },
  kindText: {
    fontSize: 10,
    fontWeight: '700',
    color: SpaceforgeTheme.colors.ink,
  },
  specValue: {
    fontSize: 15,
    fontWeight: '700',
    color: SpaceforgeTheme.colors.steelBlue,
  },
  specSource: {
    fontSize: 11,
    color: SpaceforgeTheme.colors.textMuted,
  },
});
