# 14 — Roadmap to Business-Demonstration Prototype

| Stage | Key Tasks | Priority | Acceptance Criteria | Current Status |
|---|---|---|---|---|
| **1. UI/UX Completion** | Fix `/spaceforge/orbital` preset contrast, `/spaceforge/desktop` header overflow, `/spaceforge` Mars overlap | High | Clean responsive layout at desktop & tablet viewports | Pending |
| **2. Feature Completion** | Verify all 10 GLB models in `/spaceforge/explore`, add experiment comparison | High | All 10 models render without 403/404 errors | Partial |
| **3. Simulation Validation** | Complete peer fact-checking (`verifiedBy.checker`) in `objects.json` | Medium | `npm run validate:strict` passes with 0 warnings | Pending |
| **4. Mobile Stability** | Test `mobile/` on Expo Go (iOS & Android), verify 3D & SQLite | High | App boots, runs simulations, and saves to SQLite on device | Pending |
| **5. Product Demo** | Prepare 3–5 scripted demo flows (Story → Explore → Lab → Rescue) | Medium | End-to-end demo runs smoothly without network errors | Pending |
| **6. Docs & Release** | Clean up legacy `apps/spaceforge-mobile/` if unused, deploy web | Low | Production build & deployment verified | Partial |
