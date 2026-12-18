import fs from 'node:fs';
import path from 'node:path';

const MODELS = [
  { id: 'opportunity', file: 'opportunity.glb' },
  { id: 'spirit', file: 'spirit.glb' },
  { id: 'lunar-module', file: 'lunar-module.glb' },
  { id: 'insight', file: 'insight.glb' },
  { id: 'kepler', file: 'kepler.glb' },
  { id: 'iss', file: 'iss.glb' },
  { id: 'voyager', file: 'voyager.glb' },
  { id: 'apollo-soyuz', file: 'apollo-soyuz.glb' },
  { id: 'aqua', file: 'aqua.glb' },
  { id: 'dsn-70m-dish', file: 'dsn-70m-dish.glb' },
];

function readGlbJson(filePath) {
  const buf = fs.readFileSync(filePath);
  const magic = buf.readUInt32LE(0);
  if (magic !== 0x46546c67) throw new Error(`Not a valid GLB: ${filePath}`);
  const chunkLength = buf.readUInt32LE(12);
  const chunkType = buf.readUInt32LE(16);
  if (chunkType !== 0x4e4f534a) throw new Error(`First chunk is not JSON: ${filePath}`);
  const jsonStr = buf.slice(20, 20 + chunkLength).toString('utf8');
  return JSON.parse(jsonStr);
}

const manifest = MODELS.map(({ id, file }) => {
  const fullPath = path.join(process.cwd(), 'public', 'models', file);
  const gltf = readGlbJson(fullPath);
  const nodes = gltf.nodes || [];
  const meshes = gltf.meshes || [];
  const materials = gltf.materials || [];

  const meshNodes = nodes
    .map((n, idx) => ({
      nodeIndex: idx,
      name: n.name || `Node_${idx}`,
      meshIndex: n.mesh,
      translation: n.translation || [0, 0, 0],
      rotation: n.rotation || [0, 0, 0, 1],
      scale: n.scale || [1, 1, 1],
    }))
    .filter((n) => n.meshIndex !== undefined);

  const meshCount = meshes.length;
  let classification = 'monolithic';
  if (meshNodes.length >= 6) {
    classification = 'fully-modular';
  } else if (meshNodes.length >= 2) {
    classification = 'partially-modular';
  }

  return {
    hardwareId: id,
    modelFilename: file,
    modelPath: `/models/${file}`,
    classification,
    meshCount,
    nodeCount: nodes.length,
    materialCount: materials.length,
    components: meshNodes.slice(0, 40).map((n) => ({
      nodeIndex: n.nodeIndex,
      name: n.name,
      meshName: meshes[n.meshIndex]?.name || n.name,
      originalTranslation: n.translation,
      originalScale: n.scale,
    })),
    supportedInteractions: {
      highlight: meshNodes.length >= 1,
      isolate: meshNodes.length >= 2,
      explode: meshNodes.length >= 2,
    },
    source: `Local repository asset (public/models/${file}); NASA 3D Resources`,
    verified: true,
  };
});

const outPath = path.join(process.cwd(), 'src', 'modules', 'spaceforge', 'explorer', 'model-component-manifest.json');
fs.writeFileSync(outPath, JSON.stringify(manifest, null, 2));
console.log('Generated manifest for', manifest.length, 'models:');
for (const m of manifest) {
  console.log(`- ${m.hardwareId}: ${m.classification} (${m.meshCount} meshes, ${m.components.length} meshNodes)`);
}
