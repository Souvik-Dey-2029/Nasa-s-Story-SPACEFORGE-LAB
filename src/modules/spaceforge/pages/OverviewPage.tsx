import React, { Suspense, Component, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stage, useGLTF } from '@react-three/drei';
import type { ExperimentRecord } from '../../../../packages/spaceforge-core/src/index';
import type { SpaceforgeRoute } from '../layouts/SpaceforgeLayout';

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

function HeroRoverModel() {
  const { scene } = useGLTF('/models/opportunity.glb');
  return <primitive object={scene} />;
}

const LEARNING_PATH: {
  step: string;
  title: string;
  desc: string;
  route: SpaceforgeRoute;
  cta: string;
}[] = [
  {
    step: '01',
    title: 'Explore',
    desc: 'Inspect verified NASA spacecraft and rovers in 3D with source attribution.',
    route: 'explore',
    cta: 'Open Explorer',
  },
  {
    step: '02',
    title: 'Understand',
    desc: 'Examine mass, power, and subsystem compatibility trade-offs.',
    route: 'design',
    cta: 'Open Design Studio',
  },
  {
    step: '03',
    title: 'Experiment',
    desc: 'Configure solar, battery, and duty cycles; run deterministic simulations.',
    route: 'lab',
    cta: 'Open Workshop',
  },
  {
    step: '04',
    title: 'Solve',
    desc: 'Apply engineering reasoning to dust storms, slopes, and thermal limits.',
    route: 'rescue',
    cta: 'Open Challenges',
  },
  {
    step: '05',
    title: 'Document',
    desc: 'Save experiments locally and generate reproducible engineering reports.',
    route: 'experiments',
    cta: 'Open My Work',
  },
];

