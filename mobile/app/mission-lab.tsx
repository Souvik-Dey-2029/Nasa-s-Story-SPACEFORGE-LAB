import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { DEFAULT_ROVER_CONFIG, simulateRoverPower } from '../../packages/spaceforge-core/src/index';
import { MarsMissionViewport } from '../components/MarsMissionViewport';
import { ModelViewer3D } from '../components/ModelViewer3D';
import { SpaceforgeTheme } from '../constants/theme';
import { listExperiments, saveExperiment, type SavedExperiment } from '../services/storage/experimentsDb';

type MissionStage = 'entry' | 'select' | 'briefing' | 'play' | 'results' | 'history';

interface MissionDef {
  id: string;
  title: string;
  difficulty: 'Standard' | 'Medium' | 'Hard';
  objective: string;
  constraints: string[];
  startSoc: number;
  targetScience: number;
  roverModel: string;
}

const MISSIONS: MissionDef[] = [
  {
    id: 'lost-rover',
    title: 'The Lost Rover',
    difficulty: 'Medium',
    objective: 'Restore power and resume scientific exploration.',
    constraints: ['Low battery (18%)', 'High dust opacity', 'Limited sunlight'],
    startSoc: 18,
    targetScience: 3,
    roverModel: 'opportunity.glb',
  },
  {
    id: 'dust-survival',
    title: 'Dust Survival',
    difficulty: 'Hard',
    objective: 'Keep the rover alive during a regional dust storm.',
    constraints: ['Solar output -70%', 'Battery floor 15%', '3 Sols duration'],
    startSoc: 32,
    targetScience: 2,
    roverModel: 'spirit.glb',
  },
  {
    id: 'science-run',
    title: 'Science Run',
    difficulty: 'Standard',
    objective: 'Complete a surface analysis within power limits.',
    constraints: ['3 target waypoints', 'Maintain SOC > 20%'],
    startSoc: 65,
    targetScience: 3,
    roverModel: 'opportunity.glb',
  },
];

const PREP_STAGES = [
  'Briefing',
  'Inspection',
  'Resources',
  'Mission Plan',
  'Verification',
  'Authorization',
];

