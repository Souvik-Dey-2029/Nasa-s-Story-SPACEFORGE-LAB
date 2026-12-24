import React from 'react';
import * as THREE from 'three';
import type {
  ApolloLMAssemblyConfig,
  ApolloSoyuzAssemblyConfig,
  AquaAssemblyConfig,
  AssemblySubsystem,
  DsnDishAssemblyConfig,
  InsightAssemblyConfig,
  ISSAssemblyConfig,
  KeplerAssemblyConfig,
  OpportunityAssemblyConfig,
  SpacecraftAssemblyConfig,
  VoyagerAssemblyConfig,
} from './ComponentLibrary';
import { getOpportunityWheelMounts } from './AssemblyTransforms';

import type { ExperimentVisualState } from '../experiments/ExperimentTypes';

interface AssemblyBuilderProps {
  config: SpacecraftAssemblyConfig;
  selectedSubsystem: AssemblySubsystem | null;
  onSelectSubsystem: (sub: AssemblySubsystem) => void;
  visualState?: ExperimentVisualState;
}

const HL_COLOR = '#C76A3B';

function highlightProps(active: boolean) {
  return active ? { emissive: HL_COLOR, emissiveIntensity: 0.35 } : {};
}

export const AssemblyBuilder: React.FC<AssemblyBuilderProps> = ({
  config,
  selectedSubsystem,
  onSelectSubsystem,
  visualState,
}) => {
  if (config.spacecraftId === 'opportunity' || config.spacecraftId === 'spirit') {
    const disabledWheels =
      visualState?.disabledWheels ??
      (config.spacecraftId === 'spirit' && config.data.disabledWheelIndex !== null
        ? [config.data.disabledWheelIndex]
        : []);
    return (
      <OpportunityAssembly3D
        data={config.data}
        selected={selectedSubsystem}
        onSelect={onSelectSubsystem}
        disabledWheels={disabledWheels}
        dustOpacity={visualState?.dustOpacity ?? 0}
        tiltDeg={visualState?.attitudeOffsetDeg?.[0] ?? (config.spacecraftId === 'spirit' ? config.data.winterTiltDeg : 0)}
      />
    );
  }
  if (config.spacecraftId === 'insight') {
    return (
      <InsightAssembly3D
        data={config.data}
        selected={selectedSubsystem}
        onSelect={onSelectSubsystem}
      />
    );
  }
  if (config.spacecraftId === 'lunar-module') {
    return (
      <ApolloLMAssembly3D
        data={config.data}
        selected={selectedSubsystem}
        onSelect={onSelectSubsystem}
      />
    );
  }
  if (config.spacecraftId === 'iss') {
    return (
      <ISSAssembly3D
        data={config.data}
        selected={selectedSubsystem}
        onSelect={onSelectSubsystem}
      />
    );
  }
  if (config.spacecraftId === 'voyager') {
    return <VoyagerAssembly3D data={config.data} selected={selectedSubsystem} onSelect={onSelectSubsystem} />;
  }
  if (config.spacecraftId === 'kepler') {
    return <KeplerAssembly3D data={config.data} selected={selectedSubsystem} onSelect={onSelectSubsystem} />;
  }
  if (config.spacecraftId === 'aqua') {
    return <AquaAssembly3D data={config.data} selected={selectedSubsystem} onSelect={onSelectSubsystem} />;
  }
  if (config.spacecraftId === 'apollo-soyuz') {
    return <ApolloSoyuzAssembly3D data={config.data} selected={selectedSubsystem} onSelect={onSelectSubsystem} />;
  }
  return <DsnDishAssembly3D data={config.data} selected={selectedSubsystem} onSelect={onSelectSubsystem} />;
};

/* ============================================================================
 * 01. OPPORTUNITY MARS ROVER (4-Wheel vs 6-Wheel Rocker-Bogie Assembly)
 * ============================================================================ */
