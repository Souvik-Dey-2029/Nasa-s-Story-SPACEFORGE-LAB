import React, { useRef, useState } from 'react';

interface TiltedCardProps {
  children: React.ReactNode;
  maxTilt?: number;
  glareOpacity?: number;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
}

/**
 * React Bits-style TiltedCard with 3D perspective tilt and pointer-tracking glare.
 */
export const TiltedCard: React.FC<TiltedCardProps> = ({
  children,
  maxTilt = 8,
  glareOpacity = 0.14,
  className = '',
  style,
  onClick,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState('perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)');
  const [glarePos, setGlarePos] = useState({ x: 50, y: 50, active: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const rotateX = (0.5 - ny) * maxTilt * 2;
    const rotateY = (nx - 0.5) * maxTilt * 2;
    setTransform(`perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.015,1.015,1.015)`);
    setGlarePos({ x: nx * 100, y: ny * 100, active: true });
  };

  const handleMouseLeave = () => {
    setTransform('perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)');
    setGlarePos((prev) => ({ ...prev, active: false }));
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      className={className}
      style={{
        position: 'relative',
        transform,
        transition: glarePos.active
          ? 'transform 0.08s ease-out'
          : 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
        transformStyle: 'preserve-3d',
        willChange: 'transform',
        ...style,
      }}
    >
      {children}
      <div
        aria-hidden="true"
        style={{
          pointerEvents: 'none',
          position: 'absolute',
          inset: 0,
          borderRadius: 'inherit',
          opacity: glarePos.active ? 1 : 0,
          transition: 'opacity 0.25s ease',
          background: `radial-gradient(circle at ${glarePos.x}% ${glarePos.y}%, rgba(185, 220, 255, ${glareOpacity}), transparent 62%)`,
        }}
      />
    </div>
  );
};
