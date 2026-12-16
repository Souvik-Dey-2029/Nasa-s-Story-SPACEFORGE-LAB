import { useEffect, useRef } from 'react';
import gsap from 'gsap';

interface BlurTextProps {
  text: string;
  className?: string;
  delay?: number;
  style?: React.CSSProperties;
}

export function BlurText({ text, className = '', delay = 0.15, style }: BlurTextProps) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const words = el.querySelectorAll('.rb-blur-word');
    const ctx = gsap.context(() => {
      gsap.fromTo(
        words,
        { opacity: 0, filter: 'blur(8px)', y: 10 },
        {
          opacity: 1,
          filter: 'blur(0px)',
          y: 0,
          duration: 0.55,
          stagger: 0.03,
          delay,
          ease: 'power2.out',
        }
      );
    }, el);

    return () => ctx.revert();
  }, [text, delay]);

  return (
    <p ref={ref} className={className} style={style}>
      {text.split(' ').map((word, i) => (
        <span
          key={`${word}-${i}`}
          className="rb-blur-word"
          style={{ display: 'inline-block', marginRight: '0.28em', willChange: 'transform, opacity, filter' }}
        >
          {word}
        </span>
      ))}
    </p>
  );
}
