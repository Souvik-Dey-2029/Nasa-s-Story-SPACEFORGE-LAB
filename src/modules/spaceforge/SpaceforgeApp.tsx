import React, { useEffect, useState } from 'react';
import type { ExperimentRecord } from '../../../packages/spaceforge-core/src/index';
import { deleteExperiment, loadExperiments, saveExperiment } from './data/storage';
import { SpaceforgeLayout, type SpaceforgeRoute } from './layouts/SpaceforgeLayout';
import { OverviewPage } from './pages/OverviewPage';
import { MissionExplorerPage } from './explorer/MissionExplorerPage';
import { EngineeringLabPage } from './engineering-lab/EngineeringLabPage';
import { MissionRescuePage } from './mission-rescue/MissionRescuePage';
import { DesignStudioPage } from './design-studio/DesignStudioPage';
import { OrbitalLabPage } from './orbital-lab/OrbitalLabPage';
import { ExperimentsPage } from './reports/ExperimentsPage';
import { MissionLabApp } from '../mission-lab/MissionLabApp';
import './styles/spaceforge.css';

function parseSpaceforgeRoute(): SpaceforgeRoute {
  if (typeof window === 'undefined') return 'overview';
  const path = window.location.pathname.toLowerCase();
  if (path.includes('/spaceforge/explore')) return 'explore';
  if (path.includes('/spaceforge/lab')) return 'lab';
  if (path.includes('/spaceforge/rescue')) return 'rescue';
  if (path.includes('/spaceforge/design')) return 'design';
  if (path.includes('/spaceforge/orbital')) return 'orbital';
  if (path.includes('/spaceforge/experiments')) return 'experiments';
  if (path.includes('/spaceforge/mission-lab')) return 'mission-lab';
  return 'overview';
}

interface SpaceforgeAppProps {
  onReturnToStory: () => void;
}

export const SpaceforgeApp: React.FC<SpaceforgeAppProps> = ({ onReturnToStory }) => {
  const [route, setRoute] = useState<SpaceforgeRoute>(parseSpaceforgeRoute);
  const [experiments, setExperiments] = useState<ExperimentRecord[]>(() => loadExperiments());

  useEffect(() => {
    const onPop = () => setRoute(parseSpaceforgeRoute());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const handleNavigate = (next: SpaceforgeRoute) => {
    setRoute(next);
    const targetPath = next === 'overview' ? '/spaceforge/desktop' : `/spaceforge/${next}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState(null, '', targetPath);
    }
  };

  const handleSaveExperiment = (record: ExperimentRecord) => {
    setExperiments(saveExperiment(record));
  };

  const handleDeleteExperiment = (id: string) => {
    setExperiments(deleteExperiment(id));
  };

  return (
    <SpaceforgeLayout
      activeRoute={route}
      onNavigate={handleNavigate}
      onReturnToStory={onReturnToStory}
    >
      {route === 'overview' && (
        <OverviewPage experiments={experiments} onNavigate={handleNavigate} />
      )}
      {route === 'explore' && <MissionExplorerPage />}
      {route === 'lab' && <EngineeringLabPage onSaveExperiment={handleSaveExperiment} />}
      {route === 'rescue' && <MissionRescuePage />}
      {route === 'design' && <DesignStudioPage />}
      {route === 'orbital' && <OrbitalLabPage />}
      {route === 'experiments' && (
        <ExperimentsPage
          experiments={experiments}
          onDelete={handleDeleteExperiment}
          onOpenWorkshop={() => handleNavigate('lab')}
        />
      )}
      {route === 'mission-lab' && <MissionLabApp />}
    </SpaceforgeLayout>
  );
};

export default SpaceforgeApp;
