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

    // Socket retention arm closes cleanly (3.8–4.25s)
    if (latchRef.current) {
      const latchU = easeInOutCubic(range01(t, 3.8, 4.25));
      latchRef.current.rotation.x = lerp(-1.1, 0, latchU);
    }

    // Finned aluminium cooler lowers onto IHS (4.15–4.85s)
    if (coolerRef.current) {
      const coolU = easeOutCubic(range01(t, 4.15, 4.85));
      coolerRef.current.position.y = lerp(0.36, 0.115, coolU);
      coolerRef.current.visible = t >= 4.05 || !isActive;
    }

    // Subtle fan spin after cooler seats (4.85–8.0s)
    if (fanRef.current) {
      const spinWindow = Math.max(0, t - 4.85);
      fanRef.current.rotation.y = spinWindow * 8.0;
    }

    // Server rack LED bars illuminate sequentially (4.8–6.0s)
    ledRefs.current.forEach((mat, idx) => {
      if (!mat) return;
      const on = easeOutCubic(range01(t, 4.8 + idx * 0.25, 5.15 + idx * 0.25));
      mat.emissiveIntensity = on * 0.65;
    });

    // Subtle conceptual workflow progress indicator sliding across monitor edge (6.0–7.0s)
    if (workflowBeaconRef.current) {
      const wfU = easeInOutCubic(range01(t, 6.0, 7.0));
      workflowBeaconRef.current.position.x = lerp(-0.15, 0.15, wfU);
      workflowBeaconRef.current.visible = t >= 5.85;
    }
  });

  return (
    <group name="ComputingBayInteractive">
      {/* Detailed Multilayer Motherboard resting flush on counter top (y = 0.77) */}
      <group position={[0.04, 0.77, 0.08]}>
        <mesh position={[0, 0.012, 0]} castShadow={castShadow} receiveShadow>
          <boxGeometry args={[0.82, 0.024, 0.5]} />
          <meshStandardMaterial map={moboTex} roughness={0.56} metalness={0.14} />
        </mesh>

        {/* CPU Socket housing */}
        <mesh position={[-0.05, 0.028, 0.02]} material={materials.charcoal}>
          <boxGeometry args={[0.2, 0.012, 0.2]} />
        </mesh>
        <mesh position={[-0.05, 0.035, 0.02]} material={materials.brushedAluminium}>
          <boxGeometry args={[0.16, 0.004, 0.16]} />
        </mesh>

        {/* Hinged Retention Latch Frame */}
        <group ref={latchRef} position={[-0.05, 0.038, -0.09]}>
          <mesh position={[0, 0, 0.11]} material={materials.stainlessSteel}>
            <boxGeometry args={[0.22, 0.008, 0.018]} />
          </mesh>
          <mesh position={[0.105, 0, 0.06]} material={materials.stainlessSteel}>
            <boxGeometry args={[0.012, 0.008, 0.11]} />
          </mesh>
        </group>

        {/* Animated Processor Package (dark substrate + brushed metallic IHS + corner mark) */}
        <group ref={cpuRef} position={[-0.05, 0.036, 0.02]}>
          <mesh castShadow={castShadow}>
            <boxGeometry args={[0.156, 0.012, 0.156]} />
            <meshStandardMaterial color="#1E4B3B" roughness={0.5} metalness={0.22} />
          </mesh>
          <mesh position={[0, 0.012, 0]} material={materials.brushedAluminium} castShadow={castShadow}>
            <boxGeometry args={[0.132, 0.014, 0.132]} />
          </mesh>
          <mesh position={[-0.055, 0.02, -0.055]} material={materials.signatureOrange}>
            <boxGeometry args={[0.018, 0.004, 0.018]} />
          </mesh>
        </group>

        {/* Finned Aluminium Cooler + Fan Assembly */}
        <group ref={coolerRef} position={[-0.05, 0.115, 0.02]}>
          <mesh position={[0, -0.036, 0]} material={materials.brushedAluminium}>
            <boxGeometry args={[0.14, 0.016, 0.14]} />
          </mesh>
          {Array.from({ length: 6 }, (_, i) => (
            <mesh
              key={i}
              position={[-0.06 + i * 0.024, 0, 0]}
              material={materials.stainlessSteel}
              castShadow={castShadow}
            >
              <boxGeometry args={[0.008, 0.058, 0.145]} />
            </mesh>
          ))}
          <group ref={fanRef} position={[0, 0.034, 0]}>
            <mesh material={materials.charcoal}>
              <cylinderGeometry args={[0.024, 0.024, 0.012, 16]} />
            </mesh>
            {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((ang, i) => (
              <mesh key={i} rotation={[0, ang, 0]} position={[Math.cos(ang) * 0.036, 0, -Math.sin(ang) * 0.036]} material={materials.industrialNavy}>
                <boxGeometry args={[0.052, 0.006, 0.018]} />
              </mesh>
            ))}
          </group>
        </group>

        {/* 4 RAM DIMM Modules */}
        {[0.14, 0.178, 0.216, 0.254].map((rx, idx) => (
          <group key={rx} position={[rx, 0.024, 0.02]}>
            <mesh material={materials.charcoal}>
              <boxGeometry args={[0.018, 0.016, 0.24]} />
            </mesh>
            {idx % 2 === 0 && (
              <mesh position={[0, 0.032, 0]} material={materials.industrialNavy} castShadow={castShadow}>
                <boxGeometry args={[0.014, 0.058, 0.22]} />
              </mesh>
            )}
          </group>
        ))}

        {/* PCIe Expansion Slots */}
        {[0.14, 0.195].map((pz, idx) => (
          <mesh key={idx} position={[-0.08, 0.028, pz]} material={materials.charcoal}>
            <boxGeometry args={[0.38, 0.014, 0.02]} />
          </mesh>
        ))}

        {/* Chipset Heatsink */}
        <mesh position={[0.24, 0.034, 0.16]} material={materials.industrialNavy} castShadow={castShadow}>
          <boxGeometry args={[0.14, 0.028, 0.1]} />
        </mesh>

        {/* VRM Capacitors & Chokes */}
        {[-0.22, -0.18, -0.14, -0.1].map((vx, i) => (
          <mesh key={i} position={[vx, 0.036, -0.15]} material={materials.brushedAluminium}>
            <cylinderGeometry args={[0.014, 0.014, 0.026, 12]} />
          </mesh>
        ))}
      </group>

      {/* Workstation Monitor + Keyboard on left side floor pedestal */}
      <group position={[-1.02, 0.08, -0.16]} rotation={[0, 0.26, 0]}>
        <mesh position={[0, 0.34, 0]} material={materials.navyFrame} castShadow={castShadow} receiveShadow>
          <boxGeometry args={[0.62, 0.68, 0.48]} />
        </mesh>
        {/* Tower enclosure beside desk */}
        <mesh position={[-0.18, 0.86, -0.1]} material={materials.charcoal} castShadow={castShadow}>
          <boxGeometry args={[0.18, 0.36, 0.26]} />
        </mesh>
        {/* Display stand & frame */}
        <mesh position={[0.08, 0.78, -0.08]} material={materials.brushedAluminium}>
          <boxGeometry args={[0.04, 0.2, 0.04]} />
        </mesh>
        <mesh position={[0.08, 0.96, -0.06]} material={materials.charcoal} castShadow={castShadow}>
          <boxGeometry args={[0.5, 0.32, 0.03]} />
        </mesh>
        <mesh position={[0.08, 0.96, -0.043]}>
          <planeGeometry args={[0.46, 0.28]} />
          <meshStandardMaterial map={screenTex} roughness={0.38} metalness={0.08} />
        </mesh>
        {/* Conceptual workflow sliding marker */}
        <mesh ref={workflowBeaconRef} position={[0.08, 0.84, -0.04]}>
          <boxGeometry args={[0.09, 0.012, 0.008]} />
          <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.45} />
        </mesh>
        {/* Keyboard */}
        <mesh position={[0.06, 0.7, 0.12]} material={materials.charcoal}>
          <boxGeometry args={[0.3, 0.018, 0.1]} />
        </mesh>
      </group>

      {/* Server Rack Cabinet with 3 rack units & sequential status indicators */}
      <group position={[1.04, 0.08, -0.26]} rotation={[0, -0.22, 0]}>
        <mesh position={[0, 0.66, 0]} material={materials.charcoal} castShadow={castShadow} receiveShadow>
          <boxGeometry args={[0.56, 1.32, 0.48]} />
        </mesh>
        {[0.32, 0.64, 0.96].map((ry, idx) => (
          <group key={ry} position={[0, ry, 0.244]}>
            <mesh material={materials.industrialNavy}>
              <boxGeometry args={[0.46, 0.22, 0.016]} />
            </mesh>
            {/* Ventilation louver bars */}
            {[-0.14, -0.06, 0.02].map((lx, li) => (
              <mesh key={li} position={[lx, 0, 0.01]} material={materials.charcoal}>
                <boxGeometry args={[0.05, 0.14, 0.008]} />
              </mesh>
            ))}
            {/* Controlled status LED */}
            <mesh position={[0.16, 0.05, 0.012]}>
              <boxGeometry args={[0.065, 0.02, 0.008]} />
              <meshStandardMaterial
                ref={(el) => {
                  ledRefs.current[idx] = el;
                }}
                color={accentColor}
                emissive={accentColor}
                emissiveIntensity={0}
                roughness={0.3}
              />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
