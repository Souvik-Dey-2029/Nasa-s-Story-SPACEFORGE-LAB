# Development Setup

![Development Workflow](./assets/development-workflow.svg)

## Prerequisites
- Node.js 18+ and npm

## Web Application Commands
```bash
npm install            # Install dependencies
npm run dev            # Start Vite dev server
npm run validate       # Validate mission data (scripts/validate-data.mjs)
npm run build          # Validate + TypeScript check (tsc -b) + Vite production build
npm run preview        # Preview production dist/ locally
npm run assets:inspect # Inspect GLB meshes, materials, textures, and animations
npm run assets:verify  # Verify all 16 production GLBs decode cleanly
```
