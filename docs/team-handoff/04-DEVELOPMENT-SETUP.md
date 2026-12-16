# 04 — Development Setup

## Prerequisites
- Node.js 20+ (with `--experimental-strip-types` support for Node 22+ or TypeScript runner)
- npm
- Expo Go app on iOS/Android (for physical device testing) or Android Studio Emulator

## Installation
```bash
# Root dependencies
npm install

# Mobile dependencies
cd mobile
npm install --legacy-peer-deps
```
*(Note: `--legacy-peer-deps` is currently required due to `react@19.3.0` vs `react-native-web` peer dependency range.)*

## Running Mobile
```bash
cd mobile

# Expo Go / Dev Server
npx expo start

# Expo Web (local browser preview)
npx expo start --web --port 8082

# Android Emulator
npx expo start --android
```

## TypeScript & Tests
```bash
# Mobile TypeScript check
cd mobile
npx tsc --noEmit --incremental false

# Shared core parity tests (from repo root)
node --experimental-strip-types --test mobile/__tests__/parity.test.ts
```
