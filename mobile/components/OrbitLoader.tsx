import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { SpaceforgeTheme } from '../constants/theme';

interface OrbitLoaderProps {
  label?: string;
  progress?: number | null;
  dark?: boolean;
  size?: number;
}

export function OrbitLoader({
  label,
  progress,
  dark = false,
  size = 44,
}: OrbitLoaderProps) {
  const spin = useRef(new Animated.Value(0)).current;
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled().then((enabled) => {
      if (active) setReduceMotion(enabled);
    });
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => {
      active = false;
      sub.remove();
    };
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      spin.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 1800,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [reduceMotion, spin]);

  const rotate = spin.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const ringColor = dark ? 'rgba(243,246,248,0.22)' : SpaceforgeTheme.colors.border;
  const accentColor = dark ? '#58A6FF' : SpaceforgeTheme.colors.brandBlue;
  const coreColor = dark ? SpaceforgeTheme.colors.stageText : SpaceforgeTheme.colors.ink;
  const textColor = dark ? SpaceforgeTheme.colors.stageMuted : SpaceforgeTheme.colors.textSecondary;

  return (
    <View style={styles.container} accessibilityRole="progressbar">
      <View style={[styles.orbitBox, { width: size, height: size }]}>
        <View
          style={[
            styles.outerRing,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              borderColor: ringColor,
            },
          ]}
        />
        <Animated.View
          style={[
            styles.spinnerTrack,
            {
              width: size,
              height: size,
              transform: [{ rotate }],
            },
          ]}
        >
          <View
            style={[
              styles.satellite,
              {
                backgroundColor: accentColor,
                top: -3,
                left: size / 2 - 3.5,
              },
            ]}
          />
        </Animated.View>
        <View
          style={[
            styles.core,
            {
              backgroundColor: coreColor,
              width: size * 0.24,
              height: size * 0.24,
              borderRadius: (size * 0.24) / 2,
            },
          ]}
        />
      </View>

      {label ? <Text style={[styles.label, { color: textColor }]}>{label}</Text> : null}
      {typeof progress === 'number' ? (
        <Text style={[styles.progress, { color: accentColor }]}>
          {Math.round(Math.max(0, Math.min(100, progress)))}%
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  orbitBox: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  outerRing: {
    position: 'absolute',
    borderWidth: 1.5,
  },
  spinnerTrack: {
    position: 'absolute',
  },
  satellite: {
    position: 'absolute',
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  core: {
    opacity: 0.9,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
  },
  progress: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: SpaceforgeTheme.fonts.mono,
  },
});
