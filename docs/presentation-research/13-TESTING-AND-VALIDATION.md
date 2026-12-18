# 13 — Testing and Validation Results

All checks below were executed on **2026-12-18** against the current repository state:

| Check / Command | Scope | Result | Details |
|---|---|---|---|
| `npm run validate` | Data (`src/data/objects.json`) | **PASS (with 7 warnings)** | 7 objects validated; `verifiedBy.checker is PENDING` |
| `npx tsc --noEmit` | Web (`src/`) | **PASS** | Exited with code 0 |
| `node --experimental-strip-types --test packages\spaceforge-core\tests\spaceforge-core.test.ts` | Shared Core | **PASS (8/8)** | All 8 tests passed (236 ms) |
| `node --experimental-strip-types --test mobile\__tests__\parity.test.ts` | Mobile Parity | **PASS (2/2)** | All 2 tests passed (211 ms) |
| `cd mobile; npx tsc --noEmit --incremental false` | Mobile (`mobile/`) | **PASS** | Exited with code 0 |
| Browser Runtime Audit (`http://localhost:5174/`) | Web (8 routes) | **PASS (with UI/network notes)** | HTTP 200 on all 8 routes, 0 JS console errors, 3D WebGL verified |
| Mobile Runtime (Expo Go / Device) | Mobile (`mobile/`) | **NOT RUN** | Requires physical device or emulator |
