import { Component, Suspense, type ReactNode } from 'react';
import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import { EffectComposer, Bloom, Vignette, SMAA } from '@react-three/postprocessing';
import { useAdaptiveQuality } from '../lib/useAdaptiveQuality';
import { SpaceBackground } from './SpaceBackground';
import { PlanetStage } from './PlanetStage';
import { LunarLandingStage } from './LunarLandingStage';
import { Apollo15RoverStage } from './Apollo15RoverStage';
import { SurveyorLandingStage } from './SurveyorLandingStage';
import { SojournerMarsStage } from './SojournerMarsStage';
import SpiritOpportunityStage from './SpiritOpportunityStage';
import KeplerStage from './KeplerStage';
import EpilogueStage from './EpilogueStage';
import { SpatialStoryStage } from './SpatialStoryStage';
import { CinematicCameraRig } from './CinematicCameraRig';

class WebGLErrorBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error: Error, errorInfo: any) {
    console.error('Cinematic Canvas WebGL Error caught by boundary:', error, errorInfo);
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

interface CinematicCanvasProps {
  progress: number;
  activeHotspotId?: string | null;
  onSelectHotspot?: (id: string) => void;
}

export function CinematicCanvas({
  progress,
  activeHotspotId = null,
  onSelectHotspot = () => {},
}: CinematicCanvasProps) {
  const { config, tier } = useAdaptiveQuality();

  // Only display fallback message if user has scrolled past the hero stage into 3D storytelling chapters
  const fallback = progress < 0.035 ? null : (
    <div className="canvas-fallback-container">
      <div className="fallback-message">
        <h3>A Tale of NASA's Forgotten Legacy</h3>
        <p>Interactive 3D acceleration is active.</p>
      </div>
    </div>
  );

  return (
    <div className="cinematic-canvas-viewport">
      <WebGLErrorBoundary fallback={fallback}>
        <Canvas
          shadows={config.enableRealtimeShadows ? (config.enableSoftShadows ? 'soft' : true) : false}
          camera={{ position: [0, 0.5, 18], fov: 42, near: 0.1, far: 500 }}
          gl={{
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.15,
            powerPreference: 'high-performance',
          }}
          dpr={[1, config.maxDpr]}
        >
          <Suspense fallback={null}>
            {/* Space Lighting & Starfield */}
            <SpaceBackground progress={progress} />

            {/* Dynamic Camera Animation Rig */}
            <CinematicCameraRig progress={progress} activeHotspotId={activeHotspotId} />

            {/* Planetary Globes (Moon & Mars) */}
            {progress < 1.35 && <PlanetStage progress={progress} />}

            {/* Realistic 3D Lunar Landscape for Apollo 11 Eagle Landing */}
            {progress >= 0.05 && progress <= 0.42 && <LunarLandingStage progress={progress} />}

            {/* Realistic 3D Apennines & Lunar Landscape for Apollo 15 Rover Deployment */}
            {progress >= 0.20 && progress <= 0.60 && <Apollo15RoverStage progress={progress} />}

            {/* Realistic 3D Oceanus Procellarum & Surveyor 3 Bouncing Landing */}
            {progress >= 0.40 && progress <= 0.75 && <SurveyorLandingStage progress={progress} />}

            {/* Realistic 3D Ares Vallis & Mars Pathfinder / Sojourner Deployment */}
            {progress >= 0.55 && progress <= 1.00 && <SojournerMarsStage progress={progress} />}

            {/* Realistic 3D Gusev Crater & Meridiani Planum: Spirit & Opportunity Twin Explorers */}
            {progress >= 0.80 && progress <= 1.40 && <SpiritOpportunityStage progress={progress} />}

            {/* Realistic 3D Deep Space Heliocentric Orbit: Kepler Space Telescope */}
            {progress >= 1.20 && progress <= 1.80 && <KeplerStage progress={progress} />}

            {/* Cinematic Epilogue: Visual Recollections & Earth in Deep Space */}
            {progress >= 1.55 && <EpilogueStage progress={progress} />}

            {/* 3D Spatial Story Road & Interactive Hardware Exhibitions */}
            {progress >= 0.04 && (
              <SpatialStoryStage
                progress={progress}
                activeHotspotId={activeHotspotId}
                onSelectHotspot={onSelectHotspot}
              />
            )}

            {/* Adaptive Post-Processing Pipeline */}
            {config.enablePostProcessing && (
              <EffectComposer multisampling={0}>
                {config.enableBloom ? (
                  <Bloom
                    luminanceThreshold={0.85}
                    luminanceSmoothing={0.2}
                    intensity={tier === 'medium' ? 0.35 : 0.45}
                    mipmapBlur={tier === 'high'}
                  />
                ) : <></>}
                {config.enableVignette ? (
                  <Vignette eskil={false} offset={0.2} darkness={0.85} />
                ) : <></>}
                {config.enableSMAA ? <SMAA /> : <></>}
              </EffectComposer>
            )}
          </Suspense>
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
}
