import { useEffect, useMemo, useRef } from 'react';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { IllustrationCameraRig } from '../../camera/IllustrationCameraRig';
import type { IllustrationQualityProfile } from '../../config/qualityConfig';
import type { IllustrationController } from '../../controller/illustrationController';
import { rollingWheelAngle } from '../../motion/motionProfiles';
import { StudioEnvironment } from '../../shared/StudioEnvironment';
import { StudioLighting } from '../../shared/StudioLighting';
import type { IllustrationCameraPose } from '../../types/illustration.types';
import {
  CIVIL_CABLES,
  CIVIL_CAMERA_RIG,
  CIVIL_DECK_SEGMENTS,
  CIVIL_LAYOUT,
} from './civilConfig';
import { createCivilMaterials } from './civilMaterials';
import { evaluateCivilTimeline } from './civilTimeline';

export interface CivilEngineeringSceneProps {
  profile: IllustrationQualityProfile;
  controller: IllustrationController;
  isPlaying: boolean;
  onSceneReady: () => void;
  onClockTick?: (timeSec: number) => void;
}

const WATER_VERT = /* glsl */ `
  varying vec2 vPos;
  void main() {
    vPos = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const WATER_FRAG = /* glsl */ `
  varying vec2 vPos;
  uniform float uTime;

  void main() {
    // Gentle dual-sine river ripple flowing smoothly along Z
    float r1 = sin(vPos.x * 16.0 + vPos.y * 8.0 + uTime * 1.45);
    float r2 = sin(vPos.x * -11.0 + vPos.y * 15.0 - uTime * 1.1);
    float ripple = (r1 + r2) * 0.5;

    // Shoreline shallows brighten gently near left/right sloped banks (|x| -> 1.0)
    float edge = smoothstep(0.56, 1.08, abs(vPos.x));
    vec3 deepCol = vec3(0.16, 0.34, 0.44);
    vec3 shallowCol = vec3(0.29, 0.51, 0.56);
    vec3 col = mix(deepCol, shallowCol, edge);

    // Subtle warm golden key specular glint matching studio lighting
    float glint = pow(max(0.0, ripple * 0.5 + 0.5), 6.0) * (1.0 - edge * 0.55);
    col += vec3(0.95, 0.86, 0.68) * glint * 0.14;
    col += vec3(0.55, 0.72, 0.82) * ripple * 0.035;

    gl_FragColor = vec4(col, 0.88);
  }