export default function MissionLabScreen() {
  const router = useRouter();
  const [stage, setStage] = useState<MissionStage>('entry');
  const [selectedMission, setSelectedMission] = useState<MissionDef>(MISSIONS[0]);
  const [prepStep, setPrepStep] = useState(0);

  // Gameplay state (Screen 18)
  const [soc, setSoc] = useState(18);
  const [sol, setSol] = useState(1);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [distanceM, setDistanceM] = useState(0);
  const [headingDeg, setHeadingDeg] = useState(90);
  const [scienceCount, setScienceCount] = useState(0);
  const [solarTilted, setSolarTilted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [nearWaypoint, setNearWaypoint] = useState(false);
  const [points, setPoints] = useState(0);
  const [statusLog, setStatusLog] = useState('Drive with joystick to a green Opportunity science beacon.');

  const OPPORTUNITY_TASKS = [
    {
      title: 'Task 1: Eagle Crater Hematite Scan (+100 pts)',
      discovery: 'Confirmed hematite "blueberries" & jarosite — first geochemical proof of ancient liquid water on Mars!',
    },
    {
      title: 'Task 2: Endurance Crater Stratigraphy (+150 pts)',
      discovery: 'Mapped layered rock showing alternating dry dunes and shallow salty water over time.',
    },
    {
      title: 'Task 3: Victoria Crater Rim Survey (+200 pts)',
      discovery: 'Surveyed 800m-wide crater cliffs, confirming regional-scale ancient wet conditions.',
    },
  ];
  const [history, setHistory] = useState<SavedExperiment[]>([]);

  const loadHistory = useCallback(() => {
    listExperiments().then((items) => {
      setHistory(items.filter((i) => i.id.startsWith('mission-')));
    });
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [loadHistory])
  );

  useEffect(() => {
    if (stage !== 'play' || paused) return;
    const timer = setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [stage, paused]);

  const startMission = (m: MissionDef) => {
    setSelectedMission(m);
    setPrepStep(0);
    setStage('briefing');
  };

  const launchGameplay = () => {
    setSoc(selectedMission.startSoc);
    setSol(1);
    setElapsedSec(0);
    setDistanceM(0);
    setHeadingDeg(90);
    setScienceCount(0);
    setPoints(0);
    setSolarTilted(false);
    setPaused(false);
    setStatusLog('Drive with joystick to a green Opportunity science beacon.');
    setStage('play');
  };

  const handleScan = () => {
    if (paused) return;
    if (soc < 8) {
      setStatusLog('Insufficient power for spectrometer scan.');
      return;
    }
    setSoc((v) => Math.max(0, v - 6));
    const nextSci = Math.min(selectedMission.targetScience, scienceCount + 1);
    const earned = 100 + scienceCount * 50;
    const taskInfo = OPPORTUNITY_TASKS[Math.min(scienceCount, OPPORTUNITY_TASKS.length - 1)];
    setPoints((p) => p + earned);
    setScienceCount(nextSci);
    setStatusLog(`+${earned} pts: ${taskInfo.discovery}`);
    if (nextSci >= selectedMission.targetScience) {
      setStage('results');
    }
  };

  const handleHibernate = () => {
    if (paused) return;
    const gain = solarTilted ? 18 : 11;
    setSoc((v) => Math.min(100, v + gain));
    setSol((s) => s + 1);
    setStatusLog(`Hibernated to Sol ${sol + 1}. Recovered +${gain}% SOC.`);
  };

  const handleTiltSolar = () => {
    if (paused) return;
    setSolarTilted((t) => !t);
    setStatusLog(!solarTilted ? 'Solar arrays tilted toward sun.' : 'Solar arrays returned to nominal.');
  };

  const handleSaveMission = async () => {
    const sim = simulateRoverPower(DEFAULT_ROVER_CONFIG);
    const now = new Date().toISOString();
    await saveExperiment({
      id: `mission-${Date.now()}`,
      name: `${selectedMission.title} (${scienceCount}/${selectedMission.targetScience} Sci)`,
      roverName: 'Opportunity Rover',
      config: DEFAULT_ROVER_CONFIG,
      result: { ...sim, finalSocPct: soc, viable: soc > 15 && scienceCount >= selectedMission.targetScience },
      createdAt: now,
      updatedAt: now,
    });
    loadHistory();
    Alert.alert('Saved', 'Mission result saved to Mission History.');
  };

  const mm = String(Math.floor(elapsedSec / 60)).padStart(2, '0');
  const ss = String(elapsedSec % 60).padStart(2, '0');

  if (stage === 'play') {
    const currentTask = OPPORTUNITY_TASKS[Math.min(scienceCount, OPPORTUNITY_TASKS.length - 1)];
    return (
      <View style={styles.fullScreenWrap}>
        <MarsMissionViewport
          modelFile={selectedMission.roverModel}
          paused={paused}
          solarTilted={solarTilted}
          fullScreen
          onTelemetry={(t) => {
            setHeadingDeg(t.headingDeg);
            setNearWaypoint(t.nearWaypoint);
          }}
          onDriveTick={(delta) => {
            setDistanceM((d) => Math.round(d + delta));
            setSoc((v) => Math.max(0, Number((v - delta * 0.04).toFixed(1))));
          }}
        />

        {/* Top HUD + Opportunity Task Overlay */}
        <View style={styles.topOverlay}>
          <View style={styles.hudBar}>
            <Text style={styles.hudText}>SOC {soc}%</Text>
            <Text style={styles.hudText}>SOL {sol}</Text>
            <Text style={styles.hudText}>{mm}:{ss}</Text>
            <Text style={styles.hudText}>{points} PTS</Text>
          </View>
          <View style={styles.taskBanner}>
            <Text style={styles.taskTitle}>{currentTask.title}</Text>
            <Text style={styles.taskSub}>
              {nearWaypoint ? 'BEACON IN RANGE — Tap Scan!' : statusLog} · {distanceM}m · {headingDeg}°
            </Text>
          </View>
        </View>

        {/* Bottom Action Bar (No Steer/Move buttons) */}
        <View style={styles.bottomBar}>
          <Pressable style={[styles.actionBtn, nearWaypoint && styles.actionBtnReady]} onPress={handleScan}>
            <Text style={styles.actionBtnText}>Scan</Text>
          </Pressable>
          <Pressable style={styles.actionBtn} onPress={handleHibernate}>
            <Text style={styles.actionBtnText}>Hibernate</Text>
          </Pressable>
          <Pressable style={styles.actionBtn} onPress={handleTiltSolar}>
            <Text style={styles.actionBtnText}>{solarTilted ? 'Tilted' : 'Tilt Solar'}</Text>
          </Pressable>
          <Pressable style={styles.actionBtn} onPress={() => setPaused((p) => !p)}>
            <Text style={styles.actionBtnText}>{paused ? 'Resume' : 'Pause'}</Text>
          </Pressable>
          <Pressable style={styles.actionBtn} onPress={() => setStage('results')}>
            <Text style={styles.actionBtnText}>End</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* SCREEN 15: MISSION LAB ENTRY */}
      {stage === 'entry' && (
        <View style={styles.card}>
          <Text style={styles.kicker}>MISSION LAB</Text>
          <Text style={styles.title}>Explore Mars. Make engineering decisions. Complete your mission.</Text>
          <ModelViewer3D modelFile="opportunity.glb" modelName="Opportunity Rover" height={240} />
          <Pressable style={styles.primaryBtn} onPress={() => setStage('select')}>
            <Text style={styles.primaryBtnText}>START MISSION</Text>
          </Pressable>
          <Pressable style={styles.secondaryBtn} onPress={() => setStage('history')}>
            <Text style={styles.secondaryBtnText}>MISSION HISTORY ({history.length})</Text>
          </Pressable>
        </View>
      )}

      {/* SCREEN 16: MISSION SELECTION */}
      {stage === 'select' && (
        <View style={styles.section}>
          <Text style={styles.title}>Select Mission</Text>
          {MISSIONS.map((m) => (
            <Pressable key={m.id} style={styles.card} onPress={() => startMission(m)}>
              <View style={styles.rowBetween}>
                <Text style={styles.cardTitle}>{m.title}</Text>
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{m.difficulty}</Text>
                </View>
              </View>
              <Text style={styles.body}>{m.objective}</Text>
            </Pressable>
          ))}
          <Pressable style={styles.secondaryBtn} onPress={() => setStage('entry')}>
            <Text style={styles.secondaryBtnText}>Back</Text>
          </Pressable>
        </View>
      )}

      {/* SCREEN 17: MISSION BRIEFING & 6-STAGE PREP */}
      {stage === 'briefing' && (
        <View style={styles.card}>
          <Text style={styles.kicker}>MISSION BRIEFING</Text>
          <Text style={styles.title}>{selectedMission.title}</Text>
          <Text style={styles.body}>{selectedMission.objective}</Text>
          <Text style={styles.sectionLabel}>CONSTRAINTS</Text>
          {selectedMission.constraints.map((c) => (
            <Text key={c} style={styles.body}>• {c}</Text>
          ))}
          <Text style={styles.sectionLabel}>ROVER PREPARATION ({prepStep + 1}/6)</Text>
          <View style={styles.prepRow}>
            {PREP_STAGES.map((p, idx) => (
              <Pressable
                key={p}
                onPress={() => setPrepStep(idx)}
                style={[styles.prepChip, prepStep === idx && styles.prepChipActive]}
              >
                <Text style={[styles.prepText, prepStep === idx && styles.prepTextActive]}>{p}</Text>
              </Pressable>
            ))}
          </View>
          <Pressable style={styles.primaryBtn} onPress={launchGameplay}>
            <Text style={styles.primaryBtnText}>LAUNCH MISSION</Text>
          </Pressable>
        </View>
      )}

      {/* SCREEN 19: MISSION RESULTS */}
      {stage === 'results' && (
        <View style={styles.card}>
          <Text style={styles.kicker}>MISSION OUTCOME</Text>
          <Text style={styles.title}>
            {scienceCount >= selectedMission.targetScience && soc > 10
              ? 'Mission Complete'
              : 'Mission Incomplete'}
          </Text>
          <View style={styles.hudBar}>
            <Text style={styles.hudText}>Final SOC: {soc}%</Text>
            <Text style={styles.hudText}>Science: {scienceCount}/{selectedMission.targetScience}</Text>
            <Text style={styles.hudText}>Dist: {distanceM}m</Text>
          </View>
          <Pressable style={styles.primaryBtn} onPress={handleSaveMission}>
            <Text style={styles.primaryBtnText}>Save Result</Text>
          </Pressable>
          <Pressable style={styles.secondaryBtn} onPress={launchGameplay}>
            <Text style={styles.secondaryBtnText}>Play Again</Text>
          </Pressable>
          <Pressable style={styles.secondaryBtn} onPress={() => router.push('/(tabs)')}>
            <Text style={styles.secondaryBtnText}>Return Home</Text>
          </Pressable>
        </View>
      )}

      {/* SCREEN 20: MISSION HISTORY */}
      {stage === 'history' && (
        <View style={styles.card}>
          <Text style={styles.title}>Mission History</Text>
          {history.length === 0 ? (
            <Text style={styles.body}>No saved missions yet.</Text>
          ) : (
            history.map((h) => (
              <View key={h.id} style={styles.historyRow}>
                <Text style={styles.cardTitle}>{h.name}</Text>
                <Text style={styles.body}>
                  Final SOC: {h.result.finalSocPct.toFixed(0)}% · {new Date(h.createdAt).toLocaleDateString()}
                </Text>
              </View>
            ))
          )}
          <Pressable style={styles.secondaryBtn} onPress={() => setStage('entry')}>
            <Text style={styles.secondaryBtnText}>Back to Mission Lab</Text>
          </Pressable>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: SpaceforgeTheme.colors.canvas },
  content: { padding: 16, paddingBottom: 40, gap: 14 },
  section: { gap: 12 },
  card: {
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    padding: 16,
    gap: 12,
  },
  kicker: { fontSize: 11, fontWeight: '700', letterSpacing: 1, color: SpaceforgeTheme.colors.primaryOrange },
  title: { fontSize: 22, fontWeight: '700', color: SpaceforgeTheme.colors.textPrimary },
  cardTitle: { fontSize: 16, fontWeight: '700', color: SpaceforgeTheme.colors.textPrimary },
  body: { fontSize: 13, lineHeight: 19, color: SpaceforgeTheme.colors.textSecondary },
  sectionLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8, color: SpaceforgeTheme.colors.textSecondary },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  badge: { backgroundColor: SpaceforgeTheme.colors.lightOrange, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  badgeText: { color: SpaceforgeTheme.colors.primaryOrange, fontSize: 11, fontWeight: '700' },
  prepRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  prepChip: {
    backgroundColor: SpaceforgeTheme.colors.backgroundSecondary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  prepChipActive: { backgroundColor: SpaceforgeTheme.colors.lightOrange },
  prepText: { fontSize: 12, color: SpaceforgeTheme.colors.textSecondary, fontWeight: '600' },
  prepTextActive: { color: SpaceforgeTheme.colors.primaryOrange },
  hudBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: SpaceforgeTheme.colors.stageDark,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  hudText: { color: SpaceforgeTheme.colors.white, fontSize: 13, fontWeight: '700', fontFamily: SpaceforgeTheme.fonts.mono },
  hudSub: { color: SpaceforgeTheme.colors.stageMuted, fontSize: 12, fontFamily: SpaceforgeTheme.fonts.mono },
  statusLog: { color: SpaceforgeTheme.colors.technicalTeal, fontSize: 13, fontWeight: '600' },
  controlsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  ctrlBtn: {
    width: '31%',
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    borderRadius: 12,
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctrlPrimary: { backgroundColor: SpaceforgeTheme.colors.primaryOrange, borderColor: SpaceforgeTheme.colors.primaryOrange },
  ctrlText: { color: SpaceforgeTheme.colors.textPrimary, fontSize: 13, fontWeight: '600' },
  ctrlPrimaryText: { color: SpaceforgeTheme.colors.white, fontSize: 13, fontWeight: '700' },
  primaryBtn: {
    backgroundColor: SpaceforgeTheme.colors.primaryOrange,
    borderRadius: 12,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: { color: SpaceforgeTheme.colors.white, fontSize: 14, fontWeight: '700' },
  secondaryBtn: {
    backgroundColor: SpaceforgeTheme.colors.backgroundSecondary,
    borderRadius: 12,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: { color: SpaceforgeTheme.colors.textPrimary, fontSize: 13, fontWeight: '600' },
  historyRow: { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: SpaceforgeTheme.colors.border, gap: 2 },
  fullScreenWrap: { flex: 1, backgroundColor: '#2B1610' },
  topOverlay: { position: 'absolute', top: 10, left: 12, right: 12, gap: 6 },
  taskBanner: {
    backgroundColor: 'rgba(27, 35, 43, 0.88)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 2,
  },
  taskTitle: { color: SpaceforgeTheme.colors.primaryOrange, fontSize: 13, fontWeight: '700' },
  taskSub: { color: SpaceforgeTheme.colors.white, fontSize: 11 },
  bottomBar: {
    position: 'absolute',
    bottom: 14,
    right: 12,
    left: 116,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    gap: 6,
  },
  actionBtn: {
    backgroundColor: 'rgba(27, 35, 43, 0.9)',
    borderWidth: 1,
    borderColor: 'rgba(255, 253, 248, 0.25)',
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  actionBtnReady: {
    backgroundColor: SpaceforgeTheme.colors.primaryOrange,
    borderColor: SpaceforgeTheme.colors.white,
  },
  actionBtnText: { color: SpaceforgeTheme.colors.white, fontSize: 12, fontWeight: '700' },
});
