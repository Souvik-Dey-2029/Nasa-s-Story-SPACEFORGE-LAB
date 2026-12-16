// A real Moon or Mars globe built from NASA maps, with landing-site markers at true lat/lon.
import { forwardRef, useMemo, useRef, type ReactNode } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Html, useTexture } from '@react-three/drei';

const BASE = import.meta.env.BASE_URL;
export const MAPS = {
  moon: { color: `${BASE}textures/moon.jpg`, height: `${BASE}textures/moon-height.jpg` },
  mars: { color: `${BASE}textures/mars.jpg`, height: null },
} as const;

/** Unit vector for a latitude/longitude, matching three.js sphere UVs on an equirectangular map. */
export function latLonToVec(lat: number, lon: number, r = 1) {
  const phi = THREE.MathUtils.degToRad(lon + 180);
  const theta = THREE.MathUtils.degToRad(90 - lat);
  return new THREE.Vector3(-Math.cos(phi) * Math.sin(theta) * r, Math.cos(theta) * r, Math.sin(phi) * Math.sin(theta) * r);
}

/** Rotation that brings a site to face the +z axis (towards a default camera). */
export function faceSite(lat: number, lon: number) {
  const v = latLonToVec(lat, lon);
  return { y: Math.atan2(-v.x, v.z), x: THREE.MathUtils.degToRad(lat) };
}

export interface Site {
  id: string;
  label: string;
  lat: number;
  lon: number;
  siteName?: string;
  coordsText?: string;
}

interface Props {
  place: 'moon' | 'mars';
  radius?: number;
  sites?: Site[];
  activeSite?: string | null;
  showLabels?: boolean;
  labelOpacity?: number | (() => number);
  /** Live marker size (1 = normal). Lets a dive shrink the dot as the camera closes in. */
  markerScale?: () => number;
  onPick?: (id: string) => void;
}

/** Marker dot whose size can follow the camera, so it never balloons in a close-up. */
function MarkerDot({ scale, children }: { scale?: () => number; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    if (ref.current && scale) ref.current.scale.setScalar(Math.max(0.001, scale()));
  });
  return <group ref={ref}>{children}</group>;
}

/** Glassmorphism label with leader line, tracking Moon rotation and hiding on globe occlusion. */
function SiteLabel({
  label,
  siteName,
  coordsText,
  isMars,
  on,
  opacity,
  onPick,
}: {
  label: string;
  siteName?: string;
  coordsText?: string;
  isMars?: boolean;
  on: boolean;
  opacity: number | (() => number);
  onPick?: () => void;
}) {
  const anchor = useRef<THREE.Group>(null);
  const el = useRef<HTMLDivElement>(null);
  const { camera } = useThree();
  const tmp = useMemo(() => ({ p: new THREE.Vector3(), c: new THREE.Vector3(), n: new THREE.Vector3() }), []);

  useFrame(() => {
    const a = anchor.current;
    const parent = a?.parent?.parent; // marker group -> globe group
    if (!a || !parent || !el.current) return;
    a.getWorldPosition(tmp.p);
    parent.getWorldPosition(tmp.c);
    tmp.n.copy(tmp.p).sub(tmp.c).normalize();
    const facing = tmp.n.dot(tmp.c.copy(camera.position).sub(tmp.p).normalize());
    const o = typeof opacity === 'function' ? opacity() : opacity;
    const vis = THREE.MathUtils.clamp((facing - 0.05) * 5, 0, 1) * o;
    el.current.style.opacity = String(vis);
    el.current.style.pointerEvents = vis > 0.3 ? 'auto' : 'none';
  });

  const content = (
    <div className={`globe-label${isMars ? ' is-mars' : ''}${on ? ' is-on' : ''}`}>
      <div className="globe-label-pill">
        <span className="globe-label-dot" />
        <span className="globe-label-name">{label}</span>
      </div>
      {(siteName || coordsText) && (
        <div className="globe-label-details">
          {siteName && <span className="globe-label-site">{siteName}</span>}
          {coordsText && <span className="globe-label-coords">{coordsText}</span>}
        </div>
      )}
      <div className="globe-label-leader" />
    </div>
  );

  return (
    <group ref={anchor} position={[0, 0, 0.045]}>
      <Html center zIndexRange={[15, 0]}>
        <div ref={el} style={{ opacity: 0 }}>
          {onPick ? (
            <button
              type="button"
              tabIndex={-1}
              style={{ background: 'none', border: 'none', padding: 0 }}
              onClick={onPick}
            >
              {content}
            </button>
          ) : (
            content
          )}
        </div>
      </Html>
    </group>
  );
}

