import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SpaceforgeTheme } from '../constants/theme';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: SpaceforgeTheme.colors.background },
          headerTintColor: SpaceforgeTheme.colors.textPrimary,
          headerTitleStyle: { fontWeight: '700', fontSize: 15 },
          contentStyle: { backgroundColor: SpaceforgeTheme.colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="hardware/[id]" options={{ title: 'Hardware Details' }} />
        <Stack.Screen name="settings" options={{ title: 'Settings' }} />
      </Stack>
    </>
  );
}
