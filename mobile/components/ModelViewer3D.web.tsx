import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { SpaceforgeTheme } from '../constants/theme';
import { AppIcon } from './AppIcons';
import { OrbitLoader } from './OrbitLoader';

interface ModelViewer3DProps {
  modelFile?: string;
  modelName: string;
  height?: number;
}

export function ModelViewer3D({ modelFile, modelName, height = 300 }: ModelViewer3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const defaultCamPosRef = useRef<THREE.Vector3>(new THREE.Vector3(2.8, 1.8, 2.8));

  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error' | 'unavailable'>(
    modelFile ? 'loading' : 'unavailable'
  );
  const [progress, setProgress] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const [retryToken, setRetryToken] = useState(0);

  const handleReset = useCallback(() => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.copy(defaultCamPosRef.current);
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  }, []);

  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  useEffect(() => {
    if (!modelFile) {
      setStatus('unavailable');
      return;
    }
    const container = containerRef.current;
    if (!container) return;

    setStatus('loading');
    setProgress(0);
    setErrorMsg(null);

    const width = container.clientWidth || 360;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(SpaceforgeTheme.colors.stageDark);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.01, 1000);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 1.1);
    scene.add(ambient);
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(0x88b4ff, 0.9);
    fillLight.position.set(-6, 2, -4);
    scene.add(fillLight);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enablePan = true;
    controls.autoRotate = autoRotate;
    controls.autoRotateSpeed = 1.2;
    controlsRef.current = controls;

    let disposed = false;
    let animId = 0;

    const loader = new GLTFLoader();
    loader.load(
      modelFile,
      (gltf) => {
        if (disposed) return;
        const root = gltf.scene;

        // Center and fit model to viewport
        const box = new THREE.Box3().setFromObject(root);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());
        const maxDim = Math.max(size.x, size.y, size.z) || 1;
        const scale = 2.2 / maxDim;
        root.scale.setScalar(scale);
        root.position.sub(center.multiplyScalar(scale));
        scene.add(root);

        const fitPos = new THREE.Vector3(2.4, 1.5, 2.6);
        defaultCamPosRef.current.copy(fitPos);
        camera.position.copy(fitPos);
        controls.target.set(0, 0, 0);
        controls.update();

        setProgress(100);
        setStatus('ready');
      },
      (xhr) => {
        if (disposed) return;
        if (xhr.total > 0) {
          setProgress((xhr.loaded / xhr.total) * 100);
        } else {
          setProgress(null);
        }
      },
      () => {
        if (disposed) return;
        setStatus('error');
        setErrorMsg('Failed to load 3D model asset.');
      }
    );

    const animate = () => {
      if (disposed) return;
      animId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 360;
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
      renderer.setSize(w, height);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
      controls.dispose();
      renderer.dispose();
    };
  }, [modelFile, height, retryToken]);

  if (status === 'unavailable') {
    return (
      <View style={[styles.stage, styles.centered, { height }]}>
        <Text style={styles.unavailableTitle}>3D Model Unavailable</Text>
        <Text style={styles.unavailableBody}>
          No verified .glb asset is bundled for {modelName} in this build.
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.stage, { height }]}>
      <div
        ref={containerRef}
        style={{ width: '100%', height: '100%', touchAction: 'none', cursor: 'grab' }}
      />

      {status === 'loading' && (
        <View style={styles.overlay}>
          <OrbitLoader label={`Loading ${modelName}`} progress={progress} dark />
        </View>
      )}

      {status === 'error' && (
        <View style={styles.overlay}>
          <Text style={styles.errorText}>{errorMsg}</Text>
          <Pressable
            onPress={() => setRetryToken((t) => t + 1)}
            style={styles.retryBtn}
            accessibilityRole="button"
          >
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      )}

      {status === 'ready' && (
        <View style={styles.toolbar}>
          <Text style={styles.hintText}>Drag to orbit · Pinch/scroll to zoom</Text>
          <View style={styles.toolbarActions}>
            <Pressable
              onPress={() => setAutoRotate((v) => !v)}
              style={[styles.toolBtn, autoRotate && styles.toolBtnActive]}
              accessibilityRole="button"
              accessibilityLabel="Toggle auto-rotate"
            >
              <Text style={styles.toolBtnText}>{autoRotate ? 'Auto' : 'Paused'}</Text>
            </Pressable>
            <Pressable
              onPress={handleReset}
              style={styles.toolBtn}
              accessibilityRole="button"
              accessibilityLabel="Reset camera"
            >
              <AppIcon name="reset" size={14} color={SpaceforgeTheme.colors.stageText} />
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    width: '100%',
    backgroundColor: SpaceforgeTheme.colors.stageDark,
    borderRadius: SpaceforgeTheme.radii.card,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.stageBorder,
    position: 'relative',
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 6,
  },
  unavailableTitle: {
    color: SpaceforgeTheme.colors.stageText,
    fontSize: 15,
    fontWeight: '600',
  },
  unavailableBody: {
    color: SpaceforgeTheme.colors.stageMuted,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(7, 19, 33, 0.86)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    gap: 12,
  },
  errorText: {
    color: '#F59E9E',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  retryBtn: {
    backgroundColor: SpaceforgeTheme.colors.brandBlue,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
  },
  retryText: {
    color: SpaceforgeTheme.colors.white,
    fontSize: 13,
    fontWeight: '600',
  },
  toolbar: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  hintText: {
    color: SpaceforgeTheme.colors.stageMuted,
    fontSize: 11,
    fontWeight: '500',
  },
  toolbarActions: {
    flexDirection: 'row',
    gap: 6,
  },
  toolBtn: {
    backgroundColor: 'rgba(11, 27, 42, 0.85)',
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.stageBorder,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    minHeight: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  toolBtnActive: {
    borderColor: SpaceforgeTheme.colors.brandBlue,
  },
  toolBtnText: {
    color: SpaceforgeTheme.colors.stageText,
    fontSize: 11,
    fontWeight: '600',
  },
});
