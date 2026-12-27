import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createCanvasTexture } from '../../branding/signageCanvas';
import { easeInOutCubic, easeOutCubic, lerp, range01 } from '../../animation/demoMath';
import { EXHIBITION_PALETTE, EXHIBITION_SCENE_CONFIG } from '../../config/exhibitionSceneConfig';
import type { ExhibitionMaterialLibrary } from '../../environment/exhibitionMaterials';

export interface SustainabilityStallBayProps {
  materials: ExhibitionMaterialLibrary;
  accentColor: string;
  castShadow: boolean;
  isActive: boolean;
  demoTimeRef: { current: number };
}

function drawSolarCellTexture(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = '#183052';
  ctx.fillRect(0, 0, w, h);

  // Crisp photovoltaic cell grid + silver busbars
  ctx.strokeStyle = 'rgba(210,224,240,0.42)';
  ctx.lineWidth = 3;
  const cols = 6;
  const rows = 4;
  for (let c = 1; c < cols; c += 1) {
    const x = (c / cols) * w;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let r = 1; r < rows; r += 1) {
    const y = (r / rows) * h;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(240,236,226,0.18)';
  ctx.lineWidth = 1.5;
  for (let c = 0; c < cols; c += 1) {
    const x = ((c + 0.5) / cols) * w;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
}

function drawStorageLabel(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = EXHIBITION_PALETTE.navyPlate;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#4A8B5C';
  ctx.fillRect(0, 0, w, 12);
  ctx.textAlign = 'center';
  ctx.font = `700 ${Math.round(h * 0.22)}px ${EXHIBITION_SCENE_CONFIG.fontFamilies.display}`;
  ctx.fillStyle = EXHIBITION_PALETTE.warmIvory;
  ctx.fillText('ENERGY STORAGE', w / 2, h * 0.36);
  ctx.font = `600 ${Math.round(h * 0.14)}px ${EXHIBITION_SCENE_CONFIG.fontFamilies.body}`;
  ctx.fillStyle = '#8AD19F';
  ctx.fillText('RECEIVED · ACTIVE · EV LINK', w / 2, h * 0.68);
}

/**
 * IE-11 — Energy & Sustainability (9.0s deterministic demonstration).
 *
 * Timeline:
 *   0.0–1.3s : Approach renewable microgrid stall
 *   1.3–2.6s : Wind turbine rotor smoothly accelerates around local Z
 *   2.6–3.8s : Single-axis solar panel array pivots toward target tilt
 *   3.8–5.2s : Conceptual energy-flow beads route Wind/Solar -> Storage
 *   5.2–6.5s : Battery storage status bar activates (descriptive states only)
 *   6.5–7.8s : EV charging bollard link activates alongside simplified EV
 *   7.8–9.0s : Turbine slows smoothly & complete stall showcase
 */
export function SustainabilityStallBay({
  materials,
  accentColor,
  castShadow,
  isActive,
  demoTimeRef,
}: SustainabilityStallBayProps) {
  const rotorRef = useRef<THREE.Group>(null);
  const solarTiltRef = useRef<THREE.Group>(null);
  const flowBeadRef = useRef<THREE.Mesh>(null);
  const storageLedMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const evLedMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const solarTex = useMemo(() => createCanvasTexture(512, 320, drawSolarCellTexture, 8), []);
  const storageTex = useMemo(() => createCanvasTexture(384, 180, drawStorageLabel, 8), []);

  const cableGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.06, 0.56, 0.08),
      new THREE.Vector3(0.18, 0.42, 0.2),
      new THREE.Vector3(0.28, 0.28, 0.14),
    ]);
    return new THREE.TubeGeometry(curve, 18, 0.012, 8, false);
  }, []);

  useEffect(() => {
    return () => {
      solarTex.dispose();
      storageTex.dispose();
      cableGeo.dispose();
    };
  }, [solarTex, storageTex, cableGeo]);

  useFrame(() => {
    const t = isActive ? Math.max(0, Math.min(9, demoTimeRef.current)) : 9;

    // Wind turbine local Z rotor angle with smooth ramp-up (1.3–2.6s) & ramp-down (7.8–9.0s)
    if (rotorRef.current) {
      const spinU = range01(t, 1.3, 9.0);
      const speedMod = easeInOutCubic(range01(t, 1.3, 2.6)) * (1 - 0.55 * easeInOutCubic(range01(t, 7.8, 9.0)));
      rotorRef.current.rotation.z = -spinU * 18.0 * (0.45 + 0.55 * speedMod);
    }

    // Single-axis solar tracker pivot (2.6–3.8s, clear of mounting mast)
    if (solarTiltRef.current) {
      const tiltU = easeInOutCubic(range01(t, 2.6, 3.8));
      solarTiltRef.current.rotation.x = lerp(0.28, 0.62, tiltU);
    }

    // Conceptual energy distribution bead traveling along conduit path (3.8–6.6s)
    if (flowBeadRef.current) {
      const u = easeInOutCubic(range01(t, 3.8, 6.2));
      flowBeadRef.current.visible = t >= 3.7 && t <= 6.4;
      flowBeadRef.current.position.set(lerp(-0.1, 0.92, u), 0.785, lerp(0.08, 0.14, u));
    }

    // Battery storage status indicator (5.2–9.0s)
    if (storageLedMatRef.current) {
      storageLedMatRef.current.emissiveIntensity = easeOutCubic(range01(t, 5.2, 5.8)) * 0.72;
    }

    // EV charger status indicator (6.5–9.0s)
    if (evLedMatRef.current) {
      evLedMatRef.current.emissiveIntensity = easeOutCubic(range01(t, 6.5, 7.1)) * 0.78;
    }
  });

  return (
    <group name="SustainabilityBayInteractive">
      {/* Wind Turbine Assembly on left pedestal */}
      <group position={[-1.02, 0.08, -0.22]}>
        <mesh position={[0, 0.05, 0]} material={materials.concrete} receiveShadow>
          <cylinderGeometry args={[0.18, 0.22, 0.1, 22]} />
        </mesh>
        <mesh position={[0, 0.72, 0]} material={materials.labWhite} castShadow={castShadow}>
          <cylinderGeometry args={[0.032, 0.062, 1.32, 18]} />
        </mesh>
        {/* Nacelle */}
        <mesh position={[0, 1.38, 0.04]} material={materials.labWhite} castShadow={castShadow}>
          <boxGeometry args={[0.095, 0.085, 0.22]} />
        </mesh>
        {/* Rotating 3-blade hub strictly around local Z */}
        <group ref={rotorRef} position={[0, 1.38, 0.165]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.042, 0.042, 0.06, 16]} />
            <meshStandardMaterial color={accentColor} roughness={0.38} />
          </mesh>
          {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang, idx) => (
            <group key={idx} rotation={[0, 0, ang]}>
              <mesh position={[0, 0.23, 0]} rotation={[0, 0.18, 0]} material={materials.labWhite} castShadow={castShadow}>
                <boxGeometry args={[0.036, 0.44, 0.016]} />
              </mesh>
            </group>
          ))}
        </group>
      </group>

      {/* Single-Axis Tracking Photovoltaic Solar Array on central counter */}
      <group position={[0.04, 0.77, 0.08]}>
        <mesh position={[0, 0.025, 0]} material={materials.concrete} receiveShadow>
          <boxGeometry args={[0.32, 0.05, 0.28]} />
        </mesh>
        <mesh position={[0, 0.1, 0]} material={materials.brushedAluminium}>
          <cylinderGeometry args={[0.028, 0.034, 0.12, 14]} />
        </mesh>
        <group ref={solarTiltRef} position={[0, 0.17, 0]} rotation={[0.28, 0, 0]}>
          <mesh material={materials.navyFrame} castShadow={castShadow}>
            <boxGeometry args={[0.92, 0.032, 0.48]} />
          </mesh>
          <mesh position={[0, 0.018, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.86, 0.42]} />
            <meshStandardMaterial map={solarTex} roughness={0.28} metalness={0.48} />
          </mesh>
        </group>
      </group>

      {/* Subtle conceptual energy conduit strip & routing pulse */}
      <mesh position={[0.42, 0.775, 0.11]} material={materials.charcoal}>
        <boxGeometry args={[1.1, 0.008, 0.026]} />
      </mesh>
      <mesh ref={flowBeadRef} position={[-0.1, 0.785, 0.08]} visible={false}>
        <sphereGeometry args={[0.02, 10, 10]} />
        <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.85} />
      </mesh>

      {/* Battery Storage Unit + EV Charging Bollard + Simplified EV */}
      <group position={[1.02, 0.08, 0.12]}>
        {/* Battery Cabinet */}
        <mesh position={[-0.16, 0.44, -0.22]} material={materials.ivoryPanel} castShadow={castShadow} receiveShadow>
          <boxGeometry args={[0.44, 0.88, 0.28]} />
        </mesh>
        <mesh position={[-0.16, 0.62, -0.078]}>
          <planeGeometry args={[0.38, 0.18]} />
          <meshStandardMaterial map={storageTex} roughness={0.55} />
        </mesh>
        <mesh position={[-0.16, 0.46, -0.075]}>
          <boxGeometry args={[0.28, 0.036, 0.01]} />
          <meshStandardMaterial
            ref={storageLedMatRef}
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={0}
          />
        </mesh>

        {/* EV Charging Bollard */}
        <mesh position={[0.06, 0.36, 0.08]} material={materials.navyFrame} castShadow={castShadow}>
          <boxGeometry args={[0.16, 0.72, 0.14]} />
        </mesh>
        <mesh position={[0.06, 0.54, 0.152]}>
          <boxGeometry args={[0.1, 0.06, 0.01]} />
          <meshStandardMaterial
            ref={evLedMatRef}
            color={accentColor}
            emissive={accentColor}
            emissiveIntensity={0}
          />
        </mesh>

        {/* Physical charging cable */}
        <mesh geometry={cableGeo} material={materials.charcoal} />

        {/* Simplified Electric Vehicle silhouette */}
        <group position={[0.34, 0.08, 0.14]}>
          <mesh position={[0, 0.09, 0]} material={materials.labWhite} castShadow={castShadow}>
            <boxGeometry args={[0.24, 0.14, 0.44]} />
          </mesh>
          <mesh position={[0, 0.19, -0.02]} material={materials.navyFrame} castShadow={castShadow}>
            <boxGeometry args={[0.2, 0.1, 0.26]} />
          </mesh>
          {[-0.125, 0.125].map((wx) =>
            [-0.13, 0.13].map((wz) => (
              <mesh key={`${wx}-${wz}`} position={[wx, 0.04, wz]} rotation={[0, 0, Math.PI / 2]} material={materials.charcoal}>
                <cylinderGeometry args={[0.05, 0.05, 0.032, 14]} />
              </mesh>
            )),
          )}
        </group>
      </group>
    </group>
  );
}
