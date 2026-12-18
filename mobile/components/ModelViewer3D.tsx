import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
const NativeWebView = WebView as unknown as React.ComponentType<any>;
import { Asset } from 'expo-asset';
import * as FileSystem from 'expo-file-system/legacy';
import { getModelAssetModule } from '../constants/modelAssets';
import { SpaceforgeTheme } from '../constants/theme';

interface ModelViewer3DProps {
  modelFile?: string;
  modelName: string;
  height?: number;
}

const VIEWER_HTML = `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { width: 100%; height: 100%; overflow: hidden; background: #0B111E; touch-action: none; }
    canvas { display: block; width: 100%; height: 100%; outline: none; }
  </style>
  <script type="importmap">
    {
      "imports": {
        "three": "https://unpkg.com/three@0.160.0/build/three.module.js",
        "three/addons/": "https://unpkg.com/three@0.160.0/examples/jsm/"
      }
    }
  </script>
</head>
<body>
  <script type="module">
    import * as THREE from 'three';
    import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
    import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
    import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

    const post = (payload) => {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify(payload));
      }
    };

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0B111E');

    const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.05, 100);
    camera.position.set(2.4, 1.5, 2.8);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    document.body.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.enablePan = true;
    controls.enableZoom = true;
    controls.minDistance = 1.0;
    controls.maxDistance = 10.0;
    controls.touches = {
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_PAN
    };

    // Studio + space lighting
    scene.add(new THREE.AmbientLight(0xdbeafe, 1.2));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.9);
    rimLight.position.set(-5, 2, -4);
    scene.add(rimLight);
    const fillLight = new THREE.DirectionalLight(0xfef3c7, 0.6);
    fillLight.position.set(0, -4, 3);
    scene.add(fillLight);

    // Subtle reference grid
    const grid = new THREE.GridHelper(6, 12, 0x1e293b, 0x111827);
    grid.position.y = -1.05;
    scene.add(grid);

    let currentModel = null;
    const loader = new GLTFLoader();
    const draco = new DRACOLoader();
    draco.setDecoderPath('https://unpkg.com/three@0.160.0/examples/jsm/libs/draco/');
    loader.setDRACOLoader(draco);

    function resetCamera() {
      camera.position.set(2.4, 1.5, 2.8);
      controls.target.set(0, 0, 0);
      controls.update();
    }

    function base64ToArrayBuffer(base64) {
      const binary = atob(base64);
      const len = binary.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      return bytes.buffer;
    }

    function loadGlbBase64(base64) {
      try {
        const buffer = base64ToArrayBuffer(base64);
        loader.parse(
          buffer,
          '',
          (gltf) => {
            if (currentModel) scene.remove(currentModel);
            const root = gltf.scene;
            const box = new THREE.Box3().setFromObject(root);
            const size = box.getSize(new THREE.Vector3());
            const center = box.getCenter(new THREE.Vector3());
            const maxDim = Math.max(size.x, size.y, size.z) || 1;
            const scale = 2.0 / maxDim;
            root.scale.setScalar(scale);
            root.position.sub(center.multiplyScalar(scale));
            scene.add(root);
            currentModel = root;
            resetCamera();
            post({ type: 'LOADED' });
          },
          (err) => {
            post({ type: 'ERROR', message: err?.message || 'Failed to parse GLB' });
          }
        );
      } catch (e) {
        post({ type: 'ERROR', message: e?.message || 'Failed to decode GLB' });
      }
    }

    window.addEventListener('message', (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === 'LOAD_GLB' && msg.base64) loadGlbBase64(msg.base64);
        if (msg.type === 'RESET_CAMERA') resetCamera();
      } catch {}
    });
    document.addEventListener('message', (event) => {
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === 'LOAD_GLB' && msg.base64) loadGlbBase64(msg.base64);
        if (msg.type === 'RESET_CAMERA') resetCamera();
      } catch {}
    });

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    function animate() {
      requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    }
    animate();
    post({ type: 'READY' });
  </script>
</body>
</html>`;

