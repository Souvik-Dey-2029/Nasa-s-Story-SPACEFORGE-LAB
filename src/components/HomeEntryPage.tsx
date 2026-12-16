import { SpaceBackgroundCanvas } from './SpaceBackgroundCanvas';
import { SplitText } from './reactbits/SplitText';
import { BlurText } from './reactbits/BlurText';

interface HomeEntryPageProps {
  onExploreStory: () => void;
  onExploreSpaceforge: () => void;
}

export function HomeEntryPage({ onExploreStory, onExploreSpaceforge }: HomeEntryPageProps) {
  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--sf-bg)',
        color: 'var(--sf-text-primary)',
        position: 'relative',
        overflowX: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <SpaceBackgroundCanvas />

      {/* Minimal Top Navigation */}
      <header
        style={{
          position: 'relative',
          zIndex: 10,
          width: '100%',
          maxWidth: 'var(--sf-max-width)',
          margin: '0 auto',
          padding: '1.5rem var(--sf-gutter)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid var(--sf-border)',
        }}
      >
        <span
          style={{
            fontFamily: 'var(--sf-font-mono)',
            fontSize: '0.8125rem',
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: 'var(--sf-text-primary)',
            fontWeight: 500,
          }}
        >
          NASA // FORGOTTEN LEGACY
        </span>

        <nav aria-label="Primary" style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
          <button
            type="button"
            onClick={onExploreStory}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--sf-text-secondary)',
              fontFamily: 'var(--sf-font-mono)',
              fontSize: '0.8125rem',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              padding: '0.25rem 0',
            }}
          >
            Story
          </button>
          <button
            type="button"
            onClick={onExploreSpaceforge}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--sf-accent)',
              fontFamily: 'var(--sf-font-mono)',
              fontSize: '0.8125rem',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              padding: '0.25rem 0',
            }}
          >
            SPACEFORGE
          </button>
        </nav>
      </header>

      {/* Main Entry Hero */}
      <main
        style={{
          position: 'relative',
          zIndex: 10,
          flex: 1,
          width: '100%',
          maxWidth: 'var(--sf-max-width)',
          margin: '0 auto',
          padding: 'clamp(3rem, 8vh, 6rem) var(--sf-gutter)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
        }}
      >
        <div style={{ maxWidth: '780px' }}>
          <p className="sf-label-mono" style={{ marginBottom: '1.5rem', color: 'var(--sf-accent)' }}>
            HISTORIC HARDWARE ARCHIVE &amp; ENGINEERING PLATFORM
          </p>

          <h1 className="sf-hero-heading" style={{ marginBottom: '1.75rem' }}>
            <SplitText text="THE TALE OF" />
            <br />
            <SplitText text="NASA'S FORGOTTEN" delay={0.12} />
            <br />
            <SplitText text="LEGACY." delay={0.24} />
          </h1>

          <BlurText
            text="Experience the cinematic documentary of historic NASA equipment left on the Moon and Mars, or launch SPACEFORGE LAB to explore orbital systems."
            delay={0.32}
            style={{
              fontFamily: 'var(--sf-font-body)',
              fontSize: 'var(--sf-text-body)',
              lineHeight: 1.6,
              color: 'var(--sf-text-secondary)',
              maxWidth: '560px',
              margin: '0 0 2.5rem 0',
            }}
          />

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '1rem',
              alignItems: 'center',
            }}
          >
            <button
              type="button"
              className="sf-btn sf-btn-primary"
              onClick={onExploreStory}
            >
              Explore the Story
            </button>

            <button
              type="button"
              className="sf-btn sf-btn-accent"
              onClick={onExploreSpaceforge}
            >
              Explore the Desktop
            </button>
          </div>
        </div>
      </main>

      {/* Minimal Footer */}
      <footer
        style={{
          position: 'relative',
          zIndex: 10,
          width: '100%',
          maxWidth: 'var(--sf-max-width)',
          margin: '0 auto',
          padding: '1.25rem var(--sf-gutter)',
          borderTop: '1px solid var(--sf-border)',
          display: 'flex',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
        }}
      >
        <span className="sf-label-mono">TWO EXPERIENCES // ONE PLATFORM</span>
        <span className="sf-label-mono">MOON &amp; MARS ARCHIVE</span>
      </footer>
    </div>
  );
}
