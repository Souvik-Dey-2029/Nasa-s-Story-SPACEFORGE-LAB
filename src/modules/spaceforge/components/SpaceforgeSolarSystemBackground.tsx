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

function GalaxyBackdrop() {
  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
      },
      vertexShader: `
        varying vec3 vDir;
        void main() {
          vDir = normalize(position);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        varying vec3 vDir;

        float hash(vec3 p) {
          p = fract(p * 0.3183099 + 0.1);
          p *= 17.0;
          return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
        }

        float noise(vec3 x) {
          vec3 i = floor(x);
          vec3 f = fract(x);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
                mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
            mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
                mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
            f.z
          );
        }

        float fbm(vec3 p) {
          float v = 0.0;
          float a = 0.5;
          for (int i = 0; i < 4; i++) {
            v += a * noise(p);
            p *= 2.04;
            a *= 0.5;
          }
          return v;
        }

        void main() {
          vec3 d = normalize(vDir);
          // Tilt galactic plane
          vec3 galDir = normalize(vec3(d.x * 0.85 - d.y * 0.52, d.x * 0.52 + d.y * 0.85, d.z));
          float band = exp(-abs(galDir.y) * 5.2);

          float n1 = fbm(galDir * 3.2);
          float n2 = fbm(galDir * 6.5 + vec3(2.4, -1.1, 0.8));
          float dust = smoothstep(0.42, 0.72, fbm(galDir * 9.0 + vec3(5.1)));

          vec3 baseSpace = vec3(0.014, 0.024, 0.042);
          vec3 blueNebula = vec3(0.06, 0.12, 0.24) * band * n1 * 0.65;
          vec3 violetNebula = vec3(0.11, 0.07, 0.18) * band * n2 * 0.42;
          vec3 warmCore = vec3(0.18, 0.11, 0.07) * pow(band, 1.8) * smoothstep(0.45, 0.85, n1) * 0.35;

          vec3 col = baseSpace + blueNebula + violetNebula + warmCore;
          // Soft interstellar dust lanes
          col *= (1.0 - dust * band * 0.55);

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, []);

  useEffect(() => {
    return () => material.dispose();
  }, [material]);

  return (
    <mesh material={material}>
      <sphereGeometry args={[160, 48, 32]} />
    </mesh>
  );
}

function Starfield({ reducedMotion }: { reducedMotion: boolean }) {
  const pointsRef = useRef<THREE.Points>(null);

  const { positions, colors, phases, speeds, sizes } = useMemo(() => {
    const count = 5200;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const ph = new Float32Array(count);
    const sp = new Float32Array(count);
    const sz = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      // 3 depth layers: near (35..65), mid (65..110), far (110..150)
      const layer = i % 10;
      const r =
        layer < 2
          ? 35 + Math.random() * 30
          : layer < 6
          ? 65 + Math.random() * 45
          : 110 + Math.random() * 40;

      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);

      const brightness = layer < 2 ? 0.8 + Math.random() * 0.2 : 0.45 + Math.random() * 0.45;
      const tempRoll = i % 9;
      if (tempRoll === 0) {
        // Warm amber-white star
        col[i * 3] = Math.min(1, brightness + 0.12);
        col[i * 3 + 1] = brightness * 0.92;
        col[i * 3 + 2] = brightness * 0.78;
      } else if (tempRoll <= 3) {
        // Cool blue-white star
        col[i * 3] = brightness * 0.86;
        col[i * 3 + 1] = brightness * 0.93;
        col[i * 3 + 2] = Math.min(1, brightness + 0.14);
      } else {
        col[i * 3] = brightness;
        col[i * 3 + 1] = brightness;
        col[i * 3 + 2] = brightness;
      }

      ph[i] = Math.random() * Math.PI * 2;
      sp[i] = 0.35 + Math.random() * 1.15;
      sz[i] = layer < 2 ? 1.8 + Math.random() * 1.4 : layer < 6 ? 1.1 + Math.random() * 0.9 : 0.7 + Math.random() * 0.6;
    }
    return { positions: pos, colors: col, phases: ph, speeds: sp, sizes: sz };
  }, []);

  const shaderMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uReducedMotion: { value: reducedMotion ? 1.0 : 0.0 },
      },
      vertexShader: `
        attribute vec3 color;
        attribute float aPhase;
        attribute float aSpeed;
        attribute float aSize;
        uniform float uTime;
        uniform float uReducedMotion;
        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          vColor = color;
          float twinkle = uReducedMotion > 0.5
            ? 0.85
            : 0.62 + 0.38 * sin(uTime * aSpeed + aPhase);
          vAlpha = twinkle;
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * (160.0 / max(20.0, -mvPosition.z));
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        void main() {
          float dist = length(gl_PointCoord - vec2(0.5));
          if (dist > 0.5) discard;
          float soft = smoothstep(0.5, 0.05, dist);
          gl_FragColor = vec4(vColor, soft * vAlpha * 0.9);
        }
      `,
    });
  }, [reducedMotion]);

  useEffect(() => {
    return () => shaderMaterial.dispose();
  }, [shaderMaterial]);

  useFrame((_, delta) => {
    if (typeof document !== 'undefined' && document.hidden) return;
    if (!reducedMotion) {
      shaderMaterial.uniforms.uTime.value += delta;
      if (pointsRef.current) {
        pointsRef.current.rotation.y += delta * 0.004;
      }
    }
  });

  return (
    <points ref={pointsRef} material={shaderMaterial}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={positions.length / 3} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={colors.length / 3} array={colors} itemSize={3} />
        <bufferAttribute attach="attributes-aPhase" count={phases.length} array={phases} itemSize={1} />
        <bufferAttribute attach="attributes-aSpeed" count={speeds.length} array={speeds} itemSize={1} />
        <bufferAttribute attach="attributes-aSize" count={sizes.length} array={sizes} itemSize={1} />
      </bufferGeometry>
    </points>
  );
}

function ShootingStars({ reducedMotion }: { reducedMotion: boolean }) {
  const streakRef = useRef<THREE.Mesh>(null);
  const timerRef = useRef(4.0);
  const activeRef = useRef(false);
  const progressRef = useRef(0);
  const startPos = useRef(new THREE.Vector3(-25, 18, -55));
  const dirVec = useRef(new THREE.Vector3(1.4, -0.55, 0.1).normalize());

  useFrame((_, delta) => {
    if (reducedMotion || (typeof document !== 'undefined' && document.hidden) || !streakRef.current) return;
    if (!activeRef.current) {
      timerRef.current -= delta;
      if (timerRef.current <= 0) {
        activeRef.current = true;
        progressRef.current = 0;
        startPos.current.set(-28 + Math.random() * 20, 12 + Math.random() * 14, -50 - Math.random() * 25);
        streakRef.current.visible = true;
      }
    } else {
      progressRef.current += delta * 1.35;
      const t = progressRef.current;
      streakRef.current.position.copy(startPos.current).addScaledVector(dirVec.current, t * 38);
      if (t >= 1) {
        activeRef.current = false;
        streakRef.current.visible = false;
        timerRef.current = 9 + Math.random() * 11;
      }
    }
  });

  if (reducedMotion) return null;

  return (
    <mesh ref={streakRef} visible={false} rotation={[0, 0, -0.37]}>
      <planeGeometry args={[2.8, 0.05]} />
      <meshBasicMaterial color="#DCEBFF" transparent opacity={0.55} blending={THREE.AdditiveBlending} depthWrite={false} />
    </mesh>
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
  const earthOrbitRadius = isCompact ? 3.8 : 4.8;
  const moonOrbitRadius = isCompact ? 1.95 : 2.35;
  const marsOrbitRadius = isCompact ? 6.4 : 8.2;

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

  // Sun positioned on the right side so planets frame the 3D phone without overlapping the left headline
  const sunPosition: [number, number, number] = isCompact ? [0.6, 0.4, -6.2] : [2.8, 0.3, -6.4];

  return (
    <>
      <ambientLight intensity={0.14} color="#7DA2CE" />
      <hemisphereLight args={['#1E3A5F', '#04070D', 0.18]} />

      <GalaxyBackdrop />
      <Starfield reducedMotion={reducedMotion} />
      <ShootingStars reducedMotion={reducedMotion} />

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
                  <sphereGeometry args={[1.38, 64, 64]} />
                  <meshStandardMaterial map={earthMap} roughness={0.62} metalness={0.08} />
                </mesh>
                <mesh ref={cloudsMeshRef}>
                  <sphereGeometry args={[1.405, 48, 48]} />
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
                <sphereGeometry args={[1.46, 48, 48]} />
              </mesh>
            </group>

            {/* MOON ORBIT (centred on EARTH, inclined orbital plane) */}
            <group rotation={[0.09, 0.2, 0.15]}>
              <OrbitRing radius={moonOrbitRadius} opacity={0.2} color="#94A3B8" />
              <group ref={moonOrbitRef}>
                <mesh position={[moonOrbitRadius, 0, 0]}>
                  <sphereGeometry args={[0.34, 40, 40]} />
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
                <sphereGeometry args={[0.82, 56, 56]} />
                <meshStandardMaterial
                  map={marsMap}
                  bumpMap={marsBump}
                  bumpScale={0.03}
                  roughness={0.86}
                  metalness={0.04}
                />
              </mesh>
              <mesh material={marsAtmosMat}>
                <sphereGeometry args={[0.86, 40, 40]} />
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
