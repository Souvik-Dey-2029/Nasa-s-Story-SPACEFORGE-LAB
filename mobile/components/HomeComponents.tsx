import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SpaceforgeTheme } from '../constants/theme';
import { AppIcon, type IconName } from './AppIcons';
import { OrbitLoader } from './OrbitLoader';

export function HomeHeader({ onSettingsPress }: { onSettingsPress: () => void }) {
  return (
    <View style={styles.header}>
      <View style={styles.brandRow}>
        <OrbitLoader size={22} />
        <Text style={styles.brandText}>SPACEFORGE LAB</Text>
      </View>
      <Pressable
        onPress={onSettingsPress}
        style={styles.avatarBtn}
        accessibilityLabel="Open Settings"
        accessibilityRole="button"
      >
        <AppIcon name="settings" size={18} color={SpaceforgeTheme.colors.ink} />
      </Pressable>
    </View>
  );
}

export function HomeHero() {
  return (
    <View style={styles.heroCard}>
      <Image
        source={require('../assets/images/mars_rover_landscape.jpg')}
        style={styles.heroImage}
        resizeMode="cover"
      />
      <View style={styles.heroOverlay}>
        <Text style={styles.heroGreeting}>Good Morning</Text>
        <Text style={styles.heroSub}>
          Explore space hardware, test engineering systems, and solve mission challenges.
        </Text>
      </View>
    </View>
  );
}

export function ContinueExperimentBanner({
  title,
  subtitle,
  onPress,
}: {
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [styles.continueBanner, pressed && styles.pressed]}
      onPress={onPress}
      accessibilityRole="button"
    >
      <Image
        source={require('../assets/images/curiosity_style_rover.jpg')}
        style={styles.continueThumb}
        resizeMode="cover"
      />
      <View style={styles.continueBody}>
        <Text style={styles.continueEyebrow}>Continue Experiment</Text>
        <Text style={styles.continueTitle} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.continueSub} numberOfLines={1}>
          {subtitle}
        </Text>
      </View>
      <View style={styles.continueArrow}>
        <AppIcon name="chevron-right" size={16} color={SpaceforgeTheme.colors.white} />
      </View>
    </Pressable>
  );
}

export function QuickActionTile({
  icon,
  label,
  tone,
  onPress,
}: {
  icon: IconName;
  label: string;
  tone: 'steel' | 'terracotta';
  onPress: () => void;
}) {
  const isTerracotta = tone === 'terracotta';
  return (
    <Pressable
      style={({ pressed }) => [
        styles.quickTile,
        {
          backgroundColor: isTerracotta
            ? SpaceforgeTheme.colors.accentSoft
            : SpaceforgeTheme.colors.tealSoft,
        },
        pressed && styles.pressed,
      ]}
      onPress={onPress}
      accessibilityRole="button"
    >
      <AppIcon
        name={icon}
        size={20}
        color={isTerracotta ? SpaceforgeTheme.colors.terracotta : SpaceforgeTheme.colors.steelBlue}
      />
      <Text style={styles.quickLabel} numberOfLines={2}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: SpaceforgeTheme.spacing.lg,
    paddingTop: SpaceforgeTheme.spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandText: {
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.1,
    color: SpaceforgeTheme.colors.ink,
  },
  avatarBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCard: {
    marginHorizontal: SpaceforgeTheme.spacing.lg,
    borderRadius: SpaceforgeTheme.radii.card,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    backgroundColor: SpaceforgeTheme.colors.stageDark,
    height: 170,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: 16,
    backgroundColor: 'rgba(32, 42, 51, 0.72)',
  },
  heroGreeting: {
    fontSize: 22,
    fontWeight: '700',
    color: SpaceforgeTheme.colors.white,
  },
  heroSub: {
    fontSize: 13,
    color: '#E6E4DF',
    marginTop: 2,
  },
  continueBanner: {
    marginHorizontal: SpaceforgeTheme.spacing.lg,
    backgroundColor: SpaceforgeTheme.colors.surface,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    borderRadius: SpaceforgeTheme.radii.card,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  continueThumb: {
    width: 48,
    height: 48,
    borderRadius: 12,
  },
  continueBody: {
    flex: 1,
    gap: 2,
  },
  continueEyebrow: {
    fontSize: 11,
    fontWeight: '700',
    color: SpaceforgeTheme.colors.terracotta,
  },
  continueTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: SpaceforgeTheme.colors.ink,
  },
  continueSub: {
    fontSize: 12,
    color: SpaceforgeTheme.colors.textSecondary,
    fontFamily: SpaceforgeTheme.fonts.mono,
  },
  continueArrow: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: SpaceforgeTheme.colors.terracotta,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickTile: {
    flex: 1,
    minWidth: 0,
    borderRadius: SpaceforgeTheme.radii.card,
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
    padding: 12,
    gap: 8,
    alignItems: 'flex-start',
  },
  quickLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: SpaceforgeTheme.colors.ink,
    lineHeight: 16,
  },
  pressed: {
    opacity: 0.88,
  },
});
