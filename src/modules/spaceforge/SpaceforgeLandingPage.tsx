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
    description: '3D spacecraft anatomy and component learning.',
    route: '/spaceforge/explore',
    image: '/textures/moon-hd.jpg',
    cta: 'Open Explore',
  },
  {
    id: 'playground',
    index: '02',
    title: 'ENGINEERING PLAYGROUND',
    description: 'Interactive engineering experiments and design.',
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
  const [isPhoneFlipped, setIsPhoneFlipped] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const rawApkUrl = import.meta.env.VITE_ANDROID_APK_URL as string | undefined;
  const apkUrl = rawApkUrl && rawApkUrl.trim().length > 0 ? rawApkUrl.trim() : null;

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

  const handleDownloadApkAction = () => {
    if (apkUrl) {
      window.open(apkUrl, '_blank', 'noopener,noreferrer');
    } else {
      setIsPhoneFlipped(true);
    }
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
            padding: '1.05rem var(--sf-gutter)',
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

      {/* SECTION 01 — CINEMATIC PRODUCT HERO */}
      <section
        aria-label="Hero"
        style={{
          position: 'relative',
          zIndex: 10,
          minHeight: 'calc(100vh - 68px)',
          width: '100%',
          maxWidth: 'var(--sf-max-width)',
          margin: '0 auto',
          padding: 'clamp(2.5rem, 6vh, 5rem) var(--sf-gutter)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 380px), 1fr))',
          gap: 'clamp(2.5rem, 5vw, 4rem)',
          alignItems: 'center',
        }}
      >
        {/* LEFT SIDE: Typography & CTAs */}
        <div style={{ maxWidth: '580px' }}>
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: heroEase }}
            style={{
              fontFamily: 'var(--sf-font-mono)',
              fontSize: '0.75rem',
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: '#60A5FA',
              margin: '0 0 1.25rem 0',
            }}
          >
            SPACEFORGE — AEROSPACE ENGINEERING LAB
          </motion.p>

          <motion.h1
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08, ease: heroEase }}
            style={{
              fontFamily: 'var(--sf-font-display, var(--sf-font-body))',
              fontSize: 'clamp(2.4rem, 4.6vw, 4rem)',
              fontWeight: 700,
              lineHeight: 1.06,
              letterSpacing: '-0.025em',
              color: '#F8FAFC',
              margin: '0 0 1.4rem 0',
              textTransform: 'uppercase',
            }}
          >
            EXPLORE SPACE.
            <br />
            ENGINEER THE FUTURE.
          </motion.h1>

          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: heroEase }}
            style={{
              fontFamily: 'var(--sf-font-body)',
              fontSize: 'clamp(1rem, 1.2vw, 1.125rem)',
              lineHeight: 1.65,
              color: '#CBD5E1',
              maxWidth: '500px',
              margin: '0 0 2.25rem 0',
            }}
          >
            Explore real spacecraft in 3D, understand their engineering systems, run experiments and
            experience immersive Mars missions.
          </motion.p>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.3, ease: heroEase }}
            style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', alignItems: 'center' }}
          >
            <motion.button
              type="button"
              onClick={() => navigateToSpaceforgeSubroute('/spaceforge/explore')}
              style={{
                padding: '0.85rem 1.5rem',
                fontSize: '0.8125rem',
                fontFamily: 'var(--sf-font-mono)',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                fontWeight: 600,
                borderRadius: '2px',
                border: '1px solid #3B82F6',
                backgroundColor: '#2563EB',
                color: '#F8FAFC',
                cursor: 'pointer',
              }}
              whileHover={prefersReducedMotion ? undefined : { scale: 1.02 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
            >
              Explore Hardware
            </motion.button>

            <motion.button
              type="button"
              onClick={onOpenDesktop}
              style={{
                padding: '0.85rem 1.5rem',
                fontSize: '0.8125rem',
                fontFamily: 'var(--sf-font-mono)',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                fontWeight: 500,
                borderRadius: '2px',
                border: '1px solid rgba(255, 255, 255, 0.24)',
                background: 'rgba(15, 23, 42, 0.6)',
                color: '#F8FAFC',
                cursor: 'pointer',
              }}
              whileHover={prefersReducedMotion ? undefined : { scale: 1.02, borderColor: 'rgba(96,165,250,0.6)' }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
            >
              Open Engineering Lab
            </motion.button>

            <motion.button
              type="button"
              onClick={handleDownloadApkAction}
              style={{
                padding: '0.85rem 1.35rem',
                fontSize: '0.8125rem',
                fontFamily: 'var(--sf-font-mono)',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                fontWeight: 500,
                borderRadius: '2px',
                border: '1px solid rgba(148, 163, 184, 0.28)',
                background: 'transparent',
                color: '#CBD5E1',
                cursor: 'pointer',
              }}
              whileHover={prefersReducedMotion ? undefined : { scale: 1.02, color: '#F8FAFC' }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
            >
              Download APK
            </motion.button>
          </motion.div>
        </div>

        {/* RIGHT SIDE: Prominent 3D Smartphone Showcase in front of Solar System */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          animate={
            prefersReducedMotion
              ? { opacity: 1, y: 0 }
              : {
                  opacity: 1,
                  y: [0, -8, 0],
                }
          }
          transition={
            prefersReducedMotion
              ? { duration: 0.6 }
              : {
                  opacity: { duration: 0.7, delay: 0.2 },
                  y: { duration: 5.5, repeat: Infinity, ease: 'easeInOut' },
                }
          }
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            role="button"
            tabIndex={0}
            aria-label={isPhoneFlipped ? 'Flip phone to front screen' : 'Flip phone to scan QR code'}
            aria-pressed={isPhoneFlipped}
            onClick={() => setIsPhoneFlipped((prev) => !prev)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setIsPhoneFlipped((prev) => !prev);
              }
            }}
            style={{
              width: '270px',
              height: '530px',
              perspective: '1200px',
              cursor: 'pointer',
            }}
          >
            <div
              style={{
                width: '100%',
                height: '100%',
                position: 'relative',
                transformStyle: 'preserve-3d',
                transition: 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)',
                transform: isPhoneFlipped ? 'rotateY(180deg)' : 'rotateY(-10deg) rotateX(4deg)',
              }}
            >
              {/* FRONT SIDE — Actual SPACEFORGE Mobile Home Screen */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  backfaceVisibility: 'hidden',
                  borderRadius: '36px',
                  border: '3px solid #334155',
                  background: 'linear-gradient(165deg, #0B1120 0%, #020408 100%)',
                  padding: '14px',
                  display: 'flex',
                  flexDirection: 'column',
                  boxShadow:
                    '0 30px 70px rgba(0, 0, 0, 0.75), inset 0 0 0 1px rgba(255, 255, 255, 0.08)',
                }}
              >
                {/* Camera Cutout */}
                <div
                  aria-hidden="true"
                  style={{
                    width: '68px',
                    height: '18px',
                    borderRadius: '999px',
                    backgroundColor: '#020408',
                    border: '1px solid rgba(255,255,255,0.08)',
                    margin: '2px auto 14px auto',
                  }}
                />

                {/* Mobile App Screen Content */}
                <div
                  style={{
                    flex: 1,
                    borderRadius: '22px',
                    backgroundColor: '#050914',
                    border: '1px solid rgba(255, 255, 255, 0.06)',
                    padding: '1.1rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: '1rem',
                      }}
                    >
                      <span
                        style={{
                          fontFamily: 'var(--sf-font-mono)',
                          fontSize: '0.68rem',
                          letterSpacing: '0.14em',
                          color: '#60A5FA',
                          fontWeight: 600,
                        }}
                      >
                        SPACEFORGE
                      </span>
                      <span
                        style={{
                          fontFamily: 'var(--sf-font-mono)',
                          fontSize: '0.6rem',
                          color: '#64748B',
                        }}
                      >
                        MOBILE
                      </span>
                    </div>

                    <div
                      style={{
                        fontSize: '1.05rem',
                        fontWeight: 700,
                        color: '#F8FAFC',
                        marginBottom: '0.35rem',
                      }}
                    >
                      Mission Control
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#94A3B8', marginBottom: '1.1rem' }}>
                      Select a module to launch
                    </div>

                    <div style={{ display: 'grid', gap: '0.65rem' }}>
                      {[
                        { label: 'Explore Hardware', sub: '3D Spacecraft Anatomy' },
                        { label: 'Engineering Playground', sub: 'Energy, Orbit & Design' },
                        { label: 'Mission Lab', sub: 'Mars Rover Simulation' },
                      ].map((item) => (
                        <div
                          key={item.label}
                          style={{
                            padding: '0.75rem',
                            borderRadius: '8px',
                            backgroundColor: 'rgba(15, 23, 42, 0.75)',
                            border: '1px solid rgba(59, 130, 246, 0.22)',
                          }}
                        >
                          <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#F8FAFC' }}>
                            {item.label}
                          </div>
                          <div style={{ fontSize: '0.68rem', color: '#94A3B8', marginTop: '2px' }}>
                            {item.sub}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div
                    style={{
                      textAlign: 'center',
                      fontFamily: 'var(--sf-font-mono)',
                      fontSize: '0.65rem',
                      letterSpacing: '0.1em',
                      color: '#60A5FA',
                      paddingTop: '0.65rem',
                      borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                    }}
                  >
                    TAP PHONE TO FLIP FOR QR ↻
                  </div>
                </div>
              </div>

              {/* BACK SIDE — Dynamic QR / APK Release State */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  backfaceVisibility: 'hidden',
                  transform: 'rotateY(180deg)',
                  borderRadius: '36px',
                  border: '3px solid #3B82F6',
                  background: 'linear-gradient(165deg, #0B1222 0%, #03060C 100%)',
                  padding: '1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  textAlign: 'center',
                  boxShadow: '0 30px 70px rgba(0, 0, 0, 0.8)',
                }}
              >
                <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span
                    style={{
                      fontFamily: 'var(--sf-font-mono)',
                      fontSize: '0.68rem',
                      letterSpacing: '0.14em',
                      color: '#60A5FA',
                    }}
                  >
                    SPACEFORGE MOBILE
                  </span>
                  <span
                    style={{
                      fontFamily: 'var(--sf-font-mono)',
                      fontSize: '0.65rem',
                      color: '#94A3B8',
                      border: '1px solid rgba(255,255,255,0.16)',
                      padding: '0.2rem 0.45rem',
                      borderRadius: '2px',
                    }}
                  >
                    FLIP BACK ✕
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem' }}>
                  <div
                    style={{
                      fontFamily: 'var(--sf-font-mono)',
                      fontSize: '0.72rem',
                      letterSpacing: '0.12em',
                      color: '#F8FAFC',
                    }}
                  >
                    SCAN TO GET SPACEFORGE MOBILE
                  </div>

                  {apkUrl ? (
                    <>
                      <div
                        style={{
                          padding: '10px',
                          backgroundColor: '#FFFFFF',
                          borderRadius: '8px',
                        }}
                      >
                        <img
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(apkUrl)}`}
                          alt="QR code to download SPACEFORGE Mobile APK"
                          width={160}
                          height={160}
                          style={{ display: 'block' }}
                        />
                      </div>
                      <a
                        href={apkUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        style={{
                          display: 'inline-block',
                          padding: '0.65rem 1.25rem',
                          backgroundColor: '#2563EB',
                          color: '#F8FAFC',
                          fontFamily: 'var(--sf-font-mono)',
                          fontSize: '0.72rem',
                          letterSpacing: '0.1em',
                          textDecoration: 'none',
                          borderRadius: '2px',
                          fontWeight: 600,
                        }}
                      >
                        DOWNLOAD APK
                      </a>
                    </>
                  ) : (
                    <div
                      style={{
                        padding: '1.5rem 1rem',
                        borderRadius: '8px',
                        border: '1px solid rgba(96, 165, 250, 0.3)',
                        backgroundColor: 'rgba(15, 23, 42, 0.7)',
                      }}
                    >
                      <div
                        style={{
                          fontFamily: 'var(--sf-font-mono)',
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          color: '#60A5FA',
                          marginBottom: '0.5rem',
                        }}
                      >
                        APK RELEASE COMING SOON
                      </div>
                      <p style={{ margin: 0, fontSize: '0.78rem', color: '#94A3B8', lineHeight: 1.5 }}>
                        Public Android APK URL is not configured yet. Use Open Engineering Lab on
                        desktop.
                      </p>
                    </div>
                  )}
                </div>

                <div
                  style={{
                    fontFamily: 'var(--sf-font-mono)',
                    fontSize: '0.65rem',
                    color: '#64748B',
                  }}
                >
                  TAP TO RETURN TO PREVIEW
                </div>
              </div>
            </div>
          </div>
        </motion.div>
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
          backgroundColor: 'rgba(4, 7, 14, 0.9)',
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
                  animate={{ rotateY, scale }}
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
                      <p style={{ fontSize: '0.95rem', lineHeight: 1.6, color: '#94A3B8', margin: 0 }}>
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
