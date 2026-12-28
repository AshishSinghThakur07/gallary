import { useEffect, useMemo, useRef } from 'react';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { IllustrationCameraRig } from '../../camera/IllustrationCameraRig';
import type { IllustrationQualityProfile } from '../../config/qualityConfig';
import type { IllustrationController } from '../../controller/illustrationController';
import { StudioEnvironment } from '../../shared/StudioEnvironment';
import { StudioLighting } from '../../shared/StudioLighting';
import type { IllustrationCameraPose } from '../../types/illustration.types';
import { ENERGY_CAMERA_RIG, ENERGY_LAYOUT } from './energyConfig';
import { EnergyFlowPaths } from './EnergyFlowPaths';
import { createEnergyMaterials } from './energyMaterials';
import { evaluateEnergyTimeline, type EnergyFrameState } from './energyTimeline';

export interface EnergySustainabilitySceneProps {
  profile: IllustrationQualityProfile;
  controller: IllustrationController;
  isPlaying: boolean;
  onSceneReady: () => void;
  onClockTick?: (timeSec: number) => void;
}

/**
 * Isolated IA-07 Energy & Sustainability renewable energy ecosystem:
 *   2 horizontal-axis wind turbines -> 6-module PV solar array -> converter
 *   -> 4-cell modular battery storage -> illuminated sustainable infrastructure.
 */