export const OverviewPage: React.FC<OverviewPageProps> = ({ experiments, onNavigate }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 48 }}>
      {/* Hero Section */}
      <section className="sf-hero" aria-label="SPACEFORGE Introduction">
        <div className="sf-hero-copy">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <span className="sf-eyebrow">Orbital Research Studio · Educational Engineering Platform</span>
            <h1 className="sf-h1">ENGINEER THE NEXT MISSION.</h1>
            <p className="sf-lead">
              Explore real space hardware, experiment with the systems that power it, and understand
              the engineering trade-offs behind a successful mission.
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <button
              type="button"
              className="sf-btn sf-btn-primary"
              onClick={() => onNavigate('lab')}
            >
              Start an Experiment
            </button>
            <button
              type="button"
              className="sf-btn sf-btn-secondary"
              onClick={() => onNavigate('explore')}
            >
              Explore Space Hardware
            </button>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: 12,
              paddingTop: 18,
              borderTop: '1px solid var(--sf-border)',
            }}
          >
            <div>
              <div className="sf-kpi-label">Verified 3D Assets</div>
              <div className="sf-mono" style={{ fontWeight: 600, fontSize: 16 }}>15 NASA Models</div>
            </div>
            <div>
              <div className="sf-kpi-label">Simulation Engine</div>
              <div className="sf-mono" style={{ fontWeight: 600, fontSize: 16 }}>Deterministic</div>
            </div>
            <div>
              <div className="sf-kpi-label">Saved Experiments</div>
              <div className="sf-mono" style={{ fontWeight: 600, fontSize: 16 }}>{experiments.length} Local</div>
            </div>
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
            <span className="sf-badge" style={{ background: 'rgba(16,46,56,0.75)', color: '#39C8C0', borderColor: 'rgba(57,200,192,0.35)' }}>
              NASA MER-B · Opportunity Rover
            </span>
            <span className="sf-mono" style={{ fontSize: 11, color: '#E8EFEC', opacity: 0.85 }}>
              Drag to orbit · Scroll to zoom
            </span>
          </div>

          <div style={{ flex: 1, minHeight: 340, width: '100%' }}>
            <Hero3DBoundary>
              <Canvas camera={{ position: [2.6, 1.8, 2.8], fov: 42 }} dpr={[1, 1.75]}>
                <Suspense fallback={null}>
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
              style={{ background: 'rgba(57,200,192,0.16)', color: '#39C8C0', borderColor: 'rgba(57,200,192,0.4)' }}
              onClick={() => onNavigate('explore')}
            >
              Inspect in 3D Explorer →
            </button>
          </div>
        </div>
      </section>

      {/* Learning Path */}
      <section aria-label="SPACEFORGE Learning Path">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <span className="sf-eyebrow">Connected Workflow</span>
            <h2 className="sf-h2" style={{ marginTop: 4 }}>Explore → Understand → Experiment → Solve → Document</h2>
          </div>
          <p className="sf-lead" style={{ fontSize: 14 }}>
            Every stage links directly to a working engineering tool.
          </p>
        </div>

        <div className="sf-path-grid">
          {LEARNING_PATH.map((item) => (
            <button
              key={item.step}
              type="button"
              className="sf-path-step"
              onClick={() => onNavigate(item.route)}
            >
              <div>
                <div className="sf-mono" style={{ fontSize: 12, color: 'var(--sf-primary)', fontWeight: 600 }}>
                  {item.step}
                </div>
                <h3 className="sf-h3" style={{ marginTop: 6 }}>{item.title}</h3>
                <p style={{ fontSize: 13, color: 'var(--sf-ink-muted)', marginTop: 6, marginBottom: 0 }}>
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

      {/* Why SPACEFORGE Exists + Genuine Recent Work */}
      <section className="sf-grid-2">
        <div className="sf-surface" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <span className="sf-eyebrow">Why SPACEFORGE Exists</span>
          <h2 className="sf-h2">From Observation to Engineering Reasoning</h2>
          <p style={{ margin: 0, color: 'var(--sf-ink-muted)', fontSize: 15 }}>
            Space hardware is fascinating to observe. Understanding the engineering decisions behind it
            is harder. SPACEFORGE connects hardware exploration with engineering experiments—so learners
            can inspect real machines, change parameters, test assumptions, and understand the consequences.
          </p>
          <div className="sf-surface-soft" style={{ padding: 14, fontSize: 13, color: 'var(--sf-ink-muted)' }}>
            <strong>Educational Scope:</strong> SPACEFORGE is an interactive educational simulation
            platform. It is not certified spacecraft operations software or a replacement for
            mission-qualified engineering tools.
          </div>
        </div>

        <div className="sf-surface" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span className="sf-eyebrow">My Work</span>
              <h2 className="sf-h2" style={{ marginTop: 4 }}>Recent Experiments</h2>
            </div>
            {experiments.length > 0 && (
              <button
                type="button"
                className="sf-btn sf-btn-ghost sf-btn-sm"
                onClick={() => onNavigate('experiments')}
              >
                View All ({experiments.length})
              </button>
            )}
          </div>

          {experiments.length === 0 ? (
            <div className="sf-surface-soft" style={{ padding: 24, textAlign: 'center' }}>
              <p style={{ margin: 0, color: 'var(--sf-ink-muted)', fontSize: 14 }}>
                No saved experiments yet. Run a rover power simulation in the Workshop and save it to
                build your engineering library.
              </p>
              <button
                type="button"
                className="sf-btn sf-btn-primary sf-btn-sm"
                style={{ marginTop: 14 }}
                onClick={() => onNavigate('lab')}
              >
                Start Your First Experiment
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {experiments.slice(0, 3).map((exp) => (
                <div
                  key={exp.id}
                  className="sf-surface-soft"
                  style={{
                    padding: '12px 16px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{exp.title}</div>
                    <div className="sf-mono" style={{ fontSize: 12, color: 'var(--sf-ink-muted)' }}>
                      {exp.config.name} · Net {exp.result.netDailyEnergyWh} Wh/day · Final SOC {exp.result.finalSocPct}%
                    </div>
                  </div>
                  <span className={`sf-badge ${exp.result.viable ? 'sf-badge-success' : 'sf-badge-danger'}`}>
                    {exp.result.viable ? 'Viable' : 'Depleted'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