export function ModelViewer3D({ modelFile, modelName, height = 260 }: ModelViewer3DProps) {
  const webViewRef = useRef<WebView>(null);
  const [webReady, setWebReady] = useState(false);
  const [base64Data, setBase64Data] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const assetModule = useMemo(() => getModelAssetModule(modelFile), [modelFile]);

  useEffect(() => {
    let cancelled = false;
    setBase64Data(null);
    setError(null);

    if (!assetModule) {
      setLoading(false);
      return;
    }

    setLoading(true);
    (async () => {
      try {
        const asset = Asset.fromModule(assetModule);
        await asset.downloadAsync();
        const uri = asset.localUri || asset.uri;
        if (!uri) throw new Error('Asset URI unavailable');
        const b64 = await FileSystem.readAsStringAsync(uri, {
          encoding: FileSystem.EncodingType.Base64,
        });
        if (!cancelled) {
          setBase64Data(b64);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load 3D asset');
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [assetModule]);

  useEffect(() => {
    if (webReady && base64Data && webViewRef.current) {
      webViewRef.current.postMessage(JSON.stringify({ type: 'LOAD_GLB', base64: base64Data }));
    }
  }, [webReady, base64Data]);

  const handleMessage = useCallback((event: WebViewMessageEvent) => {
    try {
      const msg = JSON.parse(event.nativeEvent.data);
      if (msg.type === 'READY') setWebReady(true);
      if (msg.type === 'LOADED') setLoading(false);
      if (msg.type === 'ERROR') {
        setError(msg.message || '3D render error');
        setLoading(false);
      }
    } catch {
      // ignore non-JSON messages
    }
  }, []);

  const handleResetView = () => {
    webViewRef.current?.postMessage(JSON.stringify({ type: 'RESET_CAMERA' }));
  };

  if (!assetModule) {
    return (
      <View style={[styles.stage, styles.centered, { height }]}>
        <Text style={styles.title}>3D Model Unavailable</Text>
        <Text style={styles.body}>
          No verified .glb asset is bundled for {modelName} in this build.
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.stage, { height }]}>
      <NativeWebView
        ref={webViewRef}
        source={{ html: VIEWER_HTML }}
        style={styles.webview}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled
        onMessage={handleMessage}
        scrollEnabled={false}
        bounces={false}
      />

      {loading && (
        <View style={styles.overlay}>
          <ActivityIndicator size="small" color={SpaceforgeTheme.colors.terracotta} />
          <Text style={styles.overlayText}>Loading {modelName}...</Text>
        </View>
      )}

      {error && (
        <View style={styles.overlay}>
          <Text style={styles.title}>3D Viewer Error</Text>
          <Text style={styles.body}>{error}</Text>
        </View>
      )}

      {!loading && !error && (
        <View style={styles.controlsBar} pointerEvents="box-none">
          <Text style={styles.hintText}>Drag to rotate · Pinch to zoom</Text>
          <Pressable onPress={handleResetView} style={styles.resetBtn} accessibilityRole="button">
            <Text style={styles.resetBtnText}>Reset</Text>
          </Pressable>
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
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.stageBorder,
    overflow: 'hidden',
    position: 'relative',
  },
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 8,
  },
  webview: {
    flex: 1,
    backgroundColor: '#0B111E',
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(11, 17, 30, 0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    gap: 10,
  },
  overlayText: {
    color: SpaceforgeTheme.colors.stageText,
    fontSize: 13,
    fontWeight: '600',
  },
  controlsBar: {
    position: 'absolute',
    bottom: 10,
    left: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  hintText: {
    color: 'rgba(226, 232, 240, 0.78)',
    fontSize: 11,
    fontWeight: '500',
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  resetBtn: {
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.35)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  resetBtnText: {
    color: '#F8FAFC',
    fontSize: 11,
    fontWeight: '600',
  },
  title: {
    color: SpaceforgeTheme.colors.stageText,
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
  body: {
    color: SpaceforgeTheme.colors.stageMuted,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
});
