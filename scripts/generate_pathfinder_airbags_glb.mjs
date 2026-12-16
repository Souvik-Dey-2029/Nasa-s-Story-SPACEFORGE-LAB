import fs from 'fs';
import path from 'path';
import * as THREE from 'three';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';

// Polyfill browser globals if needed for GLTFExporter in Node
if (typeof window === 'undefined') {
  global.window = {};
}
if (typeof FileReader === 'undefined') {
  global.FileReader = class {
    readAsArrayBuffer(blob) {
      if (blob && blob.arrayBuffer) {
        blob.arrayBuffer().then((buf) => {
          this.result = buf;
          if (this.onload) this.onload();
          if (this.onloadend) this.onloadend();
        });
      } else if (Buffer.isBuffer(blob)) {
        this.result = blob.buffer.slice(blob.byteOffset, blob.byteOffset + blob.byteLength);
        if (this.onload) this.onload();
        if (this.onloadend) this.onloadend();
      }
    }
  };
}

async function generateGLB() {
  const root = new THREE.Group();
  root.name = 'PathfinderAirbagAssembly';

  // 1. Internal folded tetrahedral lander
  const landerGroup = new THREE.Group();
  landerGroup.name = 'PathfinderLanderInternal';
  landerGroup.scale.set(0.65, 0.65, 0.65);
  landerGroup.position.set(0, -0.05, 0);

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xd4b46a,
    metalness: 0.5,
    roughness: 0.4,
    name: 'LanderGoldFoil'
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x1a2542,
    metalness: 0.7,
    roughness: 0.25,
    name: 'SolarPanelDark'
  });

  const baseGeom = new THREE.CylinderGeometry(0.95, 1.05, 0.14, 3);
  const baseMesh = new THREE.Mesh(baseGeom, goldMat);
  baseMesh.position.set(0, 0.08, 0);
  landerGroup.add(baseMesh);

  const avionicsGeom = new THREE.BoxGeometry(0.7, 0.2, 0.6);
  const avionicsMesh = new THREE.Mesh(avionicsGeom, goldMat);
  avionicsMesh.position.set(0, 0.24, 0);
  landerGroup.add(avionicsMesh);

  // Three closed triangular petals
  for (let i = 0; i < 3; i++) {
    const angle = (i * 2 * Math.PI) / 3;
    const petalRot = new THREE.Group();
    petalRot.rotation.y = angle;
    const petalPivot = new THREE.Group();
    petalPivot.position.set(0, 0.06, 0.88);
    petalPivot.rotation.x = 1.25;

    const petalMesh = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.04, 1.1), darkMat);
    petalMesh.position.set(0, 0, 0.55);
    petalPivot.add(petalMesh);
    petalRot.add(petalPivot);
    landerGroup.add(petalRot);
  }
  root.add(landerGroup);

  // 2. 24-Lobe Vectran Airbag System
  const airbagGroup = new THREE.Group();
  airbagGroup.name = 'AirbagLobes24';

  const airbagMat = new THREE.MeshStandardMaterial({
    color: 0xd6cabb,
    roughness: 0.88,
    metalness: 0.08,
    name: 'VectranFabric'
  });

  const strapMat = new THREE.MeshStandardMaterial({
    color: 0x222222,
    roughness: 0.75,
    metalness: 0.2,
    name: 'KevlarStrap'
  });

  // Base sphere geometry for individual lobe
  const lobeGeom = new THREE.SphereGeometry(0.50, 24, 20);
  lobeGeom.scale(1.0, 0.90, 1.0); // Slightly flattened bladder shape

  // Seam strap geometry (meridian and equatorial bands)
  const eqStrapGeom = new THREE.TorusGeometry(0.505, 0.018, 8, 28);
  eqStrapGeom.rotateX(Math.PI / 2);
  const merStrapGeom1 = new THREE.TorusGeometry(0.505, 0.015, 8, 28);
  const merStrapGeom2 = new THREE.TorusGeometry(0.505, 0.015, 8, 28);
  merStrapGeom2.rotateY(Math.PI / 2);

  // Define 4 tetrahedral faces
  const faces = [
    // Base face (facing down)
    {
      center: new THREE.Vector3(0, -0.42, 0),
      normal: new THREE.Vector3(0, -1, 0),
      u: new THREE.Vector3(1, 0, 0),
      v: new THREE.Vector3(0, 0, 1)
    },
    // Petal 1 (facing forward/up)
    {
      center: new THREE.Vector3(0, 0.12, 0.65),
      normal: new THREE.Vector3(0, 0.45, 0.89).normalize(),
      u: new THREE.Vector3(1, 0, 0),
      v: new THREE.Vector3(0, 0.89, -0.45).normalize()
    },
    // Petal 2 (facing back-left/up)
    {
      center: new THREE.Vector3(-0.56, 0.12, -0.32),
      normal: new THREE.Vector3(-0.77, 0.45, -0.45).normalize(),
      u: new THREE.Vector3(0.5, 0, -0.866),
      v: new THREE.Vector3(0.45 * 0.866, 0.89, 0.45 * 0.5).normalize()
    },
    // Petal 3 (facing back-right/up)
    {
      center: new THREE.Vector3(0.56, 0.12, -0.32),
      normal: new THREE.Vector3(0.77, 0.45, -0.45).normalize(),
      u: new THREE.Vector3(-0.5, 0, -0.866),
      v: new THREE.Vector3(-0.45 * 0.866, 0.89, 0.45 * 0.5).normalize()
    }
  ];

  // 6 lobe offsets on each face in (u, v) coordinates
  const lobeOffsets = [
    { u: 0.44, v: 0.24 },
    { u: -0.44, v: 0.24 },
    { u: 0.44, v: -0.24 },
    { u: -0.44, v: -0.24 },
    { u: 0.0, v: 0.52 },
    { u: 0.0, v: -0.52 }
  ];

  let lobeCount = 0;
  faces.forEach((face, fIdx) => {
    lobeOffsets.forEach((offset, lIdx) => {
      lobeCount++;
      const lobeMeshGroup = new THREE.Group();
      lobeMeshGroup.name = `AirbagLobe_${fIdx + 1}_${lIdx + 1}`;

      // Calculate world position
      const pos = new THREE.Vector3()
        .copy(face.center)
        .addScaledVector(face.u, offset.u)
        .addScaledVector(face.v, offset.v)
        .addScaledVector(face.normal, 0.48);

      lobeMeshGroup.position.copy(pos);

      // Orient lobe along face normal
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), face.normal);
      lobeMeshGroup.quaternion.copy(q);

      // Main inflated bladder mesh
      const bladder = new THREE.Mesh(lobeGeom, airbagMat);
      bladder.castShadow = true;
      bladder.receiveShadow = true;
      lobeMeshGroup.add(bladder);

      // Retention seam straps
      const eqStrap = new THREE.Mesh(eqStrapGeom, strapMat);
      const merStrap1 = new THREE.Mesh(merStrapGeom1, strapMat);
      const merStrap2 = new THREE.Mesh(merStrapGeom2, strapMat);
      lobeMeshGroup.add(eqStrap);
      lobeMeshGroup.add(merStrap1);
      lobeMeshGroup.add(merStrap2);

      airbagGroup.add(lobeMeshGroup);
    });
  });

  root.add(airbagGroup);

  console.log(`Generated assembly with ${lobeCount} Vectran lobes around tetrahedral lander.`);

  // Export to GLB format
  const exporter = new GLTFExporter();
  exporter.parse(
    root,
    (gltf) => {
      const outputPath = path.resolve('public/models/pathfinder_airbags.glb');
      fs.writeFileSync(outputPath, Buffer.from(gltf));
      console.log(`Successfully exported native GLB to ${outputPath} (${gltf.byteLength} bytes)!`);
    },
    (err) => {
      console.error('Error during GLTF export:', err);
    },
    { binary: true }
  );
}

generateGLB().catch(console.error);
