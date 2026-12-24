import fs from 'node:fs';
import path from 'node:path';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';

await MeshoptDecoder.ready;
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.decoder': MeshoptDecoder });

const ROOT = process.cwd();
const files = [
  path.join(ROOT, 'public', 'astronaut.glb'),
  ...fs
    .readdirSync(path.join(ROOT, 'public', 'models'))
    .filter((f) => f.endsWith('.glb'))
    .sort()
    .map((f) => path.join(ROOT, 'public', 'models', f)),
];

let failed = 0;
for (const f of files) {
  try {
    const doc = await io.read(f);
    const meshes = doc.getRoot().listMeshes().length;
    if (meshes === 0) throw new Error('0 meshes');
  } catch (err) {
    console.error(`FAIL: ${path.relative(ROOT, f)} -> ${err.message}`);
    failed++;
  }
}

if (failed > 0) {
  process.exit(1);
}
console.log(`Verified ${files.length} GLB assets successfully.`);
