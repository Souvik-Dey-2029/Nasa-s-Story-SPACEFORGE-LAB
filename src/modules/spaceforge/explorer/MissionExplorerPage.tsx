import React, { Suspense, Component, useState, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { Html, OrbitControls, Stage, useGLTF } from '@react-three/drei';
import { SPACECRAFT_CATALOG, type SpacecraftCatalogItem } from './modelCatalog';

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
        <div style={{ padding: 32, textAlign: 'center', color: '#E8EFEC' }}>
          <div className="sf-eyebrow" style={{ color: '#F0785D' }}>Model Load Error</div>
          <p style={{ marginTop: 8, fontSize: 14 }}>
            Could not render {this.props.modelName} in WebGL. Try another hardware model below.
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
          padding: '10px 16px',
          borderRadius: 8,
          background: 'rgba(10, 22, 30, 0.88)',
          border: '1px solid rgba(57, 200, 192, 0.35)',
          color: '#E8EFEC',
          fontFamily: 'var(--sf-font-mono)',
          fontSize: 12,
          whiteSpace: 'nowrap',
        }}
      >
        Loading {name}...
      </div>
    </Html>
  );
}

function LoadedModel({ path, wireframe }: { path: string; wireframe: boolean }) {
  const { scene } = useGLTF(path);
  React.useEffect(() => {
    scene.traverse((obj: any) => {
      if (obj.isMesh && obj.material) {
        obj.material.wireframe = wireframe;
      }
    });
  }, [scene, wireframe]);
  return <primitive object={scene} />;
}

export const MissionExplorerPage: React.FC = () => {
  const [selected, setSelected] = useState<SpacecraftCatalogItem>(SPACECRAFT_CATALOG[0]);
  const [wireframe, setWireframe] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [cameraKey, setCameraKey] = useState(0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <span className="sf-eyebrow">Verified NASA Hardware Catalogue · {SPACECRAFT_CATALOG.length} Models</span>
          <h1 className="sf-h2" style={{ marginTop: 4 }}>Explore Space Hardware</h1>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minWidth: 280 }}>
          <label
            htmlFor="sf-spacecraft-select"
            className="sf-mono"
            style={{ fontSize: 11, color: 'var(--sf-ink-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}
          >
            Select Spacecraft
          </label>
          <select
            id="sf-spacecraft-select"
            value={selected.id}
            onChange={(e) => {
              const next = SPACECRAFT_CATALOG.find((item) => item.id === e.target.value);
              if (next) setSelected(next);
            }}
            style={{
              padding: '10px 12px',
              borderRadius: 8,
              border: '1px solid var(--sf-border)',
              background: 'var(--sf-surface)',
              color: 'var(--sf-ink)',
              fontFamily: 'var(--sf-font-mono)',
              fontSize: 13,
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            {SPACECRAFT_CATALOG.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name} ({item.launchYear})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Viewer + Technical Context */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.45fr) minmax(320px, 0.85fr)',
          gap: 24,
          alignItems: 'stretch',
        }}
      >
        <div className="sf-deep-stage" style={{ minHeight: 500, display: 'flex', flexDirection: 'column' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '16px 20px',
              borderBottom: '1px solid rgba(255,255,255,0.1)',
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            <div>
              <div className="sf-mono" style={{ fontSize: 11, color: '#39C8C0' }}>
                {selected.mission} · {selected.launchYear}
              </div>
              <div style={{ fontWeight: 600, fontSize: 16 }}>{selected.name}</div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                className="sf-btn sf-btn-sm"
                style={{
                  background: wireframe ? 'rgba(57,200,192,0.22)' : 'rgba(255,255,255,0.08)',
                  color: '#F2F5F2',
                  borderColor: 'rgba(255,255,255,0.2)',
                }}
                onClick={() => setWireframe((w) => !w)}
              >
                {wireframe ? 'Solid' : 'Wireframe'}
              </button>
              <button
                type="button"
                className="sf-btn sf-btn-sm"
                style={{
                  background: autoRotate ? 'rgba(57,200,192,0.22)' : 'rgba(255,255,255,0.08)',
                  color: '#F2F5F2',
                  borderColor: 'rgba(255,255,255,0.2)',
                }}
                onClick={() => setAutoRotate((r) => !r)}
              >
                {autoRotate ? 'Pause Spin' : 'Auto Spin'}
              </button>
              <button
                type="button"
                className="sf-btn sf-btn-sm"
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  color: '#F2F5F2',
                  borderColor: 'rgba(255,255,255,0.2)',
                }}
                onClick={() => setCameraKey((k) => k + 1)}
              >
                Reset View
              </button>
            </div>
          </div>

          <div style={{ flex: 1, minHeight: 420 }}>
            <ModelErrorBoundary modelName={selected.name}>
              <Canvas key={`${selected.id}-${cameraKey}`} camera={{ position: [2.8, 1.8, 3.0], fov: 42 }} dpr={[1, 1.75]}>
                <Suspense fallback={<ModelLoader name={selected.name} />}>
                  <ambientLight intensity={0.85} />
                  <directionalLight position={[5, 8, 5]} intensity={1.4} />
                  <Stage environment={null} intensity={0.6} adjustCamera={1.2}>
                    <LoadedModel path={selected.modelPath} wireframe={wireframe} />
                  </Stage>
                </Suspense>
                <OrbitControls autoRotate={autoRotate} autoRotateSpeed={0.6} />
              </Canvas>
            </ModelErrorBoundary>
          </div>
        </div>

        {/* Metadata & Component Annotations */}
        <aside className="sf-surface" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div>
            <span className="sf-eyebrow">Mission Context</span>
            <h2 className="sf-h3" style={{ marginTop: 4 }}>{selected.name}</h2>
            <p style={{ margin: '8px 0 0', fontSize: 14, color: 'var(--sf-ink-muted)' }}>
              {selected.context}
            </p>
          </div>

          <div className="sf-grid-2" style={{ gap: 10 }}>
            <div className="sf-surface-soft" style={{ padding: 10 }}>
              <div className="sf-kpi-label">Destination</div>
              <div className="sf-mono" style={{ fontSize: 12, fontWeight: 600 }}>{selected.destination}</div>
            </div>
            <div className="sf-surface-soft" style={{ padding: 10 }}>
              <div className="sf-kpi-label">Organization</div>
              <div className="sf-mono" style={{ fontSize: 12, fontWeight: 600 }}>{selected.organization}</div>
            </div>
          </div>

          <div>
            <span className="sf-eyebrow">Subsystem Annotations</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 10 }}>
              {selected.components.map((comp) => (
                <div key={comp.id} className="sf-surface-soft" style={{ padding: 12 }}>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{comp.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--sf-ink-muted)', marginTop: 3 }}>
                    {comp.function}
                  </div>
                  <div className="sf-mono" style={{ fontSize: 11, color: 'var(--sf-primary)', marginTop: 4 }}>
                    {comp.specs}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ marginTop: 'auto', paddingTop: 12, borderTop: '1px solid var(--sf-border)', fontSize: 11, color: 'var(--sf-ink-muted)' }}>
            <div><strong>Source:</strong> {selected.sourceNote}</div>
            <div style={{ marginTop: 2 }}><strong>Usage:</strong> {selected.licenseNote}</div>
          </div>
        </aside>
      </div>
    </div>
  );
};
