import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  PanResponder,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
const NativeWebView = WebView as unknown as React.ComponentType<any>;
import { Asset } from 'expo-asset';
import * as FileSystem from 'expo-file-system/legacy';
import { getModelAssetModule } from '../constants/modelAssets';
import { SpaceforgeTheme } from '../constants/theme';

export interface MarsMissionViewportProps {
  modelFile: string;
  paused: boolean;
  solarTilted: boolean;
  cameraMode?: 'chase' | 'top' | 'rover';
  dustStorm?: boolean;
  fullScreen?: boolean;
  onTelemetry?: (data: { x: number; z: number; headingDeg: number; nearWaypoint: boolean }) => void;
  onDriveTick?: (distanceDelta: number) => void;
}

const MARS_GAME_HTML = `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { width: 100%; height: 100%; overflow: hidden; background: #2B1610; touch-action: none; }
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
    import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
    import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

    const post = (payload) => {
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(JSON.stringify(payload));
      }
    };

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#3B1D14');
    scene.fog = new THREE.FogExp2('#3B1D14', 0.022);

    const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 150);
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    document.body.appendChild(renderer.domElement);

    // Martian Lighting
    scene.add(new THREE.HemisphereLight(0xffcfb3, 0x3b1d14, 1.1));
    const sun = new THREE.DirectionalLight(0xffe0c2, 2.2);
    sun.position.set(15, 22, 10);
    scene.add(sun);

    // Procedural Mars Terrain with Craters, Dunes & Vertex Colors
    const terrainGeo = new THREE.PlaneGeometry(90, 90, 96, 96);
    terrainGeo.rotateX(-Math.PI / 2);
    const pos = terrainGeo.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    function crater(x, z, cx, cz, r, d) {
      const dist = Math.hypot(x - cx, z - cz);
      if (dist > r * 1.4) return 0;
      const n = dist / r;
      if (n < 1.0) return -d * (1 - n * n);
      const rim = Math.exp(-Math.pow((n - 1.05) * 4.5, 2));
      return d * 0.35 * rim;
    }

    function terrainHeight(x, z) {
      let h = Math.sin(x * 0.11) * Math.cos(z * 0.11) * 0.55;
      h += Math.sin(x * 0.42 + z * 0.28) * 0.14; // wind ripples
      h += crater(x, z, 6, -8, 4.2, 0.9);
      h += crater(x, z, -8, -10, 5.0, 1.1);
      h += crater(x, z, 11, 7, 3.8, 0.8);
      return h;
    }

    const cRust = new THREE.Color(0xb55635);
    const cDark = new THREE.Color(0x5d2b1d);
    const cOchre = new THREE.Color(0xd27c54);
    const tmpColor = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const h = terrainHeight(x, z);
      pos.setY(i, h);
      const t = Math.max(0, Math.min(1, (h + 1.0) / 2.0));
      if (t < 0.45) {
        tmpColor.copy(cDark).lerp(cRust, t / 0.45);
      } else {
        tmpColor.copy(cRust).lerp(cOchre, (t - 0.45) / 0.55);
      }
      colors[i * 3] = tmpColor.r;
      colors[i * 3 + 1] = tmpColor.g;
      colors[i * 3 + 2] = tmpColor.b;
    }
    terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    terrainGeo.computeVertexNormals();
    const terrainMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.92,
      metalness: 0.04,
      flatShading: true,
    });
    const terrain = new THREE.Mesh(terrainGeo, terrainMat);
    scene.add(terrain);

    // Floating Martian Dust Particles
    const dustCount = 180;
    const dustGeo = new THREE.BufferGeometry();
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 45;
      dustPos[i * 3 + 1] = Math.random() * 5 + 0.3;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 45;
    }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({ color: 0xe8a582, size: 0.09, transparent: true, opacity: 0.45 });
    scene.add(new THREE.Points(dustGeo, dustMat));

    // Scattered Martian Rocks
    const rockGeo = new THREE.DodecahedronGeometry(0.45, 0);
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x6b3222, roughness: 0.95 });
    for (let i = 0; i < 28; i++) {
      const rx = (Math.sin(i * 12.9898) * 43758.5453 % 1) * 50 - 25;
      const rz = (Math.cos(i * 78.233) * 19341.123 % 1) * 50 - 25;
      if (Math.hypot(rx, rz) < 3.5) continue;
      const rock = new THREE.Mesh(rockGeo, rockMat);
      const s = 0.5 + (i % 4) * 0.35;
      rock.scale.set(s, s * 0.7, s);
      rock.position.set(rx, terrainHeight(rx, rz) + 0.15 * s, rz);
      scene.add(rock);
    }

    // Science Waypoint Beacons
    const waypoints = [
      { x: 6, z: -8 },
      { x: -9, z: -12 },
      { x: 11, z: 7 },
    ];
    const beaconGeo = new THREE.CylinderGeometry(0.18, 0.18, 2.2, 12);
    const beaconMat = new THREE.MeshBasicMaterial({ color: 0x39d98a, transparent: true, opacity: 0.75 });
    waypoints.forEach((wp) => {
      const beacon = new THREE.Mesh(beaconGeo, beaconMat);
      beacon.position.set(wp.x, terrainHeight(wp.x, wp.z) + 1.1, wp.z);
      scene.add(beacon);
    });

    // Rover Container
    const roverGroup = new THREE.Group();
    scene.add(roverGroup);

    // Fallback box if GLB is still loading
    const fallbackMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.6, 1.4),
      new THREE.MeshStandardMaterial({ color: 0xd97735, roughness: 0.5 })
    );
    fallbackMesh.position.y = 0.4;
    roverGroup.add(fallbackMesh);

    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('https://unpkg.com/three@0.160.0/examples/jsm/libs/draco/');
    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(dracoLoader);

    window.loadRoverBase64 = (base64) => {
      try {
        const binary = atob(base64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        gltfLoader.parse(bytes.buffer, '', (gltf) => {
          roverGroup.remove(fallbackMesh);
          const model = gltf.scene;
          const box = new THREE.Box3().setFromObject(model);
          const size = new THREE.Vector3();
          box.getSize(size);
          const maxDim = Math.max(size.x, size.y, size.z) || 1;
          const scale = 1.6 / maxDim;
          model.scale.setScalar(scale);
          const scaledBox = new THREE.Box3().setFromObject(model);
          model.position.y = -scaledBox.min.y;
          roverGroup.add(model);
          post({ type: 'ready' });
        });
      } catch (e) {
        post({ type: 'error', message: String(e) });
      }
    };

    // Rover Physics State
    let rx = 0, rz = 0, yaw = 0;
    let joyX = 0, joyY = 0;
    let isPaused = false;
    let camMode = 'chase';

    window.setJoystick = (x, y) => { joyX = x; joyY = y; };
    window.setPaused = (p) => { isPaused = p; };
    window.setCameraMode = (m) => { camMode = m; };
    window.setDustStorm = (active) => {
      scene.fog.density = active ? 0.055 : 0.022;
      scene.background.set(active ? '#5A2A1A' : '#3B1D14');
      dustMat.opacity = active ? 0.85 : 0.45;
    };

    let lastTick = performance.now();
    let telemetryTimer = 0;

    function animate(now) {
      requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - lastTick) / 1000);
      lastTick = now;

      if (!isPaused && (Math.abs(joyX) > 0.08 || Math.abs(joyY) > 0.08)) {
        const turnSpeed = 2.0;
        const moveSpeed = 4.2;
        yaw -= joyX * turnSpeed * dt;
        const forward = -joyY * moveSpeed * dt;
        rx += Math.sin(yaw) * forward;
        rz += Math.cos(yaw) * forward;
        rx = Math.max(-34, Math.min(34, rx));
        rz = Math.max(-34, Math.min(34, rz));

        telemetryTimer += dt;
        if (telemetryTimer > 0.25) {
          telemetryTimer = 0;
          const nearWaypoint = waypoints.some((wp) => Math.hypot(wp.x - rx, wp.z - rz) < 3.2);
          const headingDeg = Math.round(((yaw * 180) / Math.PI) % 360 + 360) % 360;
          post({
            type: 'telemetry',
            x: Number(rx.toFixed(1)),
            z: Number(rz.toFixed(1)),
            headingDeg,
            nearWaypoint,
            distDelta: Math.abs(forward) * 10,
          });
        }
      }

      const ry = terrainHeight(rx, rz);
      roverGroup.position.set(rx, ry, rz);
      roverGroup.rotation.y = yaw;

      // Smooth Camera Modes: chase | top | rover
      let camDist = 4.8, camHeight = 2.6, lookY = 0.6;
      if (camMode === 'top') {
        camDist = 0.5;
        camHeight = 14.0;
        lookY = 0;
      } else if (camMode === 'rover') {
        camDist = 2.3;
        camHeight = 1.2;
        lookY = 0.5;
      }
      const targetCamX = rx - Math.sin(yaw) * camDist;
      const targetCamZ = rz - Math.cos(yaw) * camDist;
      camera.position.lerp(new THREE.Vector3(targetCamX, ry + camHeight, targetCamZ), 0.12);
      camera.lookAt(rx, ry + lookY, rz);

      renderer.render(scene, camera);
    }

    requestAnimationFrame(animate);
    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });
    post({ type: 'booted' });
  </script>
</body>
</html>`;

