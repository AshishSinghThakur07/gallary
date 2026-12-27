import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';
import { easeInOutCubic, lerp, range01 } from '../../animation/demoMath';
import type { ExhibitionMaterialLibrary } from '../../environment/exhibitionMaterials';
import {
  createSpurGearGeometry,
  ENGINE_SPEC,
  GEAR_SPEC,
  solveSliderCrank,
} from './mechanicalKinematics';

export interface MechanicalStallBayProps {
  materials: ExhibitionMaterialLibrary;
  accentColor: string;
  castShadow: boolean;
  isActive: boolean;
  demoTimeRef: { current: number };
}

/**
 * IE-07 — Mechanical Engineering (9.0s deterministic demonstration).
 *
 * Timeline:
 *   0.0–1.3s : Approach engine bench
 *   1.3–2.8s : Controlled exploded-view separation along physical axes
 *   2.8–4.2s : Precision reassembly back to seated datum
 *   4.2–5.2s : Crankshaft begins rotating smoothly
 *   5.2–6.8s : Linked slider-crank pistons & connecting rods reciprocate
 *   6.8–7.8s : Meshing 18:12 external gear pair rotates at exact opposite ratio
 *   7.8–9.0s : Deceleration & final assembled showcase
 */
export function MechanicalStallBay({
  materials,
  castShadow,
  isActive,
  demoTimeRef,
}: MechanicalStallBayProps) {
  const valveCoverRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const flywheelRef = useRef<THREE.Group>(null);
  const frontCutawayRef = useRef<THREE.Group>(null);
  const crankRef = useRef<THREE.Group>(null);
  const pistonRefs = useRef<(THREE.Group | null)[]>([]);
  const rodRefs = useRef<(THREE.Group | null)[]>([]);
  const gearDriveRef = useRef<THREE.Mesh>(null);
  const gearDrivenRef = useRef<THREE.Mesh>(null);

  const driveGeo = useMemo(
    () => createSpurGearGeometry(GEAR_SPEC.zDrive, GEAR_SPEC.module, 0.044, 0.025),
    [],
  );
  const drivenGeo = useMemo(
    () => createSpurGearGeometry(GEAR_SPEC.zDriven, GEAR_SPEC.module, 0.044, 0.02),
    [],
  );

  useEffect(() => {
    return () => {
      driveGeo.dispose();
      drivenGeo.dispose();
    };
  }, [driveGeo, drivenGeo]);

  useFrame(() => {
    const t = isActive ? Math.max(0, Math.min(9, demoTimeRef.current)) : 9;

    // Exploded view factor: ramps 0 -> 1 (1.3–2.8s), returns 1 -> 0 (2.8–4.2s)
    const expOut = easeInOutCubic(range01(t, 1.3, 2.8));
    const expIn = easeInOutCubic(range01(t, 2.8, 4.2));
    const explode = Math.max(0, expOut - expIn);

    if (headRef.current) headRef.current.position.y = lerp(0.36, 0.56, explode);
    if (valveCoverRef.current) valveCoverRef.current.position.y = lerp(0.43, 0.72, explode);
    if (flywheelRef.current) flywheelRef.current.position.x = lerp(0.34, 0.52, explode);
    if (frontCutawayRef.current) frontCutawayRef.current.position.z = lerp(0.155, 0.34, explode);

    // Deterministic shared crankshaft angle (ramps smoothly across 4.2–8.5s)
    const runT = Math.max(0, Math.min(4.2, t - 4.2));
    const slowDown = 1 - 0.5 * easeInOutCubic(range01(t, 7.8, 9.0));
    const crankAngle = runT * Math.PI * 2.2 * slowDown;

    if (crankRef.current) {
      crankRef.current.rotation.x = crankAngle;
    }

    // Exact slider-crank position & connecting rod tilt for all 4 cylinders
    ENGINE_SPEC.cylinderX.forEach((_cx, idx) => {
      const kin = solveSliderCrank(crankAngle, ENGINE_SPEC.phaseOffsets[idx]);
      const pEl = pistonRefs.current[idx];
      const rEl = rodRefs.current[idx];
      if (pEl) {
        pEl.position.y = kin.pistonY;
      }
      if (rEl) {
        rEl.position.set(ENGINE_SPEC.cylinderX[idx], kin.pinY, kin.pinX);
        rEl.rotation.x = -kin.rodAngleZ;
      }
    });

    // External meshing gear pair: opposite spin at exact 18:12 tooth ratio + half-tooth phase
    const gearAngle = Math.max(0, t - 6.0) * 3.2;
    if (gearDriveRef.current) {
      gearDriveRef.current.rotation.z = gearAngle;
    }
    if (gearDrivenRef.current) {
      gearDrivenRef.current.rotation.z = -gearAngle * GEAR_SPEC.ratio + Math.PI / GEAR_SPEC.zDriven;
    }
  });

  return (
    <group name="MechanicalBayInteractive">
      {/* Cutaway Inline 4-Cylinder Engine Assembly on central counter (y = 0.77) */}
      <group position={[-0.08, 0.77, 0.04]}>
        {/* Lower crankcase pan */}
        <mesh position={[0, 0.03, 0]} material={materials.charcoal} castShadow={castShadow} receiveShadow>
          <boxGeometry args={[0.64, 0.06, 0.34]} />
        </mesh>

        {/* Rear engine block wall (cutaway front leaves cylinders visible) */}
        <mesh position={[0, 0.21, -0.1]} material={materials.industrialNavy} castShadow={castShadow} receiveShadow>
          <boxGeometry args={[0.62, 0.3, 0.14]} />
        </mesh>

        {/* Side walls */}
        {[-0.31, 0.31].map((sx, idx) => (
          <mesh key={idx} position={[sx, 0.21, 0.02]} material={materials.industrialNavy} castShadow={castShadow}>
            <boxGeometry args={[0.04, 0.3, 0.28]} />
          </mesh>
        ))}

        {/* Removable front inspection cutaway casing (slides forward during explode) */}
        <group ref={frontCutawayRef} position={[0, 0.21, 0.155]}>
          <mesh material={materials.darkGlass}>
            <boxGeometry args={[0.58, 0.26, 0.016]} />
          </mesh>
          <mesh position={[0, 0.135, 0]} material={materials.signatureOrange}>
            <boxGeometry args={[0.6, 0.018, 0.024]} />
          </mesh>
        </group>

        {/* Crankshaft */}
        <group ref={crankRef} position={[0, ENGINE_SPEC.crankCenterY, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={materials.stainlessSteel}>
            <cylinderGeometry args={[0.022, 0.022, 0.72, 16]} />
          </mesh>
          {ENGINE_SPEC.cylinderX.map((cx, idx) => {
            const ph = ENGINE_SPEC.phaseOffsets[idx];
            return (
              <mesh
                key={cx}
                position={[cx, Math.cos(ph) * ENGINE_SPEC.crankRadius, Math.sin(ph) * ENGINE_SPEC.crankRadius]}
                rotation={[0, 0, Math.PI / 2]}
                material={materials.brushedAluminium}
              >
                <cylinderGeometry args={[0.018, 0.018, 0.06, 12]} />
              </mesh>
            );
          })}
        </group>

        {/* 4 Reciprocating Pistons + Compression Rings */}
        {ENGINE_SPEC.cylinderX.map((cx, idx) => (
          <group
            key={`piston-${cx}`}
            ref={(el) => {
              pistonRefs.current[idx] = el;
            }}
            position={[cx, 0.28, 0]}
          >
            <mesh material={materials.brushedAluminium} castShadow={castShadow}>
              <cylinderGeometry args={[0.048, 0.048, 0.068, 20]} />
            </mesh>
            <mesh position={[0, 0.018, 0]} material={materials.charcoal}>
              <cylinderGeometry args={[0.05, 0.05, 0.008, 20]} />
            </mesh>
            <mesh position={[0, 0.004, 0]} material={materials.charcoal}>
              <cylinderGeometry args={[0.05, 0.05, 0.008, 20]} />
            </mesh>
          </group>
        ))}

        {/* 4 Connecting Rods tracked mathematically between crankpin & piston */}
        {ENGINE_SPEC.cylinderX.map((cx, idx) => (
          <group
            key={`rod-${cx}`}
            ref={(el) => {
              rodRefs.current[idx] = el;
            }}
            position={[cx, ENGINE_SPEC.crankCenterY, 0]}
          >
            <mesh position={[0, ENGINE_SPEC.rodLength / 2, 0]} material={materials.stainlessSteel}>
              <boxGeometry args={[0.022, ENGINE_SPEC.rodLength, 0.024]} />
            </mesh>
          </group>
        ))}

        {/* Cylinder Head (lifts during exploded view) */}
        <group ref={headRef} position={[0, 0.36, 0]}>
          <mesh material={materials.brushedAluminium} castShadow={castShadow} receiveShadow>
            <boxGeometry args={[0.64, 0.075, 0.34]} />
          </mesh>
        </group>

        {/* Valve Cover (lifts higher during exploded view) */}
        <group ref={valveCoverRef} position={[0, 0.43, 0]}>
          <mesh material={materials.charcoal} castShadow={castShadow}>
            <boxGeometry args={[0.58, 0.068, 0.28]} />
          </mesh>
          <mesh position={[0, 0.036, 0]} material={materials.signatureOrange}>
            <boxGeometry args={[0.48, 0.012, 0.05]} />
          </mesh>
        </group>

        {/* Heavy Flywheel (slides outward along +X during exploded view) */}
        <group ref={flywheelRef} position={[0.34, ENGINE_SPEC.crankCenterY, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]} material={materials.charcoal} castShadow={castShadow}>
            <cylinderGeometry args={[0.145, 0.145, 0.04, 28]} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]} material={materials.brushedAluminium}>
            <cylinderGeometry args={[0.085, 0.085, 0.048, 20]} />
          </mesh>
        </group>
      </group>

      {/* External Meshing 18:12 Gear Transmission Display Stand */}
      <group position={[1.02, 0.08, -0.18]}>
        <mesh position={[0, 0.38, 0]} material={materials.navyFrame} castShadow={castShadow} receiveShadow>
          <boxGeometry args={[0.66, 0.76, 0.44]} />
        </mesh>
        {/* Backing mount plate */}
        <mesh position={[0, 0.94, 0]} material={materials.charcoal} castShadow={castShadow}>
          <boxGeometry args={[0.58, 0.36, 0.06]} />
        </mesh>

        {/* Driving Gear (18 teeth) */}
        <mesh
          ref={gearDriveRef}
          geometry={driveGeo}
          position={[-GEAR_SPEC.centerDistance * 0.42, 0.94, 0.065]}
          material={materials.brushedAluminium}
          castShadow={castShadow}
        />
        {/* Driven Gear (12 teeth — exact center distance = 0.195) */}
        <mesh
          ref={gearDrivenRef}
          geometry={drivenGeo}
          position={[GEAR_SPEC.centerDistance * 0.58, 0.94, 0.065]}
          material={materials.signatureOrange}
          castShadow={castShadow}
        />
      </group>
    </group>
  );
}
