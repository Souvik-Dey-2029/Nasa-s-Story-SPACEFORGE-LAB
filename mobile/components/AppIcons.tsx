import React from 'react';
import { ColorValue } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export type IconName =
  | 'home'
  | 'explore'
  | 'lab'
  | 'mission'
  | 'challenges'
  | 'work'
  | 'search'
  | 'chevron-right'
  | 'reset'
  | 'check'
  | 'settings';

interface AppIconProps {
  name: IconName;
  size?: number;
  color?: ColorValue;
  strokeWidth?: number;
}

const IONICON_MAP: Record<IconName, keyof typeof Ionicons.glyphMap> = {
  home: 'home-outline',
  explore: 'compass-outline',
  lab: 'flask-outline',
  mission: 'rocket-outline',
  challenges: 'disc-outline',
  work: 'folder-outline',
  search: 'search-outline',
  'chevron-right': 'chevron-forward',
  reset: 'refresh-outline',
  check: 'checkmark',
  settings: 'settings-outline',
};

export function AppIcon({
  name,
  size = 20,
  color = '#202A33',
}: AppIconProps) {
  return (
    <Ionicons
      name={IONICON_MAP[name]}
      size={size}
      color={typeof color === 'string' ? color : '#202A33'}
    />
  );
}
