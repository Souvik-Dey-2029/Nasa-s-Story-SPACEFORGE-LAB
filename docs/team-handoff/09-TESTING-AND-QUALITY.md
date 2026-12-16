# 09 — Testing and Quality

## Automated Checks (Verified)
- **TypeScript (`mobile/`)**: `npx tsc --noEmit --incremental false` — **0 errors**.
- **Shared Core Parity Tests**: `node --experimental-strip-types --test mobile/__tests__/parity.test.ts` — **2/2 passing**.

## Runtime Verification
- **Expo Web (`http://localhost:8082` at 390×844)**: Verified Splash, Onboarding, Home, Explore, Hardware Details, Guided Lab, Challenges, and My Work with `0` console errors.
- **Expo Go (Physical Device / Android Emulator)**: **Not verified** (`adb devices` returned no attached devices).
