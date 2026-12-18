import React, { Suspense, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, Line, OrbitControls, useGLTF } from '@react-three/drei';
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

function sampleGroundHeight(
  terrainGroup: THREE.Group | null,
  dtm: HiriseDtmDataset | null,
  x: number,
  z: number,
  raycaster: THREE.Raycaster,
  origin: THREE.Vector3,
  down: THREE.Vector3,
): number {
  if (terrainGroup) {
    origin.set(x, 24, z);
    raycaster.set(origin, down);
    const hits = raycaster.intersectObject(terrainGroup, true);
    if (hits.length > 0) return hits[0].point.y;
  }
  return sampleDtmElevation(dtm, x, z);
}

function lerpAngle(current: number, target: number, t: number): number {
  let diff = ((target - current + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * t;
}

const RoverModel: React.FC<{
  dtm: HiriseDtmDataset | null;
  terrainGroupRef: React.RefObject<THREE.Group>;
  x: number;
  z: number;
  yaw: number;
}> = ({ dtm, terrainGroupRef, x, z, yaw }) => {
  const { scene } = useGLTF('/models/opportunity.glb');
  const groupRef = useRef<THREE.Group>(null);
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const origin = useMemo(() => new THREE.Vector3(), []);
  const down = useMemo(() => new THREE.Vector3(0, -1, 0), []);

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

  const smoothPos = useRef(new THREE.Vector3(x, 0, z));
  const smoothYaw = useRef(yaw);
  const smoothPitch = useRef(0);
  const smoothRoll = useRef(0);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const t = 1 - Math.exp(-18 * Math.min(0.05, delta));

    smoothPos.current.x = THREE.MathUtils.lerp(smoothPos.current.x, x, t);
    smoothPos.current.z = THREE.MathUtils.lerp(smoothPos.current.z, z, t);
    smoothYaw.current = lerpAngle(smoothYaw.current, yaw, t);

    const sx = smoothPos.current.x;
    const sz = smoothPos.current.z;
    const syaw = smoothYaw.current;

    const y = sampleGroundHeight(terrainGroupRef.current, dtm, sx, sz, raycaster, origin, down);
    smoothPos.current.y = THREE.MathUtils.lerp(smoothPos.current.y, y, t);

    // Sample GLB surface at front/back/left/right wheel offsets for realistic chassis tilt
    const wheelSpan = 0.85;
    const sinY = Math.sin(syaw);
    const cosY = Math.cos(syaw);
    const yFront = sampleGroundHeight(terrainGroupRef.current, dtm, sx + sinY * wheelSpan, sz + cosY * wheelSpan, raycaster, origin, down);
    const yBack = sampleGroundHeight(terrainGroupRef.current, dtm, sx - sinY * wheelSpan, sz - cosY * wheelSpan, raycaster, origin, down);
    const yRight = sampleGroundHeight(terrainGroupRef.current, dtm, sx + cosY * wheelSpan, sz - sinY * wheelSpan, raycaster, origin, down);
    const yLeft = sampleGroundHeight(terrainGroupRef.current, dtm, sx - cosY * wheelSpan, sz + sinY * wheelSpan, raycaster, origin, down);

    const targetPitch = THREE.MathUtils.clamp(-Math.atan2(yFront - yBack, wheelSpan * 2), -0.35, 0.35);
    const targetRoll = THREE.MathUtils.clamp(Math.atan2(yRight - yLeft, wheelSpan * 2), -0.35, 0.35);
    const { pitchRad, rollRad } = sampleDtmSlope(dtm, sx, sz, syaw);

    smoothPitch.current = THREE.MathUtils.lerp(smoothPitch.current, targetPitch || pitchRad * 0.45, t);
    smoothRoll.current = THREE.MathUtils.lerp(smoothRoll.current, targetRoll || rollRad * 0.45, t);

    groupRef.current.position.copy(smoothPos.current);
    groupRef.current.rotation.order = 'YXZ';
    groupRef.current.rotation.y = syaw;
    groupRef.current.rotation.x = smoothPitch.current;
    groupRef.current.rotation.z = smoothRoll.current;
  });

  return (
    <group ref={groupRef}>
      <primitive object={roverClone} />
    </group>
  );
};

/**
 * Renders the repository's 8K-textured Mars surface GLB model (public/models/mars_surface_terrain_model.glb)
 * upgraded to PBR MeshStandardMaterial.
 */
