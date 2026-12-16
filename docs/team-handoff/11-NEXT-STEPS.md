# 11 — Next Steps

- **P0 (Critical)**: Add `localStorage` fallback for `experimentsDb.ts` on `Platform.OS === 'web'` so Expo Web has zero HTTP 500s.
- **P0 (Critical)**: Verify `mobile/` in Expo Go on a physical iOS/Android device or Android emulator.
- **P1 (High)**: Debug why `Featured Hardware` carousel cards and `ModelViewer3D.web.tsx` `<canvas>` did not mount in the Expo Web DOM.
- **P2 (Normal)**: Wire `challengeId` query param in `mobile/app/(tabs)/lab.tsx` to prefill `DEFAULT_ROVER_CONFIG` from the selected `RESCUE_SCENARIOS` item.
- **P3 (Future)**: Add experiment comparison view in `My Work`.
