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

    // Conceptual curved wireless wavefront rings TX -> RX (5.6–6.8s)
    waveRefs.current.forEach((mesh, idx) => {
      if (!mesh) return;
      const start = 5.65 + idx * 0.24;
      const u = range01(t, start, start + 0.75);
      mesh.visible = u > 0.02 && u < 0.98;
      const s = lerp(0.4, 2.2, u);
      mesh.scale.set(s, s, 1);
      mesh.position.x = lerp(0, 0.55, u);
    });

    // RX indicator confirms conceptual link arrival (6.2–8.0s)
    if (rxLedMatRef.current) {
      rxLedMatRef.current.emissiveIntensity = easeOutCubic(range01(t, 6.2, 6.7)) * 0.75;
    }
  });

  return (
    <group name="ElectronicsBayInteractive">
      {/* Main Tilted PCB Workstation on Counter (y = 0.77) */}
      <group position={[-0.08, 0.88, 0.08]} rotation={[0.24, 0, 0]}>
        <mesh castShadow={castShadow} receiveShadow>
          <boxGeometry args={[0.92, 0.032, 0.52]} />
          <meshStandardMaterial map={pcbTex} roughness={0.5} metalness={0.18} />
        </mesh>

        {/* Central QFP Microcontroller */}
        <mesh position={[0, 0.028, 0]} material={materials.charcoal} castShadow={castShadow}>
          <boxGeometry args={[0.18, 0.028, 0.18]} />
        </mesh>
        <mesh position={[0, 0.044, 0]}>
          <boxGeometry args={[0.06, 0.008, 0.06]} />
          <meshStandardMaterial
            ref={mcuLedMatRef}
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={0}
          />
        </mesh>

        {/* Input header connector */}
        <mesh position={[-0.36, 0.032, 0]} material={materials.brushedAluminium}>
          <boxGeometry args={[0.07, 0.036, 0.18]} />
        </mesh>

        {/* Power rail regulator & status LED */}
        <mesh position={[-0.24, 0.034, -0.16]} material={materials.charcoal}>
          <boxGeometry args={[0.08, 0.04, 0.06]} />
        </mesh>
        <mesh position={[-0.16, 0.026, -0.16]}>
          <boxGeometry args={[0.035, 0.016, 0.035]} />
          <meshStandardMaterial
            ref={powerMatRef}
            color="#4A8B5C"
            emissive="#4A8B5C"
            emissiveIntensity={0}
          />
        </mesh>

        {/* Capacitors, resistors & crystal oscillator */}
        {[0.2, 0.28].map((cx, i) => (
          <mesh key={i} position={[cx, 0.048, -0.12]} material={materials.brushedAluminium}>
            <cylinderGeometry args={[0.026, 0.026, 0.068, 14]} />
          </mesh>
        ))}
        <mesh position={[0.18, 0.032, 0.14]} material={materials.stainlessSteel}>
          <boxGeometry args={[0.09, 0.026, 0.042]} />
        </mesh>
        {[-0.22, -0.14].map((rx, i) => (
          <mesh key={i} position={[rx, 0.026, 0.14]} material={materials.ivoryPanel}>
            <boxGeometry args={[0.052, 0.02, 0.022]} />
          </mesh>
        ))}

        {/* TX stage header */}
        <mesh position={[0.36, 0.032, 0]} material={materials.signatureOrange}>
          <boxGeometry args={[0.075, 0.036, 0.14]} />
        </mesh>

        {/* Subtle illustrative signal pulse beads along copper bus */}
        <mesh ref={inputPulseRef} position={[-0.36, 0.022, 0]} visible={false}>
          <sphereGeometry args={[0.018, 10, 10]} />
          <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.85} />
        </mesh>
        <mesh ref={txPulseRef} position={[0.06, 0.022, 0]} visible={false}>
          <sphereGeometry args={[0.018, 10, 10]} />
          <meshStandardMaterial color="#FF8500" emissive="#FF8500" emissiveIntensity={0.85} />
        </mesh>
      </group>

      {/* Oscilloscope technical display on left pedestal */}
      <group position={[-1.02, 0.08, -0.18]} rotation={[0, 0.25, 0]}>
        <mesh position={[0, 0.34, 0]} material={materials.navyFrame} castShadow={castShadow} receiveShadow>
          <boxGeometry args={[0.56, 0.68, 0.44]} />
        </mesh>
        <mesh position={[0, 0.86, 0]} material={materials.charcoal} castShadow={castShadow}>
          <boxGeometry args={[0.5, 0.3, 0.06]} />
        </mesh>
        <mesh position={[0, 0.86, 0.034]}>
          <planeGeometry args={[0.45, 0.25]} />
          <meshStandardMaterial map={scopeTex} roughness={0.4} metalness={0.08} />
        </mesh>
      </group>

      {/* Transmitter antenna mast + receiver module */}
      <group position={[0.88, 0.08, -0.22]}>
        <mesh position={[0, 0.42, 0]} material={materials.navyFrame} castShadow={castShadow} receiveShadow>
          <boxGeometry args={[0.42, 0.84, 0.38]} />
        </mesh>
        <mesh position={[0, 1.18, 0]} material={materials.stainlessSteel}>
          <cylinderGeometry args={[0.016, 0.024, 0.68, 12]} />
        </mesh>
        {/* Conceptual RF wavefront arcs (restrained, small radius) */}
        <group position={[0.04, 1.38, 0]}>
          {[0, 1, 2].map((wi) => (
            <mesh
              key={wi}
              ref={(el) => {
                waveRefs.current[wi] = el;
              }}
              visible={false}
              rotation={[0, Math.PI / 2, 0]}
            >
              <ringGeometry args={[0.08, 0.095, 24, 1, -0.9, 1.8]} />
              <meshBasicMaterial color={accentColor} transparent opacity={0.55} side={2} />
            </mesh>
          ))}
        </group>
      </group>

      {/* Separate Receiver Node */}
      <group position={[1.28, 0.08, 0.26]}>
        <mesh position={[0, 0.36, 0]} material={materials.industrialNavy} castShadow={castShadow} receiveShadow>
          <boxGeometry args={[0.26, 0.72, 0.26]} />
        </mesh>
        <mesh position={[0, 0.84, 0]} material={materials.brushedAluminium}>
          <cylinderGeometry args={[0.012, 0.018, 0.28, 10]} />
        </mesh>
        <mesh position={[0, 0.66, 0.135]}>
          <boxGeometry args={[0.1, 0.036, 0.01]} />
          <meshStandardMaterial
            ref={rxLedMatRef}
            color="#4A8B5C"
            emissive="#4A8B5C"
            emissiveIntensity={0}
          />
        </mesh>
      </group>
    </group>
  );
}
