import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  CEREMONY_PALETTE,
  CEREMONY_TIMING,
  periodicPhase,
  type IntensityProfile,
  type QualityPreset,
} from './ceremonyConfig';
import type { CeremonyTextureSet } from './ceremonyTextures';

export interface RoyalVelvetCurtainsProps {
  textures: CeremonyTextureSet;
  preset: QualityPreset;
  intensity: IntensityProfile;
  clockRef: React.MutableRefObject<number>;
  /** 0 = fully closed (opening start), 1 = fully parted framing stage. */
  openAmountRef: React.MutableRefObject<number>;
}

/**
 * Heavy subdivided Royal Burgundy Velvet Theatre Curtains with:
 *  - Thick vertical pleats draped smoothly from overhead champagne-gold rail
 *  - Periodic multi-frequency vertex airflow wave (anchored cleanly at top rail)
 *  - Gold embroidered inner borders with travelling highlight pulse
 *  - Sculpted tiebacks & braided tassels with subtle secondary swing
 *  - Supports both continuous parted idle loop AND one-time opening reveal
 */
export function RoyalVelvetCurtains({
  textures,
  preset,
  intensity,
  clockRef,
  openAmountRef,
}: RoyalVelvetCurtainsProps) {
  const leftGeoRef = useRef<THREE.PlaneGeometry>(null);
  const rightGeoRef = useRef<THREE.PlaneGeometry>(null);
  const leftGroupRef = useRef<THREE.Group>(null);
  const rightGroupRef = useRef<THREE.Group>(null);
  const leftBorderMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const rightBorderMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const leftTasselRef = useRef<THREE.Group>(null);
  const rightTasselRef = useRef<THREE.Group>(null);

  const [segX, segY] = preset.curtainSegments;
  const width = 6.2;
  const height = 8.4;

  const { leftGeo, rightGeo, leftBasePos, rightBasePos } = useMemo(() => {
    const build = (isLeft: boolean) => {
      const geo = new THREE.PlaneGeometry(width, height, segX, segY);
      const pos = geo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        // Normalized vertical factor: 0 at top rail, 1 at bottom hem
        const vDrop = THREE.MathUtils.clamp((height / 2 - y) / height, 0, 1);
        // Deep sculpted vertical drapery folds
        const u = THREE.MathUtils.clamp((x + width / 2) / width, 0, 1);
        const pleat =
          Math.sin(u * Math.PI * 10.5) * 0.24 +
          Math.sin(u * Math.PI * 21.0 + 0.6) * 0.055;
        // Subtle pinched gather near tieback waist (~62% down)
        const waist = Math.exp(-Math.pow((vDrop - 0.62) / 0.24, 2));
        const innerWeight = isLeft ? Math.pow(u, 1.45) : Math.pow(Math.max(0, 1 - u), 1.45);
        const pull = waist * innerWeight * 0.34 * (isLeft ? -1 : 1);
        pos.setZ(i, pleat * (0.42 + vDrop * 0.68));
        pos.setX(i, x + pull);
      }
      geo.computeVertexNormals();
      return { geo, base: new Float32Array(pos.array) };
    };
    const l = build(true);
    const r = build(false);
    return { leftGeo: l.geo, rightGeo: r.geo, leftBasePos: l.base, rightBasePos: r.base };
  }, [segX, segY]);

  useEffect(() => {
    return () => {
      leftGeo.dispose();
      rightGeo.dispose();
    };
  }, [leftGeo, rightGeo]);

  useFrame(() => {
    const t = periodicPhase(clockRef.current, CEREMONY_TIMING.loopDurationSec);
    const open = THREE.MathUtils.clamp(openAmountRef.current, 0, 1);
    const amp = intensity.curtainAmp * 0.085;

    // Symmetrical smooth opening shift (slight overlap at closed seam eliminates gap!)
    const closedX = width / 2 - 0.18;
    const openX = 8.75; // cleanly frames outer ~12% on left & right at camera z=13.4
    const curX = THREE.MathUtils.lerp(closedX, openX, open);
    if (leftGroupRef.current) leftGroupRef.current.position.x = -curX;
    if (rightGroupRef.current) rightGroupRef.current.position.x = curX;
    // Show tiebacks cleanly once curtains are parted
    const showTieback = open > 0.72;
    if (leftTasselRef.current?.parent) leftTasselRef.current.parent.visible = showTieback;
    if (rightTasselRef.current?.parent) rightTasselRef.current.parent.visible = showTieback;

    // Gentle airflow vertex wave anchored cleanly at the top rail
    const animateCloth = (
      geo: THREE.PlaneGeometry | null,
      base: Float32Array,
      phaseShift: number,
    ) => {
      if (!geo) return;
      const pos = geo.attributes.position as THREE.BufferAttribute;
      const arr = pos.array as Float32Array;
      for (let i = 0; i < pos.count; i++) {
        const bx = base[i * 3];
        const by = base[i * 3 + 1];
        const bz = base[i * 3 + 2];
        const vDrop = (height / 2 - by) / height;
        const w1 = Math.sin((t * 3 + bx * 0.25 + phaseShift) * Math.PI * 2);
        const w2 = Math.cos((t * 5 - by * 0.18 + phaseShift * 1.4) * Math.PI * 2) * 0.4;
        arr[i * 3 + 2] = bz + (w1 + w2) * vDrop * vDrop * amp;
      }
      pos.needsUpdate = true;
    };

    animateCloth(leftGeoRef.current, leftBasePos, 0);
    animateCloth(rightGeoRef.current, rightBasePos, 0.37);

    // Subtle travelling shimmer along embroidered gold inner borders
    const bPulse = 0.5 + 0.5 * Math.sin(t * Math.PI * 4);
    if (leftBorderMatRef.current) leftBorderMatRef.current.emissiveIntensity = 0.12 + bPulse * 0.38;
    if (rightBorderMatRef.current) rightBorderMatRef.current.emissiveIntensity = 0.12 + (1 - bPulse) * 0.38;

    // Occasional gentle tassel pendulum sway
    const sway = Math.sin(t * Math.PI * 6) * 0.045 * intensity.curtainAmp;
    if (leftTasselRef.current) leftTasselRef.current.rotation.z = sway;
    if (rightTasselRef.current) rightTasselRef.current.rotation.z = -sway * 0.85;
  });

  const renderTieback = (side: 'left' | 'right', tasselRef: React.RefObject<THREE.Group | null>) => {
    const dir = side === 'left' ? 1 : -1;
    return (
      <group position={[dir * (width / 2 - 0.85), -0.92, 0.24]}>
        {/* Horizontal braided gold sash hugging gathered curtain waist */}
        <mesh rotation={[Math.PI / 2, 0, dir * 0.18]}>
          <torusGeometry args={[0.88, 0.048, 12, 28, Math.PI]} />
          <meshStandardMaterial color={CEREMONY_PALETTE.champagneGold} metalness={0.95} roughness={0.28} />
        </mesh>
        {/* Hanging braided tassel seated flush against inner fold */}
        <group ref={tasselRef} position={[dir * 0.72, -0.04, 0.34]}>
          <mesh position={[0, -0.14, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.28, 8]} />
            <meshStandardMaterial color={CEREMONY_PALETTE.antiqueGold} metalness={0.9} roughness={0.34} />
          </mesh>
          <mesh position={[0, -0.34, 0]}>
            <coneGeometry args={[0.085, 0.24, 14]} />
            <meshStandardMaterial color={CEREMONY_PALETTE.metallicGold} metalness={0.92} roughness={0.28} />
          </mesh>
        </group>
      </group>
    );
  };

  return (
    <group name="RoyalVelvetCurtains">
      {/* Overhead champagne-gold curtain rail & sculpted end finials */}
      <mesh position={[0, 7.62, 1.48]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.085, 0.085, 21.4, 24]} />
        <meshStandardMaterial
          color={CEREMONY_PALETTE.metallicGold}
          metalness={1}
          roughness={0.2}
          roughnessMap={textures.goldBrushedRough}
        />
      </mesh>
      {[-10.6, 10.6].map((fx) => (
        <mesh key={fx} position={[fx, 7.62, 1.48]}>
          <sphereGeometry args={[0.16, 18, 14]} />
          <meshStandardMaterial color={CEREMONY_PALETTE.champagneGold} metalness={1} roughness={0.18} />
        </mesh>
      ))}

      {/* LEFT ROYAL BURGUNDY VELVET CURTAIN */}
      <group ref={leftGroupRef} position={[-8.75, 3.65, 1.32]}>
        <mesh
          geometry={leftGeo}
          castShadow={preset.shadows}
          receiveShadow={preset.shadows}
          ref={(m) => {
            if (m) leftGeoRef.current = m.geometry as THREE.PlaneGeometry;
          }}
        >
          <meshPhysicalMaterial
            color={CEREMONY_PALETTE.royalBurgundy}
            map={textures.velvetWeaveMap}
            bumpMap={textures.velvetBump}
            bumpScale={0.025}
            roughness={0.88}
            metalness={0.02}
            sheen={1.0}
            sheenRoughness={0.48}
            sheenColor="#A82E47"
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Gold embroidered inner border hem (aligned cleanly along curtain edge) */}
        <mesh position={[width / 2 - 0.06, 0, 0.14]}>
          <boxGeometry args={[0.075, height, 0.04]} />
          <meshStandardMaterial
            ref={leftBorderMatRef}
            color={CEREMONY_PALETTE.champagneGold}
            emissive={CEREMONY_PALETTE.highlightGold}
            emissiveIntensity={0.2}
            metalness={0.96}
            roughness={0.24}
          />
        </mesh>
        {renderTieback('left', leftTasselRef)}
      </group>

      {/* RIGHT ROYAL BURGUNDY VELVET CURTAIN */}
      <group ref={rightGroupRef} position={[8.75, 3.65, 1.32]}>
        <mesh
          geometry={rightGeo}
          castShadow={preset.shadows}
          receiveShadow={preset.shadows}
          ref={(m) => {
            if (m) rightGeoRef.current = m.geometry as THREE.PlaneGeometry;
          }}
        >
          <meshPhysicalMaterial
            color={CEREMONY_PALETTE.royalBurgundy}
            map={textures.velvetWeaveMap}
            bumpMap={textures.velvetBump}
            bumpScale={0.025}
            roughness={0.88}
            metalness={0.02}
            sheen={1.0}
            sheenRoughness={0.48}
            sheenColor="#A82E47"
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Gold embroidered inner border hem (aligned cleanly along curtain edge) */}
        <mesh position={[-width / 2 + 0.06, 0, 0.14]}>
          <boxGeometry args={[0.075, height, 0.04]} />
          <meshStandardMaterial
            ref={rightBorderMatRef}
            color={CEREMONY_PALETTE.champagneGold}
            emissive={CEREMONY_PALETTE.highlightGold}
            emissiveIntensity={0.2}
            metalness={0.96}
            roughness={0.24}
          />
        </mesh>
        {renderTieback('right', rightTasselRef)}
      </group>
    </group>
  );
}
