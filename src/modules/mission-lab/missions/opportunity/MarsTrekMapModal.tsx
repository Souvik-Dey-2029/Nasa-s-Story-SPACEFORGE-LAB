import React, { useState } from 'react';

type TrekLayer = 'viking' | 'mola' | 'hirise';

interface MarsTrekMapModalProps {
  roverX: number;
  roverZ: number;
  onClose: () => void;
}

const TILE_URLS: Record<'viking' | 'mola', string> = {
  viking:
    'https://trek.nasa.gov/tiles/Mars/EQ/Mars_Viking_MDIM21_ClrMosaic_global_232m/1.0.0/default/default028mm',
  mola:
    'https://trek.nasa.gov/tiles/Mars/EQ/Mars_MGS_MOLA_ClrShade_merge_global_463m/1.0.0/default/default028mm',
};

// Meridiani Planum / Victoria Crater approx (-2.05° S, 354.50° E -> -5.5° lon)
function lonLatToTile(lonDeg: number, latDeg: number, zoom: number) {
  const cols = Math.pow(2, zoom + 1);
  const rows = Math.pow(2, zoom);
  const normLon = ((lonDeg + 180) % 360 + 360) % 360;
  const x = Math.floor((normLon / 360) * cols);
  const y = Math.floor(((90 - latDeg) / 180) * rows);
  return {
    x: Math.max(0, Math.min(cols - 1, x)),
    y: Math.max(0, Math.min(rows - 1, y)),
    cols,
    rows,
  };
}

export const MarsTrekMapModal: React.FC<MarsTrekMapModalProps> = ({
  roverX,
  roverZ,
  onClose,
}) => {
  const [layer, setLayer] = useState<TrekLayer>('viking');
  const [zoom, setZoom] = useState<number>(4);
  const [centerLon, setCenterLon] = useState<number>(-5.5);
  const [centerLat, setCenterLat] = useState<number>(-2.05);

  const centerTile = lonLatToTile(centerLon, centerLat, zoom);
  const offsets = [-1, 0, 1];

  const panStep = 45 / Math.pow(2, zoom);

  return (
    <div className="ml-modal-backdrop" style={{ zIndex: 2300 }}>
      <div className="ml-modal" style={{ maxWidth: 860, maxHeight: '92vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
          <div>
            <span className="ml-badge">NASA MARS TREK WMTS • USGS MOLA • HiRISE</span>
            <h2 style={{ margin: '4px 0 0', fontSize: 18 }}>Interactive Mars Global & Regional Map</h2>
          </div>
          <button type="button" className="ml-btn" onClick={onClose}>Close</button>
        </div>

        {/* Layer & Zoom Controls */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button type="button" className={`ml-btn ${layer === 'viking' ? 'is-active' : ''}`} onClick={() => setLayer('viking')}>
              Viking Color (WMTS)
            </button>
            <button type="button" className={`ml-btn ${layer === 'mola' ? 'is-active' : ''}`} onClick={() => setLayer('mola')}>
              USGS MOLA Relief (WMTS)
            </button>
            <button type="button" className={`ml-btn ${layer === 'hirise' ? 'is-active' : ''}`} onClick={() => setLayer('hirise')}>
              HiRISE Victoria Crater
            </button>
          </div>

          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <button type="button" className="ml-btn" onClick={() => setZoom((z) => Math.max(2, z - 1))}>Zoom -</button>
            <span className="ml-badge">Z{zoom}</span>
            <button type="button" className="ml-btn" onClick={() => setZoom((z) => Math.min(7, z + 1))}>Zoom +</button>
            <button
              type="button"
              className="ml-btn is-active"
              onClick={() => {
                setCenterLon(-5.5);
                setCenterLat(-2.05);
                setZoom(5);
              }}
            >
              Victoria Crater
            </button>
          </div>
        </div>

        {/* Map Viewport */}
        {layer === 'hirise' ? (
          <div style={{ position: 'relative', borderRadius: 10, overflow: 'hidden', border: '1px solid var(--ml-border-strong)' }}>
            <img
              src="/textures/meridiani_hirise_ortho_hi.jpg"
              alt="HiRISE PSP_001414_1780 Victoria Crater Orthoimage"
              style={{ width: '100%', maxHeight: 440, objectFit: 'cover', display: 'block' }}
            />
            <div style={{ padding: 8, fontSize: 11, background: 'rgba(5,9,20,0.85)', color: 'var(--ml-muted)' }}>
              HiRISE Orthoimage: <code>PSP_001414_1780_RED_C_01_ORTHO</code> • Local Rover Offset: ({roverX.toFixed(1)} m, {roverZ.toFixed(1)} m)
            </div>
          </div>
        ) : (
          <div style={{ position: 'relative', borderRadius: 10, overflow: 'hidden', border: '1px solid var(--ml-border-strong)', background: '#050914' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                width: '100%',
                maxWidth: 660,
                margin: '0 auto',
              }}
            >
              {offsets.map((dy) =>
                offsets.map((dx) => {
                  const tx = ((centerTile.x + dx) % centerTile.cols + centerTile.cols) % centerTile.cols;
                  const ty = Math.max(0, Math.min(centerTile.rows - 1, centerTile.y + dy));
                  const url = `${TILE_URLS[layer]}/${zoom}/${ty}/${tx}.jpg`;
                  return (
                    <img
                      key={`${zoom}-${ty}-${tx}`}
                      src={url}
                      alt={`Mars Trek WMTS tile ${zoom}/${ty}/${tx}`}
                      style={{ width: '100%', aspectRatio: '1 / 1', display: 'block', objectFit: 'cover' }}
                    />
                  );
                }),
              )}
            </div>

            {/* Pan Controls */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 8, background: 'rgba(5,9,20,0.9)', fontSize: 11 }}>
              <span>
                Center: {centerLat.toFixed(2)}° N, {centerLon.toFixed(2)}° E • Source: NASA Mars Trek WMTS
              </span>
              <div style={{ display: 'flex', gap: 4 }}>
                <button type="button" className="ml-btn" onClick={() => setCenterLon((l) => l - panStep)}>W</button>
                <button type="button" className="ml-btn" onClick={() => setCenterLat((l) => Math.min(85, l + panStep))}>N</button>
                <button type="button" className="ml-btn" onClick={() => setCenterLat((l) => Math.max(-85, l - panStep))}>S</button>
                <button type="button" className="ml-btn" onClick={() => setCenterLon((l) => l + panStep)}>E</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
