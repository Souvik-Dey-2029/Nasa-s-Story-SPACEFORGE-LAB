import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SpaceforgeTheme } from '../constants/theme';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: SpaceforgeTheme.colors.surface },
          headerTintColor: SpaceforgeTheme.colors.ink,
          headerTitleStyle: { fontWeight: '600', fontSize: 16 },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: SpaceforgeTheme.colors.canvas },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="hardware/[id]" options={{ title: 'Hardware Details' }} />
        <Stack.Screen name="mission-lab" options={{ title: 'Mission Lab' }} />
        <Stack.Screen name="settings" options={{ title: 'Settings' }} />
      </Stack>
    </>
  );
}
