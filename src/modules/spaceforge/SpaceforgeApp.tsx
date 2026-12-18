import React, { lazy, Suspense, useEffect, useState } from 'react';
import type { ExperimentRecord } from '../../../packages/spaceforge-core/src/index';
import { deleteExperiment, loadExperiments, saveExperiment } from './data/storage';
import { SpaceforgeLayout, type SpaceforgeRoute } from './layouts/SpaceforgeLayout';
import './styles/spaceforge.css';

const OverviewPage = lazy(() => import('./pages/OverviewPage').then((m) => ({ default: m.OverviewPage })));
const MissionExplorerPage = lazy(() => import('./explorer/MissionExplorerPage').then((m) => ({ default: m.MissionExplorerPage })));
const EngineeringLabPage = lazy(() => import('./engineering-lab/EngineeringLabPage').then((m) => ({ default: m.EngineeringLabPage })));
const MissionRescuePage = lazy(() => import('./mission-rescue/MissionRescuePage').then((m) => ({ default: m.MissionRescuePage })));
const DesignStudioPage = lazy(() => import('./design-studio/DesignStudioPage').then((m) => ({ default: m.DesignStudioPage })));
const OrbitalLabPage = lazy(() => import('./orbital-lab/OrbitalLabPage').then((m) => ({ default: m.OrbitalLabPage })));
const ExperimentsPage = lazy(() => import('./reports/ExperimentsPage').then((m) => ({ default: m.ExperimentsPage })));
const MissionLabApp = lazy(() => import('../mission-lab/MissionLabApp').then((m) => ({ default: m.MissionLabApp })));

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
      <Suspense fallback={<div style={{ padding: '2rem', color: '#94A3B8', fontFamily: 'var(--sf-font-mono)' }}>LOADING MODULE...</div>}>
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
      </Suspense>
    </SpaceforgeLayout>
  );
};

export default SpaceforgeApp;
