import React, { useState } from 'react';

export type SpaceforgeRoute =
  | 'overview'
  | 'explore'
  | 'playground'
  | 'mission-lab';

export type PlaygroundMode = 'energy' | 'rescue' | 'orbit' | 'design' | 'saved';

interface SpaceforgeLayoutProps {
  activeRoute: SpaceforgeRoute;
  onNavigate: (route: SpaceforgeRoute) => void;
  onReturnToStory: () => void;
  onReturnToSpaceforgeHome: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: SpaceforgeRoute; label: string }[] = [
  { id: 'overview', label: 'Home' },
  { id: 'explore', label: 'Explore' },
  { id: 'playground', label: 'Engineering Playground' },
  { id: 'mission-lab', label: 'Mission Lab' },
];

export const SpaceforgeLayout: React.FC<SpaceforgeLayoutProps> = ({
  activeRoute,
  onNavigate,
  onReturnToStory,
  onReturnToSpaceforgeHome,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNavClick = (id: SpaceforgeRoute) => {
    setMobileMenuOpen(false);
    onNavigate(id);
  };

  const isPlayground = activeRoute === 'playground';

  return (
    <div className={`sf-shell ${isPlayground ? 'sf-shell--playground' : ''}`}>
      <header className="sf-topbar" role="banner">
        <div className="sf-topbar-inner">
          <div className="sf-brand-group">
            <button
              type="button"
              className="sf-brand-btn"
              onClick={() => {
                setMobileMenuOpen(false);
                onReturnToSpaceforgeHome();
              }}
              aria-label="Return to SPACEFORGE product homepage"
            >
              <span className="sf-brand-mark" aria-hidden="true">SF</span>
              <span className="sf-brand-text">
                <span className="sf-brand-title">SPACEFORGE</span>
                <span className="sf-brand-sub">Aerospace Engineering Lab</span>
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
                  onClick={() => handleNavClick(item.id)}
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
              onClick={() => handleNavClick('mission-lab')}
            >
              Mission Lab
            </button>
            <button
              type="button"
              className="sf-btn sf-btn-ghost sf-btn-sm"
              onClick={onReturnToStory}
              title="Return to NASA's Forgotten Legacy 3D Story"
            >
              Legacy Story
            </button>
            <button
              type="button"
              className="sf-mobile-menu-btn"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="sf-mobile-nav" aria-label="SPACEFORGE Mobile Navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = activeRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`sf-mobile-nav-item ${isActive ? 'is-active' : ''}`}
                  onClick={() => handleNavClick(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        )}
      </header>

      <main className={`sf-main ${isPlayground ? 'sf-main--playground' : ''}`} role="main">
        {children}
      </main>

      {!isPlayground && (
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
      )}
    </div>
  );
};
