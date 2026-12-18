import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Slider from '@react-native-community/slider';
import {
  DEFAULT_ROVER_CONFIG,
  RESCUE_SCENARIOS,
  simulateRoverPower,
  type RoverConfig,
} from '../../../packages/spaceforge-core/src/index';
import { AppIcon } from '../../components/AppIcons';
import { ModelViewer3D } from '../../components/ModelViewer3D';
import { SpaceforgeTheme } from '../../constants/theme';

export default function RescueSimulationScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const scenario = useMemo(
    () => RESCUE_SCENARIOS.find((s) => s.id === id) ?? RESCUE_SCENARIOS[0],
    [id]
  );

  const [config, setConfig] = useState<RoverConfig>(() => ({
    ...DEFAULT_ROVER_CONFIG,
    name: scenario.title,
    environmentalFactor: scenario.id === 'dust-storm' ? 0.35 : 0.75,
  }));

  const [deployedAction, setDeployedAction] = useState<string | null>(null);
  const [simRunCount, setSimRunCount] = useState(0);

  const simResult = useMemo(() => simulateRoverPower(config), [config]);

  const minSoc = simResult.minSocPct;
  const finalSoc = simResult.finalSocPct;
  const missionPassed = simResult.viable && minSoc >= 15;

  const handleEmergencyAction = (action: 'tilt' | 'hibernate' | 'torque') => {
    setDeployedAction(action);
    if (action === 'tilt') {
      setConfig((prev) => ({
        ...prev,
        solarPanelRatedW: Math.min(350, prev.solarPanelRatedW + 30),
      }));
    } else if (action === 'hibernate') {
      setConfig((prev) => ({
        ...prev,
        idlePowerW: Math.max(2, prev.idlePowerW - 5),
        sciencePowerW: Math.max(5, prev.sciencePowerW - 10),
      }));
    } else if (action === 'torque') {
      setConfig((prev) => ({
        ...prev,
        drivePowerW: Math.max(10, prev.drivePowerW - 10),
      }));
    }
    setSimRunCount((c) => c + 1);
  };

  const modelFile =
    scenario.id === 'slope-climb' ? 'spirit.glb' : 'opportunity.glb';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.headerRow}>
        <Pressable onPress={() => router.back()} style={styles.backBtn} accessibilityRole="button">
          <Text style={styles.backText}>← Challenges</Text>
        </Pressable>
        <View style={[styles.statusPill, missionPassed ? styles.statusPass : styles.statusFail]}>
          <Text style={styles.statusText}>
            {missionPassed ? 'SURVIVAL NOMINAL' : 'CRITICAL POWER'}
          </Text>
        </View>
      </View>

      <Text style={styles.title}>{scenario.title}</Text>
      <Text style={styles.objective}>{scenario.missionObjective}</Text>

      <ModelViewer3D modelFile={modelFile} modelName={scenario.title} height={220} />

      <View style={styles.telemetryGrid}>
        <View style={styles.telemetryCard}>
          <Text style={styles.telemetryLabel}>MIN SOC</Text>
          <Text style={[styles.telemetryValue, minSoc < 15 && styles.dangerText]}>
            {minSoc.toFixed(1)}%
          </Text>
        </View>
        <View style={styles.telemetryCard}>
          <Text style={styles.telemetryLabel}>FINAL SOC</Text>
          <Text style={styles.telemetryValue}>{finalSoc.toFixed(1)}%</Text>
        </View>
        <View style={styles.telemetryCard}>
          <Text style={styles.telemetryLabel}>NET ENERGY</Text>
          <Text style={styles.telemetryValue}>
            {simResult.netDailyEnergyWh.toFixed(0)} Wh/d
          </Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionLabel}>MISSION CONTROLS</Text>

        <View style={styles.sliderGroup}>
          <View style={styles.sliderHeader}>
            <Text style={styles.sliderLabel}>Solar Panel Rated Power</Text>
            <Text style={styles.sliderVal}>{config.solarPanelRatedW.toFixed(0)} W</Text>
          </View>
          <Slider
            minimumValue={60}
            maximumValue={350}
            step={10}
            value={config.solarPanelRatedW}
            onValueChange={(v) => setConfig((p) => ({ ...p, solarPanelRatedW: v }))}
            minimumTrackTintColor={SpaceforgeTheme.colors.terracotta}
            maximumTrackTintColor={SpaceforgeTheme.colors.border}
            thumbTintColor={SpaceforgeTheme.colors.terracotta}
          />
        </View>

        <View style={styles.sliderGroup}>
          <View style={styles.sliderHeader}>
            <Text style={styles.sliderLabel}>Battery Capacity</Text>
            <Text style={styles.sliderVal}>{config.batteryCapacityWh.toFixed(0)} Wh</Text>
          </View>
          <Slider
            minimumValue={150}
            maximumValue={800}
            step={25}
            value={config.batteryCapacityWh}
            onValueChange={(v) => setConfig((p) => ({ ...p, batteryCapacityWh: v }))}
            minimumTrackTintColor={SpaceforgeTheme.colors.steelBlue}
            maximumTrackTintColor={SpaceforgeTheme.colors.border}
            thumbTintColor={SpaceforgeTheme.colors.steelBlue}
          />
        </View>

        <View style={styles.sliderGroup}>
          <View style={styles.sliderHeader}>
            <Text style={styles.sliderLabel}>Dust / Sky Clarity</Text>
            <Text style={styles.sliderVal}>{Math.round(config.environmentalFactor * 100)}%</Text>
          </View>
          <Slider
            minimumValue={0.15}
            maximumValue={1.0}
            step={0.05}
            value={config.environmentalFactor}
            onValueChange={(v) => setConfig((p) => ({ ...p, environmentalFactor: Number(v.toFixed(2)) }))}
            minimumTrackTintColor={SpaceforgeTheme.colors.terracotta}
            maximumTrackTintColor={SpaceforgeTheme.colors.border}
            thumbTintColor={SpaceforgeTheme.colors.terracotta}
          />
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionLabel}>TACTICAL COMMANDS</Text>
        <View style={styles.actionsRow}>
          <Pressable
            style={[styles.actionBtn, deployedAction === 'tilt' && styles.actionBtnActive]}
            onPress={() => handleEmergencyAction('tilt')}
            accessibilityRole="button"
          >
            <Text style={styles.actionBtnText}>Tilt Arrays</Text>
          </Pressable>
          <Pressable
            style={[styles.actionBtn, deployedAction === 'hibernate' && styles.actionBtnActive]}
            onPress={() => handleEmergencyAction('hibernate')}
            accessibilityRole="button"
          >
            <Text style={styles.actionBtnText}>Hibernate</Text>
          </Pressable>
          <Pressable
            style={[styles.actionBtn, deployedAction === 'torque' && styles.actionBtnActive]}
            onPress={() => handleEmergencyAction('torque')}
            accessibilityRole="button"
          >
            <Text style={styles.actionBtnText}>Low-Gear</Text>
          </Pressable>
        </View>
        {simRunCount > 0 && (
          <Text style={styles.commandNote}>
            Command executed ({simRunCount}x). Telemetry updated live.
          </Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SpaceforgeTheme.colors.canvas,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
    gap: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
  },
  backText: {
    fontSize: 14,
    fontWeight: '600',
    color: SpaceforgeTheme.colors.ink,
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusPass: {
    backgroundColor: 'rgba(16, 185, 129, 0.16)',
  },
  statusFail: {
    backgroundColor: 'rgba(239, 68, 68, 0.16)',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
    color: SpaceforgeTheme.colors.ink,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: SpaceforgeTheme.colors.ink,
  },
  objective: {
    fontSize: 14,
    lineHeight: 20,
    color: SpaceforgeTheme.colors.textSecondary,
  },
  telemetryGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  telemetryCard: {
    flex: 1,
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    borderRadius: SpaceforgeTheme.radii.card,
    padding: 12,
    gap: 4,
  },
  telemetryLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: SpaceforgeTheme.colors.textMuted,
    letterSpacing: 0.6,
  },
  telemetryValue: {
    fontSize: 18,
    fontWeight: '700',
    color: SpaceforgeTheme.colors.ink,
  },
  dangerText: {
    color: '#EF4444',
  },
  card: {
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    borderRadius: SpaceforgeTheme.radii.card,
    padding: 14,
    gap: 12,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: SpaceforgeTheme.colors.textMuted,
  },
  sliderGroup: {
    gap: 4,
  },
  sliderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sliderLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: SpaceforgeTheme.colors.ink,
  },
  sliderVal: {
    fontSize: 13,
    fontWeight: '700',
    color: SpaceforgeTheme.colors.terracotta,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    backgroundColor: SpaceforgeTheme.colors.canvas,
    alignItems: 'center',
  },
  actionBtnActive: {
    borderColor: SpaceforgeTheme.colors.terracotta,
    backgroundColor: 'rgba(217, 119, 6, 0.12)',
  },
  actionBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: SpaceforgeTheme.colors.ink,
  },
  commandNote: {
    fontSize: 12,
    color: SpaceforgeTheme.colors.textSecondary,
  },
});
