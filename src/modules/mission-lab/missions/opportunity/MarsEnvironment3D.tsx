import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, Line, OrbitControls, useGLTF, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  AUTHORED_TARGETS,
  sampleDtmElevation,
  sampleDtmSlope,
} from './opportunityMissionEngine';
import type { CameraPreset, HiriseDtmDataset, WaypointItem } from './opportunityMissionTypes';

interface MarsEnvironment3DProps {
  dtm: HiriseDtmDataset | null;
  roverPos: { x: number; z: number; yaw: number };
  mastPanYaw: number;
  cameraPreset: CameraPreset;
  selectedTargetId: string;
  inspectedTargetIds: string[];
  waypoints: WaypointItem[];
  trailPoints: [number, number][];
  dustStormActive: boolean;
  onSelectTarget: (id: string) => void;
  onTerrainClick?: (x: number, z: number) => void;
  controlsRef: React.MutableRefObject<OrbitControlsImpl | null>;
}

const RoverModel: React.FC<{
  dtm: HiriseDtmDataset | null;
  x: number;
  z: number;
  yaw: number;
}> = ({ dtm, x, z, yaw }) => {
  const { scene } = useGLTF('/models/opportunity.glb');
  const groupRef = useRef<THREE.Group>(null);

  const roverClone = useMemo(() => {
    const root = scene.clone(true);
    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      mesh.receiveShadow = true;

      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((mat) => {
        const std = mat as THREE.MeshStandardMaterial;
        if (!std || !std.isMeshStandardMaterial) return;
        std.envMapIntensity = 1.45;
        if (/foil|silver/i.test(std.name)) {
          std.metalness = 0.85;
          std.roughness = 0.28;
        } else if (/panels/i.test(std.name)) {
          std.metalness = 0.45;
          std.roughness = 0.32;
        } else {
          std.metalness = 0.35;
          std.roughness = Math.max(0.45, std.roughness || 0.55);
        }
        std.needsUpdate = true;
      });
    });

    const box = new THREE.Box3().setFromObject(root);
    const size = new THREE.Vector3();
    box.getSize(size);
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scaleFactor = 2.4 / maxDim;
    root.scale.setScalar(scaleFactor);

    const center = new THREE.Vector3();
    box.getCenter(center);
    center.multiplyScalar(scaleFactor);
    root.position.sub(center);

    const groundBox = new THREE.Box3().setFromObject(root);
    root.position.y -= groundBox.min.y;
    return root;
  }, [scene]);

  useFrame(() => {
    if (!groupRef.current) return;
    const y = sampleDtmElevation(dtm, x, z);
    const { pitchRad, rollRad } = sampleDtmSlope(dtm, x, z, yaw);
    groupRef.current.position.set(x, y, z);
    groupRef.current.rotation.order = 'YXZ';
    groupRef.current.rotation.y = yaw;
    groupRef.current.rotation.x = pitchRad * 0.6;
    groupRef.current.rotation.z = rollRad * 0.6;
  });

  return (
    <group ref={groupRef}>
      <primitive object={roverClone} />
    </group>
  );
};

/** Ground surface built from Opportunity's traverse-area HiRISE DTM and matching orthoimage. */
const HiriseDtmTerrain: React.FC<{
  dtm: HiriseDtmDataset;
  onTerrainClick?: (x: number, z: number) => void;
}> = ({ dtm, onTerrainClick }) => {
  const orthoMap = useTexture('/textures/meridiani_victoria_ortho_full.jpg');
  const geometry = useMemo(() => {
    const gridX = dtm.gridSizeX ?? dtm.gridSize;
    const gridZ = dtm.gridSizeZ ?? dtm.gridSize;
    const spanX = dtm.terrainWidthM ?? dtm.spanMeters;
    const spanZ = dtm.terrainDepthM ?? dtm.spanMeters;
    const geo = new THREE.PlaneGeometry(spanX, spanZ, gridX - 1, gridZ - 1);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      pos.setY(i, sampleDtmElevation(dtm, pos.getX(i), pos.getZ(i)));
    }
    geo.computeVertexNormals();
    return geo;
  }, [dtm]);

  useEffect(() => {
    orthoMap.colorSpace = THREE.SRGBColorSpace;
    orthoMap.anisotropy = 16;
    orthoMap.generateMipmaps = true;
    orthoMap.minFilter = THREE.LinearMipmapLinearFilter;
    orthoMap.magFilter = THREE.LinearFilter;
    orthoMap.needsUpdate = true;
  }, [orthoMap]);

  return (
    <mesh geometry={geometry} receiveShadow onClick={(e) => {
      if (!onTerrainClick) return;
      e.stopPropagation();
      onTerrainClick(Number(e.point.x.toFixed(1)), Number(e.point.z.toFixed(1)));
    }}>
      <meshStandardMaterial map={orthoMap} roughness={1} metalness={0} />
    </mesh>
  );
};

