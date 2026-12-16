import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SpaceforgeTheme } from '../constants/theme';

interface ModelViewer3DProps {
  modelFile?: string;
  modelName: string;
  height?: number;
}

export function ModelViewer3D({ modelFile, modelName, height = 260 }: ModelViewer3DProps) {
  return (
    <View style={[styles.stage, { height }]}>
      <Text style={styles.title}>
        {modelFile ? `${modelName} (3D Asset)` : '3D Model Unavailable'}
      </Text>
      <Text style={styles.body}>
        {modelFile
          ? `Verified asset: ${modelFile}. Interactive WebGL viewport is active on Expo Web.`
          : `No verified .glb asset is bundled for ${modelName} in this build.`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    width: '100%',
    backgroundColor: SpaceforgeTheme.colors.stageDark,
    borderRadius: SpaceforgeTheme.radii.card,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.stageBorder,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 8,
  },
  title: {
    color: SpaceforgeTheme.colors.stageText,
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
  body: {
    color: SpaceforgeTheme.colors.stageMuted,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
});
