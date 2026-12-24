import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const MASTER_DIR = path.join(ROOT, 'assets-master');
const PUBLIC_DIR = path.join(ROOT, 'public');
const MODELS_DIR = path.join(PUBLIC_DIR, 'models');

fs.mkdirSync(MASTER_DIR, { recursive: true });
fs.mkdirSync(path.join(MASTER_DIR, 'models'), { recursive: true });

// Per-asset optimization profiles (preserving hierarchy, animations, normals, UVs)
const PROFILES = [
  { rel: 'astronaut.glb', texSize: 1024, compress: 'meshopt', texCompress: 'webp' },
  { rel: 'models/moon_surface.glb', texSize: 2048, compress: 'meshopt', texCompress: 'webp' },
  { rel: 'models/mars_surface_terrain_model.glb', texSize: 2048, compress: 'meshopt', texCompress: 'webp' },
  { rel: 'models/opportunity.glb', texSize: 1024, compress: 'meshopt', texCompress: 'webp' },
  { rel: 'models/spirit.glb', texSize: 1024, compress: 'meshopt', texCompress: 'webp' },
  { rel: 'models/aqua.glb', texSize: 1024, compress: 'meshopt', texCompress: 'webp' },
  { rel: 'models/iss.glb', texSize: 512, compress: 'meshopt', texCompress: 'webp' },
  { rel: 'models/dsn-70m-dish.glb', texSize: 1024, compress: 'meshopt', texCompress: 'webp' },
  { rel: 'models/moon-surface.glb', texSize: 1024, compress: 'meshopt', texCompress: 'webp' },
  { rel: 'models/apollo-soyuz.glb', texSize: 512, compress: 'meshopt', texCompress: 'webp' },
  { rel: 'models/pathfinder_airbags.glb', texSize: 1024, compress: 'meshopt', texCompress: 'webp' },
];

const report = [];
for (const profile of PROFILES) {
  const pubPath = path.join(PUBLIC_DIR, profile.rel);
  const masterPath = path.join(MASTER_DIR, profile.rel);
  if (!fs.existsSync(pubPath)) continue;

  // Preserve original master asset if not yet backed up
  if (!fs.existsSync(masterPath)) {
    fs.copyFileSync(pubPath, masterPath);
  }

  const beforeBytes = fs.statSync(masterPath).size;
  const tmpOut = pubPath + '.opt.glb';

  console.log(`Optimizing ${profile.rel} (before: ${(beforeBytes / 1048576).toFixed(2)} MB)...`);
  try {
    execFileSync(
      process.platform === 'win32' ? 'npx.cmd' : 'npx',
      [
        'gltf-transform',
        'optimize',
        `"${masterPath}"`,
        `"${tmpOut}"`,
        '--compress',
        profile.compress,
        '--texture-compress',
        'false',
      ],
      { stdio: 'inherit', shell: process.platform === 'win32' }
    );
    const afterBytes = fs.statSync(tmpOut).size;
    fs.renameSync(tmpOut, pubPath);
    report.push({
      file: profile.rel,
      beforeMB: Number((beforeBytes / 1048576).toFixed(2)),
      afterMB: Number((afterBytes / 1048576).toFixed(2)),
      reductionPct: Number((((beforeBytes - afterBytes) / beforeBytes) * 100).toFixed(1)),
      method: `${profile.compress} + ${profile.texCompress} (${profile.texSize}px)`,
    });
  } catch (err) {
    if (fs.existsSync(tmpOut)) fs.unlinkSync(tmpOut);
    console.error(`Failed optimizing ${profile.rel}:`, err.message);
  }
}

console.table(report);
