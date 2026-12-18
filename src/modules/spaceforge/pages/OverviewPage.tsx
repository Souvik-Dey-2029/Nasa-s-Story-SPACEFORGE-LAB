import React, { Suspense, Component, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { Html, OrbitControls, Stage, useGLTF } from '@react-three/drei';
import type { ExperimentRecord } from '../../../../packages/spaceforge-core/src/index';
import type { SpaceforgeRoute } from '../layouts/SpaceforgeLayout';
import { SPACECRAFT_CATALOG } from '../explorer/modelCatalog';

interface OverviewPageProps {
  experiments: ExperimentRecord[];
  onNavigate: (route: SpaceforgeRoute) => void;
}

class Hero3DBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 32, textAlign: 'center', color: '#E8EFEC' }}>
          <div className="sf-eyebrow" style={{ color: '#39C8C0' }}>3D Viewport Fallback</div>
          <p style={{ marginTop: 8, fontSize: 14 }}>
            WebGL preview unavailable in this browser context. Open Explore Hardware to inspect models.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

function HeroRoverLoader() {
  return (
    <Html center>
      <div
        style={{
          padding: '10px 16px',
          borderRadius: 8,
          background: 'rgba(10, 22, 30, 0.88)',
          border: '1px solid rgba(57, 200, 192, 0.35)',
          color: '#E8EFEC',
          fontFamily: 'var(--sf-font-mono)',
          fontSize: 12,
          whiteSpace: 'nowrap',
        }}
      >
        Loading Opportunity Rover 3D model...
      </div>
    </Html>
  );
}

function HeroRoverModel() {
  const { scene } = useGLTF('/models/opportunity.glb');
  return <primitive object={scene} />;
}

const LEARNING_JOURNEY: {
  step: string;
  title: string;
  desc: string;
  route: SpaceforgeRoute;
  cta: string;
}[] = [
  {
    step: '01 — EXPLORE',
    title: 'Explore',
    desc: 'Discover spacecraft and inspect their components.',
    route: 'explore',
    cta: 'Explore Hardware',
  },
  {
    step: '02 — EXPERIMENT',
    title: 'Experiment',
    desc: 'Change engineering parameters and observe system behaviour.',
    route: 'playground',
    cta: 'Open Engineering Playground',
  },
  {
    step: '03 — SOLVE',
    title: 'Solve',
    desc: 'Complete mission challenges and evaluate your decisions.',
    route: 'playground',
    cta: 'Open Engineering Playground',
  },
];

const FEATURED_IDS = ['opportunity', 'voyager', 'insight', 'lunar-module'];

const EXPERIENCES: {
  title: string;
  desc: string;
  route: SpaceforgeRoute;
  cta: string;
}[] = [
  {
    title: 'Rover Energy Workshop',
    desc: 'Configure solar output, battery capacity, and drive duty cycles to model Martian power balance.',
    route: 'playground',
    cta: 'Open Engineering Playground',
  },
  {
    title: 'Mission Challenges',
    desc: 'Diagnose dust storms and power crises under strict engineering constraints.',
    route: 'playground',
    cta: 'Open Engineering Playground',
  },
  {
    title: 'Interactive Mission Lab',
    desc: 'Drive the Opportunity rover across 3D Martian terrain with live telemetry and failure scenarios.',
    route: 'mission-lab',
    cta: 'Enter Mission Lab',
  },
];

