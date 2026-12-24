import React, { lazy, Suspense, useEffect, useState } from 'react';
import type { ExperimentRecord } from '../../../packages/spaceforge-core/src/index';
import { deleteExperiment, loadExperiments, saveExperiment } from './data/storage';
import { SpaceforgeLayout, type PlaygroundMode, type SpaceforgeRoute } from './layouts/SpaceforgeLayout';
import './styles/spaceforge.css';

const OverviewPage = lazy(() => import('./pages/OverviewPage').then((m) => ({ default: m.OverviewPage })));
const MissionExplorerPage = lazy(() => import('./explorer/MissionExplorerPage').then((m) => ({ default: m.MissionExplorerPage })));
const EngineeringPlaygroundPage = lazy(() =>
  import('./playground/EngineeringPlaygroundPage').then((m) => ({ default: m.EngineeringPlaygroundPage }))
);
const MissionLabApp = lazy(() => import('../mission-lab/MissionLabApp').then((m) => ({ default: m.MissionLabApp })));

function parseSpaceforgeRoute(): { route: SpaceforgeRoute; mode: PlaygroundMode } {
  if (typeof window === 'undefined') return { route: 'overview', mode: 'energy' };
  const path = window.location.pathname.toLowerCase();
  if (path.includes('/spaceforge/explore')) return { route: 'explore', mode: 'energy' };
  if (path.includes('/spaceforge/mission-lab')) return { route: 'mission-lab', mode: 'energy' };
  if (path.includes('/spaceforge/rescue')) return { route: 'playground', mode: 'rescue' };
  if (path.includes('/spaceforge/orbital')) return { route: 'playground', mode: 'orbit' };
  if (path.includes('/spaceforge/design')) return { route: 'playground', mode: 'design' };
  if (path.includes('/spaceforge/experiments')) return { route: 'playground', mode: 'saved' };
  if (path.includes('/spaceforge/lab') || path.includes('/spaceforge/playground')) {
    return { route: 'playground', mode: 'energy' };
  }
  return { route: 'overview', mode: 'energy' };
}

interface SpaceforgeAppProps {
  onReturnToStory: () => void;
  onReturnToSpaceforgeHome: () => void;
}

export const SpaceforgeApp: React.FC<SpaceforgeAppProps> = ({
  onReturnToStory,
  onReturnToSpaceforgeHome,
}) => {
  const initial = parseSpaceforgeRoute();
  const [route, setRoute] = useState<SpaceforgeRoute>(initial.route);
  const [playgroundMode, setPlaygroundMode] = useState<PlaygroundMode>(initial.mode);
  const [experiments, setExperiments] = useState<ExperimentRecord[]>(() => loadExperiments());

  useEffect(() => {
    const onPop = () => {
      const parsed = parseSpaceforgeRoute();
      setRoute(parsed.route);
      setPlaygroundMode(parsed.mode);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const handleNavigate = (next: SpaceforgeRoute, mode?: PlaygroundMode) => {
    setRoute(next);
    if (mode) setPlaygroundMode(mode);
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
      onReturnToSpaceforgeHome={onReturnToSpaceforgeHome}
    >
      <Suspense fallback={<div style={{ padding: '2rem', color: '#94A3B8', fontFamily: 'var(--sf-font-mono)' }}>LOADING MODULE...</div>}>
        {route === 'overview' && (
          <OverviewPage experiments={experiments} onNavigate={handleNavigate} />
        )}
        {route === 'explore' && <MissionExplorerPage />}
        {route === 'playground' && (
          <EngineeringPlaygroundPage
            initialMode={playgroundMode}
            experiments={experiments}
            onSaveExperiment={handleSaveExperiment}
            onDeleteExperiment={handleDeleteExperiment}
          />
        )}
        {route === 'mission-lab' && <MissionLabApp />}
      </Suspense>
    </SpaceforgeLayout>
  );
};

export default SpaceforgeApp;
