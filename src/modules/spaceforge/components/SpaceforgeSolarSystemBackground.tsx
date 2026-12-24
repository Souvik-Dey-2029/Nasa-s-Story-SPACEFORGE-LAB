import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import * as THREE from 'three';

function isWebGLAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

function createAtmosphereMaterial(colorHex: string, intensity: number): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uIntensity: { value: intensity },
    },
    vertexShader: `
      varying vec3 vNormal;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uIntensity;
      varying vec3 vNormal;
      void main() {
        float rim = pow(0.68 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.2);
        gl_FragColor = vec4(uColor, 1.0) * rim * uIntensity;
      }
    `,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
  });
}

function OrbitRing({
  radius,
  opacity = 0.16,
  color = '#4B7BEC',
}: {
  radius: number;
  opacity?: number;
  color?: string;
}) {
  const geometry = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const segments = 128;
    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(theta) * radius, 0, Math.sin(theta) * radius));
    }
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, [radius]);

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  return (
    <lineLoop geometry={geometry}>
      <lineBasicMaterial color={color} transparent opacity={opacity} />
    </lineLoop>
  );
}

function Starfield() {
  const { positions, colors } = useMemo(() => {
    const count = 1500;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 45 + Math.random() * 65;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);

      const tint = 0.72 + Math.random() * 0.28;
      col[i * 3] = tint;
      col[i * 3 + 1] = tint;
      col[i * 3 + 2] = Math.min(1, tint + 0.08);
    }
    return { positions: pos, colors: col };
  }, []);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={positions.length / 3} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={colors.length / 3} array={colors} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.14} vertexColors transparent opacity={0.78} sizeAttenuation depthWrite={false} />
    </points>
  );
}

