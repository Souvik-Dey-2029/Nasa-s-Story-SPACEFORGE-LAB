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
          backgroundColor: SpaceforgeTheme.colors.surface,
          borderBottomColor: SpaceforgeTheme.colors.border,
          borderBottomWidth: 1,
        },
        headerShadowVisible: false,
        headerTintColor: SpaceforgeTheme.colors.ink,
        headerTitleStyle: {
          fontWeight: '600',
          fontSize: 15,
          letterSpacing: 0.6,
        },
        headerRight,
        tabBarStyle: {
          backgroundColor: SpaceforgeTheme.colors.surface,
          borderTopColor: SpaceforgeTheme.colors.border,
          borderTopWidth: 1,
          height: 68 + insets.bottom,
          paddingBottom: Math.max(8, insets.bottom),
          paddingTop: 6,
        },
        tabBarActiveTintColor: SpaceforgeTheme.colors.primaryOrange,
        tabBarInactiveTintColor: SpaceforgeTheme.colors.textSecondary,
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
          headerShown: false,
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
          title: 'Playground',
          headerTitle: 'Engineering Playground',
          tabBarIcon: ({ color }) => <AppIcon name="lab" size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="mission"
        options={{
          title: 'Mission',
          headerTitle: 'Mission Lab',
          tabBarIcon: ({ color }) => <AppIcon name="mission" size={20} color={color} />,
        }}
      />
      <Tabs.Screen
        name="challenges"
        options={{
          href: null,
          title: 'Challenges',
          headerTitle: 'Mission Challenges',
        }}
      />
      <Tabs.Screen
        name="work"
        options={{
          href: null,
          title: 'My Work',
          headerTitle: 'My Experiments',
        }}
      />
    </Tabs>
  );
}
