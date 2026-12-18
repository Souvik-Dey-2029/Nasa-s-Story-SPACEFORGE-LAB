import React, { useEffect, useMemo, useState } from 'react';
import { SPACECRAFT_CATALOG, type SpacecraftCatalogItem } from './modelCatalog';
import modelManifest from './model-component-manifest.json';
import { ExploreViewport3D } from './components/ExploreViewport3D';

interface ManifestEntry {
  hardwareId: string;
  classification: 'fully-modular' | 'partially-modular' | 'monolithic';
  meshCount: number;
}

export const MissionExplorerPage: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>(SPACECRAFT_CATALOG[0].id);
  const [selectedComponentId, setSelectedComponentId] = useState<string | null>(
    SPACECRAFT_CATALOG[0].components[0]?.id ?? null
  );
  const [resetTrigger, setResetTrigger] = useState<number>(0);

  const model: SpacecraftCatalogItem = useMemo(
    () => SPACECRAFT_CATALOG.find((m) => m.id === selectedId) ?? SPACECRAFT_CATALOG[0],
    [selectedId]
  );

  const manifest: ManifestEntry | undefined = useMemo(
    () => (modelManifest as ManifestEntry[]).find((m) => m.hardwareId === model.id),
    [model.id]
  );

  const isModular = manifest ? manifest.classification !== 'monolithic' : false;

  useEffect(() => {
    setSelectedComponentId(model.components[0]?.id ?? null);
  }, [model]);

  const selectedComponent = useMemo(
    () => model.components.find((c) => c.id === selectedComponentId) ?? model.components[0],
    [model.components, selectedComponentId]
  );

  return (
    <div
      style={{
        background: '#F7F3EC',
        color: '#20252B',
        minHeight: 'calc(100vh - 64px)',
        padding: '18px 24px',
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
      }}
    >
      {/* TOP BAR */}
      <header
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          padding: '12px 18px',
          background: '#FFFDF8',
          border: '1px solid #E5DED3',
          borderRadius: 12,
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 14 }}>
          <label
            htmlFor="spacecraft-select"
            style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', color: '#777C80' }}
          >
            SPACECRAFT
          </label>
          <select
            id="spacecraft-select"
            value={model.id}
            onChange={(e) => setSelectedId(e.target.value)}
            style={{
              padding: '8px 12px',
              borderRadius: 8,
              background: '#F7F3EC',
              color: '#20252B',
              border: '1px solid #E5DED3',
              fontSize: 14,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {SPACECRAFT_CATALOG.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#20252B' }}>{model.name}</div>
            <div style={{ fontSize: 12, color: '#777C80' }}>
              {model.mission} · {model.destination} ({model.launchYear})
            </div>
          </div>
        </div>

        <span
          style={{
            padding: '5px 11px',
            borderRadius: 999,
            fontSize: 11,
            fontWeight: 600,
            background: isModular ? 'rgba(39, 111, 112, 0.1)' : 'rgba(217, 119, 53, 0.1)',
            color: isModular ? '#276F70' : '#D97735',
            border: `1px solid ${isModular ? 'rgba(39, 111, 112, 0.25)' : 'rgba(217, 119, 53, 0.25)'}`,
          }}
        >
          {isModular
            ? `Modular 3D (${manifest?.meshCount ?? 0} meshes) · Click parts directly`
            : 'Single-mesh model · Interactive hotspot annotations'}
        </span>
      </header>

      {/* MAIN: LEFT/CENTRE 3D MODEL + RIGHT COMPONENT INFO */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.45fr) minmax(320px, 1fr)',
          gap: 18,
          flex: 1,
          alignItems: 'stretch',
        }}
      >
        {/* 3D VIEWPORT */}
        <div
          style={{
            position: 'relative',
            background: '#FFFDF8',
            border: '1px solid #E5DED3',
            borderRadius: 12,
            overflow: 'hidden',
            minHeight: 500,
          }}
        >
          <ExploreViewport3D
            modelPath={model.modelPath}
            modelName={model.name}
            isModular={isModular}
            components={model.components}
            selectedComponentId={selectedComponentId}
            onSelectComponent={setSelectedComponentId}
            resetTrigger={resetTrigger}
          />
          <button
            type="button"
            onClick={() => {
              setSelectedComponentId(null);
              setResetTrigger((n) => n + 1);
            }}
            style={{
              position: 'absolute',
              bottom: 14,
              right: 14,
              padding: '7px 12px',
              borderRadius: 8,
              background: '#FFFDF8',
              border: '1px solid #E5DED3',
              color: '#20252B',
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(32, 37, 43, 0.08)',
            }}
          >
            Reset Camera
          </button>
        </div>

        {/* COMPONENT INFORMATION */}
        <aside
          style={{
            background: '#FFFDF8',
            border: '1px solid #E5DED3',
            borderRadius: 12,
            padding: 22,
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          {/* Compact part selector */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {model.components.map((comp, idx) => {
              const active = comp.id === selectedComponent?.id;
              return (
                <button
                  key={comp.id}
                  type="button"
                  onClick={() => setSelectedComponentId(comp.id)}
                  style={{
                    padding: '5px 10px',
                    borderRadius: 999,
                    border: active ? '1px solid #D97735' : '1px solid #E5DED3',
                    background: active ? 'rgba(217, 119, 53, 0.12)' : '#F7F3EC',
                    color: active ? '#D97735' : '#777C80',
                    fontSize: 12,
                    fontWeight: active ? 700 : 500,
                    cursor: 'pointer',
                  }}
                >
                  {idx + 1}. {comp.name}
                </button>
              );
            })}
          </div>

          {selectedComponent && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', color: '#276F70' }}>
                  {selectedComponent.classification.toUpperCase()}
                </div>
                <h2 style={{ margin: '4px 0 0', fontSize: 20, color: '#20252B' }}>
                  {selectedComponent.name}
                </h2>
              </div>

              <div>
                <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', color: '#777C80' }}>
                  WHAT IS IT?
                </div>
                <p style={{ margin: '4px 0 0', fontSize: 14, lineHeight: 1.55, color: '#20252B' }}>
                  {selectedComponent.whatIsIt}
                </p>
              </div>

              <div>
                <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', color: '#777C80' }}>
                  WHAT DOES IT DO?
                </div>
                <p style={{ margin: '4px 0 0', fontSize: 14, lineHeight: 1.55, color: '#20252B' }}>
                  {selectedComponent.purpose}
                </p>
              </div>

              <div>
                <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', color: '#777C80' }}>
                  HOW DOES IT WORK?
                </div>
                <p style={{ margin: '4px 0 0', fontSize: 14, lineHeight: 1.55, color: '#20252B' }}>
                  {selectedComponent.howItWorks}
                </p>
              </div>

              <div
                style={{
                  padding: 12,
                  borderRadius: 8,
                  background: '#F7F3EC',
                  border: '1px solid #E5DED3',
                }}
              >
                <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', color: '#D97735' }}>
                  ENGINEERING CONTEXT
                </div>
                <p style={{ margin: '6px 0 0', fontSize: 13, lineHeight: 1.5, color: '#20252B' }}>
                  <strong>Problem:</strong> {selectedComponent.engineeringProblem}
                </p>
                <p style={{ margin: '6px 0 0', fontSize: 13, lineHeight: 1.5, color: '#20252B' }}>
                  <strong>Solution:</strong> {selectedComponent.documentedSolution}
                </p>
              </div>

              <details style={{ fontSize: 13, color: '#777C80' }}>
                <summary style={{ cursor: 'pointer', fontWeight: 600, color: '#276F70' }}>
                  Technical details &amp; source
                </summary>
                <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 6, color: '#20252B' }}>
                  <div>
                    <strong>Materials:</strong> {selectedComponent.materialsAndTech}
                  </div>
                  <div>
                    <strong>Trade-off:</strong> {selectedComponent.engineeringTradeOff}
                  </div>
                  <div>
                    <a
                      href={selectedComponent.source}
                      target="_blank"
                      rel="noreferrer"
                      style={{ color: '#276F70', textDecoration: 'underline' }}
                    >
                      Official NASA / JPL Reference
                    </a>
                  </div>
                </div>
              </details>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
