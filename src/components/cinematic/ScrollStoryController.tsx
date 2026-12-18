import { useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from '../../lib/gsap';
import { startSmoothScroll } from '../../lib/motion';
import { CinematicCanvas } from '../../three/CinematicCanvas';
import { CinematicHUD } from './CinematicHUD';
import { EquipmentOrbitTitle } from './EquipmentOrbitTitle';
import ChapterTransitionScreen from './ChapterTransitionScreen';
import MoonIntroNarrative from './MoonIntroNarrative';
import ApolloLandingNarrative from './ApolloLandingNarrative';
import Apollo11EagleLanding from './Apollo11EagleLanding';
import Apollo15RoverStory from './Apollo15RoverStory';
import Surveyor3Story from './Surveyor3Story';
import SojournerStory from './SojournerStory';
import SpiritOpportunityStory from './SpiritOpportunityStory';
import KeplerStory from './KeplerStory';
import EpilogueStory from './EpilogueStory';
import BackgroundEarth from '../hero/BackgroundEarth';
import AstronautCanvas from '../hero/AstronautCanvas';
import HeroOverlay from '../hero/HeroOverlay';
import Header from '../hero/Header';
import LoadingScreen from '../hero/LoadingScreen';
import ExpeditionTrail from './ExpeditionTrail';
import { autoplayController, type AutoplayState } from './AutoplayController';
import { useScrollNarration } from '../../narrator/useScrollNarration';

interface ScrollStoryControllerProps {
  onRocketVisibleChange?: (visible: boolean) => void;
  onExploreSpaceforge?: () => void;
}

export function ScrollStoryController({ onRocketVisibleChange, onExploreSpaceforge }: ScrollStoryControllerProps) {
  const [progress, setProgress] = useState(0);
  const progressRef = useRef(0);
  const rocketVisibleRef = useRef(false);
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(null);
  const [isInitiated, setIsInitiated] = useState(false);
  const [autoplayState, setAutoplayState] = useState<AutoplayState>(() => autoplayController.getState());

  // Master AI Documentary Narrator synchronization
  useScrollNarration(progress, isInitiated);
  const [mousePos, setMousePos] = useState({
    x: 0.5,
    y: 0.5,
    clientX: typeof window !== 'undefined' ? window.innerWidth / 2 : 720,
    clientY: typeof window !== 'undefined' ? window.innerHeight / 2 : 450,
  });
  const trackRef = useRef<HTMLDivElement>(null);

  // Track cursor movement for mouse parallax and orbit cursor ring
  const [hasMovedMouse, setHasMovedMouse] = useState(false);

  useEffect(() => {
    let rafId = 0;
    let pendingEvent: MouseEvent | null = null;

    const handleMouseMove = (e: MouseEvent) => {
      // Skip mouse parallax state updates once the hero section has faded out
      if (progressRef.current >= 0.035) return;
      pendingEvent = e;
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        const ev = pendingEvent;
        if (!ev) return;
        setHasMovedMouse(true);
        setMousePos({
          x: ev.clientX / window.innerWidth,
          y: ev.clientY / window.innerHeight,
          clientX: ev.clientX,
          clientY: ev.clientY,
        });
      });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  // Synchronize autoplay controller state
  useEffect(() => {
    return autoplayController.subscribe((s) => {
      setAutoplayState(s.state);
      if (s.state === 'playing') {
        setIsInitiated(true);
      }
    });
  }, []);

  useEffect(() => {
    // 1. Initialize Lenis smooth scroll
    startSmoothScroll();

    // 2. Set up master GSAP ScrollTrigger
    const track = trackRef.current;
    if (!track) return;

    const st = ScrollTrigger.create({
      trigger: track,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.8,
      onUpdate: (self) => {
        // Map scroll range smoothly through Moon, Mars, Kepler, and Epilogue (2.45)
        const MAX_PROGRESS = 2.45;
        const p = Math.max(0, Math.min(MAX_PROGRESS, self.progress * MAX_PROGRESS));
        progressRef.current = p;
        setProgress(p);
        const isRocketVisible = p >= 0.098 && p < 2.380;
        if (isRocketVisible !== rocketVisibleRef.current) {
          rocketVisibleRef.current = isRocketVisible;
          onRocketVisibleChange?.(isRocketVisible);
        }
      },
    });

    // 3. Accessible keyboard navigation
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        window.scrollBy({ top: window.innerHeight * 0.8, behavior: 'smooth' });
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        window.scrollBy({ top: -window.innerHeight * 0.8, behavior: 'smooth' });
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      st.kill();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onRocketVisibleChange]);

  const handleInitiate = () => {
    setIsInitiated(true);
  };

  // Hero section opacity: 1.0 at start, smoothly fades into black curtain as user scrolls (0.018 -> 0.035)
  const heroOpacity = progress < 0.018 ? 1 : Math.max(0, 1 - (progress - 0.018) / 0.017);

  // Audio header visibility: visible on astronaut hero & during storytelling exploration;
  // fades out during pure black chapter cards and black screen transitions for maximum documentary immersion.
  const isPureBlack =
    (progress >= 0.035 && progress <= 0.094) ||
    (progress >= 0.280 && progress <= 0.294) ||
    (progress >= 0.470 && progress <= 0.485) ||
    (progress >= 0.618 && progress <= 0.630) ||
    (progress >= 0.840 && progress <= 0.858) ||
    (progress >= 0.908 && progress <= 0.914) ||
    (progress >= 0.990 && progress <= 0.994) ||
    (progress >= 1.146 && progress <= 1.152) ||
    (progress >= 1.306 && progress <= 1.312) ||
    (progress >= 1.383 && progress <= 1.388) ||
    (progress >= 1.477 && progress <= 1.485) ||
    (progress >= 1.525 && progress <= 1.530) ||
    (progress >= 1.683 && progress <= 1.690) ||
    (progress >= 1.741 && progress <= 1.746) ||
    (progress >= 2.290);
  const isAudioHeaderVisible = isInitiated && (!isPureBlack || autoplayState === 'paused' || autoplayState === 'completed');

  return (
    <div className="cinematic-scroll-track" ref={trackRef}>
      {/* Sticky Fullscreen 3D & HUD Stage */}
      <div className="cinematic-sticky-stage">
        {/* Full-screen Earth from Space Background Video */}
        <BackgroundEarth mousePos={mousePos} opacity={heroOpacity} />

        {/* 3D WebGL Astronaut & Space Station Canvas Layer */}
        <AstronautCanvas
          isInitiated={isInitiated}
          mousePos={mousePos}
          opacity={heroOpacity}
          scrollProgress={progress}
        />

        {/* Master Three.js WebGL Canvas (Planets, 3D Spatial Story Road, Machines) */}
        <CinematicCanvas
          progress={progress}
          activeHotspotId={activeHotspotId}
          onSelectHotspot={setActiveHotspotId}
        />

        {/* Scientific HUD & Spatial Storytelling Cards */}
        <CinematicHUD
          progress={progress}
          activeHotspotId={activeHotspotId}
          onSelectHotspot={setActiveHotspotId}
          onResetView={() => setActiveHotspotId(null)}
        />

        {/* Hero Screen Typography & Interactive Orbit Cursor Overlay */}
        <HeroOverlay
          visible={isInitiated}
          mousePos={mousePos}
          opacity={heroOpacity}
          hasMovedMouse={hasMovedMouse}
          onExploreStory={() => autoplayController.start()}
          onExploreSpaceforge={onExploreSpaceforge}
        />

        {/* Scene 1: Welcome to the Moon & Editorial Narration */}
        <MoonIntroNarrative progress={progress} />

        {/* Scene 2: Apollo 11 Lunar Landing Site Storytelling */}
        <ApolloLandingNarrative progress={progress} />

        {/* Scene 3: Apollo 11 Eagle Historic Lunar Landing Sequence */}
        <Apollo11EagleLanding progress={progress} />

        {/* Scene 4: Apollo 15 Lunar Roving Vehicle Storytelling Sequence */}
        <Apollo15RoverStory progress={progress} />

        {/* Scene 5: Surveyor 3 Little Lander Storytelling Sequence */}
        <Surveyor3Story progress={progress} />

        {/* Scene 6: Sojourner Little Explorer of Mars Storytelling Sequence */}
        <SojournerStory progress={progress} />

        {/* Scene 7: Spirit & Opportunity Twin Explorers of Mars Storytelling Sequence */}
        <SpiritOpportunityStory progress={progress} />

        {/* Scene 8: NASA's Kepler Space Telescope — The Hunter of Distant Worlds */}
        <KeplerStory progress={progress} />

        {/* Scene 9: Final Epilogue — Their Legacy Lives On */}
        <EpilogueStory progress={progress} />

        {/* Global Cinematic Equipment Title Displayed in Upper-Left During Camera Orbit */}
        <EquipmentOrbitTitle progress={progress} />

        {/* Minimal, Editorial Space Documentary Chapter Transition on Pure Black */}
        <ChapterTransitionScreen progress={progress} />
      </div>

      {/* Minimal Right-Edge Cinematic Expedition Trail */}
      <ExpeditionTrail progress={progress} visible={true} />

      {/* Persistent Audio Header */}
      <Header visible={isAudioHeaderVisible} />

      {/* Initial Shutter Loading Screen */}
      <LoadingScreen onInitiate={handleInitiate} />
    </div>
  );
}