const DustParticles: React.FC<{ active: boolean }> = ({ active }) => {
  const pointsRef = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(220 * 3);
    for (let i = 0; i < 220; i++) {
      arr[i * 3] = ((i * 73) % 60) - 30;
      arr[i * 3 + 1] = ((i * 19) % 6) + 0.3;
      arr[i * 3 + 2] = ((i * 47) % 60) - 30;
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (!active || !pointsRef.current) return;
    const pos = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      let nx = pos.getX(i) + delta * 3.8;
      if (nx > 30) nx = -30;
      pos.setX(i, nx);
    }
    pos.needsUpdate = true;
  });

  if (!active) return null;

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={220} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.14} color="#d98a5c" transparent opacity={0.48} />
    </points>
  );
};

const CameraController: React.FC<{
  dtm: HiriseDtmDataset | null;
  roverPos: { x: number; z: number; yaw: number };
  mastPanYaw: number;
  cameraPreset: CameraPreset;
  controlsRef: React.MutableRefObject<OrbitControlsImpl | null>;
}> = ({ dtm, roverPos, mastPanYaw, cameraPreset, controlsRef }) => {
  const { camera } = useThree();
  const desiredPos = useMemo(() => new THREE.Vector3(), []);
  const desiredTarget = useMemo(() => new THREE.Vector3(), []);
  const prevPresetRef = useRef<CameraPreset>(cameraPreset);

  useFrame((_, delta) => {
    const ry = sampleDtmElevation(dtm, roverPos.x, roverPos.z);
    const smooth = Math.min(1, delta * 5.0);

    if (cameraPreset === 'first_person') {
      const lookYaw = roverPos.yaw + mastPanYaw;
      desiredPos.set(
        roverPos.x - Math.sin(roverPos.yaw) * 0.55,
        ry + 1.52,
        roverPos.z - Math.cos(roverPos.yaw) * 0.55,
      );
      desiredTarget.set(
        roverPos.x + Math.sin(lookYaw) * 14.0,
        ry + 0.65,
        roverPos.z + Math.cos(lookYaw) * 14.0,
      );
      camera.position.lerp(desiredPos, smooth);
      if (controlsRef.current) {
        controlsRef.current.target.lerp(desiredTarget, smooth);
        controlsRef.current.update();
      }
      prevPresetRef.current = cameraPreset;
      return;
    }

    if (cameraPreset === 'third_person') {
      desiredPos.set(
        roverPos.x - Math.sin(roverPos.yaw) * 5.2 + Math.cos(roverPos.yaw) * 1.2,
        ry + 2.35,
        roverPos.z - Math.cos(roverPos.yaw) * 5.2 - Math.sin(roverPos.yaw) * 1.2,
      );
      desiredTarget.set(roverPos.x, ry + 0.9, roverPos.z);
      camera.position.lerp(desiredPos, smooth);
      if (controlsRef.current) {
        controlsRef.current.target.lerp(desiredTarget, smooth);
        controlsRef.current.update();
      }
      prevPresetRef.current = cameraPreset;
      return;
    }

    if (cameraPreset === 'closeup') {
      desiredPos.set(
        roverPos.x + Math.sin(roverPos.yaw + 0.48) * 3.1,
        ry + 1.15,
        roverPos.z + Math.cos(roverPos.yaw + 0.48) * 3.1,
      );
      desiredTarget.set(roverPos.x, ry + 0.78, roverPos.z);
      camera.position.lerp(desiredPos, smooth);
      if (controlsRef.current) {
        controlsRef.current.target.lerp(desiredTarget, smooth);
        controlsRef.current.update();
      }
      prevPresetRef.current = cameraPreset;
      return;
    }

    if (prevPresetRef.current !== 'top_down') {
      desiredPos.set(roverPos.x, ry + 520, roverPos.z + 120);
      desiredTarget.set(roverPos.x, ry + 0.4, roverPos.z);
      camera.position.copy(desiredPos);
      if (controlsRef.current) {
        controlsRef.current.target.copy(desiredTarget);
        controlsRef.current.update();
      }
    }
    prevPresetRef.current = cameraPreset;
  });

  return null;
};

