import React from 'react';

interface ChapterTransitionScreenProps {
  progress: number;
}

/**
 * ChapterTransitionScreen renders the minimal, cinematic editorial transition
 * from the astronaut hero landing page to Chapter One.
 *
 * Stage 1: CHAPTER 01 on pure black (#000000)
 * Stage 2: THE MOON on pure black (#000000)
 * Stage 3: Smooth dissolve revealing the 3D Moon
 */
export default function ChapterTransitionScreen({ progress }: ChapterTransitionScreenProps) {
  const p = progress;

  // 1. Completely Pure Black Background Curtain
  // Ramps up as astronaut hero fades out (0.020 -> 0.035),
  // stays 100% solid black through both title cards (0.035 -> 0.093),
  // then smoothly dissolves to reveal the 3D Moon and starry space (0.093 -> 0.098).
  let blackCurtainOpacity = 0;
  if (p >= 0.020 && p < 0.035) {
    blackCurtainOpacity = (p - 0.020) / 0.015;
  } else if (p >= 0.035 && p <= 0.093) {
    blackCurtainOpacity = 1.0;
  } else if (p > 0.093 && p <= 0.098) {
    blackCurtainOpacity = Math.max(0, 1 - (p - 0.093) / 0.005);
  } else if (p >= 0.272 && p < 0.280) {
    // Intentional Cinematic Transition into Pure Black Screen
    blackCurtainOpacity = (p - 0.272) / 0.008;
  } else if (p >= 0.280 && p <= 0.294) {
    // 100% Solid Pure Black Screen: No stars, planets, text, or markers
    blackCurtainOpacity = 1.0;
  } else if (p > 0.294 && p <= 0.298) {
    // Smoothly dissolve to reveal the 3D lunar surface landscape
    blackCurtainOpacity = Math.max(0, 1 - (p - 0.294) / 0.004);
  } else if (p >= 0.462 && p < 0.472) {
    // Transition 3: Fade Apollo 11 Eagle scene into complete black
    blackCurtainOpacity = (p - 0.462) / 0.010;
  } else if (p >= 0.472 && p <= 0.485) {
    // 100% Solid Pure Black Screen pause
    blackCurtainOpacity = 1.0;
  } else if (p > 0.485 && p <= 0.505) {
    // Slowly and smoothly dissolve black curtain to reveal the original large 3D Moon
    blackCurtainOpacity = Math.max(0, 1 - (p - 0.485) / 0.020);
  } else if (p >= 0.612 && p < 0.620) {
    // Phase 2: Fade Apollo 15 discovery scene to complete black
    blackCurtainOpacity = (p - 0.612) / 0.008;
  } else if (p >= 0.620 && p <= 0.630) {
    // 100% Solid Pure Black Screen pause: No stars, planets, text, or markers
    blackCurtainOpacity = 1.0;
  } else if (p > 0.630 && p <= 0.635) {
    // Smoothly dissolve to reveal Apollo 15 rover ground landscape
    blackCurtainOpacity = Math.max(0, 1 - (p - 0.630) / 0.005);
  } else if (p >= 0.835 && p < 0.845) {
    // Phase 7: Fade rover exploration scene into complete black
    blackCurtainOpacity = (p - 0.835) / 0.010;
  } else if (p >= 0.845 && p <= 0.858) {
    // 100% Solid Pure Black Screen pause
    blackCurtainOpacity = 1.0;
  } else if (p > 0.858 && p <= 0.870) {
    // Slowly and smoothly dissolve black curtain to reveal the original large 3D Moon
    blackCurtainOpacity = Math.max(0, 1 - (p - 0.858) / 0.012);
  } else if (p >= 0.904 && p < 0.909) {
    // Phase 2: Fade Surveyor 3 discovery scene into complete black
    blackCurtainOpacity = (p - 0.904) / 0.005;
  } else if (p >= 0.909 && p <= 0.914) {
    // 100% Solid Pure Black Screen pause: No stars, planets, text, or markers
    blackCurtainOpacity = 1.0;
  } else if (p > 0.914 && p <= 0.918) {
    // Smoothly dissolve to reveal Surveyor Crater landscape
    blackCurtainOpacity = Math.max(0, 1 - (p - 0.914) / 0.004);
  } else if (p >= 0.988 && p < 0.992) {
    // Phase 7: Fade Surveyor 3 exploration scene into complete black
    blackCurtainOpacity = (p - 0.988) / 0.004;
  } else if (p >= 0.992 && p <= 0.995) {
    // 100% Solid Pure Black Screen pause
    blackCurtainOpacity = 1.0;
  } else if (p > 0.995 && p <= 0.998) {
    // Slowly and smoothly dissolve black curtain to reveal the original large 3D Moon
    blackCurtainOpacity = Math.max(0, 1 - (p - 0.995) / 0.003);
  } else if (p >= 1.142 && p < 1.146) {
    // Sojourner Phase 2: Fade Mars Ares Vallis discovery scene into complete black
    blackCurtainOpacity = (p - 1.142) / 0.004;
  } else if (p >= 1.146 && p <= 1.152) {
    // 100% Solid Pure Black Screen pause: No stars, planets, text, or markers
    blackCurtainOpacity = 1.0;
  } else if (p > 1.152 && p <= 1.156) {
    // Smoothly dissolve to reveal realistic Ares Vallis Martian floodplain
    blackCurtainOpacity = Math.max(0, 1 - (p - 1.152) / 0.004);
  } else if (p >= 1.302 && p < 1.306) {
    // Sojourner Phase 7: Fade Sojourner exploration scene into complete black
    blackCurtainOpacity = (p - 1.302) / 0.004;
  } else if (p >= 1.306 && p <= 1.312) {
    // 100% Solid Pure Black Screen pause
    blackCurtainOpacity = 1.0;
  } else if (p > 1.312 && p <= 1.318) {
    // Slowly and smoothly dissolve black curtain to reveal the original large 3D Mars
    blackCurtainOpacity = Math.max(0, 1 - (p - 1.312) / 0.006);
  } else if (p >= 1.380 && p < 1.383) {
    // Spirit Phase 2: Fade Mars Gusev Crater discovery scene into complete black
    blackCurtainOpacity = (p - 1.380) / 0.003;
  } else if (p >= 1.383 && p <= 1.388) {
    // 100% Solid Pure Black Screen pause: No stars, planets, text, or markers
    blackCurtainOpacity = 1.0;
  } else if (p > 1.388 && p <= 1.392) {
    // Smoothly dissolve to reveal realistic Gusev Crater Martian landscape
    blackCurtainOpacity = Math.max(0, 1 - (p - 1.388) / 0.004);
  } else if (p >= 1.474 && p < 1.477) {
    // Spirit Phase 3: Fade Spirit exploration scene into complete black
    blackCurtainOpacity = (p - 1.474) / 0.003;
  } else if (p >= 1.477 && p <= 1.485) {
    // 100% Solid Pure Black Screen pause
    blackCurtainOpacity = 1.0;
  } else if (p > 1.485 && p <= 1.492) {
    // Slowly dissolve black curtain to reveal original large 3D Mars globe
    blackCurtainOpacity = Math.max(0, 1 - (p - 1.485) / 0.007);
  } else if (p >= 1.522 && p < 1.525) {
    // Opportunity Phase 4: Fade Meridiani discovery scene into complete black
    blackCurtainOpacity = (p - 1.522) / 0.003;
  } else if (p >= 1.525 && p <= 1.530) {
    // 100% Solid Pure Black Screen pause: No stars, planets, text, or markers
    blackCurtainOpacity = 1.0;
  } else if (p > 1.530 && p <= 1.534) {
    // Smoothly dissolve to reveal Meridiani Planum Martian landscape
    blackCurtainOpacity = Math.max(0, 1 - (p - 1.530) / 0.004);
  } else if (p >= 1.680 && p < 1.683) {
    // Twins Phase 7: Fade comparison scene into complete black
    blackCurtainOpacity = (p - 1.680) / 0.003;
  } else if (p >= 1.683 && p <= 1.690) {
    // 100% Solid Pure Black Screen pause
    blackCurtainOpacity = 1.0;
  } else if (p > 1.690 && p <= 1.698) {
    // Dissolve black curtain to reveal original large 3D Mars globe restored
    blackCurtainOpacity = Math.max(0, 1 - (p - 1.690) / 0.008);
  } else if (p >= 1.738 && p < 1.741) {
    // Kepler Phase 3: Fade deep space scene into complete black
    blackCurtainOpacity = (p - 1.738) / 0.003;
  } else if (p >= 1.741 && p <= 1.746) {
    // 100% Solid Pure Black Screen pause: No stars, spacecraft, text, or markers
    blackCurtainOpacity = 1.0;
  } else if (p > 1.746 && p <= 1.752) {
    // Smoothly dissolve black curtain to reveal Kepler floating in deep space
    blackCurtainOpacity = Math.max(0, 1 - (p - 1.746) / 0.006);
  } else if (p >= 2.290 && p < 2.298) {
    // Epilogue Phase 4: Fade Earth into completely pure black screen
    blackCurtainOpacity = (p - 2.290) / 0.008;
  } else if (p >= 2.298) {
    // 100% Solid Pure Black Screen hold for final titles and end screen
    blackCurtainOpacity = 1.0;
  } else {
    blackCurtainOpacity = 0;
  }

  // 2. Stage 1: CHAPTER 01 Title Opacity
  // Fades in (0.036 -> 0.044), sits solid (0.044 -> 0.054), fades out (0.054 -> 0.062)
  let chapter01Opacity = 0;
  if (p >= 0.036 && p < 0.044) {
    chapter01Opacity = (p - 0.036) / 0.008;
  } else if (p >= 0.044 && p <= 0.054) {
    chapter01Opacity = 1.0;
  } else if (p > 0.054 && p <= 0.062) {
    chapter01Opacity = Math.max(0, 1 - (p - 0.054) / 0.008);
  }

  // 3. Stage 2: THE MOON Title Opacity
  // Fades in (0.066 -> 0.074), sits solid (0.074 -> 0.084), fades out (0.084 -> 0.092)
  let theMoonOpacity = 0;
  if (p >= 0.066 && p < 0.074) {
    theMoonOpacity = (p - 0.066) / 0.008;
  } else if (p >= 0.074 && p <= 0.084) {
    theMoonOpacity = 1.0;
  } else if (p > 0.084 && p <= 0.092) {
    theMoonOpacity = Math.max(0, 1 - (p - 0.084) / 0.008);
  }

  // 4. Chapter 02 - Stage 1: CHAPTER 02 Title Opacity (Live space overlay while Moon recedes)
  // Fades in (1.010 -> 1.018), sits solid (1.018 -> 1.030), fades out (1.030 -> 1.038)
  let chapter02Opacity = 0;
  if (p >= 1.010 && p < 1.018) {
    chapter02Opacity = (p - 1.010) / 0.008;
  } else if (p >= 1.018 && p <= 1.030) {
    chapter02Opacity = 1.0;
  } else if (p > 1.030 && p <= 1.038) {
    chapter02Opacity = Math.max(0, 1 - (p - 1.030) / 0.008);
  }

  // 5. Chapter 02 - Stage 2: THE MARS Title Opacity (Live space overlay while Mars approaches)
  // Fades in (1.045 -> 1.053), sits solid (1.053 -> 1.068), fades out (1.068 -> 1.078)
  let theMarsOpacity = 0;
  if (p >= 1.045 && p < 1.053) {
    theMarsOpacity = (p - 1.045) / 0.008;
  } else if (p >= 1.053 && p <= 1.068) {
    theMarsOpacity = 1.0;
  } else if (p > 1.068 && p <= 1.078) {
    theMarsOpacity = Math.max(0, 1 - (p - 1.068) / 0.010);
  }

  const hasAnyContent =
    blackCurtainOpacity > 0 ||
    chapter01Opacity > 0 ||
    theMoonOpacity > 0 ||
    chapter02Opacity > 0 ||
    theMarsOpacity > 0;

  if (!hasAnyContent) return null;

  const sharedTitleStyle: React.CSSProperties = {
    fontFamily: '"General Sans", sans-serif',
    fontWeight: 700,
    fontSize: 'clamp(2.8rem, 6.5vw, 5.8rem)',
    letterSpacing: '-0.04em',
    textTransform: 'uppercase',
    color: '#ffffff',
    margin: 0,
    padding: '0 24px',
    textAlign: 'center',
    userSelect: 'none',
    textShadow: '0 4px 30px rgba(0, 0, 0, 0.95), 0 0 50px rgba(255, 255, 255, 0.12)',
    lineHeight: 0.95,
    pointerEvents: 'none',
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 40,
        pointerEvents: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
      }}
      aria-live="polite"
    >
      {/* Background black curtain for Chapter 01 and black scene transitions */}
      {blackCurtainOpacity > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: '#000000',
            opacity: blackCurtainOpacity,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Stage 1: CHAPTER 01 */}
      {chapter01Opacity > 0 && (
        <h2
          style={{
            ...sharedTitleStyle,
            position: 'absolute',
            opacity: chapter01Opacity,
            transform: `translateY(${((1 - chapter01Opacity) * -6).toFixed(1)}px)`,
            transition: 'opacity 0.15s ease-out',
          }}
        >
          CHAPTER 01
        </h2>
      )}

      {/* Stage 2: THE MOON */}
      {theMoonOpacity > 0 && (
        <h2
          style={{
            ...sharedTitleStyle,
            position: 'absolute',
            opacity: theMoonOpacity,
            transform: `translateY(${((1 - theMoonOpacity) * -6).toFixed(1)}px)`,
            transition: 'opacity 0.15s ease-out',
          }}
        >
          THE MOON
        </h2>
      )}

      {/* Chapter 02 - Stage 1: CHAPTER 02 */}
      {chapter02Opacity > 0 && (
        <h2
          style={{
            ...sharedTitleStyle,
            position: 'absolute',
            opacity: chapter02Opacity,
            transform: `translateY(${((1 - chapter02Opacity) * -6).toFixed(1)}px)`,
            transition: 'opacity 0.15s ease-out',
          }}
        >
          CHAPTER 02
        </h2>
      )}

      {/* Chapter 02 - Stage 2: THE MARS */}
      {theMarsOpacity > 0 && (
        <h2
          style={{
            ...sharedTitleStyle,
            position: 'absolute',
            opacity: theMarsOpacity,
            transform: `translateY(${((1 - theMarsOpacity) * -6).toFixed(1)}px)`,
            transition: 'opacity 0.15s ease-out',
          }}
        >
          THE MARS
        </h2>
      )}
    </div>
  );
}