export function MarsMissionViewport({
  modelFile,
  paused,
  cameraMode = 'chase',
  dustStorm = false,
  fullScreen = false,
  onTelemetry,
  onDriveTick,
}: MarsMissionViewportProps) {
  const webviewRef = useRef<WebView | null>(null);
  const [loading, setLoading] = useState(true);
  const [joyPos, setJoyPos] = useState({ x: 0, y: 0 });
  const maxRadius = 36;

  const sendJoystick = useCallback((nx: number, ny: number) => {
    webviewRef.current?.injectJavaScript(`window.setJoystick(${nx.toFixed(2)}, ${ny.toFixed(2)}); true;`);
  }, []);

  useEffect(() => {
    webviewRef.current?.injectJavaScript(`window.setPaused(${paused ? 'true' : 'false'}); true;`);
  }, [paused]);

  useEffect(() => {
    webviewRef.current?.injectJavaScript(`window.setCameraMode("${cameraMode}"); true;`);
  }, [cameraMode]);

  useEffect(() => {
    webviewRef.current?.injectJavaScript(`window.setDustStorm(${dustStorm ? 'true' : 'false'}); true;`);
  }, [dustStorm]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderMove: (_, gesture) => {
          const dist = Math.hypot(gesture.dx, gesture.dy);
          const clamped = Math.min(dist, maxRadius);
          const angle = Math.atan2(gesture.dy, gesture.dx);
          const x = Math.cos(angle) * clamped;
          const y = Math.sin(angle) * clamped;
          setJoyPos({ x, y });
          sendJoystick(x / maxRadius, y / maxRadius);
        },
        onPanResponderRelease: () => {
          setJoyPos({ x: 0, y: 0 });
          sendJoystick(0, 0);
        },
        onPanResponderTerminate: () => {
          setJoyPos({ x: 0, y: 0 });
          sendJoystick(0, 0);
        },
      }),
    [sendJoystick]
  );

  const loadModel = useCallback(async () => {
    try {
      const mod = getModelAssetModule(modelFile);
      if (!mod) {
        setLoading(false);
        return;
      }
      const asset = Asset.fromModule(mod);
      await asset.downloadAsync();
      const uri = asset.localUri ?? asset.uri;
      if (!uri) {
        setLoading(false);
        return;
      }
      const base64 = await FileSystem.readAsStringAsync(uri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      webviewRef.current?.injectJavaScript(`window.loadRoverBase64("${base64}"); true;`);
    } catch {
      setLoading(false);
    }
  }, [modelFile]);

  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'booted') {
        loadModel();
      } else if (data.type === 'ready' || data.type === 'error') {
        setLoading(false);
      } else if (data.type === 'telemetry') {
        onTelemetry?.({
          x: data.x,
          z: data.z,
          headingDeg: data.headingDeg,
          nearWaypoint: Boolean(data.nearWaypoint),
        });
        if (data.distDelta > 0) {
          onDriveTick?.(data.distDelta);
        }
      }
    } catch {
      // ignore malformed messages
    }
  };

  return (
    <View style={[styles.container, fullScreen && styles.containerFull]}>
      <NativeWebView
        ref={webviewRef}
        source={{ html: MARS_GAME_HTML }}
        style={styles.webview}
        onMessage={handleMessage}
        javaScriptEnabled
        originWhitelist={['*']}
        scrollEnabled={false}
      />

      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator color={SpaceforgeTheme.colors.primaryOrange} />
          <Text style={styles.loadingText}>Loading Mars Terrain & Rover...</Text>
        </View>
      )}

      {/* Virtual Touchscreen Joystick */}
      <View style={styles.joystickBase} {...panResponder.panHandlers}>
        <View
          style={[
            styles.joystickKnob,
            { transform: [{ translateX: joyPos.x }, { translateY: joyPos.y }] },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 300,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#2B1610',
    borderWidth: 1,
    borderColor: SpaceforgeTheme.colors.border,
  },
  containerFull: {
    flex: 1,
    height: undefined,
    borderRadius: 0,
    borderWidth: 0,
  },
  webview: { flex: 1, backgroundColor: 'transparent' },
  loadingOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(43, 22, 16, 0.8)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  loadingText: { color: '#FFFDF8', fontSize: 12, fontWeight: '600' },
  joystickBase: {
    position: 'absolute',
    bottom: 14,
    left: 14,
    width: 92,
    height: 92,
    borderRadius: 46,
    backgroundColor: 'rgba(255, 253, 248, 0.18)',
    borderWidth: 2,
    borderColor: 'rgba(255, 253, 248, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  joystickKnob: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: SpaceforgeTheme.colors.primaryOrange,
    borderWidth: 2,
    borderColor: '#FFFDF8',
  },
});