export const OverviewPage: React.FC<OverviewPageProps> = ({ onNavigate }) => {
  const featuredMissions = SPACECRAFT_CATALOG.filter((item) => FEATURED_IDS.includes(item.id));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 56 }}>
      {/* Section A — Hero */}
      <section className="sf-hero" aria-label="SPACEFORGE Introduction">
        <div className="sf-hero-copy">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <span className="sf-eyebrow">
              EXPLORE REAL SPACE HARDWARE · EXPERIMENT WITH ENGINEERING · SOLVE MISSION CHALLENGES
            </span>
            <h1 className="sf-h1">ENGINEER THE NEXT MISSION.</h1>
            <p className="sf-lead">
              Explore real spacecraft, understand their engineering systems and test your own mission
              decisions through interactive simulations.
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <button
              type="button"
              className="sf-btn sf-btn-primary"
              onClick={() => onNavigate('mission-lab')}
            >
              START A MISSION
            </button>
            <button
              type="button"
              className="sf-btn sf-btn-secondary"
              onClick={() => onNavigate('explore')}
            >
              EXPLORE HARDWARE
            </button>
          </div>
        </div>

        <div className="sf-deep-stage sf-hero-visual">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '18px 22px 0',
              zIndex: 2,
            }}
          >
            <span
              className="sf-badge"
              style={{
                background: 'rgba(16,46,56,0.75)',
                color: '#39C8C0',
                borderColor: 'rgba(57,200,192,0.35)',
              }}
            >
              NASA MER-B · Opportunity Rover
            </span>
            <span className="sf-mono" style={{ fontSize: 11, color: '#E8EFEC', opacity: 0.85 }}>
              Drag to orbit · Scroll to zoom
            </span>
          </div>

          <div style={{ flex: 1, minHeight: 340, width: '100%' }}>
            <Hero3DBoundary>
              <Canvas camera={{ position: [2.6, 1.8, 2.8], fov: 42 }} dpr={[1, 1.75]}>
                <Suspense fallback={<HeroRoverLoader />}>
                  <ambientLight intensity={0.85} />
                  <directionalLight position={[5, 8, 5]} intensity={1.4} />
                  <Stage environment={null} intensity={0.6} adjustCamera={1.15}>
                    <HeroRoverModel />
                  </Stage>
                </Suspense>
                <OrbitControls enablePan={false} autoRotate autoRotateSpeed={0.6} />
              </Canvas>
            </Hero3DBoundary>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '12px 22px 18px',
              borderTop: '1px solid rgba(255,255,255,0.12)',
              fontSize: 12,
              color: '#E8EFEC',
            }}
          >
            <span>Source: NASA 3D Resources (Public Domain)</span>
            <button
              type="button"
              className="sf-btn sf-btn-sm"
              style={{
                background: 'rgba(57,200,192,0.16)',
                color: '#39C8C0',
                borderColor: 'rgba(57,200,192,0.4)',
              }}
              onClick={() => onNavigate('explore')}
            >
              Inspect in 3D Explorer →
            </button>
          </div>
        </div>
      </section>

      {/* Section B — The Learning Journey */}
      <section aria-label="The Learning Journey">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <span className="sf-eyebrow">The Learning Journey</span>
            <h2 className="sf-h2" style={{ marginTop: 4 }}>Three Steps from Observation to Decision</h2>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: 16,
            marginTop: 18,
          }}
        >
          {LEARNING_JOURNEY.map((item) => (
            <button
              key={item.step}
              type="button"
              className="sf-path-step"
              onClick={() => onNavigate(item.route)}
              style={{ textAlign: 'left' }}
            >
              <div>
                <div className="sf-mono" style={{ fontSize: 12, color: 'var(--sf-primary)', fontWeight: 600 }}>
                  {item.step}
                </div>
                <h3 className="sf-h3" style={{ marginTop: 6 }}>{item.title}</h3>
                <p style={{ fontSize: 14, color: 'var(--sf-ink-muted)', marginTop: 6, marginBottom: 0 }}>
                  {item.desc}
                </p>
              </div>
              <span className="sf-mono" style={{ fontSize: 12, color: 'var(--sf-primary)', fontWeight: 600 }}>
                {item.cta} →
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Section C — Featured Missions */}
      <section aria-label="Featured Missions">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <span className="sf-eyebrow">Verified Catalogue · {SPACECRAFT_CATALOG.length} NASA Models</span>
            <h2 className="sf-h2" style={{ marginTop: 4 }}>Featured Missions &amp; Hardware</h2>
          </div>
          <button
            type="button"
            className="sf-btn sf-btn-secondary sf-btn-sm"
            onClick={() => onNavigate('explore')}
          >
            View All {SPACECRAFT_CATALOG.length} Models →
          </button>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: 16,
            marginTop: 18,
          }}
        >
          {featuredMissions.map((craft) => (
            <div
              key={craft.id}
              className="sf-surface"
              style={{ padding: 20, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 12 }}
            >
              <div>
                <div className="sf-mono" style={{ fontSize: 11, color: 'var(--sf-primary)', fontWeight: 600 }}>
                  {craft.launchYear} · {craft.organization}
                </div>
                <h3 className="sf-h3" style={{ marginTop: 6 }}>{craft.name}</h3>
                <p style={{ fontSize: 13, color: 'var(--sf-ink-muted)', marginTop: 6, marginBottom: 0 }}>
                  {craft.context}
                </p>
              </div>
              <button
                type="button"
                className="sf-btn sf-btn-ghost sf-btn-sm"
                style={{ alignSelf: 'flex-start', paddingLeft: 0 }}
                onClick={() => onNavigate('explore')}
              >
                Inspect 3D Model →
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Section D — Engineering Experiences */}
      <section aria-label="Engineering Experiences">
        <div>
          <span className="sf-eyebrow">Core Modules</span>
          <h2 className="sf-h2" style={{ marginTop: 4 }}>Engineering Experiences</h2>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 16,
            marginTop: 18,
          }}
        >
          {EXPERIENCES.map((exp) => (
            <div
              key={exp.title}
              className="sf-surface"
              style={{ padding: 24, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 14 }}
            >
              <div>
                <h3 className="sf-h3">{exp.title}</h3>
                <p style={{ fontSize: 14, color: 'var(--sf-ink-muted)', marginTop: 8, marginBottom: 0 }}>
                  {exp.desc}
                </p>
              </div>
              <button
                type="button"
                className="sf-btn sf-btn-secondary sf-btn-sm"
                style={{ alignSelf: 'flex-start' }}
                onClick={() => onNavigate(exp.route)}
              >
                {exp.cta} →
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Section E — Mission Lab Showcase */}
      <section
        className="sf-deep-stage"
        aria-label="Mission Lab Showcase"
        style={{
          padding: 32,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 24,
          alignItems: 'center',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <span
            className="sf-badge"
            style={{
              alignSelf: 'flex-start',
              background: 'rgba(57,200,192,0.16)',
              color: '#39C8C0',
              borderColor: 'rgba(57,200,192,0.4)',
            }}
          >
            Flagship Interactive Simulation
          </span>
          <h2 className="sf-h2" style={{ color: '#F4F7F9', margin: 0 }}>
            Interactive Mars Rover Mission Lab
          </h2>
          <p style={{ color: '#CBD5E1', fontSize: 15, margin: 0 }}>
            Complete a 6-stage pre-launch readiness check, then drive Opportunity across Martian terrain
            with WASD controls, Navcam capture, battery telemetry, and dust-storm failure scenarios.
          </p>
          <div style={{ marginTop: 6 }}>
            <button
              type="button"
              className="sf-btn sf-btn-primary"
              onClick={() => onNavigate('mission-lab')}
            >
              ENTER MISSION LAB
            </button>
          </div>
        </div>

        <div
          style={{
            padding: 20,
            borderRadius: 12,
            background: 'rgba(255,255,255,0.04)',
            border: '1px solid rgba(255,255,255,0.12)',
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: 12,
            color: '#E8EFEC',
          }}
        >
          <div>
            <div className="sf-mono" style={{ fontSize: 11, color: '#39C8C0' }}>PREPARATION</div>
            <div style={{ fontSize: 14, fontWeight: 600, marginTop: 4 }}>6-Stage Readiness Gate</div>
          </div>
          <div>
            <div className="sf-mono" style={{ fontSize: 11, color: '#39C8C0' }}>CONTROLS</div>
            <div style={{ fontSize: 14, fontWeight: 600, marginTop: 4 }}>WASD Rover Driving</div>
          </div>
          <div>
            <div className="sf-mono" style={{ fontSize: 11, color: '#39C8C0' }}>TELEMETRY</div>
            <div style={{ fontSize: 14, fontWeight: 600, marginTop: 4 }}>Battery, Speed &amp; Heading</div>
          </div>
          <div>
            <div className="sf-mono" style={{ fontSize: 11, color: '#39C8C0' }}>FAILURE LAB</div>
            <div style={{ fontSize: 14, fontWeight: 600, marginTop: 4 }}>Dust Storm &amp; Comms Loss</div>
          </div>
        </div>
      </section>

      {/* Section F — Final CTA */}
      <section
        className="sf-surface"
        aria-label="Final Call to Action"
        style={{
          padding: 32,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 16,
        }}
      >
        <div>
          <h2 className="sf-h2" style={{ margin: 0 }}>
            Your mission starts with an engineering decision.
          </h2>
          <p style={{ color: 'var(--sf-ink-muted)', marginTop: 6, marginBottom: 0, fontSize: 15 }}>
            Inspect real NASA spacecraft or launch directly into the interactive Mars rover simulation.
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <button
            type="button"
            className="sf-btn sf-btn-secondary"
            onClick={() => onNavigate('explore')}
          >
            Explore Hardware
          </button>
          <button
            type="button"
            className="sf-btn sf-btn-primary"
            onClick={() => onNavigate('mission-lab')}
          >
            Enter Mission Lab
          </button>
        </div>
      </section>
    </div>
  );
};
