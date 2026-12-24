# Tech Stack

## Web Application (`package.json`)
- **Framework & Language:** React `^18.3.1`, TypeScript `^5.6.3`, Vite `^5.4.10`
- **3D & Rendering:** `three` `^0.169.0`, `@react-three/fiber` `^8.17.10`, `@react-three/drei` `^9.114.0`, `@react-three/postprocessing` `^2.16.3`, `postprocessing` `^6.36.4`
- **Animation & Scroll:** `framer-motion` `^11.11.9`, `gsap` `^3.12.5`, `lenis` `^1.1.13`
- **Asset Tooling (`devDependencies`):** `@gltf-transform/cli` `^4.1.1`, `sharp` `^0.33.5`, `ajv` `^8.17.1`

## Mobile Application (`mobile/package.json`)
- **Framework:** Expo `^58.0.0`, React Native `0.88.2`, React `19.3.0`, `expo-router` `~58.1.0`
- **3D & Storage:** `three` `^0.187.0`, `react-native-webview` `14.0.1`, `expo-sqlite` `~58.0.19`, `expo-file-system` `~58.0.18`

## Hosting & Deployment
- **Vercel:** Static SPA (`dist/`) + Serverless Functions (`api/narration/generate.ts`, `api/security.ts`) configured via `vercel.json` and `.vercelignore`.
