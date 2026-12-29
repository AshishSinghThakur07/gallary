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
 * Completely redesigned IA-07 Energy & Sustainability — Circular Smart Microgrid Eco-Island.
 * Features:
 *   - Two-tier circular architectural island with blue hydro/cooling moat ring
 *   - Twin tall tapered wind turbines with blinking aviation beacons & airfoil blades
 *   - 2×4 = 8 tracking photovoltaic solar panels tilting smoothly
 *   - Central Inverter Hub with rotating energy balance halo + 4-column Battery Vault
 *   - Cantilevered smart campus towers, glowing streetlamps, and animated EV Shuttle road loop
 *   - Live energy beads pulsing continuously across curved copper power conduits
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
  const extraMats = useMemo(() => {
    const water = new THREE.MeshStandardMaterial({
      color: '#1E5B70',
      emissive: new THREE.Color('#0E3240'),
      emissiveIntensity: 0.25,
      roughness: 0.22,
      metalness: 0.35,
      transparent: true,
      opacity: 0.88,
    });
    const road = new THREE.MeshStandardMaterial({
      color: '#232B38',
      roughness: 0.85,
      metalness: 0.08,
    });
    const beacon = new THREE.MeshStandardMaterial({
      color: '#C93632',
      emissive: new THREE.Color('#FF4433'),
      emissiveIntensity: 0.8,
      roughness: 0.25,
    });
    const emerald = new THREE.MeshStandardMaterial({
      color: '#2FA89B',
      emissive: new THREE.Color('#2FA89B'),
      emissiveIntensity: 0.65,
      roughness: 0.28,
      metalness: 0.3,
    });
    const bead = new THREE.MeshBasicMaterial({
      color: '#FF9E2C',
    });
    const shuttleBody = new THREE.MeshStandardMaterial({
      color: '#F7F4EC',
      roughness: 0.35,
      metalness: 0.2,
    });
    return {
      water,
      road,
      beacon,
      emerald,
      bead,
      shuttleBody,
      dispose: () => {
        water.dispose();
        road.dispose();
        beacon.dispose();
        emerald.dispose();
        bead.dispose();
        shuttleBody.dispose();
      },
    };
  }, []);

  const assets = useMemo(() => {
    const panelGeom = new THREE.BoxGeometry(0.38, 0.018, 0.26);
    const towerGeom = new RoundedBoxGeometry(1, 1, 1, 2, 0.02);

    // Swept aerodynamic turbine blade (pivot at root y = 0)
    const bs = new THREE.Shape();
    bs.moveTo(-0.024, 0.0);
    bs.lineTo(0.024, 0.0);
    bs.quadraticCurveTo(0.058, 0.22, 0.038, 0.56);
    bs.lineTo(0.012, 1.0);
    bs.lineTo(-0.008, 1.0);
    bs.quadraticCurveTo(-0.028, 0.45, -0.024, 0.0);
    const bladeGeom = new THREE.ExtrudeGeometry(bs, {
      depth: 0.014,
      bevelEnabled: true,
      bevelThickness: 0.003,
      bevelSize: 0.002,
      bevelSegments: 1,
    });
    bladeGeom.translate(0, 0, -0.007);
    bladeGeom.computeVertexNormals();

    // Smooth circular road centered strictly around the Smart Campus hub (wheel-on-asphalt exact!)
    const roadCenter = new THREE.Vector3(0.68, 0.032, 0.06);
    const roadRadius = 1.16;
    const roadCurve = new THREE.CatmullRomCurve3(
      Array.from({ length: 16 }, (_, idx) => {
        const ang = (idx / 16) * Math.PI * 2;
        return new THREE.Vector3(
          roadCenter.x + Math.cos(ang) * roadRadius,
          roadCenter.y,
          roadCenter.z + Math.sin(ang) * roadRadius,
        );
      }),
      true,
    );

    const { turbines, solarOrigin, converterPos, batteryPos, buildings } = ENERGY_LAYOUT;
    const conduits = [
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(turbines[0].pos[0], 0.035, turbines[0].pos[2]),
        new THREE.Vector3(-0.74, 0.035, -0.5),
        new THREE.Vector3(converterPos[0] - 0.16, 0.035, converterPos[2]),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(turbines[1].pos[0], 0.035, turbines[1].pos[2]),
        new THREE.Vector3(-0.58, 0.035, 0.18),
        new THREE.Vector3(converterPos[0] - 0.12, 0.035, converterPos[2] + 0.1),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(solarOrigin[0], 0.035, solarOrigin[2] - 0.25),
        new THREE.Vector3(-0.18, 0.035, 0.36),
        new THREE.Vector3(converterPos[0], 0.035, converterPos[2] + 0.16),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(converterPos[0] + 0.18, 0.035, converterPos[2]),
        new THREE.Vector3(batteryPos[0] - 0.2, 0.035, batteryPos[2]),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(batteryPos[0] + 0.24, 0.035, batteryPos[2]),
        new THREE.Vector3(1.02, 0.035, -0.38),
        new THREE.Vector3(buildings[0].pos[0], 0.035, buildings[0].pos[2]),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(batteryPos[0] + 0.2, 0.035, batteryPos[2] + 0.18),
        new THREE.Vector3(0.86, 0.035, 0.24),
        new THREE.Vector3(buildings[1].pos[0], 0.035, buildings[1].pos[2]),
      ]),
    ];
    const conduitGeoms = conduits.map((c) => new THREE.TubeGeometry(c, 24, 0.016, 8, false));

    return { panelGeom, towerGeom, bladeGeom, roadCurve, conduits, conduitGeoms };
  }, []);

  const materialsRef = useRef(materials);
  const extraMatsRef = useRef(extraMats);

  useEffect(() => {
    materialsRef.current = materials;
    extraMatsRef.current = extraMats;
    return () => {
      materials.dispose();
      extraMats.dispose();
      textures.dispose();
      assets.panelGeom.dispose();
      assets.towerGeom.dispose();
      assets.bladeGeom.dispose();
      assets.conduitGeoms.forEach((g) => g.dispose());
    };
  }, [materials, extraMats, textures, assets]);

  const contentRef = useRef<THREE.Group>(null);
  const rotorRefs = useRef<Array<THREE.Group | null>>([null, null]);
  const solarPanelRefs = useRef<Array<THREE.Group | null>>([]);
  const inverterRingRef = useRef<THREE.Mesh>(null);
  const shuttleRef = useRef<THREE.Group>(null);
  const beadRefs = useRef<Array<THREE.Mesh | null>>([]);

  const initialFrame = useMemo<EnergyFrameState>(
    () => evaluateEnergyTimeline(controller.clock.getTime(), isDesktopAspect),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const cameraPoseRef = useRef<IllustrationCameraPose>(initialFrame.camera);
  const readyFiredRef = useRef(false);
  const lastUiSyncRef = useRef(0);
  const posTmp = useMemo(() => new THREE.Vector3(), []);
  const tanTmp = useMemo(() => new THREE.Vector3(), []);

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
    cameraPoseRef.current = f.camera;

    if (contentRef.current) {
      contentRef.current.position.y = (1 - f.riseProgress) * -0.45;
    }

    ENERGY_LAYOUT.turbines.forEach((wt, i) => {
      const r = rotorRefs.current[i];
      if (r) r.rotation.z = f.rotorAngle + wt.phaseOffset;
    });

    solarPanelRefs.current.forEach((p) => {
      if (p) p.rotation.x = f.solarTilt;
    });

    if (inverterRingRef.current) {
      inverterRingRef.current.rotation.z = f.timeSec * 1.4;
      inverterRingRef.current.scale.setScalar(0.95 + f.converterActive * 0.08);
    }

    // Moving Electric Shuttle smoothly orbiting the curved eco-campus road loop
    if (shuttleRef.current) {
      assets.roadCurve.getPointAt(f.shuttleU, posTmp);
      assets.roadCurve.getTangentAt(f.shuttleU, tanTmp);
      shuttleRef.current.position.set(posTmp.x, 0.038, posTmp.z);
      shuttleRef.current.rotation.y = Math.atan2(tanTmp.x, tanTmp.z);
    }

    // Energy beads pulsing continuously along all 6 copper conduits
    assets.conduits.forEach((curve, idx) => {
      const m = beadRefs.current[idx];
      if (!m) return;
      m.visible = f.flowFade > 0.05;
      const u =
        idx < 2
          ? f.windFlowProg
          : idx === 2
            ? f.solarFlowProg
            : idx === 3
              ? f.storageFlowProg
              : f.gridFlowProg;
      curve.getPointAt(Math.max(0.01, Math.min(0.99, u)), posTmp);
      m.position.copy(posTmp);
    });

    const m = materialsRef.current;
    const xm = extraMatsRef.current;
    xm.beacon.emissiveIntensity = f.beaconGlow * 2.2;
    m.solarSheen.opacity = f.solarSweep * 0.36;
    m.converterLed.emissiveIntensity = f.converterActive * 1.65;
    m.batteryCells.forEach((cell, i) => {
      cell.emissiveIntensity = f.batteryCells[i] * 1.35;
    });
    m.windowLit.emissiveIntensity = f.buildingGlow * 1.4;
    m.lampGlow.emissiveIntensity = f.lampGlow * 1.9;
    m.evLed.emissiveIntensity = f.evActive * 1.6;

    const nowMs = state.clock.elapsedTime * 1000;
    if (onClockTick && (nowMs - lastUiSyncRef.current >= 50 || !isPlaying)) {
      lastUiSyncRef.current = nowMs;
      onClockTick(timeSec);
      controller.syncStageFromClock();
    }
  });

  // 2×4 = 8 tracking PV solar modules
  const solarCoords = useMemo(() => {
    const out: Array<[number, number]> = [];
    for (const r of [-0.18, 0.18]) {
      for (const c of [-0.62, -0.21, 0.21, 0.62]) out.push([c, r]);
    }
    return out;
  }, []);

  const { islandRadius, turbines, solarOrigin, converterPos, batteryPos, buildings, evChargerPos, streetLights, floorY } =
    ENERGY_LAYOUT;

  return (
    <group name="EnergySustainabilityRoot">
      <StudioEnvironment profile={profile} floorY={floorY} />
      <StudioLighting profile={profile} floorY={floorY} />
      <IllustrationCameraRig poseRef={cameraPoseRef} />

      {/* === TWO-TIER CIRCULAR ARCHITECTURAL ECO-ISLAND === */}
      <group name="EcoIslandBase">
        {/* Outer slate foundation disc */}
        <mesh material={materials.terrainSide} position={[0, -0.1, 0]} receiveShadow>
          <cylinderGeometry args={[islandRadius, islandRadius + 0.1, 0.2, 64]} />
        </mesh>
        {/* Copper perimeter trim ring */}
        <mesh material={materials.copperBus} position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[islandRadius - 0.06, islandRadius - 0.02, 64]} />
        </mesh>
        {/* Recessed blue hydro/cooling moat ring */}
        <mesh material={extraMats.water} position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[islandRadius - 0.24, islandRadius - 0.08, 64]} />
        </mesh>
        {/* Inner lush terraced deck */}
        <mesh material={materials.terrainTop} position={[0, 0.01, 0]} receiveShadow>
          <cylinderGeometry args={[islandRadius - 0.26, islandRadius - 0.24, 0.03, 56]} />
        </mesh>
        {/* Subtle circular asphalt loop road inlay */}
        <mesh material={extraMats.road} position={[0.68, 0.028, 0.06]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.08, 1.24, 48]} />
        </mesh>
        {/* Stone plaza under smart campus towers */}
        <mesh material={materials.pathway} position={[1.18, 0.027, -0.12]} receiveShadow>
          <cylinderGeometry args={[0.92, 0.96, 0.014, 32]} />
        </mesh>
      </group>

      <group ref={contentRef}>
        {/* === 6. LIVE COPPER POWER CONDUITS + MOVING ENERGY BEADS === */}
        {assets.conduitGeoms.map((g, i) => (
          <group key={i}>
            <mesh geometry={g} material={materials.copperBus} />
            <mesh
              ref={(el) => {
                beadRefs.current[i] = el;
              }}
              material={extraMats.bead}
            >
              <sphereGeometry args={[0.04, 12, 10]} />
            </mesh>
          </group>
        ))}

        {/* === 1. TWIN OFFSHORE-STYLE WIND TURBINES === */}
        <group name="WindEnergySystem">
          {turbines.map((wt, idx) => (
            <group key={wt.id} position={wt.pos}>
              <mesh material={materials.turbineSteel} position={[0, 0.045, 0]}>
                <cylinderGeometry args={[0.14, 0.18, 0.09, 20]} />
              </mesh>
              <mesh material={materials.turbineIvory} position={[0, wt.towerH * 0.5, 0]} castShadow={profile.enableShadows}>
                <cylinderGeometry args={[0.04, 0.092, wt.towerH, 18]} />
              </mesh>
              {/* Nacelle + cooling tail + red aviation beacon */}
              <mesh material={materials.turbineIvory} position={[0, wt.towerH, -0.04]} castShadow={profile.enableShadows}>
                <boxGeometry args={[0.13, 0.13, 0.32]} />
              </mesh>
              <mesh material={extraMats.beacon} position={[0, wt.towerH + 0.09, -0.14]}>
                <sphereGeometry args={[0.022, 10, 8]} />
              </mesh>
              {/* Rotor hub + nose cone + 3 swept airfoil blades */}
              <group
                ref={(el) => {
                  rotorRefs.current[idx] = el;
                }}
                position={[0, wt.towerH, 0.14]}
              >
                <mesh material={materials.turbineSteel} rotation={[Math.PI / 2, 0, 0]}>
                  <coneGeometry args={[0.056, 0.14, 16]} />
                </mesh>
                {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang, b) => (
                  <group key={b} rotation={[0, 0, ang]}>
                    <mesh
                      geometry={assets.bladeGeom}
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

        {/* === 2. 8-MODULE TRACKING SOLAR ARRAY === */}
        <group name="SolarArray" position={solarOrigin}>
          {solarCoords.map(([sx, sz], i) => (
            <group key={i} position={[sx, 0.02, sz]}>
              <mesh material={materials.solarFrame} position={[0, 0.1, 0]}>
                <cylinderGeometry args={[0.02, 0.026, 0.2, 8]} />
              </mesh>
              <group
                ref={(el) => {
                  solarPanelRefs.current[i] = el;
                }}
                position={[0, 0.2, 0]}
              >
                <mesh geometry={assets.panelGeom} material={materials.solarFrame} castShadow={profile.enableShadows} />
                <mesh material={materials.solarCell} position={[0, 0.011, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                  <planeGeometry args={[0.34, 0.22]} />
                </mesh>
                <mesh material={materials.solarSheen} position={[0, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                  <planeGeometry args={[0.34, 0.22]} />
                </mesh>
              </group>
            </group>
          ))}
        </group>

        {/* === 3. CENTRAL INVERTER HUB + ANIMATED BALANCE RING === */}
        <group name="PowerConverter" position={converterPos}>
          <mesh material={materials.cabinetDark} position={[0, 0.19, 0]} castShadow={profile.enableShadows} receiveShadow>
            <boxGeometry args={[0.34, 0.34, 0.34]} />
          </mesh>
          <mesh material={materials.cabinetBody} position={[0, 0.2, 0.175]}>
            <boxGeometry args={[0.25, 0.24, 0.012]} />
          </mesh>
          <mesh material={materials.converterLed} position={[0, 0.27, 0.184]}>
            <boxGeometry args={[0.16, 0.028, 0.008]} />
          </mesh>
          <mesh ref={inverterRingRef} material={extraMats.emerald} position={[0, 0.44, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.24, 0.012, 8, 36]} />
          </mesh>
        </group>

        {/* === 4. BATTERY ENERGY STORAGE VAULT (4 VERTICAL GLOW COLUMNS) === */}
        <group name="BatteryStorage" position={batteryPos}>
          <mesh material={materials.cabinetBody} position={[0, 0.26, 0]} castShadow={profile.enableShadows} receiveShadow>
            <boxGeometry args={[0.56, 0.48, 0.38]} />
          </mesh>
          <mesh material={materials.cabinetDark} position={[0, 0.26, 0.188]}>
            <boxGeometry args={[0.44, 0.36, 0.022]} />
          </mesh>
          {[0, 1, 2, 3].map((ci) => (
            <mesh
              key={ci}
              material={materials.batteryCells[ci]}
              position={[-0.145 + ci * 0.096, 0.26, 0.204]}
            >
              <boxGeometry args={[0.056, 0.28, 0.014]} />
            </mesh>
          ))}
        </group>

        {/* === 5. SMART ECO-CAMPUS TOWERS & LIGHTING === */}
        <group name="SmartCampus">
          {buildings.map((b) => (
            <group key={b.id} position={b.pos}>
              <mesh
                geometry={assets.towerGeom}
                material={materials.buildingIvory}
                position={[0, b.h * 0.5 + 0.02, 0]}
                scale={[b.w, b.h, b.d]}
                castShadow={profile.enableShadows}
                receiveShadow
              />
              {/* Dark architectural cornice + rooftop mini solar awning */}
              <mesh material={materials.buildingRoof} position={[0, b.h + 0.036, 0]}>
                <boxGeometry args={[b.w + 0.03, 0.034, b.d + 0.03]} />
              </mesh>
              <mesh material={materials.solarCell} position={[0, b.h + 0.068, 0]} rotation={[0.16, 0, 0]}>
                <boxGeometry args={[b.w * 0.72, 0.012, b.d * 0.56]} />
              </mesh>
              {/* Warm emissive glazing bands */}
              {Array.from({ length: b.h > 0.8 ? 4 : 2 }, (_, fl) => (
                <mesh
                  key={fl}
                  material={materials.windowLit}
                  position={[0, 0.2 + fl * 0.2, b.d * 0.5 + 0.004]}
                >
                  <boxGeometry args={[b.w * 0.76, 0.088, 0.008]} />
                </mesh>
              ))}
            </group>
          ))}

          {/* Sleek Streetlamps */}
          {streetLights.map(([lx, , lz], i) => (
            <group key={i} position={[lx, 0.02, lz]}>
              <mesh material={materials.cabinetDark} position={[0, 0.19, 0]}>
                <cylinderGeometry args={[0.012, 0.016, 0.36, 8]} />
              </mesh>
              <mesh material={materials.lampGlow} position={[0, 0.38, 0]}>
                <sphereGeometry args={[0.034, 12, 10]} />
              </mesh>
            </group>
          ))}

          {/* EV Charging Pedestal */}
          <group position={evChargerPos}>
            <mesh material={materials.cabinetBody} position={[0, 0.14, 0]} castShadow={profile.enableShadows}>
              <boxGeometry args={[0.14, 0.24, 0.1]} />
            </mesh>
            <mesh material={materials.evLed} position={[0, 0.2, 0.054]}>
              <boxGeometry args={[0.08, 0.03, 0.008]} />
            </mesh>
          </group>

          {/* Animated Autonomous Electric Shuttle gliding around the island road */}
          <group ref={shuttleRef} name="ElectricShuttle">
            <mesh material={extraMats.shuttleBody} position={[0, 0.045, 0]} castShadow={profile.enableShadows}>
              <boxGeometry args={[0.14, 0.075, 0.26]} />
            </mesh>
            <mesh material={materials.cabinetDark} position={[0, 0.095, 0]}>
              <boxGeometry args={[0.125, 0.035, 0.18]} />
            </mesh>
            <mesh material={extraMats.emerald} position={[0, 0.03, 0.132]}>
              <boxGeometry args={[0.1, 0.014, 0.008]} />
            </mesh>
          </group>

          {/* Landscaped Eco-Trees framing the island perimeter */}
          {[
            [-1.78, 0.56, 0.9],
            [-0.86, -1.24, 0.85],
            [0.14, -1.42, 0.78],
            [1.64, 0.94, 0.86],
            [-0.98, 1.38, 0.82],
          ].map(([tx, tz, sc], i) => (
            <group key={i} position={[tx, 0.02, tz]} scale={[sc, sc, sc]}>
              <mesh material={materials.cabinetDark} position={[0, 0.09, 0]}>
                <cylinderGeometry args={[0.014, 0.022, 0.18, 7]} />
              </mesh>
              <mesh material={materials.terrainTop} position={[0, 0.24, 0]} castShadow={profile.enableShadows}>
                <dodecahedronGeometry args={[0.11, 0]} />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </group>
  );
}
