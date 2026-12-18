import React, { useState } from 'react';
import { SPACECRAFT_REGISTRY } from './data/spacecraftRegistry';
import { OpportunityDashboard } from './dashboards/OpportunityDashboard';
import { VoyagerDashboard } from './dashboards/VoyagerDashboard';
import { InSightDashboard } from './dashboards/InSightDashboard';
import { ApolloLmDashboard } from './dashboards/ApolloLmDashboard';
import type { SpacecraftId } from './types';
import './styles/missionLab.css';

export const MissionLabApp: React.FC = () => {
  const [selectedId, setSelectedId] = useState<SpacecraftId>('opportunity');

  return (
    <div className="ml-root">
      <div className="ml-shell">
        <aside className="ml-card ml-sidebar" aria-label="MISSION LAB Spacecraft Selection">
          <div>
            <div className="ml-brand-title">MISSION LAB</div>
            <div className="ml-brand-sub">Real Missions. Real Engineering.</div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 6 }}>
            {SPACECRAFT_REGISTRY.map((craft) => {
              const isActive = craft.id === selectedId;
              return (
                <button
                  key={craft.id}
                  type="button"
                  className={`ml-craft-btn ${isActive ? 'is-active' : ''}`}
                  onClick={() => setSelectedId(craft.id)}
                >
                  <span className="ml-craft-name">{craft.name}</span>
                  <span className="ml-craft-role">{craft.role}</span>
                </button>
              );
            })}
          </div>
        </aside>

        <main>
          {selectedId === 'opportunity' ? (
            <OpportunityDashboard />
          ) : selectedId === 'voyager-1' ? (
            <VoyagerDashboard />
          ) : selectedId === 'insight' ? (
            <InSightDashboard />
          ) : (
            <ApolloLmDashboard />
          )}
        </main>
      </div>
    </div>
  );
};

export default MissionLabApp;