const OpportunityAssembly3D: React.FC<{
  data: OpportunityAssemblyConfig;
  selected: AssemblySubsystem | null;
  onSelect: (s: AssemblySubsystem) => void;
  disabledWheels?: number[];
  dustOpacity?: number;
  tiltDeg?: number;
}> = ({ data, selected, onSelect, disabledWheels: _disabledWheels = [], dustOpacity: _dustOpacity = 0, tiltDeg = 0 }) => {
  const wheelMounts = getOpportunityWheelMounts(data);
  const deckY = data.wheelRadiusM * 2 + 0.16;
  const wingWidth = Math.max(0.55, data.solarAreaM2 * 0.42);
  const deployRad = (data.solarDeployDeg * Math.PI) / 180;
  const tiltRad = (tiltDeg * Math.PI) / 180;

  return (
    <group rotation={[tiltRad, 0, 0]}>
      {/* Warm Electronics Box (Chassis) */}
      <mesh
        position={[0, deckY, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect('structure');
        }}
      >
        <boxGeometry args={[0.64, 0.24, 0.86]} />
        <meshStandardMaterial
          color="#C9A35E"
          roughness={0.38}
          metalness={0.65}
          {...highlightProps(selected === 'structure')}
        />
      </mesh>

      {/* Top Equipment Deck */}
      <mesh position={[0, deckY + 0.13, 0]}>
        <boxGeometry args={[0.7, 0.03, 0.92]} />
        <meshStandardMaterial color="#3B3A36" roughness={0.6} metalness={0.4} />
      </mesh>

      {/* Mobility: Real Wheels (Tire + Rim + Hub) + Suspension Arms */}
      <group
        onClick={(e) => {
          e.stopPropagation();
          onSelect('mobility');
        }}
      >
        {wheelMounts.map((wm) => (
          <group key={wm.id}>
            {/* Wheel Assembly */}
            <group position={wm.position}>
              {/* Outer Tire */}
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry
                  args={[data.wheelRadiusM, data.wheelRadiusM, data.wheelWidthM, 24]}
                />
                <meshStandardMaterial
                  color="#2A2926"
                  roughness={0.78}
                  metalness={0.3}
                  {...highlightProps(selected === 'mobility')}
                />
              </mesh>
              {/* Inner Rim */}
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry
                  args={[
                    data.wheelRadiusM * 0.62,
                    data.wheelRadiusM * 0.62,
                    data.wheelWidthM + 0.01,
                    16,
                  ]}
                />
                <meshStandardMaterial color="#B89453" roughness={0.35} metalness={0.7} />
              </mesh>
              {/* Cleats / Treads */}
              {data.treadType !== 'mesh' &&
                [0, 1, 2, 3, 4, 5].map((t) => {
                  const angle = (t / 6) * Math.PI * 2;
                  return (
                    <mesh
                      key={t}
                      position={[
                        0,
                        Math.sin(angle) * data.wheelRadiusM,
                        Math.cos(angle) * data.wheelRadiusM,
                      ]}
                      rotation={[angle, 0, 0]}
                    >
                      <boxGeometry args={[data.wheelWidthM * 0.92, 0.012, 0.018]} />
                      <meshStandardMaterial color="#4A4741" roughness={0.7} metalness={0.4} />
                    </mesh>
                  );
                })}
            </group>

            {/* Suspension Strut connecting wheel hub to chassis */}
            <mesh
              position={[
                wm.position[0] * 0.68,
                (wm.position[1] + deckY) * 0.5,
                wm.position[2] * 0.72,
              ]}
              rotation={[
                wm.position[2] * 0.35,
                0,
                wm.side * -0.45,
              ]}
            >
              <cylinderGeometry args={[0.022, 0.022, 0.38, 10]} />
              <meshStandardMaterial
                color="#8A857C"
                roughness={0.45}
                metalness={0.6}
                {...highlightProps(selected === 'mobility')}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Power: Segmented Solar Array Wings with Support Frames */}
      <group
        position={[0, deckY + 0.15, -0.04]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect('power');
        }}
      >
        {([-1, 1] as const).map((side) => (
          <group
            key={side}
            position={[side * 0.35, 0, 0]}
            rotation={[0, 0, side * -deployRad]}
          >
            {/* Support Frame */}
            <mesh position={[side * (wingWidth * 0.5), 0, 0]}>
              <boxGeometry args={[wingWidth, 0.022, 0.72]} />
              <meshStandardMaterial
                color="#3A3834"
                roughness={0.5}
                metalness={0.6}
                {...highlightProps(selected === 'power')}
              />
            </mesh>
            {/* Photovoltaic Cell Surface */}
            <mesh position={[side * (wingWidth * 0.5), 0.015, 0]}>
              <boxGeometry args={[wingWidth * 0.94, 0.008, 0.66]} />
              <meshStandardMaterial
                color="#1E324A"
                roughness={0.22}
                metalness={0.78}
                {...highlightProps(selected === 'power')}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Science: Pancam Mast & Instrument Head */}
      <group
        position={[0.16, deckY + 0.15, 0.28]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect('science');
        }}
      >
        <mesh position={[0, data.mastHeightM * 0.5, 0]}>
          <cylinderGeometry args={[0.026, 0.032, data.mastHeightM, 12]} />
          <meshStandardMaterial
            color="#D4D0C7"
            roughness={0.4}
            metalness={0.6}
            {...highlightProps(selected === 'science')}
          />
        </mesh>
        {/* Pancam / Spectrometer Head */}
        <mesh position={[0, data.mastHeightM + 0.05, 0]}>
          <boxGeometry
            args={[
              data.scienceInstrument === 'spectrometer-suite' ? 0.28 : 0.2,
              0.1,
              0.12,
            ]}
          />
          <meshStandardMaterial
            color="#F5F2EB"
            roughness={0.35}
            metalness={0.4}
            {...highlightProps(selected === 'science')}
          />
        </mesh>
      </group>
    </group>
  );
};

/* ============================================================================
 * 02. INSIGHT MARS LANDER
 * ============================================================================ */
const InsightAssembly3D: React.FC<{
  data: InsightAssemblyConfig;
  selected: AssemblySubsystem | null;
  onSelect: (s: AssemblySubsystem) => void;
}> = ({ data, selected, onSelect }) => {
  const deckY = 0.52;
  const fanRadius = data.solarDiameterM * 0.42;
  const fanAngle = (data.solarDeployDeg * Math.PI) / 180;

  return (
    <group>
      {/* Lander Deck */}
      <mesh
        position={[0, deckY, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect('structure');
        }}
      >
        <cylinderGeometry args={[0.62, 0.56, 0.2, 8]} />
        <meshStandardMaterial
          color="#C9A35E"
          roughness={0.4}
          metalness={0.65}
          {...highlightProps(selected === 'structure')}
        />
      </mesh>

      {/* 3 Tripod Landing Legs */}
      {[0, 1, 2].map((i) => {
        const a = (i / 3) * Math.PI * 2;
        return (
          <group key={i} rotation={[0, a, 0]}>
            <mesh position={[0.62, deckY * 0.5, 0]} rotation={[0, 0, -0.38]}>
              <cylinderGeometry args={[0.028, 0.024, 0.62, 10]} />
              <meshStandardMaterial color="#716D65" roughness={0.5} metalness={0.6} />
            </mesh>
            <mesh position={[0.74, 0.02, 0]}>
              <cylinderGeometry args={[0.1, 0.12, 0.04, 16]} />
              <meshStandardMaterial color="#3A3834" roughness={0.7} metalness={0.4} />
            </mesh>
          </group>
        );
      })}

      {/* Dual Circular Fan Solar Arrays */}
      <group
        position={[0, deckY + 0.04, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect('power');
        }}
      >
        {([-1, 1] as const).map((side) => (
          <mesh
            key={side}
            position={[side * (0.64 + fanRadius * 0.55), 0, 0]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <cylinderGeometry args={[fanRadius, fanRadius, 0.02, 24, 1, false, 0, fanAngle]} />
            <meshStandardMaterial
              color="#1E324A"
              roughness={0.22}
              metalness={0.78}
              {...highlightProps(selected === 'power')}
            />
          </mesh>
        ))}
      </group>

      {/* SEIS Seismometer Dome */}
      {data.seismometerInstalled && (
        <mesh
          position={[0.15, deckY + 0.2, 0.2]}
          onClick={(e) => {
            e.stopPropagation();
            onSelect('science');
          }}
        >
          <sphereGeometry args={[0.16, 20, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial
            color="#E9E6DF"
            roughness={0.35}
            metalness={0.4}
            {...highlightProps(selected === 'science')}
          />
        </mesh>
      )}

      {/* Robotic Deployment Arm */}
      {data.roboticArmInstalled && (
        <group
          position={[-0.22, deckY + 0.12, 0.25]}
          onClick={(e) => {
            e.stopPropagation();
            onSelect('science');
          }}
        >
          <mesh position={[0, 0.18, 0.1]} rotation={[0.45, 0, 0]}>
            <cylinderGeometry args={[0.024, 0.028, 0.42, 10]} />
            <meshStandardMaterial
              color="#B89453"
              roughness={0.4}
              metalness={0.6}
              {...highlightProps(selected === 'science')}
            />
          </mesh>
        </group>
      )}

      {/* Comms Antenna */}
      <mesh
        position={[-0.2, deckY + 0.25, -0.22]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect('comms');
        }}
      >
        {data.commsAntennaType === 'high-gain-dish' ? (
          <coneGeometry args={[0.18, 0.12, 20, 1, true]} />
        ) : (
          <cylinderGeometry args={[0.025, 0.025, 0.34, 12]} />
        )}
        <meshStandardMaterial
          color="#F5F2EB"
          roughness={0.35}
          metalness={0.5}
          {...highlightProps(selected === 'comms')}
        />
      </mesh>
    </group>
  );
};

/* ============================================================================
 * 03. APOLLO LUNAR MODULE
 * ============================================================================ */
const ApolloLMAssembly3D: React.FC<{
  data: ApolloLMAssemblyConfig;
  selected: AssemblySubsystem | null;
  onSelect: (s: AssemblySubsystem) => void;
}> = ({ data, selected, onSelect }) => {
  const descentY = 0.72;
  const ascentY = data.descentStageInstalled ? 1.48 : 0.65;

  return (
    <group>
      {/* Descent Stage */}
      {data.descentStageInstalled && (
        <group
          onClick={(e) => {
            e.stopPropagation();
            onSelect('structure');
          }}
        >
          <mesh position={[0, descentY, 0]}>
            <cylinderGeometry args={[0.72, 0.72, 0.56, 8]} />
            <meshStandardMaterial
              color="#C89D4C"
              roughness={0.32}
              metalness={0.75}
              {...highlightProps(selected === 'structure')}
            />
          </mesh>

          {/* DPS Propulsion Nozzle */}
          <mesh
            position={[0, descentY - 0.42, 0]}
            onClick={(e) => {
              e.stopPropagation();
              onSelect('propulsion');
            }}
          >
            <coneGeometry
              args={[
                data.propulsionNozzle === 'dps-throttled-wide' ? 0.32 : 0.22,
                0.38,
                24,
                1,
                true,
              ]}
            />
            <meshStandardMaterial
              color="#3A3834"
              roughness={0.45}
              metalness={0.75}
              side={THREE.DoubleSide}
              {...highlightProps(selected === 'propulsion')}
            />
          </mesh>

          {/* 4 or 6 Landing Legs + Footpads */}
          <group
            onClick={(e) => {
              e.stopPropagation();
              onSelect('mobility');
            }}
          >
            {Array.from({ length: data.legCount }).map((_, i) => {
              const angle = (i / data.legCount) * Math.PI * 2 + Math.PI / 4;
              const padRadius = data.footpadDiameterM * 0.18;
              return (
                <group key={i} rotation={[0, angle, 0]}>
                  <mesh position={[0.82, descentY * 0.55, 0]} rotation={[0, 0, -0.45]}>
                    <cylinderGeometry args={[0.032, 0.026, 0.88, 10]} />
                    <meshStandardMaterial
                      color="#B89453"
                      roughness={0.4}
                      metalness={0.65}
                      {...highlightProps(selected === 'mobility')}
                    />
                  </mesh>
                  <mesh position={[1.02, 0.02, 0]}>
                    <cylinderGeometry args={[padRadius, padRadius * 1.1, 0.04, 18]} />
                    <meshStandardMaterial
                      color="#C89D4C"
                      roughness={0.45}
                      metalness={0.6}
                      {...highlightProps(selected === 'mobility')}
                    />
                  </mesh>
                </group>
              );
            })}
          </group>
        </group>
      )}

      {/* Ascent Stage */}
      {data.ascentStageInstalled && (
        <group
          position={[0, ascentY, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelect('science');
          }}
        >
          <mesh>
            <boxGeometry args={[0.86, 0.68, 0.82]} />
            <meshStandardMaterial
              color="#D4D0C7"
              roughness={0.45}
              metalness={0.45}
              {...highlightProps(selected === 'science')}
            />
          </mesh>
          {/* S-Band Steerable Dish */}
          <mesh
            position={[0.35, 0.45, 0.25]}
            rotation={[0.5, 0, 0]}
            onClick={(e) => {
              e.stopPropagation();
              onSelect('comms');
            }}
          >
            <coneGeometry args={[0.16, 0.1, 20, 1, true]} />
            <meshStandardMaterial
              color="#F5F2EB"
              roughness={0.3}
              metalness={0.5}
              {...highlightProps(selected === 'comms')}
            />
          </mesh>
        </group>
      )}
    </group>
  );
};

/* ============================================================================
 * 04. INTERNATIONAL SPACE STATION
 * ============================================================================ */
const ISSAssembly3D: React.FC<{
  data: ISSAssemblyConfig;
  selected: AssemblySubsystem | null;
  onSelect: (s: AssemblySubsystem) => void;
}> = ({ data, selected, onSelect }) => {
  const trussLength = data.trussSegments * 0.45;
  const wingLen = data.solarWingSpanM * 0.025;

  return (
    <group position={[0, 0.6, 0]}>
      {/* Integrated Main Truss */}
      <mesh
        rotation={[0, 0, Math.PI / 2]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect('structure');
        }}
      >
        <cylinderGeometry args={[0.06, 0.06, trussLength, 8]} />
        <meshStandardMaterial
          color="#C8C2B8"
          roughness={0.45}
          metalness={0.6}
          {...highlightProps(selected === 'structure')}
        />
      </mesh>

      {/* Pressurized Habitation Modules */}
      <group
        onClick={(e) => {
          e.stopPropagation();
          onSelect('science');
        }}
      >
        {Array.from({ length: data.habModules }).map((_, i) => (
          <mesh
            key={i}
            position={[0, -0.05, (i - (data.habModules - 1) / 2) * 0.46]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <cylinderGeometry args={[0.14, 0.14, 0.4, 16]} />
            <meshStandardMaterial
              color="#E9E6DF"
              roughness={0.38}
              metalness={0.45}
              {...highlightProps(selected === 'science')}
            />
          </mesh>
        ))}
      </group>

      {/* Solar Array Wing Pairs */}
      <group
        onClick={(e) => {
          e.stopPropagation();
          onSelect('power');
        }}
      >
        {Array.from({ length: data.solarWingPairs }).map((_, i) => {
          const xPos = (i - (data.solarWingPairs - 1) / 2) * 0.58;
          return (
            <group key={i} position={[xPos, 0, 0]}>
              {([-1, 1] as const).map((zSide) => (
                <mesh key={zSide} position={[0, 0, zSide * (wingLen * 0.5 + 0.12)]}>
                  <boxGeometry args={[0.24, 0.014, wingLen]} />
                  <meshStandardMaterial
                    color="#B87A3D"
                    roughness={0.28}
                    metalness={0.72}
                    {...highlightProps(selected === 'power')}
                  />
                </mesh>
              ))}
            </group>
          );
        })}
      </group>

      {/* Thermal Radiator Panels */}
      {Array.from({ length: data.radiatorPanels }).map((_, i) => (
        <mesh
          key={`rad-${i}`}
          position={[(i - (data.radiatorPanels - 1) / 2) * 0.35, 0.28, -0.18]}
        >
          <boxGeometry args={[0.14, 0.42, 0.012]} />
          <meshStandardMaterial color="#F5F2EB" roughness={0.3} metalness={0.35} />
        </mesh>
      ))}
    </group>
  );
};

/* ============================================================================
 * 05. VOYAGER INTERSTELLAR PROBE (3 MHW-RTGs + 3.7m HGA + Scan Platform)
 * ============================================================================ */
const VoyagerAssembly3D: React.FC<{
  data: VoyagerAssemblyConfig;
  selected: AssemblySubsystem | null;
  onSelect: (s: AssemblySubsystem) => void;
}> = ({ data, selected, onSelect }) => {
  const errRad = (data.hgaPointingErrorDeg * Math.PI) / 180;
  return (
    <group rotation={[0, errRad * 4, 0]}>
      {/* Decagonal Bus */}
      <mesh position={[0, 0.4, 0]} onClick={(e) => { e.stopPropagation(); onSelect('structure'); }}>
        <cylinderGeometry args={[0.45, 0.45, 0.25, 10]} />
        <meshStandardMaterial color="#2A2F36" metalness={0.5} roughness={0.4} {...highlightProps(selected === 'structure')} />
      </mesh>
      {/* 3.7m High-Gain Antenna Dish */}
      <mesh position={[0, 0.65, 0]} onClick={(e) => { e.stopPropagation(); onSelect('comms'); }}>
        <cylinderGeometry args={[0.92, 0.18, 0.22, 32]} />
        <meshStandardMaterial color="#E6E1D6" metalness={0.3} roughness={0.5} {...highlightProps(selected === 'comms')} />
      </mesh>
      {/* 3 MHW-RTGs on Boom */}
      <group position={[0.85, 0.25, 0]} rotation={[0, 0, -0.25]} onClick={(e) => { e.stopPropagation(); onSelect('power'); }}>
        <mesh position={[-0.35, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.03, 0.03, 0.7, 8]} />
          <meshStandardMaterial color="#777" metalness={0.6} roughness={0.4} />
        </mesh>
        {[-0.12, 0, 0.12].map((zOff, i) => (
          <mesh key={i} position={[0.1, 0, zOff]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.055, 0.055, 0.28, 12]} />
            <meshStandardMaterial color="#C76A3B" metalness={0.4} roughness={0.5} {...highlightProps(selected === 'power')} />
          </mesh>
        ))}
      </group>
      {/* Science Scan Platform */}
      <group position={[-0.75, 0.3, 0]} onClick={(e) => { e.stopPropagation(); onSelect('science'); }}>
        <mesh position={[0.3, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.025, 0.025, 0.6, 8]} />
          <meshStandardMaterial color="#888" />
        </mesh>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.24, 0.18, 0.24]} />
          <meshStandardMaterial color={data.activeInstruments >= 4 ? '#3B82F6' : '#64748B'} {...highlightProps(selected === 'science')} />
        </mesh>
      </group>
    </group>
  );
};

/* ============================================================================
 * 06. KEPLER SPACE TELESCOPE (0.95m Photometer + 4 Reaction Wheel Markers)
 * ============================================================================ */
const KeplerAssembly3D: React.FC<{
  data: KeplerAssemblyConfig;
  selected: AssemblySubsystem | null;
  onSelect: (s: AssemblySubsystem) => void;
}> = ({ data, selected, onSelect }) => {
  const tiltRad = data.failedWheelCount >= 2 ? 0.14 : 0;
  return (
    <group rotation={[0, 0, tiltRad]}>
      {/* Hexagonal Spacecraft Bus */}
      <mesh position={[0, 0.2, 0]} onClick={(e) => { e.stopPropagation(); onSelect('structure'); }}>
        <cylinderGeometry args={[0.52, 0.52, 0.35, 6]} />
        <meshStandardMaterial color="#2E3440" metalness={0.5} roughness={0.4} {...highlightProps(selected === 'structure')} />
      </mesh>
      {/* 0.95m Schmidt Photometer Barrel */}
      <mesh position={[0, 0.72, 0]} onClick={(e) => { e.stopPropagation(); onSelect('science'); }}>
        <cylinderGeometry args={[0.36, 0.38, 0.75, 24]} />
        <meshStandardMaterial color="#D8DEE9" metalness={0.3} roughness={0.4} {...highlightProps(selected === 'science')} />
      </mesh>
      {/* Sunshield */}
      <mesh position={[0.42, 0.65, 0]} rotation={[0, 0, 0.15]} onClick={(e) => { e.stopPropagation(); onSelect('power'); }}>
        <boxGeometry args={[0.04, 0.9, 0.75]} />
        <meshStandardMaterial color="#1E3A8A" metalness={0.6} roughness={0.3} {...highlightProps(selected === 'power')} />
      </mesh>
      {/* 4 Reaction Wheel Status Markers */}
      {[0, 1, 2, 3].map((idx) => {
        const angle = (idx * Math.PI) / 2;
        const failed = idx < data.failedWheelCount;
        return (
          <mesh
            key={idx}
            position={[Math.cos(angle) * 0.45, 0.2, Math.sin(angle) * 0.45]}
            onClick={(e) => { e.stopPropagation(); onSelect('attitude'); }}
          >
            <cylinderGeometry args={[0.07, 0.07, 0.06, 16]} />
            <meshStandardMaterial color={failed ? '#DC2626' : '#16A34A'} emissive={failed ? '#DC2626' : '#000000'} emissiveIntensity={failed ? 0.4 : 0} />
          </mesh>
        );
      })}
    </group>
  );
};

/* ============================================================================
 * 07. AQUA EARTH OBSERVATION SATELLITE (Bus + Solar Wing + 6 Instruments)
 * ============================================================================ */
const AquaAssembly3D: React.FC<{
  data: AquaAssemblyConfig;
  selected: AssemblySubsystem | null;
  onSelect: (s: AssemblySubsystem) => void;
}> = ({ data, selected, onSelect }) => {
  const incRad = ((data.inclinationDeg - 98.2) * Math.PI) / 180;
  const wingLen = Math.max(0.8, data.solarArrayAreaM2 * 0.07);
  return (
    <group rotation={[incRad, 0, 0]}>
      {/* Main Bus */}
      <mesh position={[0, 0.45, 0]} onClick={(e) => { e.stopPropagation(); onSelect('structure'); }}>
        <boxGeometry args={[0.55, 0.45, 0.95]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.4} roughness={0.4} {...highlightProps(selected === 'structure')} />
      </mesh>
      {/* Solar Array Wing */}
      <mesh position={[0.4 + wingLen / 2, 0.45, 0]} onClick={(e) => { e.stopPropagation(); onSelect('power'); }}>
        <boxGeometry args={[wingLen, 0.03, 0.55]} />
        <meshStandardMaterial color="#1D4ED8" metalness={0.6} roughness={0.3} {...highlightProps(selected === 'power')} />
      </mesh>
      {/* 6 Instrument Indicators */}
      {Array.from({ length: 6 }, (_, i) => {
        const active = i < data.activeInstruments;
        return (
          <mesh
            key={i}
            position={[-0.2 + (i % 3) * 0.2, 0.18, -0.25 + Math.floor(i / 3) * 0.5]}
            onClick={(e) => { e.stopPropagation(); onSelect('science'); }}
          >
            <boxGeometry args={[0.14, 0.1, 0.18]} />
            <meshStandardMaterial color={active ? '#0EA5E9' : '#475569'} />
          </mesh>
        );
      })}
    </group>
  );
};

/* ============================================================================
 * 08. APOLLO–SOYUZ TEST PROJECT (Apollo CSM + APDS Docking Module + Soyuz)
 * ============================================================================ */
const ApolloSoyuzAssembly3D: React.FC<{
  data: ApolloSoyuzAssemblyConfig;
  selected: AssemblySubsystem | null;
  onSelect: (s: AssemblySubsystem) => void;
}> = ({ data, selected, onSelect }) => {
  const captured = data.closingVelocityMS <= 0.3 && data.lateralOffsetM <= 0.25 && data.angularMisalignmentDeg <= 7;
  const offsetScale = data.lateralOffsetM * 1.2;
  const angleRad = (data.angularMisalignmentDeg * Math.PI) / 180;
  return (
    <group>
      {/* Apollo CSM */}
      <mesh position={[-0.75, 0.45, 0]} rotation={[0, 0, Math.PI / 2]} onClick={(e) => { e.stopPropagation(); onSelect('structure'); }}>
        <cylinderGeometry args={[0.32, 0.32, 0.75, 20]} />
        <meshStandardMaterial color="#D1D5DB" metalness={0.5} roughness={0.35} />
      </mesh>
      {/* APDS Docking Module */}
      <mesh position={[-0.18, 0.45, 0]} rotation={[0, 0, Math.PI / 2]} onClick={(e) => { e.stopPropagation(); onSelect('docking'); }}>
        <cylinderGeometry args={[0.2, 0.2, 0.36, 16]} />
        <meshStandardMaterial color={captured ? '#16A34A' : '#DC2626'} {...highlightProps(selected === 'docking')} />
      </mesh>
      {/* Soyuz 7K-TM (with relative offset & misalignment) */}
      <group position={[0.58, 0.45 + offsetScale, 0]} rotation={[0, 0, angleRad]}>
        <mesh rotation={[0, 0, Math.PI / 2]} onClick={(e) => { e.stopPropagation(); onSelect('structure'); }}>
          <cylinderGeometry args={[0.26, 0.26, 0.7, 18]} />
          <meshStandardMaterial color="#374151" metalness={0.4} roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
};

/* ============================================================================
 * 09. DEEP SPACE NETWORK 70-METRE DISH (Azimuth/Elevation Cassegrain)
 * ============================================================================ */
const DsnDishAssembly3D: React.FC<{
  data: DsnDishAssemblyConfig;
  selected: AssemblySubsystem | null;
  onSelect: (s: AssemblySubsystem) => void;
}> = ({ data, selected, onSelect }) => {
  const azRad = (data.azimuthDeg * Math.PI) / 180;
  const elRad = ((90 - data.elevationDeg) * Math.PI) / 180;
  return (
    <group rotation={[0, azRad, 0]}>
      {/* Concrete Pedestal */}
      <mesh position={[0, 0.25, 0]} onClick={(e) => { e.stopPropagation(); onSelect('structure'); }}>
        <cylinderGeometry args={[0.35, 0.45, 0.5, 16]} />
        <meshStandardMaterial color="#9CA3AF" roughness={0.8} />
      </mesh>
      {/* Tilting Reflector Assembly */}
      <group position={[0, 0.55, 0]} rotation={[elRad, 0, 0]}>
        <mesh onClick={(e) => { e.stopPropagation(); onSelect('comms'); }}>
          <cylinderGeometry args={[1.05, 0.22, 0.28, 32]} />
          <meshStandardMaterial color="#F3F4F6" metalness={0.3} roughness={0.4} {...highlightProps(selected === 'comms')} />
        </mesh>
        {/* Subreflector */}
        <mesh position={[0, 0.65, 0]}>
          <cylinderGeometry args={[0.14, 0.08, 0.08, 16]} />
          <meshStandardMaterial color="#C76A3B" metalness={0.5} roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
};
