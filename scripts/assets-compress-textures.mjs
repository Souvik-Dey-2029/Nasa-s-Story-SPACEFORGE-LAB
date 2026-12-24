import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, EXTTextureWebP } from '@gltf-transform/extensions';
import { MeshoptDecoder, MeshoptEncoder } from 'meshoptimizer';

await MeshoptDecoder.ready;
await MeshoptEncoder.ready;

const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({
    'meshopt.decoder': MeshoptDecoder,
    'meshopt.encoder': MeshoptEncoder,
  });

const TARGETS = [
  { rel: 'public/astronaut.glb', maxDim: 1024, quality: 85 },
  { rel: 'public/models/moon_surface.glb', maxDim: 2048, quality: 85 },
  { rel: 'public/models/mars_surface_terrain_model.glb', maxDim: 2048, quality: 85 },
  { rel: 'public/models/opportunity.glb', maxDim: 1024, quality: 85 },
  { rel: 'public/models/spirit.glb', maxDim: 1024, quality: 85 },
];

for (const t of TARGETS) {
  const full = path.join(process.cwd(), t.rel);
  if (!fs.existsSync(full)) continue;
  const beforeMB = fs.statSync(full).size / 1048576;
  const doc = await io.read(full);

  // Register EXT_texture_webp if not already present
  const webpExt = doc.createExtension(EXTTextureWebP);
  // @ts-ignore
  if (webpExt.setRequired) webpExt.setRequired(false);

  for (const tex of doc.getRoot().listTextures()) {
    const img = tex.getImage();
    if (!img) continue;
    const meta = await sharp(Buffer.from(img)).metadata();
    const w = meta.width || 1024;
    const h = meta.height || 1024;
    let pipeline = sharp(Buffer.from(img));
    if (w > t.maxDim || h > t.maxDim) {
      pipeline = pipeline.resize(t.maxDim, t.maxDim, { fit: 'inside', withoutEnlargement: true });
    }
    const webpBuf = await pipeline.webp({ quality: t.quality }).toBuffer();
    tex.setImage(new Uint8Array(webpBuf));
    tex.setMimeType('image/webp');
  }

  await io.write(full, doc);
  const afterMB = fs.statSync(full).size / 1048576;
  console.log(`${t.rel}: ${beforeMB.toFixed(2)} MB -> ${afterMB.toFixed(2)} MB (-${(((beforeMB - afterMB) / beforeMB) * 100).toFixed(1)}%)`);
}
