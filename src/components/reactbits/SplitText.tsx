import { useEffect, useRef } from 'react';
import gsap from 'gsap';

interface SplitTextProps {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
}

export function SplitText({
  text,
  className = '',
  delay = 0,
  stagger = 0.025,
  as: Tag = 'span',
}: SplitTextProps) {
  const containerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const chars = el.querySelectorAll('.rb-split-char');
    const ctx = gsap.context(() => {
      gsap.fromTo(
        chars,
        { opacity: 0, y: 24, rotateX: -35 },
        {
          opacity: 1,
          y: 0,
          rotateX: 0,
          duration: 0.65,
          stagger,
          delay,
          ease: 'power3.out',
        }
      );
    }, el);

    return () => ctx.revert();
  }, [text, delay, stagger]);

  return (
    <Tag ref={containerRef as never} className={className} style={{ display: 'inline-block' }}>
      {text.split(' ').map((word, wIdx, arr) => (
        <span
          key={`${word}-${wIdx}`}
          style={{ display: 'inline-block', whiteSpace: 'nowrap' }}
        >
          {word.split('').map((char, cIdx) => (
            <span
              key={`${char}-${cIdx}`}
              className="rb-split-char"
              style={{
                display: 'inline-block',
                willChange: 'transform, opacity',
              }}
            >
              {char}
            </span>
          ))}
          {wIdx < arr.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </Tag>
  );
}
