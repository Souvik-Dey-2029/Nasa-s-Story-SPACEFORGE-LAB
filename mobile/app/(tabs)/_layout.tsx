import { Tabs, useRouter } from 'expo-router';
import { Pressable, Text } from 'react-native';
import { SpaceforgeTheme } from '../../constants/theme';

export default function TabsLayout() {
  const router = useRouter();

  const headerRight = () => (
    <Pressable
      onPress={() => router.push('/settings')}
      accessibilityLabel="Open Settings"
      style={{ paddingHorizontal: 16, paddingVertical: 8 }}
    >
      <Text style={{ color: SpaceforgeTheme.colors.accent, fontSize: 12, fontWeight: '600' }}>
        SETTINGS
      </Text>
    </Pressable>
  );

  return (
    <Tabs
      screenOptions={{
        headerStyle: {
          backgroundColor: SpaceforgeTheme.colors.background,
          borderBottomColor: SpaceforgeTheme.colors.border,
          borderBottomWidth: 1,
        },
        headerTintColor: SpaceforgeTheme.colors.textPrimary,
        headerTitleStyle: {
          fontWeight: '700',
          fontSize: 14,
          letterSpacing: 1.4,
        },
        headerRight,
        tabBarStyle: {
          backgroundColor: SpaceforgeTheme.colors.backgroundSecondary,
          borderTopColor: SpaceforgeTheme.colors.border,
          borderTopWidth: 1,
          height: 62,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: SpaceforgeTheme.colors.accent,
        tabBarInactiveTintColor: SpaceforgeTheme.colors.textMuted,
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
          letterSpacing: 0.6,
          textTransform: 'uppercase',
        },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Home', headerTitle: 'SPACEFORGE' }} />
      <Tabs.Screen name="explore" options={{ title: 'Explore', headerTitle: 'EXPLORE HARDWARE' }} />
      <Tabs.Screen name="lab" options={{ title: 'Lab', headerTitle: 'ENGINEERING LAB' }} />
      <Tabs.Screen name="challenges" options={{ title: 'Challenges', headerTitle: 'CHALLENGES' }} />
      <Tabs.Screen name="work" options={{ title: 'My Work', headerTitle: 'MY WORK' }} />
    </Tabs>
  );
}
