import { useState, useEffect, lazy, Suspense } from 'react';
import { ScrollStoryController } from './components/cinematic/ScrollStoryController';
import { RocketCursor } from './components/RocketCursor';
import SentinelConsole from './components/security/SentinelConsole';
import { initAntiDownloadDeterrents } from './security/antiDownload';
import { initSentinelClient } from './security/sentinelClient';
import './styles.css';
import './premium.css';
import './showcase.css';
import './cinematic.css';

import './styles/design-system.css';

const SpaceforgeApp = lazy(() => import('./modules/spaceforge/SpaceforgeApp'));
const SpaceforgeLandingPage = lazy(() => import('./modules/spaceforge/SpaceforgeLandingPage'));

function isSpaceforgeDesktopPath(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const path = window.location.pathname.toLowerCase();
    const hash = decodeURIComponent(window.location.hash || '').toLowerCase();
    const desktopSubroutes = [
      '/spaceforge/desktop',
      '/spaceforge/explore',
      '/spaceforge/playground',
      '/spaceforge/lab',
      '/spaceforge/rescue',
      '/spaceforge/design',
      '/spaceforge/orbital',
      '/spaceforge/experiments',
      '/spaceforge/mission-lab',
    ];
    return desktopSubroutes.some((r) => path.startsWith(r) || hash.includes(r.slice(1)));
  } catch {
    return false;
  }
}

function isSpaceforgePathOrHash(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const path = window.location.pathname.toLowerCase();
    const hash = decodeURIComponent(window.location.hash || '').toLowerCase();
    return path.startsWith('/spaceforge') || hash.includes('spaceforge');
  } catch {
    return false;
  }
}

function isSentinelPathOrHash(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const path = window.location.pathname.toLowerCase();
    const hash = decodeURIComponent(window.location.hash || '').toLowerCase();
    return (
      path.includes('sentinel-console') ||
      path.includes('sentinel_console') ||
      hash.includes('sentinel-console') ||
      hash.includes('sentinel_console') ||
      hash.includes('sentinel console')
    );
  } catch {
    return false;
  }
}

export default function App() {
  const [rocketVisible, setRocketVisible] = useState(false);
  const [isSentinelRoute, setIsSentinelRoute] = useState<boolean>(isSentinelPathOrHash);
  const [isSpaceforgeRoute, setIsSpaceforgeRoute] = useState<boolean>(isSpaceforgePathOrHash);
  const [isSpaceforgeDesktop, setIsSpaceforgeDesktop] = useState<boolean>(isSpaceforgeDesktopPath);

  // 1. Initialize layered client defenses & passive REA telemetry
  useEffect(() => {
    const cleanupAntiDownload = initAntiDownloadDeterrents();
    const cleanupSentinel = initSentinelClient();
    return () => {
      cleanupAntiDownload();
      cleanupSentinel();
    };
  }, []);

  // 2. Synchronize URL hash & path changes
  useEffect(() => {
    const handleRouteCheck = () => {
      const active = isSentinelPathOrHash();
      const sfActive = isSpaceforgePathOrHash();
      const sfDesktop = isSpaceforgeDesktopPath();
      setIsSentinelRoute(active);
      setIsSpaceforgeRoute(sfActive);
      setIsSpaceforgeDesktop(sfDesktop);
      if (active) {
        document.title = "Sentinel Security Console | NASA's Forgotten Legacy";
      } else if (sfActive) {
        document.title = 'SPACEFORGE LAB — Understand Space. Experiment with Engineering.';
      } else {
        document.title = "The Tale of NASA's Forgotten Legacy";
      }
    };

    handleRouteCheck();
    window.addEventListener('popstate', handleRouteCheck);
    window.addEventListener('hashchange', handleRouteCheck);
    return () => {
      window.removeEventListener('popstate', handleRouteCheck);
      window.removeEventListener('hashchange', handleRouteCheck);
    };
  }, []);

  const handleReturnToStory = () => {
    if (window.location.hash.toLowerCase().includes('sentinel') || window.location.hash.toLowerCase().includes('spaceforge')) {
      window.location.hash = '';
    }
    if (window.location.pathname.toLowerCase().includes('sentinel') || window.location.pathname.toLowerCase().startsWith('/spaceforge')) {
      window.history.pushState(null, '', '/');
    }
    setIsSentinelRoute(false);
    setIsSpaceforgeRoute(false);
    setIsSpaceforgeDesktop(false);
    document.title = "The Tale of NASA's Forgotten Legacy";
  };

  const handleExploreSpaceforge = () => {
    window.history.pushState(null, '', '/spaceforge');
    setIsSpaceforgeRoute(true);
    setIsSpaceforgeDesktop(false);
    setIsSentinelRoute(false);
    document.title = 'SPACEFORGE LAB — Understand Space. Experiment with Engineering.';
  };

  const handleOpenSpaceforgeDesktop = () => {
    window.history.pushState(null, '', '/spaceforge/desktop');
    setIsSpaceforgeRoute(true);
    setIsSpaceforgeDesktop(true);
    setIsSentinelRoute(false);
    document.title = 'SPACEFORGE LAB — Desktop';
  };

  // If visiting /sentinel-console, render the dedicated administrator security console
  if (isSentinelRoute) {
    return <SentinelConsole onReturnToStory={handleReturnToStory} />;
  }

  // If visiting /spaceforge or /spaceforge/desktop
  if (isSpaceforgeRoute) {
    if (isSpaceforgeDesktop) {
      return (
        <Suspense fallback={<div style={{ minHeight: '100vh', background: '#020408', color: '#F4F5F7', display: 'grid', placeItems: 'center', fontFamily: 'var(--sf-font-mono)' }}>LOADING SPACEFORGE DESKTOP...</div>}>
          <SpaceforgeApp
            onReturnToStory={handleReturnToStory}
            onReturnToSpaceforgeHome={handleExploreSpaceforge}
          />
        </Suspense>
      );
    }
    return (
      <Suspense fallback={<div style={{ minHeight: '100vh', background: '#020408', color: '#F4F5F7', display: 'grid', placeItems: 'center', fontFamily: 'var(--sf-font-mono)' }}>LOADING SPACEFORGE...</div>}>
        <SpaceforgeLandingPage
          onOpenDesktop={handleOpenSpaceforgeDesktop}
          onBackHome={handleReturnToStory}
        />
      </Suspense>
    );
  }

  // Render the original NASA storytelling experience at / and /story
  return (
    <>
      <a
        className="skip-link"
        href="#story-main"
        onClick={(e) => {
          e.preventDefault();
          window.scrollTo({ top: window.innerHeight * 2, behavior: 'smooth' });
        }}
      >
        Skip to story
      </a>

      {/* Atmospheric Space Nebula Glows */}
      <div className="nebula" aria-hidden="true">
        <i className="n1" />
        <i className="n2" />
        <i className="n3" />
      </div>

      {/* Grain texture */}
      <div className="grain" aria-hidden="true" />

      {/* Futuristic Rocket Cursor for Moon & Mars Storytelling (active after Chapter title cards, hidden on final ending) */}
      <RocketCursor visible={rocketVisible} />

      {/* Master Scroll-Driven Continuous Cinematic Experience */}
      <main id="story-main" tabIndex={-1}>
        <ScrollStoryController
          onRocketVisibleChange={setRocketVisible}
          onExploreSpaceforge={handleExploreSpaceforge}
        />
      </main>
    </>
  );
}
