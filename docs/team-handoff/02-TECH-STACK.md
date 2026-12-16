# 02 — Tech Stack

Verified from `mobile/package.json` and root `package.json`:

- **Mobile Framework**: Expo `^58.0.0`, React `19.3.0`, React Native `0.88.2`, Expo Router `~58.1.0`
- **Mobile UI & Icons**: `@expo/vector-icons` (`Ionicons`), `@react-native-community/slider` `5.2.1`, `react-native-safe-area-context` `~5.11.1`
- **Mobile Web Support**: `react-native-web`, `react-dom` `19.3.0`
- **3D Rendering**: `three` + `GLTFLoader` + `OrbitControls`
- **Local Persistence**: `expo-sqlite` `~58.0.19`
- **Shared Calculation Engine**: `packages/spaceforge-core` (TypeScript)
- **Language & Testing**: TypeScript `^5.6.3`, Node.js built-in test runner (`node --experimental-strip-types --test`)
