import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import * as THREE from 'three';

interface OrbitScene3DProps {
  planet: 'earth' | 'mars';
  altitudeKm: number;
  orbitalVelocityKmS: number;
  orbitalPeriodMin: number;
  spacecraftId: string;
  spacecraftName: string;
}

const ORBITAL_CAPABLE_IDS = new Set(['iss', 'aqua', 'kepler', 'voyager', 'apollo-soyuz']);

export const OrbitScene3D: React.FC<OrbitScene3DProps> = ({
  planet,
  altitudeKm,
  orbitalVelocityKmS,
  spacecraftId,
  spacecraftName,
}) => {
  const craftRef = useRef<THREE.Group>(null);
  const angleRef = useRef(0);

  // Map altitude (160 km .. 36000 km) to a clear visual orbit radius (1.45 .. 3.4)
  const orbitRadius = useMemo(() => {
    const normalized = Math.log10(Math.max(160, altitudeKm) / 160) / Math.log10(36000 / 160);
    return 1.45 + Math.min(1, Math.max(0, normalized)) * 1.95;
  }, [altitudeKm]);

  const orbitPoints = useMemo(() => {
    const pts: [number, number, number][] = [];
    const segments = 96;
    for (let i = 0; i <= segments; i++) {
      const theta = (i / segments) * Math.PI * 2;
      pts.push([Math.cos(theta) * orbitRadius, 0, Math.sin(theta) * orbitRadius]);
    }
    return pts;
  }, [orbitRadius]);

  useFrame((_, delta) => {
    // Visual angular speed scales with orbitalVelocityKmS
    const angularSpeed = (orbitalVelocityKmS / 7.8) * 0.45;
    angleRef.current = (angleRef.current + delta * angularSpeed) % (Math.PI * 2);
    if (craftRef.current) {
      craftRef.current.position.set(
        Math.cos(angleRef.current) * orbitRadius,
        0,
        Math.sin(angleRef.current) * orbitRadius
      );
      craftRef.current.rotation.y = -angleRef.current;
    }
  });

  const planetRadius = planet === 'earth' ? 0.95 : 0.72;
  const planetColor = planet === 'earth' ? '#2A6F97' : '#C1440E';
  const atmosphereColor = planet === 'earth' ? '#39C8C0' : '#D4774E';
  const isOrbitalCraft = ORBITAL_CAPABLE_IDS.has(spacecraftId);

  return (
    <group>
      {/* Central Planet */}
      <mesh>
        <sphereGeometry args={[planetRadius, 48, 48]} />
        <meshStandardMaterial color={planetColor} roughness={0.65} metalness={0.1} />
      </mesh>

      {/* Subtle Atmosphere Halo */}
      <mesh>
        <sphereGeometry args={[planetRadius * 1.06, 36, 36]} />
        <meshBasicMaterial color={atmosphereColor} transparent opacity={0.16} wireframe />
      </mesh>

      {/* Visible Orbital Path */}
      <Line points={orbitPoints} color="#39C8C0" lineWidth={1.6} transparent opacity={0.75} />

      {/* Spacecraft Attached to Orbit */}
      <group ref={craftRef} position={[orbitRadius, 0, 0]}>
        {/* Bus */}
        <mesh>
          <boxGeometry args={[0.14, 0.1, 0.14]} />
          <meshStandardMaterial color="#E8EFEC" metalness={0.5} roughness={0.3} />
        </mesh>
        {/* Solar Wings */}
        <mesh position={[0.22, 0, 0]}>
          <boxGeometry args={[0.24, 0.015, 0.09]} />
          <meshStandardMaterial color="#276F70" emissive="#39C8C0" emissiveIntensity={0.35} />
        </mesh>
        <mesh position={[-0.22, 0, 0]}>
          <boxGeometry args={[0.24, 0.015, 0.09]} />
          <meshStandardMaterial color="#276F70" emissive="#39C8C0" emissiveIntensity={0.35} />
        </mesh>
        <Html position={[0, 0.22, 0]} center distanceFactor={8}>
          <div
            style={{
              padding: '3px 8px',
              borderRadius: 6,
              background: 'rgba(17, 24, 32, 0.88)',
              border: '1px solid rgba(57, 200, 192, 0.4)',
              color: '#F0EDE5',
              fontSize: 10,
              fontFamily: 'var(--sf-font-mono)',
              whiteSpace: 'nowrap',
            }}
          >
            {isOrbitalCraft ? spacecraftName : 'Orbital Proxy'} · {altitudeKm} km
          </div>
        </Html>
      </group>
    </group>
  );
};