export function EnergySustainabilityScene({
  profile,
  controller,
  isPlaying,
  onSceneReady,
  onClockTick,
}: EnergySustainabilitySceneProps) {
  const { size, invalidate } = useThree();
  const isDesktopAspect =
    size.width / Math.max(1, size.height) >= ENERGY_CAMERA_RIG.minAspectForDesktop;

  const { textures, materials } = useMemo(
    () => createEnergyMaterials(profile.useAnisotropy),
    [profile.useAnisotropy],
  );
  const materialsRef = useRef(materials);

  const geometries = useMemo(() => {
    const baseGeom = new RoundedBoxGeometry(
      ENERGY_LAYOUT.baseWidth,
      ENERGY_LAYOUT.baseThickness,
      ENERGY_LAYOUT.baseDepth,
      2,
      0.025,
    );
    const panelGeom = new THREE.BoxGeometry(0.42, 0.018, 0.28);

    // Tapered aerodynamic wind turbine blade (pivot strictly at hub root y = 0)
    const bs = new THREE.Shape();
    bs.moveTo(-0.024, 0.0);
    bs.lineTo(0.024, 0.0);
    bs.quadraticCurveTo(0.052, 0.22, 0.036, 0.56);
    bs.lineTo(0.012, 1.0);
    bs.lineTo(-0.01, 1.0);
    bs.quadraticCurveTo(-0.028, 0.45, -0.024, 0.0);
    const bladeGeom = new THREE.ExtrudeGeometry(bs, {
      depth: 0.012,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.002,
      bevelSegments: 1,
    });
    bladeGeom.translate(0, 0, -0.006);
    bladeGeom.computeVertexNormals();

    return { baseGeom, panelGeom, bladeGeom };
  }, []);

  useEffect(() => {
    materialsRef.current = materials;
    return () => {
      materials.dispose();
      textures.dispose();
      Object.values(geometries).forEach((g) => g.dispose());
    };
  }, [materials, textures, geometries]);

  const rotorRefs = useRef<Array<THREE.Group | null>>([null, null]);

  const initialFrame = useMemo<EnergyFrameState>(
    () => evaluateEnergyTimeline(controller.clock.getTime(), isDesktopAspect),
    // Seeded once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const frameRef = useRef<EnergyFrameState>(initialFrame);
  const cameraPoseRef = useRef<IllustrationCameraPose>(initialFrame.camera);
  const readyFiredRef = useRef(false);
  const lastUiSyncRef = useRef(0);

  useEffect(() => {
    invalidate();
  }, [isPlaying, size.width, size.height, invalidate]);

  useFrame((state, delta) => {
    if (!readyFiredRef.current) {
      readyFiredRef.current = true;
      onSceneReady();
    }

    const timeSec = isPlaying
      ? controller.clock.advance(delta)
      : controller.clock.getTime();

    const aspectDesktop =
      size.width / Math.max(1, size.height) >= ENERGY_CAMERA_RIG.minAspectForDesktop;
    const f = evaluateEnergyTimeline(timeSec, aspectDesktop);
    frameRef.current = f;
    cameraPoseRef.current = f.camera;

    // 1. Rotate both wind turbine rotors smoothly around exact local Z hub axis
    ENERGY_LAYOUT.turbines.forEach((wt, i) => {
      const r = rotorRefs.current[i];
      if (r) r.rotation.z = f.rotorAngle + wt.phaseOffset;
    });

    // 2. Restrained sequential indicators & warm interior lighting
    const m = materialsRef.current;
    m.solarSheen.opacity = f.solarSweep * 0.34;
    m.converterLed.emissiveIntensity = f.converterActive * 1.45;
    m.batteryCells.forEach((cell, i) => {
      cell.emissiveIntensity = f.batteryCells[i] * 1.15;
    });
    m.windowLit.emissiveIntensity = f.buildingGlow * 1.2;
    m.lampGlow.emissiveIntensity = f.lampGlow * 1.65;
    m.evLed.emissiveIntensity = f.evActive * 1.45;

    const nowMs = state.clock.elapsedTime * 1000;
    if (onClockTick && (nowMs - lastUiSyncRef.current >= 50 || !isPlaying)) {
      lastUiSyncRef.current = nowMs;
      onClockTick(timeSec);
      controller.syncStageFromClock();
    }
  });

  // 2x3 organized photovoltaic solar array offsets
  const solarCoords = useMemo(() => {
    const out: Array<[number, number]> = [];
    for (const r of [-0.22, 0.22]) {
      for (const c of [-0.46, 0, 0.46]) out.push([c, r]);
    }
    return out;
  }, []);

  const { turbines, solarOrigin, converterPos, batteryPos, buildings, evChargerPos, streetLights, floorY, baseThickness } =
    ENERGY_LAYOUT;

  return (
    <group name="EnergySustainabilityRoot">
      <StudioEnvironment profile={profile} floorY={floorY} />
      <StudioLighting profile={profile} floorY={floorY} />
      <IllustrationCameraRig poseRef={cameraPoseRef} />

      {/* === COMPACT ARCHITECTURAL TERRAIN BASE (top y = 0.000) === */}
      <group name="EcosystemBase">
        <mesh
          geometry={geometries.baseGeom}
          material={materials.terrainSide}
          position={[0, -baseThickness * 0.5, 0]}
          castShadow={profile.enableShadows}
          receiveShadow
        />
        <mesh material={materials.terrainTop} position={[0, -0.015, 0]} receiveShadow>
          <boxGeometry args={[ENERGY_LAYOUT.baseWidth - 0.06, 0.03, ENERGY_LAYOUT.baseDepth - 0.06]} />
        </mesh>
        {/* Subtle stone infrastructure plaza pad under buildings */}
        <mesh material={materials.pathway} position={[1.44, 0.004, 0.04]} receiveShadow>
          <boxGeometry args={[1.18, 0.008, 1.56]} />
        </mesh>
        {/* 4 compact architectural scale trees framing renewable landscape */}
        {[
          [-1.88, 0.72, 0.85],
          [-0.64, -0.82, 0.92],
          [0.14, -0.86, 0.74],
          [1.92, 0.78, 0.8],
        ].map(([tx, tz, sc], i) => (
          <group key={`etr-${i}`} position={[tx, 0, tz]} scale={[sc, sc, sc]}>
            <mesh material={materials.cabinetDark} position={[0, 0.08, 0]}>
              <cylinderGeometry args={[0.014, 0.022, 0.16, 7]} />
            </mesh>
            <mesh material={materials.terrainTop} position={[0, 0.23, 0]} castShadow={profile.enableShadows}>
              <dodecahedronGeometry args={[0.105, 0]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* === SURFACE-ROUTED ELECTRICAL ENERGY PATHS === */}
      <EnergyFlowPaths frameRef={frameRef} copperMaterial={materials.copperBus} />

      {/* === TWO HORIZONTAL-AXIS WIND TURBINES === */}
      <group name="WindEnergySystem">
        {turbines.map((wt, idx) => (
          <group key={wt.id} position={wt.pos}>
            {/* Concrete cylindrical foundation collar */}
            <mesh material={materials.turbineSteel} position={[0, 0.03, 0]}>
              <cylinderGeometry args={[0.13, 0.16, 0.06, 18]} />
            </mesh>
            {/* Tapered warm-ivory tubular tower */}
            <mesh
              material={materials.turbineIvory}
              position={[0, wt.towerH * 0.5, 0]}
              castShadow={profile.enableShadows}
            >
              <cylinderGeometry args={[0.042, 0.088, wt.towerH, 16]} />
            </mesh>
            {/* Nacelle housing */}
            <mesh
              material={materials.turbineIvory}
              position={[0, wt.towerH, -0.03]}
              castShadow={profile.enableShadows}
            >
              <boxGeometry args={[0.12, 0.12, 0.28]} />
            </mesh>
            {/* Rotor hub rotating strictly around local Z axis */}
            <group
              ref={(el) => {
                rotorRefs.current[idx] = el;
              }}
              position={[0, wt.towerH, 0.13]}
            >
              <mesh
                material={materials.turbineSteel}
                rotation={[Math.PI / 2, 0, 0]}
              >
                <cylinderGeometry args={[0.045, 0.06, 0.11, 14]} />
              </mesh>
              {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang, b) => (
                <group key={`blade-${b}`} rotation={[0, 0, ang]}>
                  <mesh
                    geometry={geometries.bladeGeom}
                    material={materials.turbineIvory}
                    scale={[1, wt.rotorR, 1]}
                    rotation={[0, 0.18, 0]}
                    castShadow={profile.enableShadows}
                  />
                </group>
              ))}
            </group>
          </group>
        ))}
      </group>

      {/* === 6-MODULE PHOTOVOLTAIC SOLAR ARRAY === */}
      <group name="SolarArray" position={solarOrigin}>
        {solarCoords.map(([sx, sz], i) => (
          <group key={`pv-${i}`} position={[sx, 0, sz]}>
            {/* Aluminum mounting stanchion */}
            <mesh material={materials.solarFrame} position={[0, 0.1, 0]}>
              <cylinderGeometry args={[0.022, 0.026, 0.2, 8]} />
            </mesh>
            {/* Tilted dark-blue PV panel + frame + subtle sunlight sheen overlay */}
            <group position={[0, 0.2, 0]} rotation={[0.46, 0, 0]}>
              <mesh
                geometry={geometries.panelGeom}
                material={materials.solarFrame}
                castShadow={profile.enableShadows}
              />
              <mesh material={materials.solarCell} position={[0, 0.011, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.38, 0.24]} />
              </mesh>
              <mesh material={materials.solarSheen} position={[0, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.38, 0.24]} />
              </mesh>
            </group>
          </group>
        ))}
      </group>

      {/* === POWER CONVERSION CABINET (Wind + Solar -> Shared Bus) === */}
      <group name="PowerConverter" position={converterPos}>
        <mesh
          material={materials.cabinetDark}
          position={[0, 0.18, 0]}
          castShadow={profile.enableShadows}
          receiveShadow
        >
          <boxGeometry args={[0.32, 0.36, 0.32]} />
        </mesh>
        <mesh material={materials.cabinetBody} position={[0, 0.19, 0.163]}>
          <boxGeometry args={[0.24, 0.24, 0.012]} />
        </mesh>
        <mesh material={materials.converterLed} position={[0, 0.28, 0.172]}>
          <boxGeometry args={[0.14, 0.024, 0.008]} />
        </mesh>
      </group>

      {/* === BATTERY ENERGY STORAGE SYSTEM (4 modular glowing cells) === */}
      <group name="BatteryStorage" position={batteryPos}>
        <mesh
          material={materials.cabinetBody}
          position={[0, 0.24, 0]}
          castShadow={profile.enableShadows}
          receiveShadow
        >
          <boxGeometry args={[0.48, 0.48, 0.38]} />
        </mesh>
        <mesh material={materials.cabinetDark} position={[0, 0.24, 0.185]}>
          <boxGeometry args={[0.36, 0.36, 0.024]} />
        </mesh>
        {[0, 1, 2, 3].map((ci) => (
          <mesh
            key={`cell-${ci}`}
            material={materials.batteryCells[ci]}
            position={[0, 0.11 + ci * 0.088, 0.201]}
          >
            <boxGeometry args={[0.28, 0.056, 0.014]} />
          </mesh>
        ))}
      </group>

      {/* === SUSTAINABLE INFRASTRUCTURE (Buildings, Streetlights, EV Charger) === */}
      <group name="SustainableInfrastructure">
        {buildings.map((b) => (
          <group key={b.id} position={b.pos}>
            <mesh
              material={materials.buildingIvory}
              position={[0, b.h * 0.5, 0]}
              castShadow={profile.enableShadows}
              receiveShadow
            >
              <boxGeometry args={[b.w, b.h, b.d]} />
            </mesh>
            <mesh material={materials.buildingRoof} position={[0, b.h + 0.018, 0]}>
              <boxGeometry args={[b.w + 0.02, 0.036, b.d + 0.02]} />
            </mesh>
            {/* Warm-white emissive window horizontal glazing bands */}
            {Array.from({ length: b.h > 0.7 ? 3 : 2 }, (_, fl) => (
              <mesh
                key={`win-${b.id}-${fl}`}
                material={materials.windowLit}
                position={[0, 0.18 + fl * 0.22, b.d * 0.5 + 0.004]}
              >
                <boxGeometry args={[b.w * 0.74, 0.095, 0.008]} />
              </mesh>
            ))}
          </group>
        ))}

        {/* Two slender warm streetlights */}
        {streetLights.map(([lx, , lz], i) => (
          <group key={`lamp-${i}`} position={[lx, 0, lz]}>
            <mesh material={materials.cabinetDark} position={[0, 0.18, 0]}>
              <cylinderGeometry args={[0.012, 0.016, 0.36, 8]} />
            </mesh>
            <mesh material={materials.lampGlow} position={[0, 0.365, 0]}>
              <sphereGeometry args={[0.032, 12, 10]} />
            </mesh>
          </group>
        ))}

        {/* Compact EV charging pedestal + parked miniature electric vehicle */}
        <group position={evChargerPos}>
          <mesh material={materials.cabinetBody} position={[0, 0.12, 0]} castShadow={profile.enableShadows}>
            <boxGeometry args={[0.14, 0.24, 0.1]} />
          </mesh>
          <mesh material={materials.evLed} position={[0, 0.18, 0.054]}>
            <boxGeometry args={[0.08, 0.026, 0.008]} />
          </mesh>
          {/* Compact EV parked cleanly beside pedestal */}
          <group position={[-0.02, 0.0, 0.34]}>
            <mesh material={materials.turbineIvory} position={[0, 0.042, 0]} castShadow={profile.enableShadows}>
              <boxGeometry args={[0.26, 0.052, 0.13]} />
            </mesh>
            <mesh material={materials.cabinetDark} position={[-0.015, 0.082, 0]}>
              <boxGeometry args={[0.14, 0.036, 0.11]} />
            </mesh>
            {[-0.08, 0.08].map((wx) =>
              [-0.068, 0.068].map((wz) => (
                <mesh key={`${wx}-${wz}`} material={materials.cabinetDark} position={[wx, 0.02, wz]} rotation={[Math.PI / 2, 0, 0]}>
                  <cylinderGeometry args={[0.02, 0.02, 0.018, 10]} />
                </mesh>
              )),
            )}
          </group>
        </group>
      </group>
    </group>
  );
}
