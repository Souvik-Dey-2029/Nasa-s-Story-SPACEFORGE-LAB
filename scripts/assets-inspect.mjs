import fs from 'node:fs';
import path from 'node:path';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';

const ROOT = process.cwd();
const TARGETS = [
  path.join(ROOT, 'public', 'astronaut.glb'),
  ...fs
    .readdirSync(path.join(ROOT, 'public', 'models'))
    .filter((f) => f.endsWith('.glb'))
    .sort()
    .map((f) => path.join(ROOT, 'public', 'models', f)),
];

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);

const results = [];
for (const file of TARGETS) {
  if (!fs.existsSync(file)) continue;
  const stat = fs.statSync(file);
  const rel = path.relative(ROOT, file).replace(/\\/g, '/');
  try {
    const doc = await io.read(file);
    const root = doc.getRoot();
    const meshes = root.listMeshes().length;
    const materials = root.listMaterials().length;
    const textures = root.listTextures();
    const animations = root.listAnimations().length;
    const extensions = root.listExtensionsUsed().map((e) => e.extensionName);
    const texInfo = textures.map((t) => `${t.getMimeType().replace('image/', '')}:${t.getSize()?.join('x') || '?'}`);
    results.push({
      file: rel,
      sizeMB: Number((stat.size / (1024 * 1024)).toFixed(2)),
      meshes,
      materials,
      textures: textures.length,
      animations,
      extensions,
      texInfo: texInfo.slice(0, 4).join(', ') + (texInfo.length > 4 ? ` (+${texInfo.length - 4})` : ''),
    });
  } catch (err) {
    results.push({
      file: rel,
      sizeMB: Number((stat.size / (1024 * 1024)).toFixed(2)),
      error: err.message,
    });
  }
}

console.table(results);
