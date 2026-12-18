import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Center, OrbitControls, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';

interface ModelProps {
  modelPath: string;
  wireframe: boolean;
}

const SpacecraftModel: React.FC<ModelProps> = ({ modelPath, wireframe }) => {
  const { scene } = useGLTF(modelPath);

  useEffect(() => {
    scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((m) => {
          if (m && 'wireframe' in m) {
            (m as THREE.MeshStandardMaterial).wireframe = wireframe;
            m.needsUpdate = true;
          }
        });
      }
    });
  }, [scene, wireframe]);

  return (
    <Center>
      <primitive object={scene} scale={1.85} />
    </Center>
  );
};

interface HardwareViewer3DProps {
  modelPath: string;
  spacecraftName: string;
  singleMeshNote?: string;
}

export const HardwareViewer3D: React.FC<HardwareViewer3DProps> = ({
  modelPath,
  spacecraftName,
  singleMeshNote,
}) => {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const [wireframe, setWireframe] = useState(false);

  const handleReset = () => {
    controlsRef.current?.reset();
  };

  return (
    <div className="ml-viewer-wrap" aria-label={`${spacecraftName} 3D Hardware Viewer`}>
      <Canvas camera={{ position: [2.35, 1.45, 2.65], fov: 38 }}>
        <ambientLight intensity={1.0} />
        <directionalLight position={[5, 8, 5]} intensity={1.7} />
        <directionalLight position={[-4, 2, -4]} intensity={0.75} color="#38bdf8" />
        <Suspense fallback={null}>
          <SpacecraftModel modelPath={modelPath} wireframe={wireframe} />
        </Suspense>
        <OrbitControls
          ref={controlsRef}
          enableRotate
          enableZoom
          enablePan
          minDistance={1.5}
          maxDistance={12}
        />
      </Canvas>

      <div className="ml-viewer-toolbar">
        <div className="ml-toolbar-group">
          <span className="ml-badge">Drag: Rotate • Scroll: Zoom • Right-Drag: Pan</span>
          {singleMeshNote && <span className="ml-badge">{singleMeshNote}</span>}
        </div>
        <div className="ml-toolbar-group">
          <button
            type="button"
            className={`ml-btn ${!wireframe ? 'is-active' : ''}`}
            onClick={() => setWireframe(false)}
          >
            Solid
          </button>
          <button
            type="button"
            className={`ml-btn ${wireframe ? 'is-active' : ''}`}
            onClick={() => setWireframe(true)}
          >
            Wireframe
          </button>
          <button type="button" className="ml-btn" onClick={handleReset}>
            Reset
          </button>
        </div>
      </div>
    </div>
  );
};
