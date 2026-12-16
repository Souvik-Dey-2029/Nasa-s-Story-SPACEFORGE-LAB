import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

function createEarthTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#071423');
    grad.addColorStop(0.5, '#0C2540');
    grad.addColorStop(1, '#06111F');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 512);

    // Continents
    ctx.fillStyle = '#1E4668';
    const landmasses = [
      [210, 165, 95, 58, 0.2],
      [290, 265, 52, 76, 0.15],
      [510, 145, 118, 62, -0.1],
      [565, 255, 68, 86, 0.2],
      [735, 175, 128, 68, 0.1],
      [825, 330, 64, 42, -0.2],
      [430, 110, 42, 24, 0.3],
    ];
    landmasses.forEach(([x, y, rx, ry, rot]) => {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
      ctx.fill();
    });

    // Subtle coastline highlights
    ctx.strokeStyle = 'rgba(108, 164, 217, 0.28)';
    ctx.lineWidth = 2;
    landmasses.forEach(([x, y, rx, ry, rot]) => {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Polar ice caps
    ctx.fillStyle = 'rgba(210, 228, 244, 0.35)';
    ctx.fillRect(0, 0, 1024, 28);
    ctx.fillRect(0, 484, 1024, 28);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

function createCloudTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 512, 256);
    ctx.fillStyle = 'rgba(220, 236, 252, 0.16)';
    for (let i = 0; i < 42; i++) {
      const x = (i * 73) % 512;
      const y = 24 + ((i * 41) % 208);
      const rx = 24 + (i % 5) * 14;
      const ry = 6 + (i % 3) * 4;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0.15, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  return tex;
}

function SpaceEnvironment({
  reducedMotion,
  onHoverObject,
}: {
  reducedMotion: boolean;
  onHoverObject: (label: string | null) => void;
}) {
  const earthRef = useRef<THREE.Mesh>(null);
  const cloudsRef = useRef<THREE.Mesh>(null);
  const atmosRef = useRef<THREE.Mesh>(null);
  const moonRef = useRef<THREE.Mesh>(null);
  const marsRef = useRef<THREE.Mesh>(null);
  const sat1Ref = useRef<THREE.Mesh>(null);
  const sat2Ref = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const { camera, pointer } = useThree();

  const earthTexture = useMemo(() => createEarthTexture(), []);
  const cloudTexture = useMemo(() => createCloudTexture(), []);

  useEffect(() => {
    return () => {
      earthTexture.dispose();
      cloudTexture.dispose();
    };
  }, [earthTexture, cloudTexture]);

  const starPositions = useMemo(() => {
    const count = 2000;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 52;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 32;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 28 - 8;
    }
    return positions;
  }, []);

  useFrame(({ clock }, delta) => {
    if (reducedMotion || document.hidden) return;
    const d = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    camera.position.x += (pointer.x * 0.55 - camera.position.x) * 0.04;
    camera.position.y += (pointer.y * 0.35 - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);

    if (earthRef.current) earthRef.current.rotation.y += d * 0.055;
    if (cloudsRef.current) cloudsRef.current.rotation.y += d * 0.075;
    if (atmosRef.current) atmosRef.current.rotation.y += d * 0.03;

    if (moonRef.current) {
      moonRef.current.position.x = 2.4 + Math.cos(t * 0.18) * 3.15;
      moonRef.current.position.z = -1.5 + Math.sin(t * 0.18) * 2.25;
      moonRef.current.rotation.y += d * 0.08;
    }
    if (marsRef.current) {
      marsRef.current.rotation.y += d * 0.05;
    }
    if (sat1Ref.current) {
      sat1Ref.current.position.x = 2.4 + Math.cos(t * 0.65) * 2.15;
      sat1Ref.current.position.y = -0.15 + Math.sin(t * 0.65) * 0.75;
      sat1Ref.current.position.z = -1.5 + Math.sin(t * 0.65) * 1.45;
    }
    if (sat2Ref.current) {
      sat2Ref.current.position.x = 2.4 + Math.cos(-t * 0.42 + 1.8) * 2.55;
      sat2Ref.current.position.y = -0.15 + Math.cos(-t * 0.42 + 1.8) * 0.6;
      sat2Ref.current.position.z = -1.5 + Math.sin(-t * 0.42 + 1.8) * 1.85;
    }
    if (ring1Ref.current) ring1Ref.current.rotation.z += d * 0.025;
    if (ring2Ref.current) ring2Ref.current.rotation.z -= d * 0.018;
  });

  return (
    <>
      <ambientLight intensity={0.75} />
      <directionalLight position={[7, 5, 6]} intensity={2.2} color="#E6F0FA" />
      <pointLight position={[-6, -4, 3]} intensity={0.8} color="#6CA4D9" />

      {/* Multi-layered Starfield */}
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={starPositions.length / 3}
            array={starPositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial size={0.042} color="#C3D6E7" transparent opacity={0.78} sizeAttenuation />
      </points>

      {/* Earth System */}
      <group position={[2.4, -0.15, -1.5]}>
        <mesh
          ref={earthRef}
          onPointerOver={() => onHoverObject('EARTH // LEO ORBITAL REFERENCE')}
          onPointerOut={() => onHoverObject(null)}
        >
          <sphereGeometry args={[1.65, 64, 64]} />
          <meshStandardMaterial map={earthTexture} metalness={0.18} roughness={0.62} />
        </mesh>

        {/* Cloud Layer */}
        <mesh ref={cloudsRef}>
          <sphereGeometry args={[1.675, 48, 48]} />
          <meshStandardMaterial map={cloudTexture} transparent opacity={0.85} depthWrite={false} />
        </mesh>

        {/* Atmospheric Rim Glow */}
        <mesh ref={atmosRef}>
          <sphereGeometry args={[1.76, 48, 48]} />
          <meshBasicMaterial color="#4D94D4" transparent opacity={0.14} side={THREE.BackSide} />
        </mesh>

        {/* LEO Orbital Ring */}
        <mesh ref={ring1Ref} rotation={[Math.PI / 2.6, 0.28, 0]}>
          <torusGeometry args={[2.22, 0.01, 16, 120]} />
          <meshBasicMaterial color="#6CA4D9" transparent opacity={0.38} />
        </mesh>

        {/* GEO Orbital Ring */}
        <mesh ref={ring2Ref} rotation={[Math.PI / 2.2, -0.22, 0.3]}>
          <torusGeometry args={[2.68, 0.008, 16, 120]} />
          <meshBasicMaterial color="#D4A656" transparent opacity={0.25} />
        </mesh>
      </group>

      {/* Orbital Markers / Satellites */}
      <mesh
        ref={sat1Ref}
        onPointerOver={() => onHoverObject('SAT-01 // LEO TELEMETRY RELAY')}
        onPointerOut={() => onHoverObject(null)}
      >
        <octahedronGeometry args={[0.075, 0]} />
        <meshStandardMaterial color="#8CC5FA" emissive="#4D94D4" emissiveIntensity={0.9} />
      </mesh>

      <mesh
        ref={sat2Ref}
        onPointerOver={() => onHoverObject('SAT-02 // DEEP SPACE GATEWAY')}
        onPointerOut={() => onHoverObject(null)}
      >
        <octahedronGeometry args={[0.065, 0]} />
        <meshStandardMaterial color="#E5BA6D" emissive="#D4A656" emissiveIntensity={0.8} />
      </mesh>

      {/* Moon */}
      <mesh
        ref={moonRef}
        position={[5.5, 0.6, -1.5]}
        onPointerOver={() => onHoverObject('LUNA // APOLLO & SURVEYOR ARCHIVE')}
        onPointerOut={() => onHoverObject(null)}
      >
        <sphereGeometry args={[0.34, 32, 32]} />
        <meshStandardMaterial color="#A8B4C2" roughness={0.85} metalness={0.05} />
      </mesh>

      {/* Mars */}
      <mesh
        ref={marsRef}
        position={[-3.4, 1.35, -4.2]}
        onPointerOver={() => onHoverObject('MARS // SOJOURNER, OPPORTUNITY & INSIGHT')}
        onPointerOut={() => onHoverObject(null)}
      >
        <sphereGeometry args={[0.52, 36, 36]} />
        <meshStandardMaterial color="#B55A3C" roughness={0.78} metalness={0.08} />
      </mesh>
    </>
  );
}

export function SpaceBackgroundCanvas() {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'auto',
      }}
    >
      <Canvas
        camera={{ position: [0, 0, 7.2], fov: 46 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true }}
      >
        <SpaceEnvironment reducedMotion={reducedMotion} onHoverObject={setHoveredLabel} />
      </Canvas>

      {hoveredLabel && (
        <div
          style={{
            position: 'fixed',
            bottom: '4.25rem',
            right: '2rem',
            zIndex: 20,
            padding: '0.45rem 0.85rem',
            borderRadius: '6px',
            background: 'rgba(8, 13, 22, 0.88)',
            border: '1px solid rgba(108, 164, 217, 0.45)',
            color: '#C3D6E7',
            fontFamily: 'var(--sf-font-mono)',
            fontSize: '0.72rem',
            letterSpacing: '0.1em',
            pointerEvents: 'none',
          }}
        >
          {hoveredLabel}
        </div>
      )}
    </div>
  );
}
