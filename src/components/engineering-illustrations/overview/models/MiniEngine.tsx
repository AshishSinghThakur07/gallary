import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';
import { evaluateMiniEngine } from '../animation/overviewMotionClock';
import { MINI_ENGINE_LAYOUT } from '../config/overviewLayout';
import { buildSpurGearGeometry } from '../../scenes/mechanical-engineering/gearGeometry';
import type { MiniModelProps } from './MiniProcessor';

/**
 * Element 03 — Mechanical Engineering.
 * Compact cutaway 2-cylinder engine with exact slider-crank kinematics,
 * shared crankshaft angle, flywheel, and reused IA-03 involute spur gears
 * (16T:24T, exact integer revolutions per 24.0s overview cycle).
 */
export function MiniEngine({
  materials,
  timeRef,
  position,
  hovered,
  onHover,
  onSelect,
  enableShadows,
}: MiniModelProps) {
  const crankRef = useRef<THREE.Group>(null);
  const flywheelRef = useRef<THREE.Mesh>(null);
  const gearARef = useRef<THREE.Mesh>(null);
  const gearBRef = useRef<THREE.Mesh>(null);
  const pistonRefs = useRef<(THREE.Group | null)[]>([]);
  const rodRefs = useRef<(THREE.Group | null)[]>([]);

  const gearGeomA = useMemo(
    () =>
      buildSpurGearGeometry(
        MINI_ENGINE_LAYOUT.teethA,
        MINI_ENGINE_LAYOUT.gearModule,
        MINI_ENGINE_LAYOUT.gearThickness,
        0.032,
      ),
    [],
  );
  const gearGeomB = useMemo(
    () =>
      buildSpurGearGeometry(
        MINI_ENGINE_LAYOUT.teethB,
        MINI_ENGINE_LAYOUT.gearModule,
        MINI_ENGINE_LAYOUT.gearThickness,
        0.038,
      ),
    [],
  );

  useEffect(() => {
    return () => {
      gearGeomA.dispose();
      gearGeomB.dispose();
    };
  }, [gearGeomA, gearGeomB]);

  const {
    crankCenterY,
    cylinderXs,
    crankRadius,
    rodLength,
    pistonRadius,
    gearPlaneX,
    radiusA,
    radiusB,
    meshAngleRad,
  } = MINI_ENGINE_LAYOUT;

  const gearBCenterY = crankCenterY + (radiusA + radiusB) * Math.cos(meshAngleRad);
  const gearBCenterZ = (radiusA + radiusB) * Math.sin(meshAngleRad);

  useFrame(() => {
    const s = evaluateMiniEngine(timeRef.current);
    if (crankRef.current) crankRef.current.rotation.x = s.crankAngle;
    if (flywheelRef.current) flywheelRef.current.rotation.x = s.crankAngle;
    if (gearARef.current) gearARef.current.rotation.x = meshAngleRad + s.crankAngle;
    if (gearBRef.current) gearBRef.current.rotation.x = meshAngleRad + Math.PI + s.gearBAngle;

    for (let i = 0; i < 2; i++) {
      const c = s.cylinders[i];
      const pGroup = pistonRefs.current[i];
      if (pGroup) pGroup.position.y = c.pistonPinY;
      const rGroup = rodRefs.current[i];
      if (rGroup) {
        rGroup.position.set(cylinderXs[i], c.pinY, c.pinZ);
        rGroup.rotation.x = c.rodAngleX;
      }
    }
  });

  return (
    <group
      name="OverviewMechanical"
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
          <ringGeometry args={[0.72, 0.77, 36]} />
          <meshBasicMaterial color="#FF8500" transparent opacity={0.85} depthWrite={false} />
        </mesh>
      )}

      {/* Mounting plinth */}
      <mesh position={[0.04, 0.025, 0]} material={materials.graphiteDark} castShadow={enableShadows} receiveShadow>
        <boxGeometry args={[1.06, 0.05, 0.62]} />
      </mesh>
      {/* Rear cutaway engine block wall (front open for unobstructed pistons) */}
      <mesh position={[0, 0.36, -0.15]} material={materials.graphite} castShadow={enableShadows} receiveShadow>
        <boxGeometry args={[0.74, 0.56, 0.08]} />
      </mesh>
      {/* Bearing cradle posts */}
      {[-0.35, 0, 0.35].map((bx, i) => (
        <mesh key={i} position={[bx, 0.145, 0]} material={materials.graphite} castShadow={enableShadows}>
          <boxGeometry args={[0.06, 0.2, 0.34]} />
        </mesh>
      ))}
      {/* Open top cylinder deck plate + restrained orange cutaway indicator seam */}
      <mesh position={[0, 0.66, -0.02]} material={materials.aluminum} castShadow={enableShadows}>
        <boxGeometry args={[0.76, 0.048, 0.36]} />
      </mesh>
      <mesh position={[0, 0.66, 0.163]} material={materials.orangeAccent}>
        <boxGeometry args={[0.74, 0.014, 0.008]} />
      </mesh>
      {/* Left/right cutaway framing ribs */}
      {[-0.365, 0.365].map((rx, i) => (
        <mesh key={`rib-${i}`} position={[rx, 0.36, 0.09]} material={materials.orangeAccent}>
          <boxGeometry args={[0.012, 0.44, 0.012]} />
        </mesh>
      ))}

      {/* Rear-half cylinder liners framing each moving piston */}
      {cylinderXs.map((cx, i) => (
        <mesh
          key={`ln-${i}`}
          position={[cx, 0.52, 0]}
          material={materials.steel}
          receiveShadow
        >
          <cylinderGeometry args={[pistonRadius + 0.015, pistonRadius + 0.015, 0.26, 18, 1, true, Math.PI * 0.5, Math.PI]} />
        </mesh>
      ))}

      {/* Rotating crankshaft */}
      <group ref={crankRef} position={[0, crankCenterY, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]} material={materials.steel} castShadow={enableShadows}>
          <cylinderGeometry args={[0.032, 0.032, 0.92, 12]} />
        </mesh>
        {cylinderXs.map((cx, i) => {
          const dir = i === 0 ? 1 : -1;
          return (
            <group key={`cw-${i}`} position={[cx, 0, 0]}>
              <mesh position={[0, dir * crankRadius * 0.5, 0]} material={materials.graphiteDark}>
                <boxGeometry args={[0.095, crankRadius + 0.03, 0.055]} />
              </mesh>
              <mesh position={[0, dir * crankRadius, 0]} rotation={[0, 0, Math.PI / 2]} material={materials.aluminum}>
                <cylinderGeometry args={[0.022, 0.022, 0.075, 10]} />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Left-side flywheel */}
      <mesh
        ref={flywheelRef}
        position={[-0.44, crankCenterY, 0]}
        rotation={[0, 0, Math.PI / 2]}
        material={materials.graphite}
        castShadow={enableShadows}
      >
        <cylinderGeometry args={[0.175, 0.175, 0.048, 20]} />
      </mesh>

      {/* Two pistons driven by exact slider-crank pin Y */}
      {cylinderXs.map((cx, i) => (
        <group
          key={`p-${i}`}
          ref={(el) => {
            pistonRefs.current[i] = el;
          }}
          position={[cx, crankCenterY + rodLength, 0]}
        >
          <mesh position={[0, 0.01, 0]} material={materials.aluminum} castShadow={enableShadows}>
            <cylinderGeometry args={[pistonRadius, pistonRadius, 0.105, 16]} />
          </mesh>
          <mesh position={[0, 0.042, 0]} material={materials.orangeAccent}>
            <torusGeometry args={[pistonRadius + 0.002, 0.007, 6, 18]} />
          </mesh>
        </group>
      ))}

      {/* Two articulating connecting rods */}
      {cylinderXs.map((cx, i) => (
        <group
          key={`r-${i}`}
          ref={(el) => {
            rodRefs.current[i] = el;
          }}
          position={[cx, crankCenterY, 0]}
        >
          <mesh position={[0, rodLength * 0.5, 0]} material={materials.steel} castShadow={enableShadows}>
            <boxGeometry args={[0.026, rodLength, 0.032]} />
          </mesh>
        </group>
      ))}

      {/* Intermeshing front-snout involute spur gears (16T : 24T) */}
      <mesh
        ref={gearARef}
        geometry={gearGeomA}
        position={[gearPlaneX, crankCenterY, 0]}
        material={materials.copper}
        castShadow={enableShadows}
      />
      <mesh
        ref={gearBRef}
        geometry={gearGeomB}
        position={[gearPlaneX, gearBCenterY, gearBCenterZ]}
        material={materials.steel}
        castShadow={enableShadows}
      />
      {/* Driven gear axle shaft */}
      <mesh
        position={[gearPlaneX - 0.035, gearBCenterY, gearBCenterZ]}
        rotation={[0, 0, Math.PI / 2]}
        material={materials.graphiteDark}
      >
        <cylinderGeometry args={[0.024, 0.024, 0.1, 10]} />
      </mesh>
    </group>
  );
}
