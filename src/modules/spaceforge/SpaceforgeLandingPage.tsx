import { useState } from 'react';
import { SpaceBackgroundCanvas } from '../../components/SpaceBackgroundCanvas';

interface SpaceforgeLandingPageProps {
  onOpenDesktop: () => void;
  onBackHome: () => void;
}

export default function SpaceforgeLandingPage({
  onOpenDesktop,
  onBackHome,
}: SpaceforgeLandingPageProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [apkNoticeVisible, setApkNoticeVisible] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isFlipped) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: -ny * 10, y: nx * 12 });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  const handleToggleFlip = () => {
    setIsFlipped((prev) => !prev);
    setTilt({ x: 0, y: 0 });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleToggleFlip();
    }
  };

  const handleDownloadApk = () => {
    setApkNoticeVisible(true);
  };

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
        <button
          type="button"
          onClick={onBackHome}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--sf-text-primary)',
            fontFamily: 'var(--sf-font-mono)',
            fontSize: '0.8125rem',
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            cursor: 'pointer',
            padding: 0,
            fontWeight: 500,
          }}
        >
          SPACEFORGE LAB
        </button>

        <nav aria-label="SPACEFORGE navigation" style={{ display: 'flex', gap: '1.25rem', alignItems: 'center' }}>
          <button
            type="button"
            onClick={onBackHome}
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
          <button
            type="button"
            onClick={onOpenDesktop}
            className="sf-btn sf-btn-accent"
            style={{ minHeight: '36px', padding: '0.45rem 1rem' }}
          >
            Open Desktop
          </button>
        </nav>
      </header>

      {/* Two-Column Editorial Hero */}
      <main
        style={{
          position: 'relative',
          zIndex: 10,
          flex: 1,
          width: '100%',
          maxWidth: 'var(--sf-max-width)',
          margin: '0 auto',
          padding: 'clamp(1.5rem, 4vh, 3rem) var(--sf-gutter)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 380px), 1fr))',
          gap: 'clamp(2.5rem, 5vw, 5rem)',
          alignItems: 'center',
        }}
      >
        {/* Left Side: Typography & Actions */}
        <div>
          <p className="sf-label-mono" style={{ marginBottom: '1.25rem' }}>
            SPACEFORGE PRODUCT PLATFORM
          </p>

          <h1 className="sf-hero-heading" style={{ marginBottom: '1.5rem' }}>
            UNDERSTAND SPACE.
            <br />
            EXPERIMENT WITH
            <br />
            ENGINEERING.
          </h1>

          <p
            style={{
              fontFamily: 'var(--sf-font-body)',
              fontSize: 'var(--sf-text-body)',
              lineHeight: 1.65,
              color: 'var(--sf-text-secondary)',
              maxWidth: '520px',
              margin: '0 0 2.25rem 0',
            }}
          >
            SPACEFORGE LAB is a space engineering workspace for exploring orbital systems, running
            mission experiments, and saving your work across desktop and mobile.
          </p>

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
              onClick={onOpenDesktop}
            >
              EXPLORE ON DESKTOP
            </button>

            <button
              type="button"
              className="sf-btn"
              onClick={handleDownloadApk}
              aria-label="Android App Coming Soon"
            >
              ANDROID APP COMING SOON
            </button>
          </div>

          {apkNoticeVisible && (
            <div
              role="status"
              aria-live="polite"
              style={{
                marginTop: '1.25rem',
                padding: '0.875rem 1rem',
                backgroundColor: 'var(--sf-surface)',
                border: '1px solid var(--sf-border-strong)',
                borderRadius: 'var(--sf-radius)',
                maxWidth: '420px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1rem',
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--sf-font-mono)',
                  fontSize: '0.8125rem',
                  color: 'var(--sf-accent)',
                }}
              >
                Android APK will be available soon.
              </span>
              <button
                type="button"
                onClick={() => setApkNoticeVisible(false)}
                aria-label="Dismiss notification"
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--sf-text-muted)',
                  cursor: 'pointer',
                  fontFamily: 'var(--sf-font-mono)',
                  fontSize: '0.75rem',
                }}
              >
                CLOSE
              </button>
            </div>
          )}
        </div>

        {/* Right Side: 3D Smartphone Showcase with QR Flip */}
        <div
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
            aria-label={isFlipped ? 'Flip phone to front screen' : 'Flip phone to view QR code'}
            aria-pressed={isFlipped}
            onClick={handleToggleFlip}
            onKeyDown={handleKeyDown}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{
              width: 'min(300px, 82vw)',
              height: 'min(600px, 164vw)',
              perspective: '1200px',
              cursor: 'pointer',
              outline: 'none',
            }}
          >
            <div
              style={{
                width: '100%',
                height: '100%',
                position: 'relative',
                transformStyle: 'preserve-3d',
                transition: 'transform 650ms cubic-bezier(0.22, 1, 0.36, 1)',
                transform: isFlipped
                  ? 'rotateY(180deg)'
                  : `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
              }}
            >
              {/* FRONT FACE: Mobile App Preview */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  borderRadius: '34px',
                  backgroundColor: '#090C10',
                  border: '2px solid #2C3542',
                  boxShadow: '0 28px 60px rgba(0, 0, 0, 0.75), inset 0 0 0 1px rgba(255,255,255,0.04)',
                  padding: '14px',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                {/* Speaker / Camera Notch */}
                <div
                  style={{
                    width: '84px',
                    height: '18px',
                    backgroundColor: '#020408',
                    borderRadius: '10px',
                    margin: '2px auto 12px auto',
                    border: '1px solid #1C222B',
                  }}
                />

                {/* App Screen */}
                <div
                  style={{
                    flex: 1,
                    backgroundColor: '#020408',
                    borderRadius: '22px',
                    border: '1px solid #1E2530',
                    padding: '16px 14px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    overflow: 'hidden',
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontFamily: 'var(--sf-font-mono)',
                        fontSize: '10px',
                        letterSpacing: '0.14em',
                        color: 'var(--sf-accent)',
                        marginBottom: '6px',
                      }}
                    >
                      SPACEFORGE MOBILE
                    </div>
                    <div
                      style={{
                        fontFamily: 'var(--sf-font-display)',
                        fontSize: '20px',
                        fontWeight: 700,
                        letterSpacing: '-0.02em',
                        color: 'var(--sf-text-primary)',
                        lineHeight: 1.1,
                        marginBottom: '14px',
                      }}
                    >
                      ORBITAL
                      <br />
                      WORKSPACE
                    </div>

                    {/* Real App Actions Preview */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {[
                        { title: 'Explore Systems', sub: 'Orbital & mission tools' },
                        { title: 'Saved Work', sub: 'Experiments & notes' },
                        { title: 'Quick Reference', sub: 'Hardware & parameters' },
                      ].map((item) => (
                        <div
                          key={item.title}
                          style={{
                            padding: '10px 12px',
                            backgroundColor: '#131720',
                            border: '1px solid #252D38',
                            borderRadius: '2px',
                          }}
                        >
                          <div
                            style={{
                              fontFamily: 'var(--sf-font-display)',
                              fontSize: '13px',
                              fontWeight: 600,
                              color: 'var(--sf-text-primary)',
                            }}
                          >
                            {item.title}
                          </div>
                          <div
                            style={{
                              fontFamily: 'var(--sf-font-mono)',
                              fontSize: '10px',
                              color: 'var(--sf-text-muted)',
                              marginTop: '2px',
                            }}
                          >
                            {item.sub}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Bottom Tab Bar Preview */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(4, 1fr)',
                      borderTop: '1px solid #252D38',
                      paddingTop: '10px',
                      textAlign: 'center',
                      fontFamily: 'var(--sf-font-mono)',
                      fontSize: '9px',
                      letterSpacing: '0.08em',
                      color: 'var(--sf-text-muted)',
                    }}
                  >
                    <span style={{ color: 'var(--sf-accent)' }}>HOME</span>
                    <span>EXPLORE</span>
                    <span>WORK</span>
                    <span>SETTINGS</span>
                  </div>
                </div>
              </div>

              {/* BACK FACE: QR Placeholder */}
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  transform: 'rotateY(180deg)',
                  borderRadius: '34px',
                  backgroundColor: '#090C10',
                  border: '2px solid #2C3542',
                  boxShadow: '0 28px 60px rgba(0, 0, 0, 0.75)',
                  padding: '28px 22px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  gap: '1.25rem',
                }}
              >
                <span className="sf-label-mono">ANDROID PACKAGE</span>

                {/* Generic Placeholder QR Pattern */}
                <div
                  aria-label="Placeholder QR code"
                  style={{
                    width: '164px',
                    height: '164px',
                    padding: '12px',
                    backgroundColor: '#F4F5F7',
                    borderRadius: '4px',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <svg viewBox="0 0 100 100" width="140" height="140" aria-hidden="true">
                    <rect x="4" y="4" width="26" height="26" fill="#020408" />
                    <rect x="9" y="9" width="16" height="16" fill="#F4F5F7" />
                    <rect x="13" y="13" width="8" height="8" fill="#020408" />

                    <rect x="70" y="4" width="26" height="26" fill="#020408" />
                    <rect x="75" y="9" width="16" height="16" fill="#F4F5F7" />
                    <rect x="79" y="13" width="8" height="8" fill="#020408" />

                    <rect x="4" y="70" width="26" height="26" fill="#020408" />
                    <rect x="9" y="75" width="16" height="16" fill="#F4F5F7" />
                    <rect x="13" y="79" width="8" height="8" fill="#020408" />

                    <rect x="38" y="10" width="8" height="8" fill="#020408" />
                    <rect x="52" y="10" width="8" height="8" fill="#020408" />
                    <rect x="38" y="24" width="14" height="8" fill="#020408" />
                    <rect x="10" y="40" width="12" height="8" fill="#020408" />
                    <rect x="30" y="40" width="18" height="10" fill="#020408" />
                    <rect x="56" y="38" width="12" height="12" fill="#020408" />
                    <rect x="76" y="40" width="16" height="8" fill="#020408" />
                    <rect x="40" y="58" width="14" height="8" fill="#020408" />
                    <rect x="64" y="60" width="12" height="12" fill="#020408" />
                    <rect x="82" y="62" width="10" height="10" fill="#020408" />
                    <rect x="40" y="76" width="10" height="14" fill="#020408" />
                    <rect x="58" y="80" width="18" height="10" fill="#020408" />
                    <rect x="82" y="82" width="10" height="10" fill="#020408" />
                  </svg>
                </div>

                <div
                  style={{
                    fontFamily: 'var(--sf-font-mono)',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    letterSpacing: '0.12em',
                    color: 'var(--sf-accent)',
                  }}
                >
                  APP LINK COMING SOON
                </div>

                <span
                  style={{
                    fontFamily: 'var(--sf-font-body)',
                    fontSize: '0.8125rem',
                    color: 'var(--sf-text-secondary)',
                    maxWidth: '200px',
                  }}
                >
                  Tap to flip back to app preview
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleToggleFlip}
            style={{
              marginTop: '1.25rem',
              background: 'none',
              border: 'none',
              color: 'var(--sf-text-secondary)',
              fontFamily: 'var(--sf-font-mono)',
              fontSize: '0.75rem',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              cursor: 'pointer',
              padding: '0.5rem',
            }}
          >
            {isFlipped ? '← Tap to flip back' : 'Tap to view QR →'}
          </button>
        </div>
      </main>
    </div>
  );
}
