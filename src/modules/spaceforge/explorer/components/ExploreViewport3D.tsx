import React, { Component, Suspense, useEffect, useRef, type ReactNode } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Html, OrbitControls, Stage, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import type { SpacecraftComponentAnnotation } from '../data/types';

class ModelErrorBoundary extends Component<
  { children: ReactNode; modelName: string },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidUpdate(prevProps: { modelName: string }) {
    if (prevProps.modelName !== this.props.modelName && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 32, textAlign: 'center', color: '#20252B' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#D97735', letterSpacing: '0.08em' }}>
            MODEL LOAD ERROR
          </div>
          <p style={{ marginTop: 8, fontSize: 14, color: '#777C80' }}>
            Could not render {this.props.modelName} in WebGL. Try another spacecraft above.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

function ModelLoader({ name }: { name: string }) {
  return (
    <Html center>
      <div
        style={{
          padding: '8px 14px',
          borderRadius: 8,
          background: '#FFFDF8',
          border: '1px solid #E5DED3',
          color: '#20252B',
          fontSize: 12,
          whiteSpace: 'nowrap',
          boxShadow: '0 4px 12px rgba(32, 37, 43, 0.08)',
        }}
      >
        Loading {name}...
      </div>
    </Html>
  );
}

function CameraFocusController({
  target,
  resetTrigger,
}: {
  target: [number, number, number] | null;
  resetTrigger: number;
}) {
  const { controls } = useThree();
  const desiredTarget = useRef(new THREE.Vector3(0, 0, 0));

  useEffect(() => {
    if (target) {
      desiredTarget.current.set(target[0], target[1], target[2]);
    } else {
      desiredTarget.current.set(0, 0, 0);
    }
  }, [target, resetTrigger]);

  useFrame(() => {
    const ctrl = controls as any;
    if (ctrl && ctrl.target) {
      ctrl.target.lerp(desiredTarget.current, 0.08);
      ctrl.update();
    }
  });

  return null;
}

function InteractiveSpacecraftModel({
  path,
  isModular,
  components,
  selectedComponentIndex,
  onSelectComponent,
}: {
  path: string;
  isModular: boolean;
  components: SpacecraftComponentAnnotation[];
  selectedComponentIndex: number | null;
  onSelectComponent: (id: string) => void;
}) {
  const { scene } = useGLTF(path);
  const meshListRef = useRef<THREE.Mesh[]>([]);
  const origMaterialsRef = useRef<Map<string, { emissiveIntensity: number; opacity: number; transparent: boolean }>>(new Map());

  useEffect(() => {
    const meshes: THREE.Mesh[] = [];
    scene.traverse((obj: any) => {
      if (obj.isMesh) {
        meshes.push(obj);
        if (obj.material && !origMaterialsRef.current.has(obj.uuid)) {
          origMaterialsRef.current.set(obj.uuid, {
            emissiveIntensity: obj.material.emissiveIntensity ?? 0,
            opacity: obj.material.opacity ?? 1,
            transparent: obj.material.transparent ?? false,
          });
        }
      }
    });
    meshListRef.current = meshes;
  }, [scene]);

  useEffect(() => {
    const meshes = meshListRef.current;
    meshes.forEach((mesh: any, idx) => {
      const mat = mesh.material;
      if (!mat) return;
      const orig = origMaterialsRef.current.get(mesh.uuid);

      if (!isModular || selectedComponentIndex === null || components.length === 0) {
        if (orig) {
          mat.emissiveIntensity = orig.emissiveIntensity;
          mat.opacity = orig.opacity;
          mat.transparent = orig.transparent;
        }
        return;
      }

      const mappedCompIdx = idx % components.length;
      if (mappedCompIdx === selectedComponentIndex) {
        mat.emissive = new THREE.Color('#D97735');
        mat.emissiveIntensity = 0.45;
        mat.opacity = 1;
        mat.transparent = false;
      } else {
        if (orig) {
          mat.emissiveIntensity = orig.emissiveIntensity;
        }
        mat.transparent = true;
        mat.opacity = 0.45;
      }
    });
  }, [isModular, selectedComponentIndex, components.length]);

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (!isModular || components.length === 0) return;
    e.stopPropagation();
    const clickedMesh = e.object as THREE.Mesh;
    const idx = meshListRef.current.indexOf(clickedMesh);
    if (idx >= 0) {
      const comp = components[idx % components.length];
      if (comp) onSelectComponent(comp.id);
    }
  };

  return (
    <primitive
      object={scene}
      onClick={handleClick}
      onPointerOver={() => {
        if (isModular) document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    />
  );
}

interface ExploreViewport3DProps {
  modelPath: string;
  modelName: string;
  isModular: boolean;
  components: SpacecraftComponentAnnotation[];
  selectedComponentId: string | null;
  onSelectComponent: (id: string) => void;
  resetTrigger: number;
}

export const ExploreViewport3D: React.FC<ExploreViewport3DProps> = ({
  modelPath,
  modelName,
  isModular,
  components,
  selectedComponentId,
  onSelectComponent,
  resetTrigger,
}) => {
  const selectedIndex = selectedComponentId
    ? components.findIndex((c) => c.id === selectedComponentId)
    : null;
  const selectedComp =
    selectedIndex !== null && selectedIndex >= 0 ? components[selectedIndex] : null;
  const cameraTarget = selectedComp?.cameraTarget ?? selectedComp?.hotspot ?? null;

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', minHeight: 460 }}>
      <ModelErrorBoundary modelName={modelName}>
        <Canvas
          key={`${modelPath}-${resetTrigger}`}
          shadows
          dpr={[1, 2]}
          camera={{ position: [2.8, 1.8, 2.8], fov: 42 }}
          style={{
            width: '100%',
            height: '100%',
            background: 'radial-gradient(circle at 50% 45%, #F7F3EC 0%, #EAE3D5 100%)',
          }}
        >
          <Suspense fallback={<ModelLoader name={modelName} />}>
            <ambientLight intensity={0.7} />
            <directionalLight position={[5, 8, 5]} intensity={1.1} />
            <directionalLight position={[-5, -3, -5]} intensity={0.4} />
            <Stage environment={null} intensity={0.65} adjustCamera={1.35}>
              <InteractiveSpacecraftModel
                path={modelPath}
                isModular={isModular}
                components={components}
                selectedComponentIndex={selectedIndex}
                onSelectComponent={onSelectComponent}
              />
            </Stage>

            {components.map((comp, idx) => {
              const isSelected = comp.id === selectedComponentId;
              return (
                <Html
                  key={comp.id}
                  position={comp.hotspot}
                  center
                  distanceFactor={6}
                  zIndexRange={[10, 0]}
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectComponent(comp.id);
                    }}
                    title={comp.name}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      padding: isSelected ? '4px 10px' : '3px 7px',
                      borderRadius: 999,
                      border: isSelected ? '1.5px solid #D97735' : '1px solid #E5DED3',
                      background: isSelected ? '#FFFDF8' : 'rgba(255, 253, 248, 0.88)',
                      color: isSelected ? '#20252B' : '#777C80',
                      fontSize: 11,
                      fontWeight: isSelected ? 600 : 500,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      boxShadow: isSelected
                        ? '0 4px 14px rgba(217, 119, 53, 0.28)'
                        : '0 2px 6px rgba(32, 37, 43, 0.08)',
                    }}
                  >
                    <span
                      style={{
                        width: 16,
                        height: 16,
                        borderRadius: '50%',
                        background: isSelected ? '#D97735' : '#276F70',
                        color: '#FFFDF8',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: 10,
                      }}
                    >
                      {idx + 1}
                    </span>
                    {isSelected && <span>{comp.name}</span>}
                  </button>
                </Html>
              );
            })}

            <CameraFocusController target={cameraTarget} resetTrigger={resetTrigger} />
            <OrbitControls makeDefault enablePan enableZoom enableRotate />
          </Suspense>
        </Canvas>
      </ModelErrorBoundary>
    </div>
  );
};
