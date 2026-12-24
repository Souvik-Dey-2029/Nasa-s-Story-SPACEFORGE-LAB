# Configuration & Environment

## Environment Variables
- `GEMINI_API_KEY` (Server-side only, used by `api/narration/generate.ts` — never expose via `VITE_*` prefixes).
- Never commit `.env` or `.env.*` files (ignored via `.gitignore`).

## Security Headers (`vercel.json` & `vite.config.ts`)
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
- `Content-Security-Policy` restricting script, style, font, media, and connect sources.
