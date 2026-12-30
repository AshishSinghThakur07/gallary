import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CEREMONY_PALETTE, CEREMONY_TIMING, periodicPhase, type QualityPreset } from './ceremonyConfig';
import type { CeremonyTextureSet } from './ceremonyTextures';

export interface SideAwardsCollectionProps {
  textures: CeremonyTextureSet;
  preset: QualityPreset;
  clockRef: React.MutableRefObject<number>;
}

/**
 * Left & Right Marble Award Display Platforms:
 *  - Left: refractive crystal achievement spire, framed ivory/burgundy certificate
 *    with gleaming embossed gold seal, minimal architectural greenery planter.
 *  - Right: sculptural bronze award, polished crystal prism, gold/silver/bronze
 *    ceremonial medals suspended from burgundy fabric ribbons with subtle pendulum sway.
 */
export function SideAwardsCollection({
  textures,
  preset,
  clockRef,
}: SideAwardsCollectionProps) {
  const medalRefs = useRef<(THREE.Group | null)[]>([]);
  const sealMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const crystalMatRef = useRef<THREE.MeshPhysicalMaterial>(null);

  useFrame(() => {
    const t = periodicPhase(clockRef.current, CEREMONY_TIMING.loopDurationSec);

    // Subtle pendulum sway on suspended medals (±1.8 deg)
    medalRefs.current.forEach((g, i) => {
      if (!g) return;
      g.rotation.z = Math.sin((t * 4 + i * 0.25) * Math.PI * 2) * 0.032;
    });

    // Occasional light catch on embossed certificate seal
    if (sealMatRef.current) {
      const s = Math.pow(Math.max(0, Math.sin((t * 3 + 0.15) * Math.PI * 2)), 6);
      sealMatRef.current.emissiveIntensity = 0.08 + s * 0.85;
    }

    // Subtle internal crystal sheen oscillation
    if (crystalMatRef.current) {
      const c = 0.5 + 0.5 * Math.sin(t * Math.PI * 4);
      crystalMatRef.current.envMapIntensity = 1.2 + c * 0.6;
    }
  });

  const renderPlanter = (x: number, z: number) => (
    <group position={[x, 0.49, z]}>
      <mesh position={[0, 0.34, 0]} castShadow={preset.shadows} receiveShadow={preset.shadows}>
        <boxGeometry args={[0.56, 0.68, 0.56]} />
        <meshStandardMaterial color="#EAE3D5" map={textures.ivoryMarbleMap} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.69, 0]}>
        <boxGeometry args={[0.58, 0.04, 0.58]} />
        <meshStandardMaterial color={CEREMONY_PALETTE.champagneGold} metalness={0.95} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.9, 0]} castShadow={preset.shadows}>
        <dodecahedronGeometry args={[0.28, 1]} />
        <meshStandardMaterial color={CEREMONY_PALETTE.greenery} roughness={0.82} />
      </mesh>
      <mesh position={[-0.14, 0.96, 0.08]}>
        <dodecahedronGeometry args={[0.2, 1]} />
        <meshStandardMaterial color="#6D8063" roughness={0.82} />
      </mesh>
      <mesh position={[0.16, 0.94, -0.06]}>
        <dodecahedronGeometry args={[0.18, 1]} />
        <meshStandardMaterial color="#4D6045" roughness={0.84} />
      </mesh>
    </group>
  );

  return (
    <group name="SideAwardsCollection">
      {/* ================================================================ */}
      {/* LEFT MARBLE PLATFORM (crystal spire + framed certificate)         */}
      {/* ================================================================ */}
      <group position={[-3.35, 0.49, -1.1]}>
        {/* Pedestal body & champagne-gold cap trim */}
        <mesh position={[0, 0.42, 0]} castShadow={preset.shadows} receiveShadow={preset.shadows}>
          <boxGeometry args={[2.05, 0.84, 1.05]} />
          <meshStandardMaterial color={CEREMONY_PALETTE.royalIvory} map={textures.ivoryMarbleMap} roughness={0.42} />
        </mesh>
        <mesh position={[0, 0.86, 0]}>
          <boxGeometry args={[2.16, 0.07, 1.16]} />
          <meshStandardMaterial color={CEREMONY_PALETTE.champagneGold} metalness={1} roughness={0.22} />
        </mesh>

        {/* Tall Transparent Crystal Achievement Spire */}
        <group position={[-0.52, 0.9, 0.04]}>
          <mesh position={[0, 0.1, 0]} castShadow={preset.shadows}>
            <boxGeometry args={[0.48, 0.2, 0.48]} />
            <meshStandardMaterial color={CEREMONY_PALETTE.silver} metalness={0.95} roughness={0.22} />
          </mesh>
          <mesh position={[0, 0.78, 0]} castShadow={preset.shadows}>
            <cylinderGeometry args={[0.04, 0.22, 1.18, 6]} />
            <meshPhysicalMaterial
              ref={crystalMatRef}
              color="#FFFFFF"
              transmission={preset.id === 'SAFE' ? 0.5 : 0.9}
              transparent
              opacity={preset.id === 'SAFE' ? 0.72 : 1}
              ior={1.52}
              thickness={0.75}
              roughness={0.06}
              metalness={0.05}
              reflectivity={0.95}
            />
          </mesh>
        </group>

        {/* Framed Burgundy & Ivory Certificate with Gold Embossed Seal */}
        <group position={[0.42, 1.38, -0.02]} rotation={[-0.1, 0.08, 0]}>
          {/* Burgundy velvet frame */}
          <mesh castShadow={preset.shadows}>
            <boxGeometry args={[0.82, 0.98, 0.08]} />
            <meshStandardMaterial color={CEREMONY_PALETTE.royalBurgundy} roughness={0.62} />
          </mesh>
          {/* Matte ivory parchment */}
          <mesh position={[0, 0, 0.044]}>
            <planeGeometry args={[0.68, 0.84]} />
            <meshStandardMaterial color={CEREMONY_PALETTE.warmWhite} roughness={0.78} />
          </mesh>
          {/* Decorative charcoal heading & abstract text bars */}
          <mesh position={[0, 0.22, 0.048]}>
            <planeGeometry args={[0.46, 0.055]} />
            <meshBasicMaterial color={CEREMONY_PALETTE.charcoal} />
          </mesh>
          <mesh position={[0, 0.08, 0.048]}>
            <planeGeometry args={[0.38, 0.025]} />
            <meshBasicMaterial color="#9E9689" />
          </mesh>
          <mesh position={[0, 0.0, 0.048]}>
            <planeGeometry args={[0.44, 0.025]} />
            <meshBasicMaterial color="#B5AEA2" />
          </mesh>
          {/* Embossed gleaming champagne-gold institutional seal */}
          <mesh position={[0.19, -0.22, 0.052]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.085, 0.09, 0.02, 24]} />
            <meshStandardMaterial
              ref={sealMatRef}
              color={CEREMONY_PALETTE.metallicGold}
              emissive={CEREMONY_PALETTE.highlightGold}
              emissiveIntensity={0.2}
              metalness={1}
              roughness={0.18}
            />
          </mesh>
        </group>
      </group>

      {/* ================================================================ */}
      {/* RIGHT MARBLE PLATFORM (medals + bronze sculpture + crystal prism) */}
      {/* ================================================================ */}
      <group position={[3.35, 0.49, -1.1]}>
        <mesh position={[0, 0.42, 0]} castShadow={preset.shadows} receiveShadow={preset.shadows}>
          <boxGeometry args={[2.05, 0.84, 1.05]} />
          <meshStandardMaterial color={CEREMONY_PALETTE.royalIvory} map={textures.ivoryMarbleMap} roughness={0.42} />
        </mesh>
        <mesh position={[0, 0.86, 0]}>
          <boxGeometry args={[2.16, 0.07, 1.16]} />
          <meshStandardMaterial color={CEREMONY_PALETTE.champagneGold} metalness={1} roughness={0.22} />
        </mesh>

        {/* Gold, Silver & Bronze Ceremonial Medals with Burgundy Ribbons */}
        {[
          { x: -0.68, color: CEREMONY_PALETTE.metallicGold },
          { x: -0.3, color: CEREMONY_PALETTE.silver },
          { x: 0.08, color: CEREMONY_PALETTE.bronze },
        ].map((m, i) => (
          <group
            key={m.x}
            ref={(el) => {
              medalRefs.current[i] = el;
            }}
            position={[m.x, 1.72, 0.04]}
          >
            {/* V-shaped burgundy fabric ribbon */}
            <mesh position={[-0.06, -0.26, 0]} rotation={[0, 0, -0.22]}>
              <boxGeometry args={[0.055, 0.56, 0.015]} />
              <meshStandardMaterial color={CEREMONY_PALETTE.royalBurgundy} roughness={0.78} />
            </mesh>
            <mesh position={[0.06, -0.26, 0]} rotation={[0, 0, 0.22]}>
              <boxGeometry args={[0.055, 0.56, 0.015]} />
              <meshStandardMaterial color={CEREMONY_PALETTE.royalBurgundy} roughness={0.78} />
            </mesh>
            {/* Engraved metallic medallion disc */}
            <mesh position={[0, -0.6, 0.01]} rotation={[Math.PI / 2, 0, 0]} castShadow={preset.shadows}>
              <cylinderGeometry args={[0.145, 0.145, 0.04, 32]} />
              <meshPhysicalMaterial
                color={m.color}
                metalness={1}
                roughness={0.2}
                clearcoat={0.35}
              />
            </mesh>
          </group>
        ))}

        {/* Sculptural Bronze Achievement Award */}
        <group position={[0.58, 0.9, -0.02]}>
          <mesh position={[0, 0.1, 0]} castShadow={preset.shadows}>
            <boxGeometry args={[0.42, 0.2, 0.42]} />
            <meshStandardMaterial color={CEREMONY_PALETTE.obsidian} roughness={0.22} metalness={0.1} />
          </mesh>
          <mesh position={[0, 0.64, 0]} scale={[0.72, 1.9, 0.52]} castShadow={preset.shadows}>
            <octahedronGeometry args={[0.26, 2]} />
            <meshPhysicalMaterial
              color={CEREMONY_PALETTE.bronze}
              metalness={0.96}
              roughness={0.24}
              clearcoat={0.35}
            />
          </mesh>
        </group>
      </group>

      {/* Subtle balanced architectural greenery planters */}
      {renderPlanter(-4.72, -1.7)}
      {renderPlanter(4.72, -1.7)}
    </group>
  );
}