function SolarSystemScene({ reducedMotion }: { reducedMotion: boolean }) {
  // Exact hierarchical refs:
  // SCENE -> SUN -> EARTH_ORBIT -> EARTH -> MOON_ORBIT -> MOON
  //              -> MARS_ORBIT -> MARS
  const earthOrbitRef = useRef<THREE.Group>(null);
  const earthAxialRef = useRef<THREE.Group>(null);
  const cloudsMeshRef = useRef<THREE.Mesh>(null);
  const moonOrbitRef = useRef<THREE.Group>(null);
  const marsOrbitRef = useRef<THREE.Group>(null);
  const marsAxialRef = useRef<THREE.Mesh>(null);

  const { camera, pointer, viewport } = useThree();
  const isCompact = viewport.width < 9;

  const [earthMap, earthClouds, moonMap, moonHeight, marsMap, marsBump] = useLoader(THREE.TextureLoader, [
    '/textures/earth.jpg',
    '/textures/earth-clouds.png',
    '/textures/moon.jpg',
    '/textures/moon-height.jpg',
    '/textures/mars-hd.jpg',
    '/textures/mars-bump.jpg',
  ]);

  useEffect(() => {
    earthMap.colorSpace = THREE.SRGBColorSpace;
    moonMap.colorSpace = THREE.SRGBColorSpace;
    marsMap.colorSpace = THREE.SRGBColorSpace;
  }, [earthMap, moonMap, marsMap]);

  const earthAtmosMat = useMemo(() => createAtmosphereMaterial('#3B82F6', 0.85), []);
  const marsAtmosMat = useMemo(() => createAtmosphereMaterial('#D97745', 0.42), []);

  useEffect(() => {
    return () => {
      earthAtmosMat.dispose();
      marsAtmosMat.dispose();
    };
  }, [earthAtmosMat, marsAtmosMat]);

  // Compressed cinematic orbital radii centred on the Sun
  const earthOrbitRadius = isCompact ? 4.4 : 5.4;
  const moonOrbitRadius = isCompact ? 1.85 : 2.25;
  const marsOrbitRadius = isCompact ? 7.4 : 9.2;

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();

    if (!reducedMotion) {
      // Earth revolves independently around the Sun
      if (earthOrbitRef.current) {
        earthOrbitRef.current.rotation.y = 0.45 + t * 0.045;
      }
      // Earth rotates on its own axis
      if (earthAxialRef.current) {
        earthAxialRef.current.rotation.y += dt * 0.14;
      }
      if (cloudsMeshRef.current) {
        cloudsMeshRef.current.rotation.y += dt * 0.17;
      }
      // Moon revolves independently around Earth
      if (moonOrbitRef.current) {
        moonOrbitRef.current.rotation.y = t * 0.38;
      }
      // Mars revolves independently around the Sun on its outer orbit
      if (marsOrbitRef.current) {
        marsOrbitRef.current.rotation.y = -0.35 + t * 0.024;
      }
      // Mars rotates on its own axis
      if (marsAxialRef.current) {
        marsAxialRef.current.rotation.y += dt * 0.11;
      }
    }

    // Subtle, restrained camera parallax
    const targetX = reducedMotion ? 0 : pointer.x * 0.35;
    const targetY = reducedMotion ? 2.1 : 2.1 + pointer.y * 0.25;
    camera.position.x += (targetX - camera.position.x) * 0.03;
    camera.position.y += (targetY - camera.position.y) * 0.03;
    camera.lookAt(isCompact ? 0.2 : 1.5, -0.2, -3.5);
  });

  // Sun positioned clear of the left-column hero text, illuminating the right-side system
  const sunPosition: [number, number, number] = isCompact ? [0.4, 1.2, -6.5] : [0.8, 1.4, -7.5];

  return (
    <>
      <ambientLight intensity={0.14} color="#7DA2CE" />
      <hemisphereLight args={['#1E3A5F', '#04070D', 0.18]} />

      <Starfield />

      {/* SUN (System Origin) */}
      <group position={sunPosition} rotation={[0.24, 0, -0.06]}>
        <pointLight intensity={85} distance={60} decay={1.6} color="#FFF6E5" />
        <mesh>
          <sphereGeometry args={[0.72, 32, 32]} />
          <meshBasicMaterial color="#FFF3D1" />
        </mesh>

        {/* EARTH ORBIT (centred on SUN) */}
        <OrbitRing radius={earthOrbitRadius} opacity={0.18} color="#3B82F6" />
        <group ref={earthOrbitRef}>
          {/* EARTH */}
          <group position={[earthOrbitRadius, 0, 0]}>
            {/* Earth axial tilt ~23.4 deg & axial rotation */}
            <group rotation={[0.08, 0, 0.409]}>
              <group ref={earthAxialRef}>
                <mesh>
                  <sphereGeometry args={[1.15, 64, 64]} />
                  <meshStandardMaterial map={earthMap} roughness={0.62} metalness={0.08} />
                </mesh>
                <mesh ref={cloudsMeshRef}>
                  <sphereGeometry args={[1.172, 48, 48]} />
                  <meshStandardMaterial
                    map={earthClouds}
                    transparent
                    opacity={0.78}
                    depthWrite={false}
                    roughness={0.9}
                  />
                </mesh>
              </group>
              <mesh material={earthAtmosMat}>
                <sphereGeometry args={[1.22, 48, 48]} />
              </mesh>
            </group>

            {/* MOON ORBIT (centred on EARTH, inclined orbital plane) */}
            <group rotation={[0.09, 0.2, 0.15]}>
              <OrbitRing radius={moonOrbitRadius} opacity={0.2} color="#94A3B8" />
              <group ref={moonOrbitRef}>
                <mesh position={[moonOrbitRadius, 0, 0]}>
                  <sphereGeometry args={[0.28, 40, 40]} />
                  <meshStandardMaterial
                    map={moonMap}
                    bumpMap={moonHeight}
                    bumpScale={0.035}
                    roughness={0.92}
                    metalness={0.02}
                  />
                </mesh>
              </group>
            </group>
          </group>
        </group>

        {/* MARS ORBIT (centred on SUN, separate outer orbital path) */}
        <group rotation={[0.05, 0, 0.03]}>
          <OrbitRing radius={marsOrbitRadius} opacity={0.14} color="#D97745" />
          <group ref={marsOrbitRef}>
            {/* MARS */}
            <group position={[marsOrbitRadius, 0, 0]} rotation={[0.08, 0, 0.43]}>
              <mesh ref={marsAxialRef}>
                <sphereGeometry args={[0.68, 56, 56]} />
                <meshStandardMaterial
                  map={marsMap}
                  bumpMap={marsBump}
                  bumpScale={0.03}
                  roughness={0.86}
                  metalness={0.04}
                />
              </mesh>
              <mesh material={marsAtmosMat}>
                <sphereGeometry args={[0.72, 40, 40]} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </>
  );
}

export function SpaceforgeSolarSystemBackground() {
  const [webglSupported, setWebglSupported] = useState(true);
  const [isHidden, setIsHidden] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setWebglSupported(isWebGLAvailable());

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(motionQuery.matches);
    const onMotionChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    motionQuery.addEventListener('change', onMotionChange);

    const onVisibilityChange = () => {
      setIsHidden(document.visibilityState === 'hidden');
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      motionQuery.removeEventListener('change', onMotionChange);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  if (!webglSupported) {
    return (
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 0,
          pointerEvents: 'none',
          background:
            'radial-gradient(circle at 72% 45%, rgba(30, 64, 175, 0.28) 0%, rgba(2, 4, 8, 0.96) 55%, #020408 100%)',
        }}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
        background: 'radial-gradient(ellipse at 70% 40%, #071020 0%, #020408 70%)',
      }}
    >
      <Canvas
        dpr={[1, 1.75]}
        frameloop={isHidden ? 'never' : 'always'}
        camera={{ position: [0, 2.1, 10.5], fov: 42, near: 0.1, far: 200 }}
        gl={{ antialias: true, powerPreference: 'high-performance', alpha: true }}
      >
        <SolarSystemScene reducedMotion={reducedMotion} />
      </Canvas>
    </div>
  );
}

export default SpaceforgeSolarSystemBackground;
