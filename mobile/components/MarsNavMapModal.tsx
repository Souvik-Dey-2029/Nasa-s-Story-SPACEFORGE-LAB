import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import type { MissionTask } from '../constants/marsMissionsData';
import { SpaceforgeTheme } from '../constants/theme';

interface MarsNavMapModalProps {
  visible: boolean;
  onClose: () => void;
  roverX: number;
  roverZ: number;
  headingDeg: number;
  tasks: MissionTask[];
  completedCount: number;
  dustStorm: boolean;
}

export function MarsNavMapModal({
  visible,
  onClose,
  roverX,
  roverZ,
  headingDeg,
  tasks,
  completedCount,
  dustStorm,
}: MarsNavMapModalProps) {
  const [zoom, setZoom] = useState(1);
  const mapSize = 280;
  const scale = 6.5 * zoom;

  const toScreen = (wx: number, wz: number) => ({
    left: mapSize / 2 + wx * scale,
    top: mapSize / 2 + wz * scale,
  });

  const roverPos = toScreen(roverX, roverZ);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>Mars Navigation Map</Text>
            <View style={styles.zoomRow}>
              <Pressable style={styles.zoomBtn} onPress={() => setZoom((z) => Math.max(0.6, z - 0.2))}>
                <Text style={styles.zoomText}>-</Text>
              </Pressable>
              <Pressable style={styles.zoomBtn} onPress={() => setZoom((z) => Math.min(1.6, z + 0.2))}>
                <Text style={styles.zoomText}>+</Text>
              </Pressable>
            </View>
          </View>

          <View style={[styles.mapBox, { width: mapSize, height: mapSize }]}>
            {/* Craters */}
            <View style={[styles.crater, { left: mapSize / 2 + 6 * scale - 24, top: mapSize / 2 - 8 * scale - 24, width: 48, height: 48 }]} />
            <View style={[styles.crater, { left: mapSize / 2 - 8 * scale - 28, top: mapSize / 2 - 10 * scale - 28, width: 56, height: 56 }]} />

            {/* Dust Storm Overlay */}
            {dustStorm && (
              <View style={styles.stormZone}>
                <Text style={styles.stormText}>DUST STORM</Text>
              </View>
            )}

            {/* Waypoints */}
            {tasks.map((t, idx) => {
              const p = toScreen(t.targetX, t.targetZ);
              const done = idx < completedCount;
              const active = idx === completedCount;
              return (
                <View
                  key={t.id}
                  style={[
                    styles.wpDot,
                    { left: p.left - 8, top: p.top - 8 },
                    done && styles.wpDone,
                    active && styles.wpActive,
                  ]}
                >
                  <Text style={styles.wpNum}>{idx + 1}</Text>
                </View>
              );
            })}

            {/* Rover Marker */}
            <View style={[styles.roverDot, { left: roverPos.left - 9, top: roverPos.top - 9 }]} />
          </View>

          <Text style={styles.coords}>
            Rover: ({roverX.toFixed(1)}, {roverZ.toFixed(1)}) · HDG {headingDeg}° · Simulated Mars Terrain
          </Text>

          <Pressable style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeText}>Return to 3D View</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 18, 22, 0.78)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  card: {
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderRadius: 18,
    padding: 16,
    gap: 12,
    alignItems: 'center',
  },
  header: { width: 280, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { color: SpaceforgeTheme.colors.textPrimary, fontSize: 16, fontWeight: '700' },
  zoomRow: { flexDirection: 'row', gap: 6 },
  zoomBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: SpaceforgeTheme.colors.backgroundSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zoomText: { color: SpaceforgeTheme.colors.textPrimary, fontSize: 16, fontWeight: '700' },
  mapBox: {
    backgroundColor: '#4A2318',
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
  },
  crater: {
    position: 'absolute',
    borderRadius: 999,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 220, 190, 0.25)',
    backgroundColor: 'rgba(30, 12, 8, 0.35)',
  },
  stormZone: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(197, 139, 53, 0.22)',
    alignItems: 'flex-end',
    justifyContent: 'flex-start',
    padding: 8,
  },
  stormText: { color: '#FFE0A3', fontSize: 10, fontWeight: '700' },
  wpDot: {
    position: 'absolute',
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#777C80',
    alignItems: 'center',
    justifyContent: 'center',
  },
  wpDone: { backgroundColor: SpaceforgeTheme.colors.technicalTeal },
  wpActive: { backgroundColor: SpaceforgeTheme.colors.primaryOrange, borderWidth: 2, borderColor: '#FFF' },
  wpNum: { color: '#FFF', fontSize: 9, fontWeight: '700' },
  roverDot: {
    position: 'absolute',
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#39D98A',
    borderWidth: 2,
    borderColor: '#FFF',
  },
  coords: { color: SpaceforgeTheme.colors.textSecondary, fontSize: 11, fontFamily: SpaceforgeTheme.fonts.mono },
  closeBtn: {
    width: 280,
    backgroundColor: SpaceforgeTheme.colors.primaryOrange,
    borderRadius: 12,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: { color: '#FFF', fontSize: 14, fontWeight: '700' },
});
