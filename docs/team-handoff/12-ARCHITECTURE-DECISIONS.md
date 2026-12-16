# 12 — Architecture Decisions

1. **Industrial Editorial Design System** (`constants/theme.ts`)
   - **Decision**: Warm mineral `#F4F2ED` canvas, `#202A33` graphite ink, `#315B73` steel blue, `#C36D4B` terracotta.
   - **Trade-off**: High-contrast editorial readability; 3D stage remains dark (`#1B232B`) for model contrast.
2. **Shared Calculation Engine** (`packages/spaceforge-core`)
   - **Decision**: Keep all rover power and rescue formulas in `packages/spaceforge-core` rather than duplicating in `mobile/`.
3. **Icons via `@expo/vector-icons` (`Ionicons`)** (`components/AppIcons.tsx`)
   - **Decision**: Replaced custom web-only `<svg>` + native `View` placeholder with `Ionicons` for cross-platform Expo Go + Web support.
