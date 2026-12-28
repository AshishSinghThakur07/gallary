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
import { buildSpurGearGeometry } from './gearGeometry';
import { MECHANICAL_CAMERA_RIG, MECHANICAL_LAYOUT } from './mechanicalConfig';
import { createMechanicalMaterials } from './mechanicalMaterials';
import { evaluateMechanicalTimeline } from './mechanicalTimeline';

export interface MechanicalEngineeringSceneProps {
  profile: IllustrationQualityProfile;
  controller: IllustrationController;
  isPlaying: boolean;
  onSceneReady: () => void;
  onClockTick?: (timeSec: number) => void;
}

/**
 * Isolated IA-03 inline four-cylinder cutaway engine + overhead camshaft
 * + intermeshing 18T:24T steel timing gear train.
 * Zero exhibition stall geometry; exact slider-crank kinematics driven by one
 * shared deterministic 7.000-second clock.
 */
export function MechanicalEngineeringScene({
  profile,
  controller,
  isPlaying,
  onSceneReady,
  onClockTick,
}: MechanicalEngineeringSceneProps) {
  const { size, invalidate } = useThree();
  const isDesktopAspect =
    size.width / Math.max(1, size.height) >= MECHANICAL_CAMERA_RIG.minAspectForDesktop;

  const materials = useMemo(() => createMechanicalMaterials(), []);
  const materialsRef = useRef(materials);

  const geometries = useMemo(() => {
    const { gears, block, rodLength, piston } = MECHANICAL_LAYOUT;
    const gearAGeom = buildSpurGearGeometry(gears.teethA, gears.module, gears.thickness, 0.056);
    const gearBGeom = buildSpurGearGeometry(gears.teethB, gears.module, gears.thickness, 0.062);
    const headPlateGeom = new RoundedBoxGeometry(block.width, 0.17, block.depth, 2, 0.02);
    const rodGeom = new THREE.BoxGeometry(0.044, rodLength, 0.068);
    const pistonBodyGeom = new THREE.CylinderGeometry(
      piston.radius,
      piston.radius,
      piston.crownAbovePin + piston.skirtBelowPin,
      24,
    );
    const ringGeom = new THREE.TorusGeometry(piston.radius + 0.002, 0.007, 8, 28);
    const linerGeom = new THREE.CylinderGeometry(
      piston.radius + 0.018,
      piston.radius + 0.018,
      0.56,
      28,
      1,
      true,
      Math.PI * 0.55,
      Math.PI * 1.15,
    );
    return { gearAGeom, gearBGeom, headPlateGeom, rodGeom, pistonBodyGeom, ringGeom, linerGeom };
  }, []);

  useEffect(() => {
    materialsRef.current = materials;
    return () => {
      materials.dispose();
      Object.values(geometries).forEach((g) => g.dispose());
    };
  }, [materials, geometries]);

  // Direct imperative refs for zero per-frame React re-renders
  const crankGroupRef = useRef<THREE.Group>(null);
  const crankSpinRef = useRef<THREE.Group>(null);
  const headGroupRef = useRef<THREE.Group>(null);
  const camSpinRef = useRef<THREE.Group>(null);
  const gearTrainGroupRef = useRef<THREE.Group>(null);
  const gearARef = useRef<THREE.Group>(null);
  const gearBRef = useRef<THREE.Group>(null);
  const rodRefs = useRef<Array<THREE.Group | null>>([null, null, null, null]);
  const pistonRefs = useRef<Array<THREE.Group | null>>([null, null, null, null]);

  const initialFrame = useMemo(
    () => evaluateMechanicalTimeline(controller.clock.getTime(), isDesktopAspect),
    // Seeded once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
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
      size.width / Math.max(1, size.height) >= MECHANICAL_CAMERA_RIG.minAspectForDesktop;
    const f = evaluateMechanicalTimeline(timeSec, aspectDesktop);
    cameraPoseRef.current = f.camera;

    // 1. Exploded assembly axis translations
    if (crankGroupRef.current) crankGroupRef.current.position.y = f.crankOffsetY;
    if (headGroupRef.current) headGroupRef.current.position.y = f.headOffsetY;
    if (gearTrainGroupRef.current) gearTrainGroupRef.current.position.x = f.gearOffsetX;

    // 2. Synchronized rotational shafts (1:0.5 cam, 1:-0.75 gear B)
    if (crankSpinRef.current) crankSpinRef.current.rotation.x = f.crankAngle;
    if (camSpinRef.current) camSpinRef.current.rotation.x = f.camAngle;
    if (gearARef.current) gearARef.current.rotation.x = f.gearAAngle;
    if (gearBRef.current) gearBRef.current.rotation.x = f.gearBAngle;

    // 3. Exact slider-crank connecting rods & reciprocating pistons
    for (let i = 0; i < 4; i++) {
      const cyl = f.cylinders[i];
      const rod = rodRefs.current[i];
      const piston = pistonRefs.current[i];
      if (rod) {
        rod.position.set(MECHANICAL_LAYOUT.cylinderXs[i], cyl.pinY + f.rodOffsetY, cyl.pinZ);
        rod.rotation.x = cyl.rodAngleX;
      }
      if (piston) {
        piston.position.set(MECHANICAL_LAYOUT.cylinderXs[i], cyl.pistonPinY + f.pistonOffsetY, 0);
      }
    }

    // 4. Restrained activation status indicator
    materialsRef.current.statusLed.emissiveIntensity = f.statusActive * 1.35;

    const nowMs = state.clock.elapsedTime * 1000;
    if (onClockTick && (nowMs - lastUiSyncRef.current >= 50 || !isPlaying)) {
      lastUiSyncRef.current = nowMs;
      onClockTick(timeSec);
      controller.syncStageFromClock();
    }
  });

  const { cylinderXs, crankCenterY, crankRadius, rodLength, piston, block, head, gears, phaseOffsets } =
    MECHANICAL_LAYOUT;

  const gearBY = crankCenterY + gears.centerDistance * Math.cos(gears.meshAngleRad);
  const gearBZ = gears.centerDistance * Math.sin(gears.meshAngleRad);

  return (
    <group name="MechanicalEngineeringRoot">
      <StudioEnvironment profile={profile} floorY={MECHANICAL_LAYOUT.floorY} />
      <StudioLighting profile={profile} floorY={MECHANICAL_LAYOUT.floorY} />
      <IllustrationCameraRig poseRef={cameraPoseRef} />

      {/* === CUTAWAY ENGINE BLOCK (stationary assembly datum) === */}
      <group name="EngineBlock">
        {/* Clean low-profile test stand base plate resting on floorY = -0.18 */}
        <mesh
          material={materials.blockGraphite}
          position={[0.04, MECHANICAL_LAYOUT.floorY + 0.04, 0]}
          castShadow={profile.enableShadows}
          receiveShadow
        >
          <boxGeometry args={[2.16, 0.08, 0.92]} />
        </mesh>
        {/* Front status indicator bar embedded on stand edge */}
        <mesh
          material={materials.statusLed}
          position={[0.04, MECHANICAL_LAYOUT.floorY + 0.045, 0.464]}
        >
          <boxGeometry args={[0.42, 0.022, 0.008]} />
        </mesh>

        {/* Twin machined mounting cradle rails lifting block to crankCenterY */}
        {[-0.82, 0.82].map((sx) => (
          <mesh
            key={`mount-${sx}`}
            material={materials.blockMachined}
            position={[sx, 0.14, 0]}
            castShadow={profile.enableShadows}
          >
            <boxGeometry args={[0.1, 0.48, 0.56]} />
          </mesh>
        ))}

        {/* Rear cutaway structural wall leaving front view wide open */}
        <mesh
          material={materials.blockGraphite}
          position={[0, 0.88, -0.25]}
          castShadow={profile.enableShadows}
          receiveShadow
        >
          <boxGeometry args={[block.width, 0.82, 0.14]} />
        </mesh>

        {/* Top machined cylinder head mating deck with 4 bore frame strips */}
        <mesh
          material={materials.blockMachined}
          position={[0, block.deckY - 0.02, -0.19]}
          receiveShadow
        >
          <boxGeometry args={[block.width, 0.04, 0.24]} />
        </mesh>

        {/* 5 main bearing bulkhead webs between cylinders + orange cutaway front seams */}
        {[-0.88, -0.44, 0, 0.44, 0.88].map((wx) => (
          <group key={`web-${wx}`}>
            <mesh material={materials.blockGraphite} position={[wx, 0.54, -0.09]}>
              <boxGeometry args={[0.06, 0.36, 0.42]} />
            </mesh>
            <mesh material={materials.accentOrange} position={[wx, 0.54, 0.123]}>
              <boxGeometry args={[0.016, 0.34, 0.008]} />
            </mesh>
          </group>
        ))}

        {/* Finned cast-metal oil sump pan framing the lower engine cradle */}
        <mesh material={materials.blockGraphite} position={[0, 0.01, -0.04]} receiveShadow>
          <boxGeometry args={[1.64, 0.16, 0.52]} />
        </mesh>
        {[-0.56, -0.28, 0, 0.28, 0.56].map((fx) => (
          <mesh key={`fin-${fx}`} material={materials.blockMachined} position={[fx, 0.01, 0.224]}>
            <boxGeometry args={[0.032, 0.12, 0.012]} />
          </mesh>
        ))}
        {/* Restrained orange front cutaway deck edge seam */}
        <mesh material={materials.accentOrange} position={[0, block.deckY - 0.02, -0.068]}>
          <boxGeometry args={[block.width - 0.02, 0.016, 0.01]} />
        </mesh>

        {/* 4 semi-cutaway honed steel cylinder liner sleeves (rear 207° arc) */}
        {cylinderXs.map((cx, i) => (
          <mesh
            key={`liner-${i}`}
            geometry={geometries.linerGeom}
            material={materials.linerSteel}
            position={[cx, 0.82, 0]}
            receiveShadow
          />
        ))}
      </group>

      {/* === CRANKSHAFT ASSEMBLY (explodes along -Y, spins around X) === */}
      <group ref={crankGroupRef} name="CrankshaftAssembly">
        <group
          ref={crankSpinRef}
          name="CrankshaftSpin"
          position={[0, crankCenterY, 0]}
        >
          {/* Central main journal shaft running out to front snout gear */}
          <mesh
            material={materials.crankSteel}
            rotation={[0, 0, Math.PI / 2]}
            position={[0.08, 0, 0]}
            castShadow={profile.enableShadows}
          >
            <cylinderGeometry args={[0.056, 0.056, 2.02, 20]} />
          </mesh>

          {/* Rear machined flywheel flange disc */}
          <mesh
            material={materials.valveCover}
            rotation={[0, 0, Math.PI / 2]}
            position={[-0.95, 0, 0]}
            castShadow={profile.enableShadows}
          >
            <cylinderGeometry args={[0.26, 0.26, 0.075, 32]} />
          </mesh>
          <mesh
            material={materials.accentOrange}
            rotation={[0, 0, Math.PI / 2]}
            position={[-0.99, 0, 0]}
          >
            <torusGeometry args={[0.2, 0.012, 8, 32]} />
          </mesh>

          {/* 4 crank throws with counterweights & copper rod journals (0, π, π, 0) */}
          {cylinderXs.map((cx, i) => {
            const sign = Math.cos(phaseOffsets[i]); // +1 for outer, -1 for inner
            return (
              <group key={`throw-${i}`} position={[cx, 0, 0]}>
                {/* Left & right counterweight cheeks */}
                <mesh
                  material={materials.crankSteel}
                  position={[-0.08, sign * crankRadius * 0.42, 0]}
                  castShadow={profile.enableShadows}
                >
                  <boxGeometry args={[0.036, crankRadius * 1.48, 0.14]} />
                </mesh>
                <mesh
                  material={materials.crankSteel}
                  position={[0.08, sign * crankRadius * 0.42, 0]}
                  castShadow={profile.enableShadows}
                >
                  <boxGeometry args={[0.036, crankRadius * 1.48, 0.14]} />
                </mesh>
                {/* Opposite dynamic balance lobe */}
                <mesh
                  material={materials.blockGraphite}
                  position={[-0.08, -sign * 0.09, 0]}
                >
                  <boxGeometry args={[0.036, 0.11, 0.18]} />
                </mesh>
                <mesh
                  material={materials.blockGraphite}
                  position={[0.08, -sign * 0.09, 0]}
                >
                  <boxGeometry args={[0.036, 0.11, 0.18]} />
                </mesh>
                {/* Copper-tinted big-end crank pin journal */}
                <mesh
                  material={materials.copperBearing}
                  position={[0, sign * crankRadius, 0]}
                  rotation={[0, 0, Math.PI / 2]}
                >
                  <cylinderGeometry args={[0.044, 0.044, 0.14, 16]} />
                </mesh>
              </group>
            );
          })}
        </group>
      </group>

      {/* === 4 CONNECTING RODS (exact slider-crank pin-to-pin transform) === */}
      <group name="ConnectingRods">
        {cylinderXs.map((cx, i) => (
          <group
            key={`rod-${i}`}
            ref={(el) => {
              rodRefs.current[i] = el;
            }}
            position={[cx, crankCenterY + crankRadius, 0]}
          >
            {/* Big-end bearing ring centered strictly at local origin (0,0,0) = crank pin */}
            <mesh material={materials.copperBearing} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.064, 0.064, 0.082, 18]} />
            </mesh>
            {/* Forged H-beam rod shank spanning strictly 0..rodLength along local +Y */}
            <mesh
              geometry={geometries.rodGeom}
              material={materials.rodForged}
              position={[0, rodLength * 0.5, 0]}
              castShadow={profile.enableShadows}
            />
            {/* Small-end wrist pin boss at exact local (0, rodLength, 0) */}
            <mesh
              material={materials.crankSteel}
              position={[0, rodLength, 0]}
              rotation={[0, 0, Math.PI / 2]}
            >
              <cylinderGeometry args={[0.042, 0.042, 0.09, 16]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* === 4 PISTONS WITH COMPRESSION RINGS === */}
      <group name="Pistons">
        {cylinderXs.map((cx, i) => (
          <group
            key={`piston-${i}`}
            ref={(el) => {
              pistonRefs.current[i] = el;
            }}
            position={[cx, crankCenterY + crankRadius + rodLength, 0]}
          >
            {/* Aluminum piston crown + skirt */}
            <mesh
              geometry={geometries.pistonBodyGeom}
              material={materials.pistonAluminum}
              position={[0, (piston.crownAbovePin - piston.skirtBelowPin) * 0.5, 0]}
              castShadow={profile.enableShadows}
              receiveShadow
            />
            {/* 3 precision compression & oil scraper rings */}
            {[0.08, 0.056, 0.032].map((ry) => (
              <mesh
                key={ry}
                geometry={geometries.ringGeom}
                material={materials.pistonRing}
                position={[0, ry, 0]}
                rotation={[Math.PI / 2, 0, 0]}
              />
            ))}
            {/* Orange crown orientation mark */}
            <mesh material={materials.accentOrange} position={[0, piston.crownAbovePin + 0.004, 0]}>
              <boxGeometry args={[0.09, 0.006, 0.022]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* === CYLINDER HEAD, VALVES & OVERHEAD CAMSHAFT (explodes along +Y) === */}
      <group ref={headGroupRef} name="CylinderHeadAssembly">
        {/* Machined aluminum head casting plate */}
        <mesh
          geometry={geometries.headPlateGeom}
          material={materials.headAluminum}
          position={[0, head.baseY + 0.085, 0]}
          castShadow={profile.enableShadows}
          receiveShadow
        />

        {/* Paired valve stems, spring coils & cap retainers per cylinder */}
        {cylinderXs.map((cx, i) => (
          <group key={`valves-${i}`} position={[cx, head.baseY, 0]}>
            {[-0.08, 0.08].map((vz) => (
              <group key={vz} position={[0, 0.17, vz]}>
                <mesh material={materials.crankSteel} position={[0, 0.05, 0]}>
                  <cylinderGeometry args={[0.02, 0.02, 0.12, 12]} />
                </mesh>
                {/* Stacked valve return spring rings */}
                {[0.026, 0.05, 0.074].map((sy) => (
                  <mesh key={sy} material={materials.blockMachined} position={[0, sy, 0]} rotation={[Math.PI / 2, 0, 0]}>
                    <torusGeometry args={[0.03, 0.0055, 6, 14]} />
                  </mesh>
                ))}
                <mesh material={materials.copperBearing} position={[0, 0.095, 0]}>
                  <cylinderGeometry args={[0.042, 0.042, 0.018, 12]} />
                </mesh>
              </group>
            ))}
          </group>
        ))}

        {/* Overhead Camshaft spinning at exact 1:2 crankshaft speed */}
        <group ref={camSpinRef} name="OverheadCamshaft" position={[0, head.camY, 0]}>
          <mesh
            material={materials.crankSteel}
            rotation={[0, 0, Math.PI / 2]}
            castShadow={profile.enableShadows}
          >
            <cylinderGeometry args={[0.036, 0.036, block.width * 0.96, 16]} />
          </mesh>
          {cylinderXs.map((cx, i) => (
            <mesh
              key={`cam-${i}`}
              material={materials.blockMachined}
              position={[cx, 0.024 * (i % 2 === 0 ? 1 : -1), 0]}
              rotation={[0, 0, Math.PI / 2]}
            >
              <cylinderGeometry args={[0.054, 0.054, 0.046, 14]} />
            </mesh>
          ))}
        </group>

        {/* Sleek cutaway rear valve cover bar with signature orange trim */}
        <mesh
          material={materials.valveCover}
          position={[0, head.coverTopY - 0.025, -0.22]}
          castShadow={profile.enableShadows}
        >
          <boxGeometry args={[block.width * 0.98, 0.09, 0.18]} />
        </mesh>
        <mesh
          material={materials.accentOrange}
          position={[0, head.coverTopY + 0.022, -0.22]}
        >
          <boxGeometry args={[block.width * 0.88, 0.014, 0.045]} />
        </mesh>
      </group>

      {/* === INTERMESHING 18T:24T STEEL TIMING GEAR TRAIN (explodes along +X) === */}
      <group ref={gearTrainGroupRef} name="GearTransmission">
        {/* Driven gear mounting spindle bracket attached to block snout side */}
        <mesh
          material={materials.blockMachined}
          position={[gears.planeX - 0.08, gearBY, gearBZ]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.052, 0.052, 0.18, 16]} />
        </mesh>

        {/* Gear A — 18T Crankshaft Drive Gear */}
        <group
          ref={gearARef}
          name="GearA_Drive_18T"
          position={[gears.planeX, crankCenterY, 0]}
        >
          <mesh
            geometry={geometries.gearAGeom}
            material={materials.gearDrive}
            castShadow={profile.enableShadows}
            receiveShadow
          />
          <mesh
            material={materials.accentOrange}
            rotation={[0, 0, Math.PI / 2]}
            position={[gears.thickness * 0.5 + 0.008, 0, 0]}
          >
            <torusGeometry args={[0.088, 0.009, 8, 24]} />
          </mesh>
          {/* Timing orientation marker spoke */}
          <mesh
            material={materials.copperBearing}
            position={[gears.thickness * 0.5 + 0.009, 0.12, 0]}
          >
            <boxGeometry args={[0.012, 0.042, 0.022]} />
          </mesh>
        </group>

        {/* Gear B — 24T Driven Reduction Gear (opposite rotation -0.75x) */}
        <group
          ref={gearBRef}
          name="GearB_Driven_24T"
          position={[gears.planeX, gearBY, gearBZ]}
        >
          <mesh
            geometry={geometries.gearBGeom}
            material={materials.gearDriven}
            castShadow={profile.enableShadows}
            receiveShadow
          />
          <mesh
            material={materials.blockMachined}
            rotation={[0, 0, Math.PI / 2]}
            position={[gears.thickness * 0.5 + 0.008, 0, 0]}
          >
            <torusGeometry args={[0.132, 0.012, 8, 28]} />
          </mesh>
          <mesh
            material={materials.accentOrange}
            position={[gears.thickness * 0.5 + 0.01, 0.17, 0]}
          >
            <boxGeometry args={[0.012, 0.046, 0.024]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
