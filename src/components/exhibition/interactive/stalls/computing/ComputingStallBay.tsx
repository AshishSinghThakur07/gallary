import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';
import { createCanvasTexture } from '../../branding/signageCanvas';
import { easeInOutCubic, easeOutCubic, lerp, range01 } from '../../animation/demoMath';
import type { ExhibitionMaterialLibrary } from '../../environment/exhibitionMaterials';
import { drawMotherboardTexture, drawWorkstationScreen } from './computingTextures';

export interface InteractiveStallBayProps {
  materials: ExhibitionMaterialLibrary;
  accentColor: string;
  castShadow: boolean;
  isActive: boolean;
  demoTimeRef: { current: number };
}

/**
 * IE-05 — Computing & AI (8.0s deterministic demonstration).
 *
 * Timeline:
 *   0.0–1.2s : Camera approaches computing workstation
 *   1.2–2.4s : Motherboard & LGA socket focus
 *   2.4–3.8s : CPU aligns & seats vertically into socket (zero PCB penetration)
 *   3.8–4.8s : Retention latch closes & finned cooler descends
 *   4.8–6.0s : Server unit status LEDs illuminate sequentially
 *   6.0–7.0s : Workstation workflow indicator cycles Input -> Processing -> Output
 *   7.0–8.0s : Final assembled showcase
 */
export function ComputingStallBay({
  materials,
  accentColor,
  castShadow,
  isActive,
  demoTimeRef,
}: InteractiveStallBayProps) {
  const cpuRef = useRef<THREE.Group>(null);
  const latchRef = useRef<THREE.Group>(null);
  const coolerRef = useRef<THREE.Group>(null);
  const fanRef = useRef<THREE.Group>(null);
  const ledRefs = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const workflowBeaconRef = useRef<THREE.Mesh>(null);

  const moboTex = useMemo(() => createCanvasTexture(1024, 640, drawMotherboardTexture, 8), []);
  const screenTex = useMemo(() => createCanvasTexture(768, 480, drawWorkstationScreen, 8), []);

  useEffect(() => {
    return () => {
      moboTex.dispose();
      screenTex.dispose();
    };
  }, [moboTex, screenTex]);

  useFrame(() => {
    // Inactive stalls rest deterministically in the clean assembled final state
    const t = isActive ? Math.max(0, Math.min(8, demoTimeRef.current)) : 8;

    // CPU vertical alignment & insertion (2.4–3.8s)
    if (cpuRef.current) {
      const alignU = easeInOutCubic(range01(t, 1.8, 2.5));
      const seatU = easeOutCubic(range01(t, 2.5, 3.8));
      cpuRef.current.position.set(
        lerp(-0.18, -0.05, alignU),
        lerp(0.28, 0.036, seatU),
        lerp(0.06, 0.02, alignU),
      );
      cpuRef.current.rotation.y = lerp(0.18, 0, alignU);
    }
