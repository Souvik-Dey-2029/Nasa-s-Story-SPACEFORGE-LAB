import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

// Helper function to load textures with correct glTF orientation (flipY = false) and error recovery
function loadTexture(loader: THREE.TextureLoader, path: string, isColor = false) {
  const texture = loader.load(
    path,
    undefined,
    undefined,
    (err) => {
      console.warn(`[AstronautCanvas] Warning: Texture could not be loaded from ${path}:`, err);
    }
  );
  texture.flipY = false;
  if (isColor) {
    texture.colorSpace = THREE.SRGBColorSpace;
  }
  return texture;
}

interface AstronautCanvasProps {
  isInitiated: boolean;
  mousePos: { x: number; y: number };
  opacity?: number;
  scrollProgress?: number;
}

// AstronautCanvas renders the 3D astronaut floating gracefully in the bottom-right corner
export default function AstronautCanvas({
  isInitiated,
  mousePos,
  opacity = 1,
  scrollProgress = 0,
}: AstronautCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const isInitiatedRef = useRef(isInitiated);
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const animStartTimeRef = useRef<number | null>(null);
  const opacityRef = useRef(opacity);
  const scrollProgressRef = useRef(scrollProgress);
  const mousePosRef = useRef(mousePos);

  // Sync refs
  useEffect(() => {
    isInitiatedRef.current = isInitiated;
    if (isInitiated && !animStartTimeRef.current) {
      animStartTimeRef.current = performance.now();
    }
  }, [isInitiated]);

  useEffect(() => {
    opacityRef.current = opacity;
  }, [opacity]);

  useEffect(() => {
    scrollProgressRef.current = scrollProgress;
  }, [scrollProgress]);

  useEffect(() => {
    mousePosRef.current = mousePos;
  }, [mousePos]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Scene, Camera, and WebGL Renderer
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.set(0, 0, 5.0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;
    container.appendChild(renderer.domElement);

    // 2. Space Lighting Setup
    // Key Sun Light from upper-left casting crisp highlights on helmet & suit
    const sunLight = new THREE.DirectionalLight(0xfffaed, 3.6);
    sunLight.position.set(-5, 6, 4);
    scene.add(sunLight);

    // Earthshine: Blue light reflected up from the Earth atmosphere below
    const earthLight = new THREE.DirectionalLight(0x4da6ff, 1.8);
    earthLight.position.set(2, -5, 2);
    scene.add(earthLight);

    // Rim light from behind to highlight silhouette against deep space
    const rimLight = new THREE.DirectionalLight(0x99ccff, 2.2);
    rimLight.position.set(4, 3, -4);
    scene.add(rimLight);

    // Ambient space light so shadowed folds remain subtly visible
    const ambientLight = new THREE.AmbientLight(0x202634, 0.9);
    scene.add(ambientLight);

    // Dedicated key light for ISS in upper-left to make metallic modules and solar arrays gleam
    const issSunLight = new THREE.DirectionalLight(0xfffaea, 2.8);
    issSunLight.position.set(-7, 8, 5);
    scene.add(issSunLight);

    const issEarthGlow = new THREE.DirectionalLight(0x38bdf8, 1.3);
    issEarthGlow.position.set(-2, -6, 3);
    scene.add(issEarthGlow);

    // 3. Materials Setup using textures from /textures/
    const BASE = import.meta.env.BASE_URL;
    const texLoader = new THREE.TextureLoader();

    // Suit Material (Body, Limbs, Helmet shell)
    const matSuit = new THREE.MeshStandardMaterial({
      map: loadTexture(texLoader, `${BASE}textures/gltf_embedded_0.png`, true),
      normalMap: loadTexture(texLoader, `${BASE}textures/gltf_embedded_2.png`),
      aoMap: loadTexture(texLoader, `${BASE}textures/gltf_embedded_3@channels=R.png`),
      aoMapIntensity: 1.2,
      roughness: 0.65,
      metalness: 0.15,
    });

    // Helmet Visor Material (Reflective gold-tinted space visor)
    const matVisor = new THREE.MeshPhysicalMaterial({
      color: 0x1a1a1a,
      metalness: 0.95,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      reflectivity: 1.0,
    });

    // Life Support Backpack & Gear Material
    const matGear = new THREE.MeshStandardMaterial({
      map: loadTexture(texLoader, `${BASE}textures/gltf_embedded_4.png`, true),
      normalMap: loadTexture(texLoader, `${BASE}textures/gltf_embedded_6.png`),
      aoMap: loadTexture(texLoader, `${BASE}textures/gltf_embedded_7@channels=R.png`),
      aoMapIntensity: 1.2,
      roughness: 0.6,
      metalness: 0.25,
    });

    // 4. Astronaut Root Group for Positioning, Drift & Parallax
    const astronautGroup = new THREE.Group();
    scene.add(astronautGroup);

    // Target scale (scaled so upper torso and waving hand are prominent and heroic)
    const targetScale = 1.35;
    astronautGroup.scale.set(targetScale, targetScale, targetScale);
    astronautGroup.position.set(2.15, -1.82, 0);

    // 4b. ISS Three-Tier Hierarchy:
    // - issPivotGroup: Handles base placement, floating drift, parallax and scroll exit
    // - issInteractiveGroup: Handles user interactive rotation, inertia, idle spin and zoom
    // - issModelGroup: Holds the centered ISS geometry with initial three-quarter tilt towards Earth
    const issPivotGroup = new THREE.Group();
    scene.add(issPivotGroup);

    const issInteractiveGroup = new THREE.Group();
    issPivotGroup.add(issInteractiveGroup);

    const issModelGroup = new THREE.Group();
    issInteractiveGroup.add(issModelGroup);

    let isIssLoaded = false;

    // 5. Load GLTF Astronaut Model
    const gltfLoader = new GLTFLoader();
    gltfLoader.setMeshoptDecoder(MeshoptDecoder);
    gltfLoader.load(
      `${BASE}astronaut.glb`,
      (gltf) => {
        const model = gltf.scene;

        // Assign materials to the 3 meshes:
        // Mesh 0: Suit Body, Mesh 1: Visor, Mesh 2: Backpack Gear
        let meshIndex = 0;
        model.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            if (meshIndex === 0) {
              mesh.material = matSuit;
            } else if (meshIndex === 1) {
              mesh.material = matVisor;
            } else if (meshIndex === 2) {
              mesh.material = matGear;
            }
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            meshIndex++;
          }
        });

        // Position astronaut model so chest/center of mass is centered at (0, 0, 0)
        model.position.set(0, -1.25, 0);

        astronautGroup.add(model);

        // 6. Play Skeletal "wave" Animation
        if (gltf.animations && gltf.animations.length > 0) {
          const mixer = new THREE.AnimationMixer(model);
          mixerRef.current = mixer;

          // Find the 'wave' animation clip from the embedded GLTF animations
          const waveClip =
            gltf.animations.find((clip) => clip.name.toLowerCase() === 'wave') ||
            gltf.animations.find((clip) => clip.name.toLowerCase().includes('wave')) ||
            gltf.animations[0];

          const action = mixer.clipAction(waveClip);
          action.setLoop(THREE.LoopRepeat, Infinity);
          action.play();
        }
      },
      undefined,
      (err) => {
        console.error('[AstronautCanvas] Failed to load astronaut GLB model:', err);
      }
    );

    // 5b. Load 3D NASA International Space Station Model with enhanced scale & material clarity
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    gltfLoader.load(
      `${BASE}models/iss.glb`,
      (gltf) => {
        const issModel = gltf.scene;
        const bbox = new THREE.Box3().setFromObject(issModel);
        const size = new THREE.Vector3();
        bbox.getSize(size);

        // Increased scale 1.65x (~2.42 units across truss) for magnificent visibility of modules & solar wings
        const targetSpan = 2.42;
        const scale = targetSpan / Math.max(size.x, size.y, size.z);
        issModel.scale.set(scale, scale, scale);

        const center = new THREE.Vector3();
        bbox.getCenter(center);
        issModel.position.sub(center.multiplyScalar(scale));

      issModel.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          if (mesh.material) {
            const mat = mesh.material as THREE.MeshStandardMaterial;

            // Maximum anisotropic filtering & crisp mipmaps
            if (mat.map) {
              mat.map.anisotropy = maxAnisotropy;
              mat.map.generateMipmaps = true;
              mat.map.minFilter = THREE.LinearMipmapLinearFilter;
              mat.map.magFilter = THREE.LinearFilter;
              mat.map.colorSpace = THREE.SRGBColorSpace;
              mat.map.needsUpdate = true;
            }

            const matName = (mat.name || '').toLowerCase();
            // Solar panels & photovoltaic arrays: gleaming golden-amber tone with specular reflectivity
            if (matName.includes('solar') || matName.includes('panel')) {
              mat.roughness = 0.32;
              mat.metalness = 0.72;
              if (mat.color) {
                mat.color.setRGB(1.05, 0.96, 0.88);
              }
            }
            // Pressurized modules (Destiny, Columbus, Kibo, Zarya, Zvezda): aerospace titanium/aluminum
            else if (
              matName.includes('mod') ||
              matName.includes('usa') ||
              matName.includes('esa') ||
              matName.includes('nasda') ||
              matName.includes('cup') ||
              matName.includes('quest')
            ) {
              mat.roughness = 0.36;
              mat.metalness = 0.54;
            }
            // Thermal radiator panels: clean high-albedo white
            else if (matName.includes('rad')) {
              mat.roughness = 0.30;
              mat.metalness = 0.20;
            }
            // Trusses and structural beams
            else {
              mat.roughness = 0.42;
              mat.metalness = 0.48;
            }
            mat.needsUpdate = true;
          }
        }
      });

      issModelGroup.add(issModel);

      // Natural three-quarter perspective tilted gently towards Earth's visible curvature:
      // - Pitch downward (x: 0.38)
      // - Yaw towards viewer to display module stack & solar spread (y: -0.58)
      // - Roll along Earth's atmospheric limb (z: 0.22)
      issModelGroup.rotation.set(0.38, -0.58, 0.22);
      isIssLoaded = true;
    },
    undefined,
    (err) => {
      console.error('[AstronautCanvas] Failed to load ISS GLB model:', err);
    });

    // 7. Animation Loop: Zero-Gravity Drift, Entrance Easing & Mouse Parallax
    let reqId: number;
    let lastTime = performance.now();
    const smoothMouse = { x: 0.5, y: 0.5 };

    const animate = (timestamp: number) => {
      reqId = requestAnimationFrame(animate);

      // If hero is fully faded out, skip rendering to conserve GPU
      if (opacityRef.current <= 0) {
        return;
      }

      const now = performance.now();
      const delta = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      // Update skeletal animation mixer
      if (mixerRef.current) {
        mixerRef.current.update(delta);
      }

      // Entrance transition progress (smooth 2.5s cubic ease when initiated)
      let entranceFactor = 1.0;
      if (isInitiatedRef.current) {
        if (!animStartTimeRef.current) animStartTimeRef.current = timestamp;
        const elapsed = (timestamp - animStartTimeRef.current) / 1000;
        const rawT = Math.min(1, elapsed / 2.5);
        entranceFactor = rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;
      } else {
        entranceFactor = 0.85;
      }

      // Smooth mouse parallax lerp
      const m = mousePosRef.current;
      smoothMouse.x += (m.x - smoothMouse.x) * 0.04;
      smoothMouse.y += (m.y - smoothMouse.y) * 0.04;

      const parallaxOffsetX = (smoothMouse.x - 0.5) * 0.22;
      const parallaxOffsetY = -(smoothMouse.y - 0.5) * 0.18;
      const parallaxRotY = (smoothMouse.x - 0.5) * 0.25;
      const parallaxRotX = (smoothMouse.y - 0.5) * 0.15;

      // Gentle continuous zero-gravity orbital drift
      const timeSec = now * 0.001;
      const driftX = Math.sin(timeSec * 0.45) * 0.04;
      const driftY = Math.cos(timeSec * 0.65) * 0.06;
      const driftRotZ = Math.sin(timeSec * 0.35) * 0.04;
      const driftRotY = Math.cos(timeSec * 0.5) * 0.05;

      // Scroll descent: naturally sink downward as user scrolls into Chapter One
      const p = scrollProgressRef.current;
      const scrollSink = (Math.min(p, 0.05) / 0.05) * 2.0;

      // Apply combined positioning (emerging naturally from bottom-right with upper body visible)
      const baseX = 2.15;
      const baseY = -1.82 - scrollSink;
      const baseZ = 0;

      astronautGroup.position.set(
        baseX + driftX + parallaxOffsetX,
        baseY + driftY + parallaxOffsetY,
        baseZ
      );

      // Astronaut faces slightly towards the center & camera with natural tilt
      astronautGroup.rotation.set(
        0.08 + parallaxRotX,
        -0.30 + driftRotY + parallaxRotY,
        driftRotZ
      );

      // Subtle breath/scale entrance
      const curScale = targetScale * (0.95 + 0.05 * entranceFactor);
      astronautGroup.scale.set(curScale, curScale, curScale);

      // 7b. Space Station (ISS) Positioning & Permanent Fixed Three-Quarter Orientation
      if (isIssLoaded) {
        const aspect = window.innerWidth / window.innerHeight;
        const isMobile = window.innerWidth <= 768;
        const isTablet = window.innerWidth > 768 && window.innerWidth <= 1024;

        // Dynamic viewport-aware upper-left placement with generous margins
        const issBaseX = isMobile ? -0.22 : isTablet ? -aspect * 0.96 : -aspect * 1.06;
        const issBaseY = isMobile ? 1.05 : isTablet ? 1.22 : 1.14;
        const issBaseZ = isMobile ? -0.85 : -0.22;

        // Subtle zero-gravity floating drift (gentle harmonic vertical & horizontal drift)
        const issDriftY = Math.sin(timeSec * 0.42) * 0.065 + Math.cos(timeSec * 0.24) * 0.025;
        const issDriftX = Math.cos(timeSec * 0.32) * 0.045 + Math.sin(timeSec * 0.16) * 0.02;
        const issDriftZ = Math.sin(timeSec * 0.28) * 0.03;

        // Synchronized subtle mouse parallax (ISS in background drifts gently opposite to mouse)
        const issParallaxX = (smoothMouse.x - 0.5) * -0.16;
        const issParallaxY = (smoothMouse.y - 0.5) * 0.12;

        // Scroll ascent: floats gracefully upward and deeper into space as user enters Chapter 01
        const issScrollRise = (Math.min(p, 0.04) / 0.04) * 1.8;

        issPivotGroup.position.set(
          issBaseX + issDriftX + issParallaxX,
          issBaseY + issDriftY + issParallaxY + issScrollRise,
          issBaseZ + issDriftZ - (p / 0.04) * 0.6
        );

        // CONTINUOUS ZERO-GRAVITY ROTATION & GENTLE TUMBLE:
        // Slow, continuous rotation around vertical (Y) and horizontal (X/Z) axes
        const issRotY = timeSec * 0.055;
        const issRotX = timeSec * 0.022 + Math.sin(timeSec * 0.18) * 0.08;
        const issRotZ = Math.sin(timeSec * 0.14) * 0.06;

        issInteractiveGroup.rotation.set(issRotX, issRotY, issRotZ);

        const issResponsiveScale = isMobile ? 0.52 : isTablet ? 0.88 : 1.0;
        const issFinalScale = issResponsiveScale * (0.92 + 0.08 * entranceFactor);
        issInteractiveGroup.scale.set(issFinalScale, issFinalScale, issFinalScale);
      }

      // Suspend WebGL rendering loop when hero canvas is offscreen
      if (opacityRef.current <= 0 || scrollProgressRef.current > 0.04) {
        reqId = requestAnimationFrame(animate);
        return;
      }

      renderer.render(scene, camera);
    };

    reqId = requestAnimationFrame(animate);

    // 8. Window Resize Listener
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(reqId);
      window.removeEventListener('resize', handleResize);
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        pointerEvents: 'none',
        zIndex: 2,
        opacity: opacity,
        transition: 'opacity 0.4s ease-out',
        display: opacity <= 0 ? 'none' : 'block',
      }}
    />
  );
}
