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
