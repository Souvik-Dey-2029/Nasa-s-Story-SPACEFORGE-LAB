import { useRef, useEffect } from 'react';

interface BackgroundEarthProps {
  mousePos: { x: number; y: number };
  opacity?: number;
}

// BackgroundEarth renders the full-screen Earth-from-space video with parallax drift and atmospheric lighting
export default function BackgroundEarth({ mousePos, opacity = 1 }: BackgroundEarthProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  // Auto-play the background video once mounted
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
  }, []);

  // Pause video when completely hidden to conserve resources
  useEffect(() => {
    if (videoRef.current) {
      if (opacity <= 0) {
        videoRef.current.pause();
      } else {
        videoRef.current.play().catch(() => {});
      }
    }
  }, [opacity]);

  // Parallax translation offsets based on normalized mouse (-1 to 1)
  const driftX = (mousePos.x - 0.5) * -30;
  const driftY = (mousePos.y - 0.5) * -20;
  const zoomScale = 1.02;

  if (opacity <= 0) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        zIndex: 1,
        backgroundColor: '#000000',
        opacity: opacity,
        transition: 'opacity 0.4s ease-out',
        pointerEvents: 'none',
      }}
    >
      {/* Background Space Video */}
      <video
        ref={videoRef}
        src="/Space-compressNOAUDIO-YTfullHD.mp4"
        autoPlay
        loop
        muted
        playsInline
        style={{
          position: 'absolute',
          top: '-5%',
          left: '-5%',
          width: '110%',
          height: '110%',
          objectFit: 'cover',
          transform: `translate(${driftX}px, ${driftY}px) scale(${zoomScale})`,
          transition: 'transform 0.8s cubic-bezier(0.22, 1, 0.36, 1)',
          pointerEvents: 'none',
        }}
      />

      {/* Atmospheric bottom gradient fade matching original fadeColor [0, 0.043, 0.106] */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          width: '100%',
          height: '35%',
          background:
            'linear-gradient(to top, rgba(0, 11, 27, 0.95) 0%, rgba(0, 11, 27, 0.5) 50%, transparent 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Subtle cinematic vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          boxShadow: 'inset 0 0 120px rgba(0, 0, 0, 0.8)',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
}
