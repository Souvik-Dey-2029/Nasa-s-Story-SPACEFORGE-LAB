import React, { useState } from 'react';

export interface CarouselItem {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface CircularCarouselProps {
  items: CarouselItem[];
}

/**
 * React Bits-style CircularCarousel with orbital perspective stepping.
 */
export const CircularCarousel: React.FC<CircularCarouselProps> = ({ items }) => {
  const [activeIndex, setActiveIndex] = useState(0);

  if (items.length === 0) return null;

  const prev = () => setActiveIndex((i) => (i - 1 + items.length) % items.length);
  const next = () => setActiveIndex((i) => (i + 1) % items.length);

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          gap: '1rem',
          alignItems: 'stretch',
        }}
      >
        {[-1, 0, 1].map((offset) => {
          const idx = (activeIndex + offset + items.length) % items.length;
          const item = items[idx];
          const isCenter = offset === 0;

          return (
            <div
              key={`${item.id}-${offset}`}
              onClick={() => (isCenter ? item.onAction?.() : setActiveIndex(idx))}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  if (isCenter) item.onAction?.();
                  else setActiveIndex(idx);
                }
              }}
              style={{
                cursor: 'pointer',
                padding: '1.15rem 1.25rem',
                borderRadius: '10px',
                border: isCenter
                  ? '1px solid rgba(108, 164, 217, 0.55)'
                  : '1px solid rgba(255, 255, 255, 0.08)',
                background: isCenter
                  ? 'linear-gradient(155deg, rgba(18, 32, 54, 0.92), rgba(10, 18, 30, 0.96))'
                  : 'rgba(11, 16, 26, 0.68)',
                transform: isCenter ? 'scale(1.02)' : 'scale(0.96)',
                opacity: isCenter ? 1 : 0.68,
                transition: 'all 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: '0.65rem',
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <span className="sf-mono" style={{ fontSize: '0.7rem', color: 'var(--sf-gold)', letterSpacing: '0.08em' }}>
                    {item.subtitle}
                  </span>
                  <span className="sf-badge sf-badge-blue">{item.tag}</span>
                </div>
                <div className="sf-heading" style={{ fontSize: '1.02rem', fontWeight: 600, marginBottom: '0.4rem' }}>
                  {item.title}
                </div>
                <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--sf-text-muted)', lineHeight: 1.45 }}>
                  {item.description}
                </p>
              </div>
              {isCenter && item.actionLabel && (
                <div className="sf-mono" style={{ fontSize: '0.75rem', color: '#8CC5FA', marginTop: '0.25rem' }}>
                  {item.actionLabel} →
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.85rem' }}>
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          {items.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              aria-label={`Select ${item.title}`}
              onClick={() => setActiveIndex(idx)}
              style={{
                width: idx === activeIndex ? '20px' : '7px',
                height: '7px',
                borderRadius: '999px',
                border: 'none',
                background: idx === activeIndex ? '#6CA4D9' : 'rgba(255,255,255,0.2)',
                cursor: 'pointer',
                transition: 'all 0.25s ease',
                padding: 0,
              }}
            />
          ))}
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button type="button" className="sf-btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem' }} onClick={prev}>
            ← Prev
          </button>
          <button type="button" className="sf-btn-secondary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem' }} onClick={next}>
            Next →
          </button>
        </div>
      </div>
    </div>
  );
};
