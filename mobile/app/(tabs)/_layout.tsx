import { Tabs, useRouter } from 'expo-router';
import { Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcon } from '../../components/AppIcons';
import { SpaceforgeTheme } from '../../constants/theme';

export default function TabsLayout() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const headerRight = () => (
    <Pressable
      onPress={() => router.push('/settings')}
      accessibilityLabel="Open Settings"
      accessibilityRole="button"
      style={{
        minWidth: 44,
        minHeight: 44,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 8,
      }}
    >
      <AppIcon name="settings" size={20} color={SpaceforgeTheme.colors.textSecondary} />
    </Pressable>
  );

  return (
    <Tabs
      screenOptions={{
        headerStyle: {
          backgroundColor: SpaceforgeTheme.colors.backgroundSecondary,
          borderBottomColor: SpaceforgeTheme.colors.border,
          borderBottomWidth: 1,
        },
        headerShadowVisible: false,
        headerTintColor: SpaceforgeTheme.colors.textPrimary,
        headerTitleStyle: {
          fontWeight: '600',
          fontSize: 15,
          letterSpacing: 0.8,
        },
        headerRight,
        tabBarStyle: {
          backgroundColor: SpaceforgeTheme.colors.backgroundSecondary,
          borderTopColor: SpaceforgeTheme.colors.border,
          borderTopWidth: 1,
          height: 64 + insets.bottom,
          paddingBottom: Math.max(10, insets.bottom),
          paddingTop: 8,
        },
        tabBarActiveTintColor: SpaceforgeTheme.colors.electricBlue,
        tabBarInactiveTintColor: SpaceforgeTheme.colors.textMuted,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          headerTitle: 'SPACEFORGE LAB',
          tabBarIcon: ({ color }) => <AppIcon name="home" size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Explore',
          headerTitle: 'Explore Hardware',
          tabBarIcon: ({ color }) => <AppIcon name="explore" size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="lab"
        options={{
          title: 'Lab',
          headerTitle: 'Engineering Lab',
          tabBarIcon: ({ color }) => <AppIcon name="lab" size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="challenges"
        options={{
          title: 'Challenges',
          headerTitle: 'Mission Challenges',
          tabBarIcon: ({ color }) => <AppIcon name="challenges" size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="work"
        options={{
          title: 'My Work',
          headerTitle: 'My Experiments',
          tabBarIcon: ({ color }) => <AppIcon name="work" size={20} color={color} />,
        }}
      />
    </Tabs>
  );
}
