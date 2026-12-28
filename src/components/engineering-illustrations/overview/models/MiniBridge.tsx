import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { evaluateBridgeVehicle } from '../animation/overviewMotionClock';
import type { MiniModelProps } from './MiniProcessor';

const DECK_Y = 0.3;
const PYLON_XS = [-0.56, 0.56] as const;

/**
 * Element 05 — Civil Engineering.
 * Miniature cable-stayed bridge spanning a recessed slate-blue channel with
 * twin concrete H-pylons, steel deck, stay cables via one merged BufferGeometry,
 * concealed entry/exit abutments, and a smoothly crossing scale vehicle.
 */
export function MiniBridge({
  materials,
  timeRef,
  position,
  hovered,
  onHover,
  onSelect,
  enableShadows,
}: MiniModelProps) {
  const carRef = useRef<THREE.Group>(null);
  const deckY = DECK_Y;
  const pylonXs = PYLON_XS;

  // Single merged lineSegments buffer for all 16 stay cables (1 draw call!)
  const cableGeom = useMemo(() => {
    const verts: number[] = [];
    PYLON_XS.forEach((px) => {
      [-0.14, 0.14].forEach((pz) => {
        const offsets = [-0.46, -0.26, 0.26, 0.46];
        offsets.forEach((dx, i) => {
          const anchorY = DECK_Y + 0.66 - (i === 1 || i === 2 ? 0.12 : 0.0);
          verts.push(px, anchorY, pz, px + dx, DECK_Y + 0.015, pz);
        });
      });
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    return g;
  }, []);

  useEffect(() => {
    return () => {
      cableGeom.dispose();
    };
  }, [cableGeom]);

  useFrame(() => {
    const v = evaluateBridgeVehicle(timeRef.current);
    if (carRef.current) {
      carRef.current.visible = v.visible;
      carRef.current.position.set(v.x, deckY + 0.045, 0.04);
    }
  });

  return (
    <group
      name="OverviewCivil"
      position={[position[0], position[1], position[2]]}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(true);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        onHover(false);
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {hovered && (
        <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.12, 1.18, 40]} />
          <meshBasicMaterial color="#FF8500" transparent opacity={0.85} depthWrite={false} />
        </mesh>
      )}

      {/* Compact river channel inset */}
      <mesh position={[0, 0.008, 0]} material={materials.waterSlate} receiveShadow>
        <boxGeometry args={[1.88, 0.016, 0.56]} />
      </mesh>

      {/* Left & right concealed roadway abutments / approach embankments */}
      {[-1.12, 1.12].map((ax, i) => (
        <group key={i} position={[ax, 0, 0]}>
          <mesh position={[0, 0.145, 0]} material={materials.terrainGreen} castShadow={enableShadows} receiveShadow>
            <boxGeometry args={[0.38, 0.29, 0.52]} />
          </mesh>
          <mesh position={[0, 0.355, 0]} material={materials.concreteDark}>
            <boxGeometry args={[0.16, 0.13, 0.36]} />
          </mesh>
        </group>
      ))}

      {/* Continuous concrete deck & side safety barriers */}
      <mesh position={[0, deckY - 0.018, 0]} material={materials.concrete} castShadow={enableShadows} receiveShadow>
        <boxGeometry args={[2.16, 0.044, 0.34]} />
      </mesh>
      <mesh position={[0, deckY + 0.006, 0]} material={materials.graphiteDark} receiveShadow>
        <boxGeometry args={[2.14, 0.008, 0.25]} />
      </mesh>
      {[-0.155, 0.155].map((bz, i) => (
        <mesh key={i} position={[0, deckY + 0.025, bz]} material={materials.ivoryMatte}>
          <boxGeometry args={[2.08, 0.028, 0.018]} />
        </mesh>
      ))}
      {/* Subtle dashed ivory roadway centerline markings */}
      {[-0.84, -0.42, 0.0, 0.42, 0.84].map((mx, i) => (
        <mesh key={`mk-${i}`} position={[mx, deckY + 0.011, 0.0]} material={materials.ivoryMatte}>
          <boxGeometry args={[0.16, 0.003, 0.014]} />
        </mesh>
      ))}

      {/* Twin concrete H-pylons + foundation pile caps */}
      {pylonXs.map((px, i) => (
        <group key={i} position={[px, 0, 0]}>
          <mesh position={[0, 0.035, 0]} material={materials.concreteDark} receiveShadow>
            <boxGeometry args={[0.18, 0.07, 0.42]} />
          </mesh>
          <mesh position={[0, 0.55, -0.145]} material={materials.concrete} castShadow={enableShadows}>
            <boxGeometry args={[0.068, 1.04, 0.055]} />
          </mesh>
          <mesh position={[0, 0.55, 0.145]} material={materials.concrete} castShadow={enableShadows}>
            <boxGeometry args={[0.068, 1.04, 0.055]} />
          </mesh>
          <mesh position={[0, 0.72, 0]} material={materials.concrete}>
            <boxGeometry args={[0.06, 0.05, 0.32]} />
          </mesh>
          <mesh position={[0, 1.02, 0]} material={materials.orangeAccent}>
            <boxGeometry args={[0.078, 0.032, 0.34]} />
          </mesh>
        </group>
      ))}

      {/* Stay cables (1 draw call!) */}
      <lineSegments geometry={cableGeom}>
        <lineBasicMaterial color="#DCE3EE" transparent opacity={0.78} />
      </lineSegments>

      {/* Miniature scale vehicle gliding smoothly across bridge deck */}
      <group ref={carRef} position={[-1.0, deckY + 0.045, 0.04]}>
        <mesh material={materials.orangeAccent} castShadow={enableShadows}>
          <boxGeometry args={[0.14, 0.038, 0.068]} />
        </mesh>
        <mesh position={[-0.01, 0.03, 0]} material={materials.ivoryMatte}>
          <boxGeometry args={[0.08, 0.028, 0.056]} />
        </mesh>
      </group>
    </group>
  );
}