const MarsGlbGround: React.FC<{
  terrainGroupRef: React.RefObject<THREE.Group>;
  onTerrainClick?: (x: number, z: number) => void;
}> = ({ terrainGroupRef, onTerrainClick }) => {
  const { scene } = useGLTF('/models/mars_surface_terrain_model.glb');

  const terrainModel = useMemo(() => {
    const root = scene.clone(true);
    const scale = 5.2;
    root.scale.set(scale, scale, scale);
    root.position.set(-6.677 * scale, 2.2225 * scale, 6.713 * scale);
    root.updateMatrixWorld(true);

    root.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.receiveShadow = true;
      mesh.castShadow = true;

      const oldMat = mesh.material as THREE.MeshStandardMaterial;
      const baseMap = oldMat?.map;
      if (baseMap) {
        baseMap.generateMipmaps = true;
        baseMap.minFilter = THREE.LinearMipmapLinearFilter;
        baseMap.magFilter = THREE.LinearFilter;
        baseMap.anisotropy = 16;
        baseMap.colorSpace = THREE.SRGBColorSpace;
        baseMap.needsUpdate = true;
      }

      mesh.material = new THREE.MeshStandardMaterial({
        map: baseMap,
        color: new THREE.Color('#c8764b'),
        roughness: 0.92,
        metalness: 0.04,
      });
    });

    return root;
  }, [scene]);

  return (
    <group
      ref={terrainGroupRef}
      onClick={(e) => {
        if (!onTerrainClick) return;
        e.stopPropagation();
        onTerrainClick(Number(e.point.x.toFixed(1)), Number(e.point.z.toFixed(1)));
      }}
    >
      <primitive object={terrainModel} />
    </group>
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
  terrainGroupRef: React.RefObject<THREE.Group>;
  roverPos: { x: number; z: number; yaw: number };
  mastPanYaw: number;
  cameraPreset: CameraPreset;
  controlsRef: React.MutableRefObject<OrbitControlsImpl | null>;
}> = ({ dtm, terrainGroupRef, roverPos, mastPanYaw, cameraPreset, controlsRef }) => {
  const { camera } = useThree();
  const desiredPos = useMemo(() => new THREE.Vector3(), []);
  const desiredTarget = useMemo(() => new THREE.Vector3(), []);
  const prevPresetRef = useRef<CameraPreset>(cameraPreset);
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const origin = useMemo(() => new THREE.Vector3(), []);
  const down = useMemo(() => new THREE.Vector3(0, -1, 0), []);

  useFrame((_, delta) => {
    const ry = sampleGroundHeight(terrainGroupRef.current, dtm, roverPos.x, roverPos.z, raycaster, origin, down);
    const smooth = 1 - Math.exp(-12 * Math.min(0.05, delta));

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
      desiredPos.set(roverPos.x, ry + 28, roverPos.z + 12);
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
  const terrainGroupRef = useRef<THREE.Group>(null);

  const routePoints = useMemo(() => {
    if (waypoints.length === 0) return null;
    return [
      [roverPos.x, 0.35, roverPos.z] as [number, number, number],
      ...waypoints.map((w) => [w.x, 0.35, w.z] as [number, number, number]),
    ];
  }, [roverPos.x, roverPos.z, waypoints]);

  const trailLinePoints = useMemo(() => {
    if (trailPoints.length < 2) return null;
    return trailPoints.map(([tx, tz]) => [tx, 0.18, tz] as [number, number, number]);
  }, [trailPoints]);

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
      camera={{ position: [0, 1.55, -0.5], fov: cameraPreset === 'first_person' ? 58 : 44, near: 0.1, far: 300 }}
    >
      <color attach="background" args={[dustStormActive ? '#633420' : '#b88869']} />
      <fog attach="fog" args={[dustStormActive ? '#733e26' : '#b58465', dustStormActive ? 14 : 32, dustStormActive ? 54 : 115]} />

      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.6} color="#ffd8b8" position={[0, 12, 4]} scale={[24, 24, 1]} rotation={[Math.PI / 2, 0, 0]} />
        <Lightformer form="rect" intensity={1.4} color="#a9c6e8" position={[-10, 6, -10]} scale={[16, 12, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.2} color="#b85d38" position={[0, -5, 0]} scale={[24, 24, 1]} rotation={[-Math.PI / 2, 0, 0]} />
      </Environment>

      <hemisphereLight args={['#f5cfb3', '#6e3b28', 0.9]} />
      <directionalLight
        position={[24, 24, 16]}
        intensity={dustStormActive ? 1.4 : 2.35}
        color="#ffdfb8"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-14, 10, -14]} intensity={0.7} color="#ffd0ad" />

      <Suspense fallback={null}>
        <MarsGlbGround terrainGroupRef={terrainGroupRef} onTerrainClick={onTerrainClick} />
        <RoverModel dtm={dtm} terrainGroupRef={terrainGroupRef} x={roverPos.x} z={roverPos.z} yaw={roverPos.yaw} />
      </Suspense>

      <DustParticles active={dustStormActive} />

      {trailLinePoints && <Line points={trailLinePoints} color="#22c55e" lineWidth={2.0} />}

      {routePoints && routePoints.length >= 2 && (
        <Line points={routePoints} color="#38bdf8" lineWidth={2.5} dashed dashSize={0.6} gapSize={0.3} />
      )}

      {waypoints.map((wp) => (
        <mesh key={wp.id} position={[wp.x, 0.55, wp.z]}>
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
            position={[tgt.x, 0.14, tgt.z]}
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
        terrainGroupRef={terrainGroupRef}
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
        maxDistance={65}
        maxPolarAngle={Math.PI / 2 - 0.03}
      />
    </Canvas>
  );
};
