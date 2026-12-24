# Deployment (Vercel)

## Configuration (`vercel.json` & `.vercelignore`)
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **SPA Routing:** `/spaceforge`, `/spaceforge/:path*`, and `/sentinel-console*` rewrite to `/index.html`.
- **API Functions:** `/api/narration/generate` (`api/narration/generate.ts`) and `/api/security/:path*` (`api/security.ts`).
- **Cache Policy:**
  - `/assets/(.*)` (content-hashed Vite chunks): `public, max-age=31536000, immutable`
  - `/models/*`, `/textures/*`, `/narration/*`, `*.glb`, `*.mp3`, `*.wav`: `public, max-age=3600, must-revalidate`
- **Exclusions (`.vercelignore`):** `mobile/`, `assets-master/`, `docs/`, `presentation-assets/`, and local test/log files.

## Deployment Status
- Production deployment to Vercel is **pending** manual `vercel --prod` or Git integration trigger.
