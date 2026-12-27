import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';
import { createCanvasTexture } from '../../branding/signageCanvas';
import { easeInOutCubic, easeOutCubic, lerp, range01 } from '../../animation/demoMath';
import type { ExhibitionMaterialLibrary } from '../../environment/exhibitionMaterials';
import { drawElectronicsPcbTexture, drawOscilloscopeScreen } from './electronicsTextures';

export interface ElectronicsStallBayProps {
  materials: ExhibitionMaterialLibrary;
  accentColor: string;
  castShadow: boolean;
  isActive: boolean;
  demoTimeRef: { current: number };
}

/**
 * IE-08 — Electronics & Communication (8.0s deterministic demonstration).
 *
 * Timeline:
 *   0.0–1.2s : Approach electronics bench
 *   1.2–2.4s : PCB & mounted component focus
 *   2.4–3.4s : Power rail indicator activates
 *   3.4–4.6s : Illustrative signal pulse travels along input PCB trace to MCU
 *   4.6–5.6s : Microcontroller processing indicator pulses calmly
 *   5.6–6.8s : Conceptual wireless wavefronts travel TX antenna -> RX module
 *   6.8–8.0s : Final workstation showcase
 */
export function ElectronicsStallBay({
  materials,
  accentColor,
  castShadow,
  isActive,
  demoTimeRef,
}: ElectronicsStallBayProps) {
  const powerMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const mcuLedMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const rxLedMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const inputPulseRef = useRef<THREE.Mesh>(null);
  const txPulseRef = useRef<THREE.Mesh>(null);
  const waveRefs = useRef<(THREE.Mesh | null)[]>([]);

  const pcbTex = useMemo(() => createCanvasTexture(1024, 640, drawElectronicsPcbTexture, 8), []);
  const scopeTex = useMemo(() => createCanvasTexture(768, 420, drawOscilloscopeScreen, 8), []);

  useEffect(() => {
    return () => {
      pcbTex.dispose();
      scopeTex.dispose();
    };
  }, [pcbTex, scopeTex]);

  useFrame(() => {
    const t = isActive ? Math.max(0, Math.min(8, demoTimeRef.current)) : 8;

    // Power LED turns on cleanly at 2.4–3.0s
    if (powerMatRef.current) {
      powerMatRef.current.emissiveIntensity = easeOutCubic(range01(t, 2.4, 3.0)) * 0.7;
    }

    // Input copper-trace signal bead (3.4–4.6s)
    if (inputPulseRef.current) {
      const u = easeInOutCubic(range01(t, 3.4, 4.6));
      inputPulseRef.current.position.x = lerp(-0.36, -0.06, u);
      inputPulseRef.current.visible = t >= 3.3 && t <= 4.7;
    }

    // MCU processing indicator (4.6–5.6s)
    if (mcuLedMatRef.current) {
      const activeU = range01(t, 4.6, 5.6);
      const pulse = activeU > 0 && activeU < 1 ? 0.35 + 0.45 * Math.abs(Math.sin(activeU * Math.PI * 3)) : t >= 5.6 ? 0.4 : 0;
      mcuLedMatRef.current.emissiveIntensity = pulse;
    }

    // PCB output trace toward TX module (5.2–5.8s)
    if (txPulseRef.current) {
      const u = easeInOutCubic(range01(t, 5.2, 5.8));
      txPulseRef.current.position.x = lerp(0.06, 0.36, u);
      txPulseRef.current.visible = t >= 5.1 && t <= 5.9;
    }