`;

function createBankProfileGeometry(
  side: -1 | 1,
  topY: number,
  botY: number,
  innerX: number,
  slopeOutX: number,
  outerX: number,
  depth: number,
): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  s.moveTo(side * outerX, botY);
  s.lineTo(side * innerX, botY);
  s.lineTo(side * slopeOutX, topY);
  s.lineTo(side * outerX, topY);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false });
  g.translate(0, 0, -depth * 0.5);
  g.computeVertexNormals();
  return g;
}

const TREE_SPOTS: readonly [number, number, number, number][] = [
  [-1.92, 0.18, -0.5, 1.0],
  [-1.62, 0.18, -0.56, 0.78],
  [-1.78, 0.18, 0.54, 0.9],
  [1.92, 0.18, -0.5, 0.95],
  [1.64, 0.18, -0.55, 0.8],
  [1.82, 0.18, 0.52, 0.88],
];

const ROCK_SPOTS: readonly [number, number, number, number][] = [
  [-1.08, 0.02, -0.56, 0.06],
  [-1.02, 0.01, -0.44, 0.045],
  [-1.12, 0.02, 0.5, 0.068],
  [-0.98, 0.01, 0.6, 0.048],
  [-1.18, 0.03, 0.42, 0.04],
  [1.06, 0.02, -0.54, 0.056],
  [1.02, 0.01, -0.4, 0.042],
  [1.14, 0.02, 0.54, 0.064],
  [0.98, 0.01, 0.44, 0.046],
  [1.18, 0.03, -0.48, 0.04],
];

/**
 * IA-20 Civil Engineering architectural diorama:
 * - Sloped layered geological cutaway cross-sections + retaining walls
 * - Animated blue-green river channel shader with shoreline gradient & warm glint
 * - Chamfered reinforced pile caps + steel pile collar rings + bridge bearings
 * - Twin tapered concrete H-pylons + anchor saddles + 7-segment girder deck
 * - 32 exact anchor-connected tension cables + instanced trees, boulders & lamps
 * - Scale vehicle with 4 rotating wheels + conceptual load-path highlights
 */
export function CivilEngineeringScene({
  profile,
  controller,
  isPlaying,
  onSceneReady,
  onClockTick,
}: CivilEngineeringSceneProps) {
  const { size, invalidate } = useThree();
  const isDesktopAspect =
    size.width / Math.max(1, size.height) >= CIVIL_CAMERA_RIG.minAspectForDesktop;

  const materials = useMemo(() => createCivilMaterials(), []);
  const materialsRef = useRef(materials);

  // Sculpted reusable geometries (explicitly disposed on unmount)
  const carBodyGeom = useMemo(() => new RoundedBoxGeometry(0.24, 0.048, 0.11, 2, 0.012), []);
  const carCabinGeom = useMemo(() => new RoundedBoxGeometry(0.125, 0.04, 0.092, 2, 0.01), []);
  const pileCapGeom = useMemo(() => new RoundedBoxGeometry(0.58, 0.14, 0.94, 2, 0.018), []);

  const terrainGeoms = useMemo(() => {
    const d = CIVIL_LAYOUT.terrainDepth;
    return {
      soilL: createBankProfileGeometry(-1, 0.14, -0.18, 0.94, 1.38, 2.25, d),
      soilR: createBankProfileGeometry(1, 0.14, -0.18, 0.94, 1.38, 2.25, d),
      grassL: createBankProfileGeometry(-1, 0.18, 0.135, 1.36, 1.4, 2.25, d),
      grassR: createBankProfileGeometry(1, 0.18, 0.135, 1.36, 1.4, 2.25, d),
    };
  }, []);

  const waterMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: WATER_VERT,
        fragmentShader: WATER_FRAG,
        transparent: true,
        uniforms: {
          uTime: { value: 0 },
        },
      }),
    [],
  );
  const waterMatRef = useRef(waterMat);

  // Precompute exact anchor vectors & quaternions once (zero runtime allocation)
  const cableSpecs = useMemo(() => {
    const up = new THREE.Vector3(0, 1, 0);
    return CIVIL_CABLES.map((c) => {
      const start = new THREE.Vector3(...c.pylonAnchor);
      const end = new THREE.Vector3(...c.deckAnchor);
      const delta = new THREE.Vector3().subVectors(end, start);
      const length = delta.length();
      const dir = delta.clone().normalize();
      const quat = new THREE.Quaternion().setFromUnitVectors(up, dir);
      return { ...c, start, length, quat };
    });
  }, []);

  useEffect(() => {
    materialsRef.current = materials;
    waterMatRef.current = waterMat;
    return () => {
      materials.dispose();
      waterMat.dispose();
      carBodyGeom.dispose();
      carCabinGeom.dispose();
      pileCapGeom.dispose();
      terrainGeoms.soilL.dispose();
      terrainGeoms.soilR.dispose();
      terrainGeoms.grassL.dispose();
      terrainGeoms.grassR.dispose();
    };
  }, [materials, waterMat, carBodyGeom, carCabinGeom, pileCapGeom, terrainGeoms]);

  const pilesGroupRef = useRef<THREE.Group>(null);
  const pileMeshRef = useRef<THREE.InstancedMesh>(null);
  const collarMeshRef = useRef<THREE.InstancedMesh>(null);
  const treeTrunkRef = useRef<THREE.InstancedMesh>(null);
  const treeCrownRef = useRef<THREE.InstancedMesh>(null);
  const rockMeshRef = useRef<THREE.InstancedMesh>(null);
  const capsGroupRef = useRef<THREE.Group>(null);
  const abutmentsRef = useRef<THREE.Group>(null);
  const pylonLowerRef = useRef<THREE.Group>(null);
  const pylonUpperRef = useRef<THREE.Group>(null);
  const crossbeamRef = useRef<THREE.Group>(null);
  const deckRefs = useRef<Array<THREE.Group | null>>([]);
  const cableScaleRefs = useRef<Array<THREE.Group | null>>([]);
  const carGroupRef = useRef<THREE.Group>(null);
  const wheelRefs = useRef<Array<THREE.Mesh | null>>([]);
  const car2GroupRef = useRef<THREE.Group>(null);
  const wheel2Refs = useRef<Array<THREE.Mesh | null>>([]);
  const superstructureRef = useRef<THREE.Group>(null);

  // 16 instanced deep foundation piles + steel collar rings
  useEffect(() => {
    const pMesh = pileMeshRef.current;
    const cMesh = collarMeshRef.current;
    if (!pMesh || !cMesh) return;
    const dummy = new THREE.Object3D();
    let idx = 0;
    for (const px of CIVIL_LAYOUT.pylonXs) {
      for (const ox of [-0.16, 0.16]) {
        for (const oz of [-0.32, -0.11, 0.11, 0.32]) {
          dummy.position.set(px + ox, -0.12, oz);
          dummy.scale.setScalar(1);
          dummy.rotation.set(0, 0, 0);
          dummy.updateMatrix();
          pMesh.setMatrixAt(idx, dummy.matrix);

          dummy.position.set(px + ox, -0.02, oz);
          dummy.updateMatrix();
          cMesh.setMatrixAt(idx, dummy.matrix);
          idx += 1;
        }
      }
    }
    pMesh.instanceMatrix.needsUpdate = true;
    cMesh.instanceMatrix.needsUpdate = true;
  }, []);

  // Instanced architectural scale trees & riverbank boulders
  useEffect(() => {
    const trunk = treeTrunkRef.current;
    const crown = treeCrownRef.current;
    const rocks = rockMeshRef.current;
    const dummy = new THREE.Object3D();

    if (trunk && crown) {
      TREE_SPOTS.forEach(([tx, ty, tz, sc], i) => {
        dummy.position.set(tx, ty + 0.08 * sc, tz);
        dummy.scale.set(sc, sc, sc);
        dummy.rotation.set(0, i * 1.1, 0);
        dummy.updateMatrix();
        trunk.setMatrixAt(i, dummy.matrix);

        dummy.position.set(tx, ty + 0.24 * sc, tz);
        dummy.scale.set(sc, sc * 1.18, sc);
        dummy.updateMatrix();
        crown.setMatrixAt(i, dummy.matrix);
      });
      trunk.instanceMatrix.needsUpdate = true;
      crown.instanceMatrix.needsUpdate = true;
    }

    if (rocks) {
      ROCK_SPOTS.forEach(([rx, ry, rz, sc], i) => {
        dummy.position.set(rx, ry, rz);
        dummy.scale.set(sc * 1.35, sc * 0.72, sc * 1.1);
        dummy.rotation.set(i * 0.4, i * 0.9, i * 0.2);
        dummy.updateMatrix();
        rocks.setMatrixAt(i, dummy.matrix);
      });
      rocks.instanceMatrix.needsUpdate = true;
    }
  }, []);

  const initialFrame = useMemo(
    () => evaluateCivilTimeline(controller.clock.getTime(), isDesktopAspect),
    // Seeded once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const cameraPoseRef = useRef<IllustrationCameraPose>(initialFrame.camera);
  const readyFiredRef = useRef(false);
  const lastUiSyncRef = useRef(0);

  useEffect(() => {
    invalidate();
  }, [isPlaying, size.width, size.height, invalidate]);

  useFrame((state, delta) => {
    if (!readyFiredRef.current) {
      readyFiredRef.current = true;
      onSceneReady();
    }

    const timeSec = isPlaying
      ? controller.clock.advance(delta)
      : controller.clock.getTime();

    waterMatRef.current.uniforms.uTime.value = timeSec;

    const aspectDesktop =
      size.width / Math.max(1, size.height) >= CIVIL_CAMERA_RIG.minAspectForDesktop;
    const f = evaluateCivilTimeline(timeSec, aspectDesktop);
    cameraPoseRef.current = f.camera;

    // 1. Foundation piles & pile caps
    if (pilesGroupRef.current) pilesGroupRef.current.position.y = f.pileOffsetY;
    if (capsGroupRef.current) capsGroupRef.current.position.y = f.capOffsetY;

    // 2. Superstructure fade envelope (clean cutaway loop restoration, zero collapse)
    const m = materialsRef.current;
    const op = f.superstructureOpacity;
    m.concrete.opacity = op;
    m.concreteDark.opacity = op;
    m.steelGirder.opacity = op;
    m.asphalt.opacity = op;
    m.markingIvory.opacity = op;
    m.cableSteel.opacity = op;
    if (superstructureRef.current) superstructureRef.current.visible = op > 0.01;

    // 3. Modular abutments & H-pylons
    if (abutmentsRef.current) {
      abutmentsRef.current.visible = f.abutmentProgress > 0.01;
      abutmentsRef.current.position.y = (1 - f.abutmentProgress) * 0.24;
    }
    if (pylonLowerRef.current) {
      pylonLowerRef.current.visible = f.pylonLowerProgress > 0.01;
      pylonLowerRef.current.position.y = (1 - f.pylonLowerProgress) * 0.45;
    }
    if (pylonUpperRef.current) {
      pylonUpperRef.current.visible = f.pylonUpperProgress > 0.01;
      pylonUpperRef.current.position.y = (1 - f.pylonUpperProgress) * 0.42;
    }
    if (crossbeamRef.current) {
      crossbeamRef.current.visible = f.crossbeamProgress > 0.01;
      crossbeamRef.current.position.y = (1 - f.crossbeamProgress) * 0.22;
    }

    // 4. Seven modular steel-girder deck segments
    CIVIL_DECK_SEGMENTS.forEach((seg, idx) => {
      const grp = deckRefs.current[idx];
      if (!grp) return;
      const p =
        seg.stage === 'starter'
          ? f.deckStarterProg
          : seg.stage === 'approach'
            ? f.deckApproachProg
            : seg.stage === 'cantilever'
              ? f.deckCantileverProg
              : f.deckClosureProg;
      grp.visible = p > 0.01;
      grp.position.y = (1 - p) * 0.34;
    });

    // 5. Stay cables extending straight down from pylon anchors to deck anchors
    cableSpecs.forEach((spec, idx) => {
      const g = cableScaleRefs.current[idx];
      if (!g) return;
      const p = f.cableTierProg[spec.tier];
      g.visible = p > 0.01;
      g.scale.set(1, Math.max(0.001, p * spec.length), 1);
    });

    // 6. Two miniature vehicles crossing continuously in opposite lanes
    if (carGroupRef.current) {
      carGroupRef.current.visible = f.vehicleOpacity > 0.01;
      carGroupRef.current.position.set(f.vehicleX, CIVIL_LAYOUT.deckTopY, 0.12);
    }
    const wheelAngle = rollingWheelAngle(f.vehicleX, 0.02);
    for (let i = 0; i < 4; i++) {
      const wMesh = wheelRefs.current[i];
      if (wMesh) wMesh.rotation.z = wheelAngle;
    }
    if (car2GroupRef.current) {
      car2GroupRef.current.visible = f.vehicle2Opacity > 0.01;
      car2GroupRef.current.position.set(f.vehicle2X, CIVIL_LAYOUT.deckTopY, -0.12);
    }
    const wheel2Angle = rollingWheelAngle(f.vehicle2X, 0.02);
    for (let i = 0; i < 4; i++) {
      const w2Mesh = wheel2Refs.current[i];
      if (w2Mesh) w2Mesh.rotation.z = wheel2Angle;
    }
    m.carBody.opacity = Math.max(f.vehicleOpacity, f.vehicle2Opacity);
    m.carGlass.opacity = Math.max(f.vehicleOpacity, f.vehicle2Opacity);

    // 7. Restrained conceptual orange load-path sequence
    m.loadDeck.opacity = f.loadDeck * 0.72;
    m.loadCable.opacity = f.loadCable * 0.72;
    m.loadPylon.opacity = f.loadPylon * 0.72;
    m.loadFoundation.opacity = f.loadFoundation * 0.78;

    const nowMs = state.clock.elapsedTime * 1000;
    if (onClockTick && (nowMs - lastUiSyncRef.current >= 50 || !isPlaying)) {
      lastUiSyncRef.current = nowMs;
      onClockTick(timeSec);
      controller.syncStageFromClock();
    }
  });

  const { pylonXs, legZs, floorY, terrainWidth, terrainDepth, deckBottomY, deckWidth } =
    CIVIL_LAYOUT;

  return (
    <group name="CivilEngineeringRoot">
      <StudioEnvironment profile={profile} floorY={floorY} />
      <StudioLighting profile={profile} floorY={floorY} />
      <IllustrationCameraRig poseRef={cameraPoseRef} />

      {/* === LAYERED SLOPED ARCHITECTURAL TERRAIN & ANIMATED RIVER CHANNEL === */}
      <group name="TerrainModel">
        {/* Continuous bottom bedrock slab */}
        <mesh material={materials.bedrock} position={[0, -0.25, 0]} receiveShadow>
          <boxGeometry args={[terrainWidth, 0.14, terrainDepth]} />
        </mesh>
        {/* Subtle riverbed gravel floor */}
        <mesh material={materials.soilMid} position={[0, -0.145, 0]} receiveShadow>
          <boxGeometry args={[2.16, 0.07, terrainDepth]} />
        </mesh>

        {/* Sloped soil & grass embankments (left + right natural cross-sections) */}
        <mesh geometry={terrainGeoms.soilL} material={materials.soilMid} receiveShadow castShadow={profile.enableShadows} />
        <mesh geometry={terrainGeoms.soilR} material={materials.soilMid} receiveShadow castShadow={profile.enableShadows} />
        <mesh geometry={terrainGeoms.grassL} material={materials.terrainTop} receiveShadow castShadow={profile.enableShadows} />
        <mesh geometry={terrainGeoms.grassR} material={materials.terrainTop} receiveShadow castShadow={profile.enableShadows} />

        {/* Architectural bank retaining wall strips framing the bridge approaches */}
        {[-1.42, 1.42].map((wx) => (
          <mesh key={`rw-${wx}`} material={materials.concreteDark} position={[wx, 0.11, 0]} receiveShadow>
            <boxGeometry args={[0.08, 0.16, 0.84]} />
          </mesh>
        ))}

        {/* Dynamic flowing blue-green river surface shader (1 draw call) */}
        <mesh position={[0, -0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} material={waterMat}>
          <planeGeometry args={[2.32, terrainDepth - 0.02, 1, 1]} />
        </mesh>

        {/* Instanced architectural scale trees & riverbank stones */}
        <instancedMesh ref={treeTrunkRef} args={[undefined, undefined, TREE_SPOTS.length]} material={materials.soilMid} castShadow={profile.enableShadows}>
          <cylinderGeometry args={[0.015, 0.024, 0.16, 7]} />
        </instancedMesh>
        <instancedMesh ref={treeCrownRef} args={[undefined, undefined, TREE_SPOTS.length]} material={materials.terrainTop} castShadow={profile.enableShadows}>
          <dodecahedronGeometry args={[0.115, 0]} />
        </instancedMesh>
        <instancedMesh ref={rockMeshRef} args={[undefined, undefined, ROCK_SPOTS.length]} material={materials.concreteDark} receiveShadow>
          <dodecahedronGeometry args={[1, 0]} />
        </instancedMesh>
      </group>

      {/* === EXPOSED FOUNDATION SYSTEM === */}
      <group ref={pilesGroupRef} name="FoundationPilesGroup">
        <instancedMesh
          ref={pileMeshRef}
          args={[undefined, undefined, 16]}
          material={materials.concreteDark}
          castShadow={profile.enableShadows}
        >
          <cylinderGeometry args={[0.046, 0.046, 0.36, 12]} />
        </instancedMesh>
        {/* Steel reinforcement collar rings around pile heads */}
        <instancedMesh
          ref={collarMeshRef}
          args={[undefined, undefined, 16]}
          material={materials.steelGirder}
        >
          <cylinderGeometry args={[0.056, 0.056, 0.028, 12]} />
        </instancedMesh>
      </group>

      <group ref={capsGroupRef} name="PileCapsGroup">
        {pylonXs.map((px) => (
          <group key={`cap-${px}`} position={[px, 0, 0]}>
            <mesh
              geometry={pileCapGeom}
              material={materials.concreteDark}
              position={[0, -0.01, 0]}
              castShadow={profile.enableShadows}
              receiveShadow
            />
            {/* Elastomeric pier-seat plinth strip */}
            <mesh material={materials.concrete} position={[0, 0.068, 0]}>
              <boxGeometry args={[0.42, 0.024, 0.78]} />
            </mesh>
            {/* Conceptual load-path highlight strip on pile cap front */}
            <mesh material={materials.loadFoundation} position={[0, 0.062, 0.474]}>
              <boxGeometry args={[0.56, 0.026, 0.012]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* === SUPERSTRUCTURE === */}
      <group ref={superstructureRef} name="BridgeSuperstructure">
        {/* Approach Abutments + wing walls */}
        <group ref={abutmentsRef} name="EndAbutments">
          {[-2.04, 2.04].map((ax) => (
            <group key={`abut-${ax}`} position={[ax, 0.27, 0]}>
              <mesh
                material={materials.concrete}
                castShadow={profile.enableShadows}
                receiveShadow
              >
                <boxGeometry args={[0.28, 0.18, 0.74]} />
              </mesh>
              <mesh material={materials.steelGirder} position={[ax < 0 ? 0.145 : -0.145, 0.08, 0]}>
                <boxGeometry args={[0.02, 0.028, 0.66]} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Twin Reinforced-Concrete H-Pylons + bridge bearing pads */}
        <group ref={pylonLowerRef} name="PylonLowerShafts">
          {pylonXs.map((px) => (
            <group key={`plg-${px}`}>
              {legZs.map((lz) => (
                <group key={`pl-${px}-${lz}`}>
                  <mesh
                    material={materials.concrete}
                    position={[px, 0.48, lz]}
                    castShadow={profile.enableShadows}
                    receiveShadow
                  >
                    <boxGeometry args={[0.135, 0.84, 0.115]} />
                  </mesh>
                  {/* Structural steel deck bearing pedestal */}
                  <mesh material={materials.steelGirder} position={[px, 0.34, lz * 0.65]}>
                    <boxGeometry args={[0.14, 0.044, 0.09]} />
                  </mesh>
                </group>
              ))}
            </group>
          ))}
        </group>

        <group ref={pylonUpperRef} name="PylonUpperShafts">
          {pylonXs.map((px) =>
            legZs.map((lz) => (
              <group key={`pu-${px}-${lz}`}>
                <mesh
                  material={materials.concrete}
                  position={[px, 1.26, lz]}
                  castShadow={profile.enableShadows}
                  receiveShadow
                >
                  <boxGeometry args={[0.105, 0.72, 0.095]} />
                </mesh>
                {/* Cable anchorage saddle plates */}
                {[1.11, 1.24, 1.37, 1.5].map((ay) => (
                  <mesh key={ay} material={materials.steelGirder} position={[px, ay, lz]}>
                    <boxGeometry args={[0.125, 0.024, 0.11]} />
                  </mesh>
                ))}
                {/* Vertical orange conceptual load-path highlight edge */}
                <mesh material={materials.loadPylon} position={[px, 0.84, lz + (lz > 0 ? 0.052 : -0.052)]}>
                  <boxGeometry args={[0.028, 1.48, 0.012]} />
                </mesh>
              </group>
            )),
          )}
        </group>

        <group ref={crossbeamRef} name="PylonCrossbeams">
          {pylonXs.map((px) => (
            <group key={`cb-${px}`} position={[px, 0, 0]}>
              <mesh material={materials.concrete} position={[0, 0.31, 0]}>
                <boxGeometry args={[0.12, 0.09, 0.64]} />
              </mesh>
              <mesh material={materials.concrete} position={[0, 1.18, 0]}>
                <boxGeometry args={[0.1, 0.08, 0.64]} />
              </mesh>
              <mesh material={materials.concreteDark} position={[0, 1.58, 0]}>
                <boxGeometry args={[0.13, 0.08, 0.7]} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Seven Modular Bridge Deck Segments */}
        <group name="ModularDeckSegments">
          {CIVIL_DECK_SEGMENTS.map((seg, idx) => (
            <group
              key={seg.id}
              ref={(el) => {
                deckRefs.current[idx] = el;
              }}
            >
              <group position={[seg.centerX, deckBottomY, 0]}>
                <mesh
                  material={materials.concrete}
                  position={[0, 0.04, 0]}
                  castShadow={profile.enableShadows}
                  receiveShadow
                >
                  <boxGeometry args={[seg.length, 0.08, deckWidth]} />
                </mesh>
                <mesh material={materials.asphalt} position={[0, 0.082, 0]} receiveShadow>
                  <boxGeometry args={[seg.length - 0.004, 0.01, deckWidth - 0.08]} />
                </mesh>
                {[-0.2, 0.2].map((gz) => (
                  <mesh key={gz} material={materials.steelGirder} position={[0, -0.024, gz]}>
                    <boxGeometry args={[seg.length - 0.006, 0.048, 0.06]} />
                  </mesh>
                ))}
                {[-0.305, 0.305].map((bz) => (
                  <mesh key={bz} material={materials.concreteDark} position={[0, 0.11, bz]}>
                    <boxGeometry args={[seg.length - 0.004, 0.06, 0.032]} />
                  </mesh>
                ))}
                <mesh material={materials.markingIvory} position={[0, 0.088, 0]}>
                  <boxGeometry args={[seg.length * 0.52, 0.003, 0.018]} />
                </mesh>
                {/* Expansion joint seam markers on deck ends */}
                <mesh material={materials.steelGirder} position={[seg.length * 0.5, 0.086, 0]}>
                  <boxGeometry args={[0.012, 0.006, deckWidth - 0.08]} />
                </mesh>
                <mesh material={materials.loadDeck} position={[0, 0.038, 0.324]}>
                  <boxGeometry args={[seg.length, 0.022, 0.01]} />
                </mesh>
              </group>
            </group>
          ))}
        </group>

        {/* 4 Subtle Miniature Street Lights on Approach Deck */}
        {[-1.78, -0.5, 0.5, 1.78].map((lx, i) => (
          <group key={`lamp-${i}`} position={[lx, CIVIL_LAYOUT.deckTopY + 0.05, -0.29]}>
            <mesh material={materials.steelGirder} position={[0, 0.12, 0]}>
              <cylinderGeometry args={[0.007, 0.009, 0.24, 6]} />
            </mesh>
            <mesh material={materials.markingIvory} position={[0, 0.245, 0.03]}>
              <boxGeometry args={[0.022, 0.014, 0.05]} />
            </mesh>
          </group>
        ))}

        {/* 32 Anchor-Accurate Tension Stay Cables */}
        <group name="StayCables">
          {cableSpecs.map((spec, idx) => (
            <group key={spec.id} position={spec.start} quaternion={spec.quat}>
              <group
                ref={(el) => {
                  cableScaleRefs.current[idx] = el;
                }}
                scale={[1, 0.001, 1]}
              >
                <mesh material={materials.cableSteel} position={[0, 0.5, 0]}>
                  <cylinderGeometry args={[0.0085, 0.0085, 1, 6]} />
                </mesh>
                <mesh material={materials.loadCable} position={[0, 0.5, 0]}>
                  <cylinderGeometry args={[0.013, 0.013, 1, 6]} />
                </mesh>
              </group>
            </group>
          ))}
        </group>

        {/* Miniature Architectural Scale Vehicle with 4 Rotating Wheels */}
        <group ref={carGroupRef} name="ScaleVehicle" visible={false}>
          <mesh
            geometry={carBodyGeom}
            material={materials.carBody}
            position={[0, 0.044, 0]}
            castShadow={profile.enableShadows}
          />
          <mesh
            geometry={carCabinGeom}
            material={materials.carGlass}
            position={[-0.01, 0.082, 0]}
          />
          {[
            [-0.072, 0.02, 0.056],
            [0.072, 0.02, 0.056],
            [-0.072, 0.02, -0.056],
            [0.072, 0.02, -0.056],
          ].map(([wx, wy, wz], idx) => (
            <mesh
              key={`wh-${idx}`}
              ref={(el) => {
                wheelRefs.current[idx] = el;
              }}
              material={materials.asphalt}
              position={[wx, wy, wz]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <cylinderGeometry args={[0.02, 0.02, 0.016, 10]} />
            </mesh>
          ))}
        </group>
        {/* Miniature Architectural Scale Vehicle #2 (opposite lane, staggered loop) */}
        <group ref={car2GroupRef} name="ScaleVehicle2" rotation={[0, Math.PI, 0]} visible={false}>
          <mesh
            geometry={carBodyGeom}
            material={materials.concrete}
            position={[0, 0.044, 0]}
            castShadow={profile.enableShadows}
          />
          <mesh
            geometry={carCabinGeom}
            material={materials.carGlass}
            position={[-0.01, 0.082, 0]}
          />
          {[
            [-0.072, 0.02, 0.056],
            [0.072, 0.02, 0.056],
            [-0.072, 0.02, -0.056],
            [0.072, 0.02, -0.056],
          ].map(([wx, wy, wz], idx) => (
            <mesh
              key={`wh2-${idx}`}
              ref={(el) => {
                wheel2Refs.current[idx] = el;
              }}
              material={materials.asphalt}
              position={[wx, wy, wz]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <cylinderGeometry args={[0.02, 0.02, 0.016, 10]} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
}
