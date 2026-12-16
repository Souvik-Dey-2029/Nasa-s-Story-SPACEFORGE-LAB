# 13 — Contributing

- **Branching**: Create feature branches from `main` (`feat/<topic>`, `fix/<topic>`).
- **TypeScript**: Keep `npx tsc --noEmit --incremental false` at `0` errors in `mobile/`.
- **Tests**: Run `node --experimental-strip-types --test mobile/__tests__/parity.test.ts` before opening a PR.
- **Theme**: Use tokens from `mobile/constants/theme.ts`; do not introduce competing theme files.
- **Assets**: Place 2D images in `mobile/assets/images/` and `.glb` models in `mobile/public/models/`.
