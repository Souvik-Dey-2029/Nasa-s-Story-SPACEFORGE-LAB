import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { TIMELINE_STAGES } from '../data/cinematicData';

interface CameraRigProps {
  progress: number;
  activeHotspotId?: string | null;
}

export function CinematicCameraRig({ progress }: CameraRigProps) {
  const { camera } = useThree();

  const mouse = useRef({ x: 0, y: 0 });
  const currentPos = useRef(new THREE.Vector3(0, 0, 16));
  const currentLook = useRef(new THREE.Vector3(0, 0, 0));

  // Pre-calculate target goal vectors
  const targetPos = useMemo(() => new THREE.Vector3(), []);
  const targetLook = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, dt) => {
    // Parallax pointer dampening
    mouse.current.x = THREE.MathUtils.damp(mouse.current.x, state.pointer.x, 2.5, dt);
    mouse.current.y = THREE.MathUtils.damp(mouse.current.y, state.pointer.y, 2.5, dt);

    const p = progress;

    // 1. SEQUENCE 01: INTRODUCTION (0.00 -> 0.035)
    if (p < TIMELINE_STAGES.INTRO_END) {
      const t = p / TIMELINE_STAGES.INTRO_END;
      targetPos.set(0, 0.4, THREE.MathUtils.lerp(18, 12, t));
      targetLook.set(0, 0, 0);
    }

    // 2. SEQUENCE 02: MOON CHAPTER REVEAL & INTRO NARRATIVE (0.035 -> 0.164)
    else if (p < TIMELINE_STAGES.APOLLO11_SITE_START) {
      // Start wide during Welcome to the Moon, then progressively zoom camera closer as visitor scrolls
      const t = THREE.MathUtils.clamp(
        (p - TIMELINE_STAGES.MOON_WELCOME_START) / (TIMELINE_STAGES.APOLLO11_SITE_START - TIMELINE_STAGES.MOON_WELCOME_START),
        0,
        1
      );
      // Smooth gradual 3D camera zoom from z = 6.4 down to z = 3.8
      const zoomZ = THREE.MathUtils.lerp(6.4, 3.8, t);
      targetPos.set(0, 0, zoomZ);
      targetLook.set(0, 0, 0);
    }

    // 2b. SEQUENCE 02b: APOLLO 11 LUNAR MODULE LANDING SITE ZOOM & FROZEN HOLD (0.164 -> 0.282)
    // Zoom from overview (z = 3.8) to intimate close-up (z = 1.95), then FREEZE exactly in place
    // through the final narration and the fade to pure black (until 0.282 where black curtain is 100% solid)
    else if (p < 0.282) {
      const t = THREE.MathUtils.clamp(
        (p - TIMELINE_STAGES.APOLLO11_SITE_START) / (TIMELINE_STAGES.APOLLO11_STAGE_8_END - TIMELINE_STAGES.APOLLO11_SITE_START),
        0,
        1
      );
      // Smooth continuous camera zoom from overview (z = 3.8) to intimate close-up (z = 1.95)
      // The Moon surface is at z = 1.15, so 1.95 brings the Sea of Tranquility and landing coordinates into sharp, cinematic focus
      const zoomZ = THREE.MathUtils.lerp(3.8, 1.95, t);
      const camY = THREE.MathUtils.lerp(0.0, 0.03, t);
      targetPos.set(0, camY, zoomZ);
      targetLook.set(0, 0.012, 0.2);
    }

    // 2c. SEQUENCE 02c: UNDER THE 100% SOLID BLACK CURTAIN (0.282 -> 0.298)
    // Screen is 100% solid black (#000000). Seamlessly align camera to Eagle landing start [0, 2.4, 9.5]
    else if (p < TIMELINE_STAGES.EAGLE_LANDING_START) {
      targetPos.set(0, 2.4, 9.5);
      targetLook.set(0, 1.8, 0);
    }

    // 2d. SEQUENCE 02d: APOLLO 11 EAGLE LUNAR LANDING SCENE (0.298 -> 0.355)
    else if (p < TIMELINE_STAGES.EAGLE_LANDING_TOUCHDOWN) {
      const lp = THREE.MathUtils.clamp(
        (p - TIMELINE_STAGES.EAGLE_LANDING_START) /
          (TIMELINE_STAGES.EAGLE_LANDING_TOUCHDOWN - TIMELINE_STAGES.EAGLE_LANDING_START),
        0,
        1
      );
      // Cinematic tracking camera smoothly following the descending Eagle to the lunar regolith
      const camY = THREE.MathUtils.lerp(2.4, 1.45, lp);
      const camZ = THREE.MathUtils.lerp(9.5, 7.8, lp);
      const lookY = THREE.MathUtils.lerp(1.8, 0.9, lp);
      targetPos.set(0, camY, camZ);
      targetLook.set(0, lookY, 0);
    }

    // 2e. SEQUENCE 02e: APOLLO 11 EAGLE SCROLL-DRIVEN CAMERA ORBIT (0.355 -> 0.462)
    // The Eagle remains stationary at [0, 0, 0] while the camera orbits around it
    // Stage 01: Front view -> Stage 02: Side view -> Stage 03: Rear view -> Stage 04: Three-quarter view closer approach
    else if (p < TIMELINE_STAGES.EAGLE_ORBIT_END) {
      const op = THREE.MathUtils.clamp(
        (p - TIMELINE_STAGES.EAGLE_ORBIT_START) /
          (TIMELINE_STAGES.EAGLE_ORBIT_END - TIMELINE_STAGES.EAGLE_ORBIT_START),
        0,
        1
      );
      const orbitAngle = op * Math.PI * 1.85; // 0 to ~333 degrees around the Eagle
      const orbitDist = THREE.MathUtils.lerp(7.8, 5.2, THREE.MathUtils.smoothstep(op, 0.65, 1.0));
      const orbitCamY = THREE.MathUtils.lerp(1.45, 1.25, op);
      const lookY = THREE.MathUtils.lerp(0.9, 1.35, op);

      const camX = Math.sin(orbitAngle) * orbitDist;
      const camZ = Math.cos(orbitAngle) * orbitDist;
      targetPos.set(camX, orbitCamY, camZ);
      targetLook.set(0, lookY, 0);
    }

    // 2f. SEQUENCE 02f: FADE TO COMPLETE BLACK & RETURN TO ORIGINAL 3D MOON (0.462 -> 0.510)
    else if (p < TIMELINE_STAGES.APOLLO15_SITE_START) {
      if (p < TIMELINE_STAGES.EAGLE_EXIT_BLACK_END) {
        // Poised in black screen transition
        const t = (p - TIMELINE_STAGES.EAGLE_EXIT_BLACK_START) / (TIMELINE_STAGES.EAGLE_EXIT_BLACK_END - TIMELINE_STAGES.EAGLE_EXIT_BLACK_START);
        const finalCamX = Math.sin(Math.PI * 1.85) * 5.2;
        const finalCamZ = Math.cos(Math.PI * 1.85) * 5.2;
        targetPos.set(
          THREE.MathUtils.lerp(finalCamX, 0, t),
          THREE.MathUtils.lerp(1.25, 0, t),
          THREE.MathUtils.lerp(finalCamZ, 3.8, t)
        );
        targetLook.set(0, THREE.MathUtils.lerp(1.35, 0, t), 0);
      } else {
        // Revealing original 3D Moon model
        targetPos.set(0, 0, 3.8);
        targetLook.set(0, 0, 0);
      }
    }

    // =========================================================================
    // SCENE: APOLLO 15 LUNAR ROVING VEHICLE (0.510 -> 0.870)
    // =========================================================================
    // 3a. Phase 1: Zoom towards Apollo 15 Landing Site (Mare Imbrium) (0.510 -> 0.612)
    else if (p < TIMELINE_STAGES.APOLLO15_SITE_END) {
      const t = THREE.MathUtils.clamp(
        (p - TIMELINE_STAGES.APOLLO15_SITE_START) / (TIMELINE_STAGES.APOLLO15_INTRO_4_END - TIMELINE_STAGES.APOLLO15_SITE_START),
        0,
        1
      );
      // Smooth continuous camera zoom from overview (z = 3.8) to intimate close-up (z = 1.95)
      const zoomZ = THREE.MathUtils.lerp(3.8, 1.95, t);
      const camY = THREE.MathUtils.lerp(0.0, 0.05, t);
      targetPos.set(0, camY, zoomZ);
      targetLook.set(0, 0.02, 0.2);
    }

    // 3b. Phase 2: Pure Black Transition Screen (0.612 -> 0.635)
    else if (p < TIMELINE_STAGES.LRV_DEPLOY_START) {
      targetPos.set(0, 1.25, 5.8);
      targetLook.set(0, 0.64, 0);
    }

    // 3c. Phase 3: Lunar Rover Deployment Sequence (0.635 -> 0.700)
    else if (p < TIMELINE_STAGES.LRV_DEPLOY_END) {
      const dp = THREE.MathUtils.clamp(
        (p - TIMELINE_STAGES.LRV_DEPLOY_START) / (TIMELINE_STAGES.LRV_DEPLOY_END - TIMELINE_STAGES.LRV_DEPLOY_START),
        0,
        1
      );
      // Smoothly approach the unfolding rover into three-quarter vantage
      const camDist = THREE.MathUtils.lerp(5.8, 4.6, dp);
      const camAngle = 0.45;
      targetPos.set(Math.sin(camAngle) * camDist, 1.25, Math.cos(camAngle) * camDist);
      targetLook.set(0, 0.64, 0);
    }

    // 3d. Phase 4 & 5: Scroll-Driven Camera Orbit around Stationary Rover (0.700 -> 0.835)
    // Stage 01: Front view -> Stage 02: Side view -> Stage 03: Rear view -> Stage 04: Three-quarter closer view
    else if (p < TIMELINE_STAGES.LRV_ORBIT_END) {
      const op = THREE.MathUtils.clamp(
        (p - TIMELINE_STAGES.LRV_ORBIT_START) / (TIMELINE_STAGES.LRV_ORBIT_END - TIMELINE_STAGES.LRV_ORBIT_START),
        0,
        1
      );
      const orbitAngle = 0.45 + op * Math.PI * 1.85; // smooth orbit around stationary rover
      const orbitDist = THREE.MathUtils.lerp(4.6, 3.6, THREE.MathUtils.smoothstep(op, 0.65, 1.0));
      const orbitCamY = THREE.MathUtils.lerp(1.25, 0.95, op);

      const camX = Math.sin(orbitAngle) * orbitDist;
      const camZ = Math.cos(orbitAngle) * orbitDist;
      targetPos.set(camX, orbitCamY, camZ);
      targetLook.set(0, 0.64, 0);
    }

    // 3e. Phase 7: Transition to Complete Black & Return to Original 3D Moon (0.835 -> 0.875)
    else if (p < TIMELINE_STAGES.SURVEYOR3_SITE_START) {
      if (p < TIMELINE_STAGES.LRV_EXIT_BLACK_END) {
        // Poised in black screen transition
        const t = (p - TIMELINE_STAGES.LRV_EXIT_BLACK_START) / (TIMELINE_STAGES.LRV_EXIT_BLACK_END - TIMELINE_STAGES.LRV_EXIT_BLACK_START);
        const finalCamX = Math.sin(0.45 + Math.PI * 1.85) * 3.6;
        const finalCamZ = Math.cos(0.45 + Math.PI * 1.85) * 3.6;
        targetPos.set(
          THREE.MathUtils.lerp(finalCamX, 0, t),
          THREE.MathUtils.lerp(0.95, 0, t),
          THREE.MathUtils.lerp(finalCamZ, 3.8, t)
        );
        targetLook.set(0, THREE.MathUtils.lerp(0.64, 0, t), 0);
      } else {
        // Revealing original 3D Moon model
        targetPos.set(0, 0, 3.8);
        targetLook.set(0, 0, 0);
      }
    }

    // =========================================================================
    // SCENE: SURVEYOR 3 — THE LITTLE LANDER (0.870 -> 1.00)
    // =========================================================================
    // 4a. Phase 1: Zoom towards Surveyor 3 Landing Site (Oceanus Procellarum) (0.870 -> 0.904)
    else if (p < TIMELINE_STAGES.SURVEYOR3_SITE_END) {
      const t = THREE.MathUtils.clamp(
        (p - TIMELINE_STAGES.SURVEYOR3_SITE_START) /
          (TIMELINE_STAGES.SURVEYOR3_INTRO_4_END - TIMELINE_STAGES.SURVEYOR3_SITE_START),
        0,
        1
      );
      // Smooth continuous camera zoom from overview (z = 3.8) to intimate close-up (z = 1.95)
      const zoomZ = THREE.MathUtils.lerp(3.8, 1.95, t);
      const camY = THREE.MathUtils.lerp(0.0, -0.04, t);
      targetPos.set(0, camY, zoomZ);
      targetLook.set(0, -0.02, 0.2);
    }

    // 4b. Phase 2: Pure Black Transition Screen (0.904 -> 0.916)
    else if (p < TIMELINE_STAGES.SURVEYOR3_LANDING_START) {
      targetPos.set(0, 1.8, 7.5);
      targetLook.set(0, 1.0, 0);
    }

    // 4c. Phase 3: Historic 3-Contact Bouncing Landing Sequence (0.916 -> 0.942)
    else if (p < TIMELINE_STAGES.SURVEYOR3_LANDING_END) {
      if (p < TIMELINE_STAGES.SURVEYOR3_LANDING_STAGE1_END) {
        // Stage 01: Descent (Camera dynamically frames and descends with the lander)
        const t = (p - TIMELINE_STAGES.SURVEYOR3_LANDING_START) /
          (TIMELINE_STAGES.SURVEYOR3_LANDING_STAGE1_END - TIMELINE_STAGES.SURVEYOR3_LANDING_START);
        const easeT = t * t;
        const landerY = THREE.MathUtils.lerp(14.0, 0.70, easeT);
        const landerX = THREE.MathUtils.lerp(-0.6, 0.0, t);
        const landerZ = THREE.MathUtils.lerp(-0.4, 0.0, t);
        targetPos.set(landerX, Math.max(1.8, landerY + 0.8), landerZ + 6.6);
        targetLook.set(landerX, landerY, landerZ);
      } else if (p < TIMELINE_STAGES.SURVEYOR3_LANDING_STAGE2_END) {
        // Stage 02: First Bounce (~10m in vacuum)
        const t = (p - TIMELINE_STAGES.SURVEYOR3_LANDING_STAGE1_END) /
          (TIMELINE_STAGES.SURVEYOR3_LANDING_STAGE2_END - TIMELINE_STAGES.SURVEYOR3_LANDING_STAGE1_END);
        const arc = Math.sin(t * Math.PI);
        const landerY = 0.70 + arc * 2.70;
        const landerX = THREE.MathUtils.lerp(0.0, 0.45, t);
        const landerZ = THREE.MathUtils.lerp(0.0, 0.25, t);
        targetPos.set(landerX, 1.8 + arc * 0.9, 6.8);
        targetLook.set(landerX, landerY * 0.75 + 0.3, landerZ);
      } else if (p < TIMELINE_STAGES.SURVEYOR3_LANDING_STAGE3_END) {
        // Stage 03: Second Bounce (~3m in vacuum)
        const t = (p - TIMELINE_STAGES.SURVEYOR3_LANDING_STAGE2_END) /
          (TIMELINE_STAGES.SURVEYOR3_LANDING_STAGE3_END - TIMELINE_STAGES.SURVEYOR3_LANDING_STAGE2_END);
        const arc = Math.sin(t * Math.PI);
        const landerY = 0.70 + arc * 1.15;
        const landerX = THREE.MathUtils.lerp(0.45, 0.75, t);
        const landerZ = THREE.MathUtils.lerp(0.25, 0.42, t);
        targetPos.set(landerX, 1.65 + arc * 0.4, 6.0);
        targetLook.set(landerX, landerY * 0.75 + 0.3, landerZ);
      } else {
        // Stage 04: Final Touchdown & Settling
        const t = (p - TIMELINE_STAGES.SURVEYOR3_LANDING_STAGE3_END) /
          (TIMELINE_STAGES.SURVEYOR3_LANDING_STAGE4_END - TIMELINE_STAGES.SURVEYOR3_LANDING_STAGE3_END);
        targetPos.set(
          0.75,
          THREE.MathUtils.lerp(1.65, 1.45, t),
          THREE.MathUtils.lerp(6.0, 5.4, t)
        );
        targetLook.set(0.75, 0.70, 0.42);
      }
    }

    // 4d. Phase 4 & 5: Camera Orbit Around Stationary Surveyor 3 (0.942 -> 0.988)
    // Stage 01: Front view -> Stage 02: Side view -> Stage 03: Rear view -> Stage 04: Three-quarter closer approach
    else if (p < TIMELINE_STAGES.SURVEYOR3_ORBIT_END) {
      const op = THREE.MathUtils.clamp(
        (p - TIMELINE_STAGES.SURVEYOR3_ORBIT_START) /
          (TIMELINE_STAGES.SURVEYOR3_ORBIT_END - TIMELINE_STAGES.SURVEYOR3_ORBIT_START),
        0,
        1
      );
      const orbitAngle = 0.25 + op * Math.PI * 1.85; // smooth orbit around stationary lander
      const orbitDist = THREE.MathUtils.lerp(5.4, 3.8, THREE.MathUtils.smoothstep(op, 0.65, 1.0));
      const orbitCamY = THREE.MathUtils.lerp(1.45, 1.15, op);

      const camX = 0.75 + Math.sin(orbitAngle) * orbitDist;
      const camZ = 0.42 + Math.cos(orbitAngle) * orbitDist;
      targetPos.set(camX, orbitCamY, camZ);
      targetLook.set(0.75, 0.70, 0.42);
    }

    // 4e. Phase 7: Transition to Complete Black & Return to Original 3D Moon (0.988 -> 1.00)
    else {
      if (p < TIMELINE_STAGES.SURVEYOR3_EXIT_BLACK_END) {
        // Poised in black screen transition
        const t = (p - TIMELINE_STAGES.SURVEYOR3_EXIT_BLACK_START) /
          (TIMELINE_STAGES.SURVEYOR3_EXIT_BLACK_END - TIMELINE_STAGES.SURVEYOR3_EXIT_BLACK_START);
        const finalCamX = 0.75 + Math.sin(0.25 + Math.PI * 1.85) * 3.8;
        const finalCamZ = 0.42 + Math.cos(0.25 + Math.PI * 1.85) * 3.8;
        targetPos.set(
          THREE.MathUtils.lerp(finalCamX, 0, t),
          THREE.MathUtils.lerp(1.15, 0, t),
          THREE.MathUtils.lerp(finalCamZ, 3.8, t)
        );
        targetLook.set(
          THREE.MathUtils.lerp(0.75, 0, t),
          THREE.MathUtils.lerp(0.70, 0, t),
          THREE.MathUtils.lerp(0.42, 0, t)
        );
      } else if (p < TIMELINE_STAGES.STAGE_MOON_RECEDE_START) {
        // Revealing original 3D Moon model restored in full glory!
        targetPos.set(0, 0, 3.8);
        targetLook.set(0, 0, 0);
      } else if (p < TIMELINE_STAGES.STAGE_MARS_EMERGE_START) {
        // Stage 01: The Moon recedes - Camera smoothly moves away from the Moon
        const t = (p - TIMELINE_STAGES.STAGE_MOON_RECEDE_START) /
          (TIMELINE_STAGES.STAGE_MARS_EMERGE_START - TIMELINE_STAGES.STAGE_MOON_RECEDE_START);
        const camZ = THREE.MathUtils.lerp(3.8, 5.6, THREE.MathUtils.smoothstep(t, 0, 1));
        targetPos.set(0, 0, camZ);
        targetLook.set(0, 0, 0);
      } else if (p < TIMELINE_STAGES.STAGE_MARS_ARRIVAL_FULL) {
        // Stage 02: Introducing Mars - Camera travels towards Mars as it approaches center
        const t = (p - TIMELINE_STAGES.STAGE_MARS_EMERGE_START) /
          (TIMELINE_STAGES.STAGE_MARS_ARRIVAL_FULL - TIMELINE_STAGES.STAGE_MARS_EMERGE_START);
        const camZ = THREE.MathUtils.lerp(5.6, 3.8, THREE.MathUtils.smoothstep(t, 0, 1));
        targetPos.set(0, 0, camZ);
        targetLook.set(0, 0, 0);
      } else if (p < TIMELINE_STAGES.SOJOURNER_SITE_START) {
        // Stage 03: Mars arrival - Mars is the primary visual focus in center
        targetPos.set(0, 0, 3.8);
        targetLook.set(0, 0, 0);
      }
      // =========================================================================
      // SCENE: SOJOURNER — THE LITTLE EXPLORER OF MARS (1.100 -> 1.330)
      // =========================================================================
      // 5a. Phase 1: Zoom towards Ares Vallis Landing Site (1.100 -> 1.142)
      else if (p < TIMELINE_STAGES.SOJOURNER_SITE_END) {
        const t = THREE.MathUtils.clamp(
          (p - TIMELINE_STAGES.SOJOURNER_SITE_START) /
            (TIMELINE_STAGES.SOJOURNER_INTRO_4_END - TIMELINE_STAGES.SOJOURNER_SITE_START),
          0,
          1
        );
        // Smooth continuous camera zoom from Mars overview (z = 3.8) to close approach (z = 1.95)
        const zoomZ = THREE.MathUtils.lerp(3.8, 1.95, t);
        const camY = THREE.MathUtils.lerp(0.0, -0.04, t);
        targetPos.set(0, camY, zoomZ);
        targetLook.set(0, -0.02, 0.2);
      }
      // 5b. Phase 2: Pure Black Transition Screen (1.142 -> 1.154)
      else if (p < TIMELINE_STAGES.SOJOURNER_LANDING_START) {
        targetPos.set(0, 1.8, 6.8);
        targetLook.set(0, 0.6, -1.0);
      }
      // 5c. Phase 3: Mars Pathfinder Airbag Landing & Sojourner Deployment (1.154 -> 1.212)
      else if (p < TIMELINE_STAGES.SOJOURNER_LANDING_END) {
        if (p < TIMELINE_STAGES.SOJOURNER_AIRBAG_DEFLATE) {
          // Airbag descent & bouncing across Ares Vallis floodplain
          const t = (p - TIMELINE_STAGES.SOJOURNER_LANDING_START) /
            (TIMELINE_STAGES.SOJOURNER_AIRBAG_DEFLATE - TIMELINE_STAGES.SOJOURNER_LANDING_START);
          targetPos.set(
            THREE.MathUtils.lerp(-1.0, 0.0, t),
            THREE.MathUtils.lerp(3.2, 1.6, t),
            THREE.MathUtils.lerp(8.0, 5.2, t)
          );
          targetLook.set(0, 0.5, -2.0);
        } else if (p < TIMELINE_STAGES.SOJOURNER_DEPLOY_STAGE2_END) {
          // Petals unfold, revealing Sojourner stowed on petal & ramp aligning
          const t = (p - TIMELINE_STAGES.SOJOURNER_AIRBAG_DEFLATE) /
            (TIMELINE_STAGES.SOJOURNER_DEPLOY_STAGE2_END - TIMELINE_STAGES.SOJOURNER_AIRBAG_DEFLATE);
          targetPos.set(
            THREE.MathUtils.lerp(0.0, 0.55, t),
            THREE.MathUtils.lerp(1.6, 0.85, t),
            THREE.MathUtils.lerp(5.2, 3.4, t)
          );
          targetLook.set(0, 0.35, -1.0);
        } else if (p < TIMELINE_STAGES.SOJOURNER_DEPLOY_STAGE3_END) {
          // Sojourner rolling down the ~20° rear ramp onto Martian soil
          const t = (p - TIMELINE_STAGES.SOJOURNER_DEPLOY_STAGE2_END) /
            (TIMELINE_STAGES.SOJOURNER_DEPLOY_STAGE3_END - TIMELINE_STAGES.SOJOURNER_DEPLOY_STAGE2_END);
          const roverZ = THREE.MathUtils.lerp(-0.95, -0.20, t);
          targetPos.set(0.85, 0.95, 3.2);
          targetLook.set(0, 0.55, roverZ);
        } else {
          // Ready to explore: settles on Martian terrain, camera transitions into frontal view
          const t = (p - TIMELINE_STAGES.SOJOURNER_DEPLOY_STAGE3_END) /
            (TIMELINE_STAGES.SOJOURNER_DEPLOY_STAGE4_END - TIMELINE_STAGES.SOJOURNER_DEPLOY_STAGE3_END);
          targetPos.set(
            THREE.MathUtils.lerp(0.85, 0.0, t),
            THREE.MathUtils.lerp(0.95, 0.85, t),
            THREE.MathUtils.lerp(3.2, 2.85, t)
          );
          targetLook.set(0, 0.60, 0.85);
        }
      }
      // 5d. Phase 4 & 5: Camera Orbit Around Stationary Sojourner (1.212 -> 1.302)
      // Front View -> Side View -> Rear View -> Three-Quarter View
      else if (p < TIMELINE_STAGES.SOJOURNER_ORBIT_END) {
        const op = THREE.MathUtils.clamp(
          (p - TIMELINE_STAGES.SOJOURNER_ORBIT_START) /
            (TIMELINE_STAGES.SOJOURNER_ORBIT_END - TIMELINE_STAGES.SOJOURNER_ORBIT_START),
          0,
          1
        );
        // Rover is stationed at [0, 0.60, 0.85]
        const roverCenter = new THREE.Vector3(0, 0.60, 0.85);
        const orbitAngle = op * Math.PI * 1.85;
        const orbitDist = THREE.MathUtils.lerp(2.0, 1.7, THREE.MathUtils.smoothstep(op, 0.65, 1.0));
        const orbitCamY = THREE.MathUtils.lerp(0.85, 0.76, op);

        const camX = roverCenter.x + Math.sin(orbitAngle) * orbitDist;
        const camZ = roverCenter.z + Math.cos(orbitAngle) * orbitDist;
        targetPos.set(camX, orbitCamY, camZ);
        targetLook.set(roverCenter.x, roverCenter.y + 0.06, roverCenter.z);
      }
      // 5e. Phase 7: Transition Back to the Original Mars (1.302 -> 1.320)
      else if (p < TIMELINE_STAGES.MARS_RETURN_FULL) {
        if (p < TIMELINE_STAGES.SOJOURNER_EXIT_BLACK_END) {
          // Poised in black screen transition
          const t = (p - TIMELINE_STAGES.SOJOURNER_EXIT_BLACK_START) /
            (TIMELINE_STAGES.SOJOURNER_EXIT_BLACK_END - TIMELINE_STAGES.SOJOURNER_EXIT_BLACK_START);
          const finalCamX = Math.sin(Math.PI * 1.85) * 1.7;
          const finalCamZ = 0.85 + Math.cos(Math.PI * 1.85) * 1.7;
          targetPos.set(
            THREE.MathUtils.lerp(finalCamX, 0, t),
            THREE.MathUtils.lerp(0.76, 0, t),
            THREE.MathUtils.lerp(finalCamZ, 3.8, t)
          );
          targetLook.set(0, THREE.MathUtils.lerp(0.66, 0, t), THREE.MathUtils.lerp(0.85, 0, t));
        } else {
          // Restoring original large 3D Mars model in full glory!
          targetPos.set(0, 0, 3.8);
          targetLook.set(0, 0, 0);
        }
      }
      // =========================================================================
      // SCENE: SPIRIT & OPPORTUNITY — THE TWIN EXPLORERS (1.320 -> 1.700)
      // =========================================================================
      // 6a. Phase 1: Introducing the Twin Explorers on Mars Globe (1.320 -> 1.350)
      else if (p < TIMELINE_STAGES.TWINS_INTRO_END) {
        targetPos.set(0, 0, 3.8);
        targetLook.set(0, 0, 0);
      }
      // 6b. Phase 2: Spirit — Zoom towards Gusev Crater (1.350 -> 1.380)
      else if (p < TIMELINE_STAGES.SPIRIT_APPROACH_END) {
        const t = THREE.MathUtils.clamp(
          (p - TIMELINE_STAGES.SPIRIT_APPROACH_START) /
            (TIMELINE_STAGES.SPIRIT_INTRO_STAGE_4_END - TIMELINE_STAGES.SPIRIT_APPROACH_START),
          0,
          1
        );
        const zoomZ = THREE.MathUtils.lerp(3.8, 1.95, t);
        const camY = THREE.MathUtils.lerp(0.0, -0.04, t);
        targetPos.set(0, camY, zoomZ);
        targetLook.set(0, -0.02, 0.2);
      }
      // 6c. Spirit Black Screen Transition (1.380 -> 1.390)
      else if (p < TIMELINE_STAGES.SPIRIT_DEPLOY_START) {
        targetPos.set(0, 1.8, 6.8);
        targetLook.set(0, 0.6, -1.0);
      }
      // 6d. Spirit Landing and Deployment (1.390 -> 1.414)
      else if (p < TIMELINE_STAGES.SPIRIT_DEPLOY_READY) {
        const t = (p - TIMELINE_STAGES.SPIRIT_DEPLOY_START) /
          (TIMELINE_STAGES.SPIRIT_DEPLOY_READY - TIMELINE_STAGES.SPIRIT_DEPLOY_START);
        targetPos.set(
          THREE.MathUtils.lerp(0.0, 0.0, t),
          THREE.MathUtils.lerp(2.2, 1.25, t),
          THREE.MathUtils.lerp(6.5, 4.4, t)
        );
        targetLook.set(0, 0.75, 0);
      }
      // 6e. Spirit 4-Stage Camera Orbit (1.414 -> 1.474)
      else if (p < TIMELINE_STAGES.SPIRIT_ORBIT_END) {
        const op = THREE.MathUtils.clamp(
          (p - TIMELINE_STAGES.SPIRIT_ORBIT_START) /
            (TIMELINE_STAGES.SPIRIT_ORBIT_END - TIMELINE_STAGES.SPIRIT_ORBIT_START),
          0,
          1
        );
        const orbitAngle = op * Math.PI * 1.85;
        const orbitDist = THREE.MathUtils.lerp(4.4, 4.0, THREE.MathUtils.smoothstep(op, 0.6, 1.0));
        const orbitCamY = THREE.MathUtils.lerp(1.25, 1.35, op);

        const camX = Math.sin(orbitAngle) * orbitDist;
        const camZ = Math.cos(orbitAngle) * orbitDist;
        targetPos.set(camX, orbitCamY, camZ);
        targetLook.set(0, 0.75, 0);
      }
      // 6f. Spirit Exit to Black and Return to Mars Globe (1.474 -> 1.492)
      else if (p < TIMELINE_STAGES.MARS_SPIRIT_RETURN_FULL) {
        if (p < TIMELINE_STAGES.SPIRIT_EXIT_BLACK_END) {
          const t = (p - TIMELINE_STAGES.SPIRIT_EXIT_BLACK_START) /
            (TIMELINE_STAGES.SPIRIT_EXIT_BLACK_END - TIMELINE_STAGES.SPIRIT_EXIT_BLACK_START);
          const finalCamX = Math.sin(Math.PI * 1.85) * 4.0;
          const finalCamZ = Math.cos(Math.PI * 1.85) * 4.0;
          targetPos.set(
            THREE.MathUtils.lerp(finalCamX, 0, t),
            THREE.MathUtils.lerp(1.35, 0, t),
            THREE.MathUtils.lerp(finalCamZ, 3.8, t)
          );
          targetLook.set(0, THREE.MathUtils.lerp(0.75, 0, t), 0);
        } else {
          targetPos.set(0, 0, 3.8);
          targetLook.set(0, 0, 0);
        }
      }
      // 6g. Phase 4: Opportunity — Zoom towards Meridiani Planum (1.492 -> 1.522)
      else if (p < TIMELINE_STAGES.OPPORTUNITY_APPROACH_END) {
        const t = THREE.MathUtils.clamp(
          (p - TIMELINE_STAGES.OPPORTUNITY_APPROACH_START) /
            (TIMELINE_STAGES.OPPORTUNITY_INTRO_STAGE_4_END - TIMELINE_STAGES.OPPORTUNITY_APPROACH_START),
          0,
          1
        );
        const zoomZ = THREE.MathUtils.lerp(3.8, 1.95, t);
        const camY = THREE.MathUtils.lerp(0.0, -0.04, t);
        targetPos.set(0, camY, zoomZ);
        targetLook.set(0, -0.02, 0.2);
      }
      // 6h. Opportunity Black Screen Transition (1.522 -> 1.532)
      else if (p < TIMELINE_STAGES.OPPORTUNITY_DEPLOY_START) {
        targetPos.set(0, 1.8, 6.8);
        targetLook.set(0, 0.6, -1.0);
      }
      // 6i. Opportunity Landing and Deployment (1.532 -> 1.554)
      else if (p < TIMELINE_STAGES.OPPORTUNITY_DEPLOY_READY) {
        const t = (p - TIMELINE_STAGES.OPPORTUNITY_DEPLOY_START) /
          (TIMELINE_STAGES.OPPORTUNITY_DEPLOY_READY - TIMELINE_STAGES.OPPORTUNITY_DEPLOY_START);
        targetPos.set(
          THREE.MathUtils.lerp(0.0, 0.0, t),
          THREE.MathUtils.lerp(2.2, 1.25, t),
          THREE.MathUtils.lerp(6.5, 4.4, t)
        );
        targetLook.set(0, 0.75, 0);
      }
      // 6j. Opportunity 4-Stage Camera Orbit (1.554 -> 1.636)
      else if (p < TIMELINE_STAGES.OPPORTUNITY_ORBIT_END) {
        const op = THREE.MathUtils.clamp(
          (p - TIMELINE_STAGES.OPPORTUNITY_ORBIT_START) /
            (TIMELINE_STAGES.OPPORTUNITY_ORBIT_END - TIMELINE_STAGES.OPPORTUNITY_ORBIT_START),
          0,
          1
        );
        const orbitAngle = op * Math.PI * 1.85;
        const orbitDist = THREE.MathUtils.lerp(4.4, 4.0, THREE.MathUtils.smoothstep(op, 0.6, 1.0));
        const orbitCamY = THREE.MathUtils.lerp(1.25, 1.35, op);

        const camX = Math.sin(orbitAngle) * orbitDist;
        const camZ = Math.cos(orbitAngle) * orbitDist;
        targetPos.set(camX, orbitCamY, camZ);
        targetLook.set(0, 0.75, 0);
      }
      // 6k. Phase 6: Comparing Their Journeys — Side-by-Side Wide Camera (1.636 -> 1.680)
      else if (p < TIMELINE_STAGES.TWINS_COMPARISON_END) {
        const t = THREE.MathUtils.clamp(
          (p - TIMELINE_STAGES.TWINS_COMPARISON_START) / 0.015,
          0,
          1
        );
        targetPos.set(
          0,
          THREE.MathUtils.lerp(1.35, 2.1, t),
          THREE.MathUtils.lerp(4.0, 7.6, t)
        );
        targetLook.set(0, 0.75, 0);
      }
      // 6l. Phase 7: Transition Back to the Original Mars Globe (1.680 -> 1.700)
      else if (p < TIMELINE_STAGES.KEPLER_DEEP_SPACE_START) {
        if (p < TIMELINE_STAGES.TWINS_EXIT_BLACK_END) {
          const t = (p - TIMELINE_STAGES.TWINS_EXIT_BLACK_START) /
            (TIMELINE_STAGES.TWINS_EXIT_BLACK_END - TIMELINE_STAGES.TWINS_EXIT_BLACK_START);
          targetPos.set(
            0,
            THREE.MathUtils.lerp(1.8, 0, t),
            THREE.MathUtils.lerp(6.8, 3.8, t)
          );
          targetLook.set(0, THREE.MathUtils.lerp(0.85, 0, t), 0);
        } else {
          targetPos.set(0, 0, 3.8);
          targetLook.set(0, 0, 0);
        }
      }
      // =========================================================================
      // SCENE: NASA'S KEPLER SPACE TELESCOPE — THE HUNTER OF DISTANT WORLDS (1.700 -> 2.000)
      // =========================================================================
      // 7a. Phase 1: Leave Mars & Enter Deep Space (1.700 -> 1.738)
      else if (p < TIMELINE_STAGES.KEPLER_TRANSITION_BLACK_START) {
        const t = (p - TIMELINE_STAGES.KEPLER_DEEP_SPACE_START) /
          (TIMELINE_STAGES.KEPLER_TRANSITION_BLACK_START - TIMELINE_STAGES.KEPLER_DEEP_SPACE_START);
        // Camera pulls back smoothly as Mars shrinks away into the dark
        targetPos.set(0, 0, THREE.MathUtils.lerp(3.8, 8.5, THREE.MathUtils.smoothstep(t, 0, 1)));
        targetLook.set(0, 0, 0);
      }
      // 7b. Phase 3: Transition to Black Curtain (1.738 -> 1.744)
      else if (p < TIMELINE_STAGES.KEPLER_REVEAL_START) {
        targetPos.set(0, 0.4, 4.8);
        targetLook.set(0, 0, 0);
      }
      // 7c. Phase 3: Kepler Space Reveal & Approach (1.744 -> 1.765)
      else if (p < TIMELINE_STAGES.KEPLER_ORBIT_START) {
        const t = (p - TIMELINE_STAGES.KEPLER_REVEAL_START) /
          (TIMELINE_STAGES.KEPLER_ORBIT_START - TIMELINE_STAGES.KEPLER_REVEAL_START);
        const smoothT = THREE.MathUtils.smoothstep(t, 0, 1);
        targetPos.set(
          0,
          THREE.MathUtils.lerp(0.65, 0.25, smoothT),
          THREE.MathUtils.lerp(4.8, 3.6, smoothT)
        );
        targetLook.set(0, 0, 0);
      }
      // 7d. Phase 4 & 5: Camera Orbit Around Stationary Kepler (1.765 -> 1.885)
      // Front View -> Side View -> Rear View -> Three-Quarter View
      else if (p < TIMELINE_STAGES.KEPLER_ORBIT_END) {
        const op = THREE.MathUtils.clamp(
          (p - TIMELINE_STAGES.KEPLER_ORBIT_START) /
            (TIMELINE_STAGES.KEPLER_ORBIT_END - TIMELINE_STAGES.KEPLER_ORBIT_START),
          0,
          1
        );
        const orbitAngle = op * Math.PI * 1.85;
        const orbitDist = THREE.MathUtils.lerp(3.6, 3.3, Math.sin(op * Math.PI));
        const orbitCamY = THREE.MathUtils.lerp(0.25, 0.55, THREE.MathUtils.smoothstep(op, 0.5, 1.0));

        const camX = Math.sin(orbitAngle) * orbitDist;
        const camZ = Math.cos(orbitAngle) * orbitDist;
        targetPos.set(camX, orbitCamY, camZ);
        targetLook.set(0, 0.05, 0);
      }
      // 7e. Phase 6: Explore the Engineering (5 focal points, 1.885 -> 1.935)
      else if (p < TIMELINE_STAGES.KEPLER_ENGINEERING_END) {
        const points = [
          { start: TIMELINE_STAGES.KEPLER_ENG_1_START, end: TIMELINE_STAGES.KEPLER_ENG_1_END, pos: [0.0, 1.4, 2.6], look: [0.0, 0.8, 0.2] },
          { start: TIMELINE_STAGES.KEPLER_ENG_2_START, end: TIMELINE_STAGES.KEPLER_ENG_2_END, pos: [1.2, -0.6, -2.2], look: [0.0, -0.2, -0.6] },
          { start: TIMELINE_STAGES.KEPLER_ENG_3_START, end: TIMELINE_STAGES.KEPLER_ENG_3_END, pos: [0.0, 0.7, 1.7], look: [0.0, 0.35, 0.0] },
          { start: TIMELINE_STAGES.KEPLER_ENG_4_START, end: TIMELINE_STAGES.KEPLER_ENG_4_END, pos: [-2.1, -0.2, 0.8], look: [-0.4, -0.1, 0.0] },
          { start: TIMELINE_STAGES.KEPLER_ENG_5_START, end: TIMELINE_STAGES.KEPLER_ENG_5_END, pos: [-1.7, 1.1, 2.3], look: [0.0, 0.4, 0.0] },
        ];
        // Find current point
        let activeIdx = 0;
        for (let i = 0; i < points.length; i++) {
          if (p >= points[i].start && p <= points[i].end) {
            activeIdx = i;
            break;
          }
          if (p > points[i].end) activeIdx = i;
        }
        const curr = points[activeIdx];
        const next = points[Math.min(activeIdx + 1, points.length - 1)];
        const segT = THREE.MathUtils.clamp((p - curr.start) / (curr.end - curr.start), 0, 1);
        const blendT = THREE.MathUtils.smoothstep(segT, 0.85, 1.0);

        targetPos.set(
          THREE.MathUtils.lerp(curr.pos[0], next.pos[0], blendT),
          THREE.MathUtils.lerp(curr.pos[1], next.pos[1], blendT),
          THREE.MathUtils.lerp(curr.pos[2], next.pos[2], blendT)
        );
        targetLook.set(
          THREE.MathUtils.lerp(curr.look[0], next.look[0], blendT),
          THREE.MathUtils.lerp(curr.look[1], next.look[1], blendT),
          THREE.MathUtils.lerp(curr.look[2], next.look[2], blendT)
        );
      }
      // 7f. Phase 7: Kepler's Legacy (Pull back into wide deep space, 1.935 -> 1.975)
      else if (p < TIMELINE_STAGES.EPILOGUE_START) {
        const t = (p - TIMELINE_STAGES.KEPLER_LEGACY_START) /
          (TIMELINE_STAGES.EPILOGUE_START - TIMELINE_STAGES.KEPLER_LEGACY_START);
        const smoothT = THREE.MathUtils.smoothstep(t, 0, 1);
        targetPos.set(
          0,
          THREE.MathUtils.lerp(0.5, 1.4, smoothT),
          THREE.MathUtils.lerp(3.3, 7.8, smoothT)
        );
        targetLook.set(0, 0, 0);
      }
      // =========================================================================
      // SCENE: THE EPILOGUE — THEIR LEGACY LIVES ON (1.975 -> 2.450)
      // =========================================================================
      // 8a. Phase 1: Leaving Kepler Behind — pulling away into the stars (1.975 -> 2.035)
      else if (p < TIMELINE_STAGES.EPILOGUE_P1_END) {
        const t = (p - TIMELINE_STAGES.EPILOGUE_START) /
          (TIMELINE_STAGES.EPILOGUE_P1_END - TIMELINE_STAGES.EPILOGUE_START);
        const smoothT = THREE.MathUtils.smoothstep(t, 0, 1);
        targetPos.set(
          0,
          THREE.MathUtils.lerp(1.4, 1.8, smoothT),
          THREE.MathUtils.lerp(7.8, 15.0, smoothT)
        );
        targetLook.set(0, 0, 0);
      }
      // 8b. Phase 2: Sequence 01 — The Moon (2.035 -> 2.065)
      else if (p < TIMELINE_STAGES.EPILOGUE_P2_MOON_END) {
        const t = (p - TIMELINE_STAGES.EPILOGUE_P2_MOON_START) /
          (TIMELINE_STAGES.EPILOGUE_P2_MOON_END - TIMELINE_STAGES.EPILOGUE_P2_MOON_START);
        targetPos.set(
          THREE.MathUtils.lerp(0.0, 0.25, Math.sin(t * Math.PI)),
          0.12,
          4.4
        );
        targetLook.set(0.15, 0, 0);
      }
      // 8c. Phase 2: Sequence 02 — Mars (2.065 -> 2.095)
      else if (p < TIMELINE_STAGES.EPILOGUE_P2_MARS_END) {
        const t = (p - TIMELINE_STAGES.EPILOGUE_P2_MARS_START) /
          (TIMELINE_STAGES.EPILOGUE_P2_MARS_END - TIMELINE_STAGES.EPILOGUE_P2_MARS_START);
        targetPos.set(
          THREE.MathUtils.lerp(0.0, -0.25, Math.sin(t * Math.PI)),
          0.08,
          4.2
        );
        targetLook.set(-0.15, 0, 0);
      }
      // 8d. Phase 2: Sequence 03 — The Stars & Kepler (2.095 -> 2.125)
      else if (p < TIMELINE_STAGES.EPILOGUE_P2_STARS_END) {
        targetPos.set(0, 0.2, 5.2);
        targetLook.set(0, 0, 0);
      }
      // 8e. Phase 3: The Final Reflection — Earth in Deep Space (2.125 -> 2.290)
      else if (p < TIMELINE_STAGES.EPILOGUE_BLACK_START) {
        const t = (p - TIMELINE_STAGES.EPILOGUE_P3_EARTH_START) /
          (TIMELINE_STAGES.EPILOGUE_BLACK_START - TIMELINE_STAGES.EPILOGUE_P3_EARTH_START);
        const smoothT = THREE.MathUtils.smoothstep(t, 0, 1);
        const camZ = THREE.MathUtils.lerp(5.2, 3.6, smoothT);
        const camX = THREE.MathUtils.lerp(0.0, 0.28, Math.sin(t * Math.PI * 0.8));
        const camY = THREE.MathUtils.lerp(0.25, 0.12, smoothT);
        targetPos.set(camX, camY, camZ);
        targetLook.set(0.12, 0.05, 0);
      }
      // 8f. Phase 4 & 5: Pure Black Screen & Final End Screen (2.290 -> 2.450)
      else {
        targetPos.set(0, 0, 5.0);
        targetLook.set(0, 0, 0);
      }
    }

    // Aspect ratio compensation for mobile portrait viewports
    const aspect = state.viewport.aspect;
    const isPortrait = aspect < 1.0;
    const portraitDistanceFactor = isPortrait
      ? Math.min(1.85, Math.max(1.15, 0.96 / aspect))
      : 1.0;
    const portraitYShift = isPortrait ? 0.35 : 0.0;

    const finalTargetPos = targetPos.clone();
    if (isPortrait) {
      finalTargetPos.z *= portraitDistanceFactor;
      finalTargetPos.y += portraitYShift;
    }

    // Smoothly interpolate current camera position towards target
    currentPos.current.lerp(finalTargetPos, 0.08);
    currentLook.current.lerp(targetLook, 0.08);

    camera.position.copy(currentPos.current);
    // Subtle mouse parallax
    camera.position.x += mouse.current.x * 0.12;
    camera.position.y += mouse.current.y * 0.06;

    camera.lookAt(currentLook.current);
  });

  return null;
}