export const MarsEnvironment3D: React.FC<MarsEnvironment3DProps> = ({
  dtm,
  roverPos,
  mastPanYaw,
  cameraPreset,
  selectedTargetId,
  inspectedTargetIds,
  waypoints,
  trailPoints,
  dustStormActive,
  onSelectTarget,
  onTerrainClick,
  controlsRef,
}) => {
    const routePoints = useMemo(() => {
    if (waypoints.length === 0) return null;
    return [
      [roverPos.x, sampleDtmElevation(dtm, roverPos.x, roverPos.z) + 0.35, roverPos.z] as [number, number, number],
      ...waypoints.map((w) => [w.x, sampleDtmElevation(dtm, w.x, w.z) + 0.35, w.z] as [number, number, number]),
    ];
  }, [dtm, roverPos.x, roverPos.z, waypoints]);

  const trailLinePoints = useMemo(() => {
    if (trailPoints.length < 2) return null;
    return trailPoints.map(([tx, tz]) => [tx, sampleDtmElevation(dtm, tx, tz) + 0.14, tz] as [number, number, number]);
  }, [dtm, trailPoints]);

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.12,
        outputColorSpace: THREE.SRGBColorSpace,
      }}
      camera={{ position: [0, 1.55, -0.5], fov: cameraPreset === 'first_person' ? 58 : 44, near: 0.1, far: 2200 }}
    >
      <color attach="background" args={[dustStormActive ? '#77716a' : '#9b9690']} />
      <fog attach="fog" args={[dustStormActive ? '#817b74' : '#a09b94', dustStormActive ? 110 : 520, dustStormActive ? 380 : 1250]} />

      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={0.8} color="#f2eee8" position={[0, 12, 4]} scale={[24, 24, 1]} rotation={[Math.PI / 2, 0, 0]} />
        <Lightformer form="rect" intensity={0.35} color="#c6c8c9" position={[-10, 6, -10]} scale={[16, 12, 1]} target={[0, 0, 0]} />
      </Environment>

      <hemisphereLight args={['#d8d7d3', '#59534d', 0.5]} />
      <directionalLight
        position={[24, 24, 16]}
        intensity={dustStormActive ? 0.85 : 1.7}
        color="#fff4e5"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-14, 10, -14]} intensity={0.18} color="#d1d4d6" />

      <Suspense fallback={null}>
        {dtm && <HiriseDtmTerrain dtm={dtm} onTerrainClick={onTerrainClick} />}
        <RoverModel dtm={dtm} x={roverPos.x} z={roverPos.z} yaw={roverPos.yaw} />
      </Suspense>

      <DustParticles active={dustStormActive} />


      {trailLinePoints && <Line points={trailLinePoints} color="#22c55e" lineWidth={2.0} />}

      {routePoints && routePoints.length >= 2 && (
        <Line points={routePoints} color="#38bdf8" lineWidth={2.5} dashed dashSize={0.6} gapSize={0.3} />
      )}

      {waypoints.map((wp) => (
        <mesh key={wp.id} position={[wp.x, sampleDtmElevation(dtm, wp.x, wp.z) + 0.55, wp.z]}>
          <cylinderGeometry args={[0.1, 0.1, 1.1, 12]} />
          <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.65} />
        </mesh>
      ))}

      {/* Scientific Targets */}
      {AUTHORED_TARGETS.map((tgt) => {
        const isSelected = tgt.id === selectedTargetId;
        const isInspected = inspectedTargetIds.includes(tgt.id);
        const color = isInspected ? '#22c55e' : isSelected ? '#38bdf8' : '#f59e0b';
        return (
          <group
            key={tgt.id}
            position={[tgt.x, sampleDtmElevation(dtm, tgt.x, tgt.z) + 0.1, tgt.z]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectTarget(tgt.id);
            }}
          >
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.9, 1.25, 32]} />
              <meshBasicMaterial color={color} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, 0.7, 0]}>
              <octahedronGeometry args={[0.34, 0]} />
              <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.7} />
            </mesh>
          </group>
        );
      })}

      <CameraController
        dtm={dtm}
        roverPos={roverPos}
        mastPanYaw={mastPanYaw}
        cameraPreset={cameraPreset}
        controlsRef={controlsRef}
      />

      <OrbitControls
        ref={controlsRef}
        enablePan={cameraPreset === 'top_down'}
        enableZoom
        enableRotate={cameraPreset === 'top_down' || cameraPreset === 'first_person'}
        minDistance={1.5}
        maxDistance={1000}
        maxPolarAngle={Math.PI / 2 - 0.03}
      />
    </Canvas>
  );
};
