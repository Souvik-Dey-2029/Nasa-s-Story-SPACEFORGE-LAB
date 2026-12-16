# 10 — Known Issues

1. **`expo-sqlite/web/worker.bundle` HTTP 500 on Expo Web**
   - **Affected**: `services/storage/experimentsDb.ts` on web.
   - **Impact**: Web preview cannot persist or list SQLite experiments; `Featured Hardware` on Home also failed to render cards in the web DOM during verification.
   - **Suggested fix**: Add a `localStorage` fallback in `experimentsDb.ts` when `Platform.OS === 'web'`.
2. **3D `<canvas>` not rendering on `/hardware/opportunity` in Expo Web test**
   - **Affected**: `components/ModelViewer3D.web.tsx` / `app/hardware/[id].tsx`.
   - **Suggested fix**: Verify Metro static serving of `mobile/public/models/*.glb` and `ModelViewer3D.web.tsx` mount lifecycle.
3. **Native Expo Go runtime unverified**
   - **Affected**: All native screens, `Ionicons`, and `ModelViewer3D.tsx`.
   - **Suggested fix**: Test on a physical device with Expo Go or an Android emulator.
