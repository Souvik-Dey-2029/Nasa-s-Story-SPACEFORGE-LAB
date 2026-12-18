import React from 'react';

export type SpaceforgeRoute =
  | 'overview'
  | 'explore'
  | 'lab'
  | 'rescue'
  | 'design'
  | 'orbital'
  | 'experiments'
  | 'mission-lab';

interface SpaceforgeLayoutProps {
  activeRoute: SpaceforgeRoute;
  onNavigate: (route: SpaceforgeRoute) => void;
  onReturnToStory: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: SpaceforgeRoute; label: string }[] = [
  { id: 'overview', label: 'Home' },
  { id: 'explore', label: 'Explore' },
  { id: 'lab', label: 'Workshop' },
  { id: 'rescue', label: 'Challenges' },
  { id: 'orbital', label: 'Orbit' },
  { id: 'design', label: 'Design' },
  { id: 'experiments', label: 'My Work' },
  { id: 'mission-lab', label: 'Mission Lab' },
];

export const SpaceforgeLayout: React.FC<SpaceforgeLayoutProps> = ({
  activeRoute,
  onNavigate,
  onReturnToStory,
  children,
}) => {
  return (
    <div className="sf-shell">
      <header className="sf-topbar" role="banner">
        <div className="sf-topbar-inner">
          <div className="sf-brand-group">
            <button
              type="button"
              className="sf-brand-btn"
              onClick={() => onNavigate('overview')}
              aria-label="SPACEFORGE Home"
            >
              <span className="sf-brand-mark" aria-hidden="true">SF</span>
              <span className="sf-brand-text">
                <span className="sf-brand-title">SPACEFORGE</span>
                <span className="sf-brand-sub">Orbital Research Studio</span>
              </span>
            </button>
          </div>

          <nav className="sf-topnav" aria-label="SPACEFORGE Primary Navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = activeRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`sf-topnav-item ${isActive ? 'is-active' : ''}`}
                  onClick={() => onNavigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="sf-topbar-actions">
            <button
              type="button"
              className="sf-btn sf-btn-primary sf-btn-sm"
              onClick={() => onNavigate('lab')}
            >
              New Experiment
            </button>
            <button
              type="button"
              className="sf-btn sf-btn-ghost sf-btn-sm"
              onClick={onReturnToStory}
              title="Return to NASA's Forgotten Legacy 3D Story"
            >
              Legacy Story
            </button>
          </div>
        </div>
      </header>

      <main className="sf-main" role="main">
        {children}
      </main>

      <footer className="sf-footer">
        <div className="sf-footer-inner">
          <span>
            <strong>SPACEFORGE LAB</strong> — Educational aerospace engineering &amp; simulation platform. Not certified spacecraft operations software.
          </span>
          <span>
            3D hardware models sourced from NASA 3D Resources (public domain / NASA media usage guidelines). No NASA endorsement implied.
          </span>
        </div>
      </footer>
    </div>
  );
};
