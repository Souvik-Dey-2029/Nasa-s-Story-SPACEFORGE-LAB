# Mobile Application

The mobile application is an independent Expo / React Native project located in `mobile/` (`spaceforge-mobile`).

## Architecture & Navigation
- **Router:** `expo-router` (`~58.1.0`) with file-based navigation under `mobile/app/`.
- **3D Rendering:** `ModelViewer3D.tsx` / `ModelViewer3D.web.tsx` using `three` (`^0.187.0`) and `react-native-webview` (`14.0.1`).
- **Assets:** Bundled independently in `mobile/assets/models/` and `mobile/public/models/` (excluded from Vercel web deployments via `.vercelignore`).

## Development Commands (inside `mobile/`)
```bash
npm start          # Start Expo dev server
npm run android    # Launch on Android emulator/device
npm run ios        # Launch on iOS simulator/device
npm run web        # Launch Expo web target
```
