import { lazy, Suspense, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const SpaceforgeSolarSystemBackground = lazy(
  () => import('./components/SpaceforgeSolarSystemBackground')
);

interface SpaceforgeLandingPageProps {
  onOpenDesktop: () => void;
  onBackHome: () => void;
}

interface DestinationCard {
  id: string;
  index: string;
  title: string;
  description: string;
  route: string;
  image: string;
  cta: string;
}

const DESTINATIONS: DestinationCard[] = [
  {
    id: 'explore',
    index: '01',
    title: 'EXPLORE',
    description: 'Interactive 3D spacecraft and component learning.',
    route: '/spaceforge/explore',
    image: '/textures/moon-hd.jpg',
    cta: 'Open Explore',
  },
  {
    id: 'playground',
    index: '02',
    title: 'ENGINEERING PLAYGROUND',
    description: 'Energy, Rescue, Orbit, Design and Saved Work.',
    route: '/spaceforge/playground',
    image: '/textures/earth.jpg',
    cta: 'Open Playground',
  },
  {
    id: 'mission-lab',
    index: '03',
    title: 'MISSION LAB',
    description: 'Immersive Mars rover gameplay.',
    route: '/spaceforge/mission-lab',
    image: '/textures/meridiani_victoria_ortho_full.jpg',
    cta: 'Enter Mission Lab',
  },
];

function navigateToSpaceforgeSubroute(path: string) {
  window.history.pushState(null, '', path);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

export default function SpaceforgeLandingPage({
  onOpenDesktop,
}: SpaceforgeLandingPageProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(1);
  const touchStartX = useRef<number | null>(null);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(diff) > 40) {
      if (diff < 0) {
        setActiveIndex((prev) => Math.min(DESTINATIONS.length - 1, prev + 1));
      } else {
        setActiveIndex((prev) => Math.max(0, prev - 1));
      }
    }
    touchStartX.current = null;
  };

  const heroEase = [0.22, 1, 0.36, 1] as const;

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#020408',
        color: 'var(--sf-text-primary)',
        position: 'relative',
        overflowX: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Suspense
        fallback={
          <div
            aria-hidden="true"
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 0,
              background: 'radial-gradient(ellipse at 70% 40%, #071020 0%, #020408 70%)',
            }}
          />
        }
      >
        <SpaceforgeSolarSystemBackground />
      </Suspense>

      {/* Minimal Aerospace Header */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 20,
          width: '100%',
          backdropFilter: 'blur(12px)',
          backgroundColor: 'rgba(2, 4, 8, 0.72)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
        }}
      >
        <div
          style={{
            maxWidth: 'var(--sf-max-width)',
            margin: '0 auto',
            padding: '1.1rem var(--sf-gutter)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <button
            type="button"
            onClick={scrollToTop}
            aria-label="SPACEFORGE LAB Home"
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--sf-text-primary)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.65rem',
              cursor: 'pointer',
              padding: 0,
            }}
          >
            <span
              aria-hidden="true"
              style={{
                width: '28px',
                height: '28px',
                borderRadius: '3px',
                border: '1px solid rgba(96, 165, 250, 0.45)',
                background: 'rgba(59, 130, 246, 0.12)',
                color: '#60A5FA',
                display: 'grid',
                placeItems: 'center',
                fontFamily: 'var(--sf-font-mono)',
                fontSize: '0.7rem',
                fontWeight: 600,
                letterSpacing: '0.06em',
              }}
            >
              SF
            </span>
            <span
              style={{
                fontFamily: 'var(--sf-font-mono)',
                fontSize: '0.8125rem',
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                fontWeight: 600,
              }}
            >
              SPACEFORGE LAB
            </span>
          </button>

          <nav aria-label="SPACEFORGE navigation" style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
            <button
              type="button"
              onClick={scrollToTop}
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
              Home
            </button>
            <motion.button
              type="button"
              onClick={onOpenDesktop}
              className="sf-btn sf-btn-accent"
              style={{ minHeight: '36px', padding: '0.45rem 1.05rem', borderRadius: '2px' }}
              whileHover={prefersReducedMotion ? undefined : { scale: 1.02 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
            >
              Open Desktop
            </motion.button>
          </nav>
        </div>
      </header>

      {/* SECTION 01 — CINEMATIC HERO */}
      <section
        aria-label="Hero"
        style={{
          position: 'relative',
          zIndex: 10,
          minHeight: 'calc(100vh - 68px)',
          width: '100%',
          maxWidth: 'var(--sf-max-width)',
          margin: '0 auto',
          padding: 'clamp(3rem, 8vh, 6rem) var(--sf-gutter)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))',
          gap: '3rem',
          alignItems: 'center',
        }}
      >
        <div style={{ maxWidth: '600px' }}>
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: heroEase }}
            style={{
              fontFamily: 'var(--sf-font-mono)',
              fontSize: '0.75rem',
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: '#60A5FA',
              margin: '0 0 1.25rem 0',
            }}
          >
            SPACEFORGE — Aerospace Engineering Lab
          </motion.p>

          <motion.h1
            initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: heroEase }}
            style={{
              fontFamily: 'var(--sf-font-display, var(--sf-font-body))',
              fontSize: 'clamp(2.5rem, 5.2vw, 4.4rem)',
              fontWeight: 700,
              lineHeight: 1.04,
              letterSpacing: '-0.025em',
              color: '#F8FAFC',
              margin: '0 0 1.5rem 0',
              textTransform: 'uppercase',
            }}
          >
            UNDERSTAND SPACE.
            <br />
            EXPERIMENT WITH ENGINEERING.
          </motion.h1>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.22, ease: heroEase }}
            style={{
              fontFamily: 'var(--sf-font-body)',
              fontSize: 'clamp(1rem, 1.25vw, 1.125rem)',
              lineHeight: 1.65,
              color: '#CBD5E1',
              maxWidth: '500px',
              margin: '0 0 2.5rem 0',
            }}
          >
            Explore real spacecraft, understand their engineering systems and experiment with mission
            decisions through interactive 3D learning and simulation.
          </motion.p>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.34, ease: heroEase }}
            style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center' }}
          >
            <motion.button
              type="button"
              className="sf-btn sf-btn-primary"
              onClick={() => navigateToSpaceforgeSubroute('/spaceforge/explore')}
              style={{
                padding: '0.85rem 1.65rem',
                fontSize: '0.8125rem',
                letterSpacing: '0.12em',
                borderRadius: '2px',
              }}
              whileHover={prefersReducedMotion ? undefined : { scale: 1.02 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
            >
              Explore Hardware
            </motion.button>

            <motion.button
              type="button"
              className="sf-btn"
              onClick={onOpenDesktop}
              style={{
                padding: '0.85rem 1.65rem',
                fontSize: '0.8125rem',
                letterSpacing: '0.12em',
                borderRadius: '2px',
                border: '1px solid rgba(255, 255, 255, 0.22)',
                background: 'rgba(15, 23, 42, 0.55)',
                color: '#F8FAFC',
              }}
              whileHover={prefersReducedMotion ? undefined : { scale: 1.02, borderColor: 'rgba(96,165,250,0.6)' }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
            >
              Open Engineering Lab
            </motion.button>
          </motion.div>
        </div>

        {/* Right Side intentionally open for the Earth–Moon–Mars Solar System */}
        <div aria-hidden="true" style={{ minHeight: '260px' }} />
      </section>

      {/* SECTION 02 — PRODUCT EXPERIENCE (3D HORIZONTAL CAROUSEL) */}
      <motion.section
        aria-label="Product Experience"
        initial={prefersReducedMotion ? false : { opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7, ease: heroEase }}
        style={{
          position: 'relative',
          zIndex: 10,
          backgroundColor: 'rgba(4, 7, 14, 0.88)',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          backdropFilter: 'blur(12px)',
          padding: 'clamp(4.5rem, 10vh, 7.5rem) var(--sf-gutter)',
        }}
      >
        <div style={{ maxWidth: 'var(--sf-max-width)', margin: '0 auto' }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              gap: '1.5rem',
              marginBottom: '3rem',
            }}
          >
            <div>
              <p
                style={{
                  fontFamily: 'var(--sf-font-mono)',
                  fontSize: '0.75rem',
                  letterSpacing: '0.2em',
                  color: '#60A5FA',
                  textTransform: 'uppercase',
                  margin: '0 0 0.75rem 0',
                }}
              >
                PRODUCT EXPERIENCE
              </p>
              <h2
                style={{
                  fontSize: 'clamp(1.75rem, 3.2vw, 2.75rem)',
                  fontWeight: 700,
                  letterSpacing: '-0.02em',
                  color: '#F8FAFC',
                  margin: 0,
                }}
              >
                SELECT YOUR DESTINATION
              </h2>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <button
                type="button"
                aria-label="Previous destination"
                onClick={() => setActiveIndex((prev) => Math.max(0, prev - 1))}
                disabled={activeIndex === 0}
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '2px',
                  border: '1px solid rgba(255, 255, 255, 0.16)',
                  background: 'rgba(15, 23, 42, 0.6)',
                  color: activeIndex === 0 ? '#475569' : '#F8FAFC',
                  cursor: activeIndex === 0 ? 'default' : 'pointer',
                  fontFamily: 'var(--sf-font-mono)',
                }}
              >
                ←
              </button>
              <button
                type="button"
                aria-label="Next destination"
                onClick={() => setActiveIndex((prev) => Math.min(DESTINATIONS.length - 1, prev + 1))}
                disabled={activeIndex === DESTINATIONS.length - 1}
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '2px',
                  border: '1px solid rgba(255, 255, 255, 0.16)',
                  background: 'rgba(15, 23, 42, 0.6)',
                  color: activeIndex === DESTINATIONS.length - 1 ? '#475569' : '#F8FAFC',
                  cursor: activeIndex === DESTINATIONS.length - 1 ? 'default' : 'pointer',
                  fontFamily: 'var(--sf-font-mono)',
                }}
              >
                →
              </button>
            </div>
          </div>

          {/* 3D Horizontal Carousel */}
          <div
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            style={{
              perspective: '1200px',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))',
              gap: '1.5rem',
              alignItems: 'stretch',
            }}
          >
            {DESTINATIONS.map((card, idx) => {
              const offset = idx - activeIndex;
              const isActive = idx === activeIndex;
              const rotateY = prefersReducedMotion ? 0 : offset * -5;
              const scale = prefersReducedMotion ? 1 : isActive ? 1.02 : 0.97;

              return (
                <motion.article
                  key={card.id}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onFocus={() => setActiveIndex(idx)}
                  animate={{
                    rotateY,
                    scale,
                  }}
                  whileHover={prefersReducedMotion ? undefined : { y: -6 }}
                  transition={{ duration: 0.35, ease: heroEase }}
                  style={{
                    transformStyle: 'preserve-3d',
                    borderRadius: '4px',
                    overflow: 'hidden',
                    border: isActive
                      ? '1px solid rgba(96, 165, 250, 0.55)'
                      : '1px solid rgba(255, 255, 255, 0.1)',
                    backgroundColor: '#070B14',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    boxShadow: isActive
                      ? '0 24px 60px rgba(0, 0, 0, 0.65)'
                      : '0 10px 30px rgba(0, 0, 0, 0.4)',
                  }}
                >
                  <div
                    style={{
                      height: '200px',
                      backgroundImage: `linear-gradient(180deg, rgba(2,4,8,0.1) 0%, rgba(7,11,20,0.92) 100%), url(${card.image})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      padding: '1.25rem',
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span
                      style={{
                        fontFamily: 'var(--sf-font-mono)',
                        fontSize: '0.75rem',
                        letterSpacing: '0.16em',
                        color: '#60A5FA',
                        backgroundColor: 'rgba(2, 4, 8, 0.72)',
                        padding: '0.3rem 0.6rem',
                        border: '1px solid rgba(96, 165, 250, 0.3)',
                        borderRadius: '2px',
                      }}
                    >
                      {card.index}
                    </span>
                  </div>

                  <div
                    style={{
                      padding: '1.75rem',
                      display: 'flex',
                      flexDirection: 'column',
                      flex: 1,
                      justifyContent: 'space-between',
                      gap: '1.5rem',
                    }}
                  >
                    <div>
                      <h3
                        style={{
                          fontSize: '1.25rem',
                          fontWeight: 700,
                          letterSpacing: '0.02em',
                          color: '#F8FAFC',
                          margin: '0 0 0.65rem 0',
                        }}
                      >
                        {card.title}
                      </h3>
                      <p
                        style={{
                          fontSize: '0.95rem',
                          lineHeight: 1.6,
                          color: '#94A3B8',
                          margin: 0,
                        }}
                      >
                        {card.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigateToSpaceforgeSubroute(card.route)}
                      className="sf-btn"
                      style={{
                        width: '100%',
                        borderRadius: '2px',
                        border: isActive
                          ? '1px solid #3B82F6'
                          : '1px solid rgba(255, 255, 255, 0.16)',
                        background: isActive ? '#2563EB' : 'rgba(15, 23, 42, 0.5)',
                        color: '#F8FAFC',
                        fontWeight: isActive ? 600 : 500,
                      }}
                    >
                      {card.cta} →
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* Minimal Attribution Footer */}
      <footer
        style={{
          position: 'relative',
          zIndex: 10,
          backgroundColor: '#020408',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          padding: '1.5rem var(--sf-gutter)',
        }}
      >
        <div
          style={{
            maxWidth: 'var(--sf-max-width)',
            margin: '0 auto',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            fontFamily: 'var(--sf-font-mono)',
            fontSize: '0.72rem',
            color: '#64748B',
          }}
        >
          <span>SPACEFORGE LAB — Aerospace Engineering &amp; Simulation</span>
          <span>
            Planetary imagery courtesy of NASA/JPL (Blue Marble, LRO, Mars Global Surveyor). No NASA
            endorsement implied.
          </span>
        </div>
      </footer>
    </div>
  );
}