function Atmosphere({ radius }: { radius: number }) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        uniforms: { glow: { value: new THREE.Color('#ff9a63') } },
        vertexShader:
          'varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
        fragmentShader:
          'uniform vec3 glow; varying vec3 vN; void main(){ float f = pow(max(0.0, 0.68 - dot(vN, vec3(0.0, 0.0, 1.0))), 5.0) * 0.9; gl_FragColor = vec4(glow, 1.0) * f; }',
      }),
    [],
  );
  return (
    <mesh scale={1.1} material={mat}>
      <sphereGeometry args={[radius, 64, 32]} />
    </mesh>
  );
}

export const Globe = forwardRef<THREE.Group, Props>(function Globe(
  { place, radius = 1, sites = [], activeSite = null, showLabels = true, labelOpacity = 1, markerScale, onPick },
  ref,
) {
  const maps = MAPS[place];
  const color = useTexture(maps.color);
  const height = useTexture(maps.height ?? maps.color);
  useMemo(() => {
    color.colorSpace = THREE.SRGBColorSpace;
    color.anisotropy = 8;
  }, [color]);

  return (
    <group ref={ref}>
      <mesh castShadow receiveShadow>
        <sphereGeometry args={[radius, 192, 96]} />
        <meshStandardMaterial
          map={color}
          displacementMap={maps.height ? height : undefined}
          displacementScale={maps.height ? radius * 0.025 : 0}
          displacementBias={maps.height ? -radius * 0.0125 : 0}
          bumpMap={height}
          bumpScale={place === 'moon' ? 2.5 : 1.2}
          roughness={1}
          metalness={0}
        />
      </mesh>
      {place === 'mars' && <Atmosphere radius={radius} />}
      {sites.map((s) => {
        const p = latLonToVec(s.lat, s.lon, radius * 1.012);
        const on = activeSite === s.id;
        const normal = p.clone().normalize();
        const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
        const isMars = place === 'mars';
        const beaconColor = isMars ? '#fb923c' : '#38bdf8';
        const beaconOuter = isMars ? '#ea580c' : '#0284c7';

        return (
          <group key={s.id} position={p}>
            <MarkerDot scale={markerScale}>
              {/* Outer pulsing ping ring oriented along surface normal */}
              <mesh quaternion={quat} position={[0, 0, 0.001]}>
                <ringGeometry args={[radius * 0.024, radius * 0.038, 32]} />
                <meshBasicMaterial
                  color={beaconColor}
                  side={THREE.DoubleSide}
                  transparent
                  opacity={on ? 0.9 : 0.6}
                  depthWrite={false}
                  toneMapped={false}
                />
              </mesh>
              {/* Inner glowing 3D beacon sphere */}
              <mesh>
                <sphereGeometry args={[radius * (on ? 0.016 : 0.012), 16, 16]} />
                <meshBasicMaterial color={on ? '#ffffff' : beaconColor} toneMapped={false} />
              </mesh>
              {/* Ambient atmospheric glow halo */}
              <mesh>
                <sphereGeometry args={[radius * 0.028, 16, 16]} />
                <meshBasicMaterial
                  color={beaconOuter}
                  transparent
                  opacity={on ? 0.55 : 0.3}
                  toneMapped={false}
                  depthWrite={false}
                />
              </mesh>
            </MarkerDot>
            {showLabels && (
              <SiteLabel
                label={s.label}
                siteName={s.siteName}
                coordsText={s.coordsText}
                isMars={isMars}
                on={on}
                opacity={labelOpacity}
                onPick={onPick ? () => onPick(s.id) : undefined}
              />
            )}
          </group>
        );
      })}
    </group>
  );
});

useTexture.preload(MAPS.moon.color);
