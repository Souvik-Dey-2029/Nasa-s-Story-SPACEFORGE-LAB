import { Stars } from '@react-three/drei';

interface SpaceBackgroundProps {
  progress: number;
}

export function SpaceBackground({ progress }: SpaceBackgroundProps) {
  // Color temperature shifts slightly as we travel from Moon to Mars to Interstellar
  const isMars = progress >= 1.045 && progress < 1.70;
  const isInterstellar = progress >= 1.70;

  const sunColor = isMars ? '#ffe0cc' : isInterstellar ? '#d8e5ff' : '#ffffff';
  const ambientIntensity = isInterstellar ? 0.35 : 0.65;
  const sunIntensity = isInterstellar ? 1.2 : 2.8;

  return (
    <>
      {/* Ambient Fill Light */}
      <ambientLight intensity={ambientIntensity} color="#161826" />

      {/* Main Directional Sun (Harsh vacuum sunlight) */}
      <directionalLight
        position={[14, 18, 12]}
        intensity={sunIntensity}
        color={sunColor}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={0.5}
        shadow-camera-far={60}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
      />

      {/* Earthshine Fill Light (Subtle soft illumination on the unlit lunar hemisphere) */}
      <directionalLight
        position={[-14, -10, 8]}
        intensity={isMars ? 0.2 : 0.65}
        color={isMars ? '#5a2d18' : '#728ca6'}
      />

      {/* Subtle Rim Backlight */}
      <directionalLight
        position={[-12, -8, -14]}
        intensity={0.45}
        color={isMars ? '#8a4020' : '#22385c'}
      />

      {/* Background Starfield: Hidden during pure black transitions and ground-level lunar & martian sequences */}
      {!(progress >= 0.280 && progress < 0.485) &&
        !(progress >= 0.612 && progress < 0.858) &&
        !(progress >= 0.904 && progress < 0.995) &&
        !(progress >= 1.144 && progress < 1.314) &&
        !(progress >= 1.380 && progress < 1.488) &&
        !(progress >= 1.522 && progress < 1.692) &&
        !(progress >= 1.738 && progress < 1.745) &&
        !(progress >= 2.298) && (
          <Stars
            radius={120}
            depth={60}
            count={2800}
            factor={3.8}
            saturation={0.3}
            fade
            speed={0.4}
          />
        )}
    </>
  );
}
