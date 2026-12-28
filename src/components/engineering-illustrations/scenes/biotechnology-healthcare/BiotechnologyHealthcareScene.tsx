import { useEffect, useMemo, useRef } from 'react';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { IllustrationCameraRig } from '../../camera/IllustrationCameraRig';
import type { IllustrationQualityProfile } from '../../config/qualityConfig';
import type { IllustrationController } from '../../controller/illustrationController';
import { StudioEnvironment } from '../../shared/StudioEnvironment';
import { StudioLighting } from '../../shared/StudioLighting';
import type { IllustrationCameraPose } from '../../types/illustration.types';
import { BIOTECH_CAMERA_RIG, BIOTECH_LAYOUT } from './biotechConfig';
import { createBiotechMaterials } from './biotechMaterials';
import { evaluateBiotechTimeline } from './biotechTimeline';

export interface BiotechnologyHealthcareSceneProps {
  profile: IllustrationQualityProfile;
  controller: IllustrationController;
  isPlaying: boolean;
  onSceneReady: () => void;
  onClockTick?: (timeSec: number) => void;
}

/**
 * Isolated IA-06 Biotechnology & Healthcare illustration using three clean
 * normalized observational-scale groups inside one shared WebGL canvas:
 *   1. LaboratoryScale — Compound optical microscope + sample slide + condenser
 *   2. CellularScale   — Cutaway eukaryotic cell + mitochondria + X-chromosomes
 *   3. MolecularScale  — Right-handed B-DNA double helix (20 A-T/G-C base pairs)
 */
export function BiotechnologyHealthcareScene({
  profile,
  controller,
  isPlaying,
  onSceneReady,
  onClockTick,
}: BiotechnologyHealthcareSceneProps) {
  const { size, invalidate } = useThree();
  const isDesktopAspect =
    size.width / Math.max(1, size.height) >= BIOTECH_CAMERA_RIG.minAspectForDesktop;

  const materials = useMemo(() => createBiotechMaterials(), []);
  const materialsRef = useRef(materials);

  // Build compound geometries & parametric B-form DNA backbones + complementary base pairs once
  const assets = useMemo(() => {
    const { dna } = BIOTECH_LAYOUT;
    const baseGeom = new RoundedBoxGeometry(0.88, 0.14, 1.12, 3, 0.03);
    const stageGeom = new RoundedBoxGeometry(0.62, 0.04, 0.58, 2, 0.01);

    const ptsA: THREE.Vector3[] = [];
    const ptsB: THREE.Vector3[] = [];
    const samples = 64;
    for (let i = 0; i <= samples; i++) {
      const f = i / samples;
      const y = (f - 0.5) * dna.height;
      const ang = f * Math.PI * 2 * dna.turns;
      ptsA.push(new THREE.Vector3(Math.cos(ang) * dna.radius, y, Math.sin(ang) * dna.radius));
      ptsB.push(new THREE.Vector3(Math.cos(ang + Math.PI) * dna.radius, y, Math.sin(ang + Math.PI) * dna.radius));
    }

    const strandAGeom = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsA), 64, 0.038, 10, false);
    const strandBGeom = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsB), 64, 0.038, 10, false);

    // Precompute 20 strictly complementary half-rungs (A-T / G-C)
    const pairs = dna.sequence.map((pair, i) => {
      const f = (i + 0.5) / dna.basePairCount;
      const y = (f - 0.5) * dna.height;
      const ang = f * Math.PI * 2 * dna.turns;
      return {
        index: i,
        y,
        ang,
        leftBase: pair[0] as 'A' | 'T' | 'G' | 'C',
        rightBase: pair[1] as 'A' | 'T' | 'G' | 'C',
      };
    });

    const halfRungGeom = new THREE.CylinderGeometry(0.018, 0.018, dna.radius * 0.94, 8);
    halfRungGeom.rotateZ(Math.PI / 2);

    const chromArmGeom = new THREE.CapsuleGeometry(0.032, 0.22, 6, 12);

    return { baseGeom, stageGeom, strandAGeom, strandBGeom, pairs, halfRungGeom, chromArmGeom };
  }, []);

  useEffect(() => {
    materialsRef.current = materials;
    return () => {
      materials.dispose();
      assets.baseGeom.dispose();
      assets.stageGeom.dispose();
      assets.strandAGeom.dispose();
      assets.strandBGeom.dispose();
      assets.halfRungGeom.dispose();
      assets.chromArmGeom.dispose();
    };
  }, [materials, assets]);

  const labGroupRef = useRef<THREE.Group>(null);
  const stageGroupRef = useRef<THREE.Group>(null);
  const slideGroupRef = useRef<THREE.Group>(null);
  const turretGroupRef = useRef<THREE.Group>(null);
  const cellGroupRef = useRef<THREE.Group>(null);
  const dnaGroupRef = useRef<THREE.Group>(null);
  const scanRingRef = useRef<THREE.Mesh>(null);
  const irisRef = useRef<THREE.Mesh>(null);

  const initialFrame = useMemo(
    () => evaluateBiotechTimeline(controller.clock.getTime(), isDesktopAspect),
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

    const aspectDesktop =
      size.width / Math.max(1, size.height) >= BIOTECH_CAMERA_RIG.minAspectForDesktop;
    const f = evaluateBiotechTimeline(timeSec, aspectDesktop);
    cameraPoseRef.current = f.camera;
    const m = materialsRef.current;

    // 1. Laboratory Microscope Scale
    if (labGroupRef.current) labGroupRef.current.visible = f.labOpacity > 0.008;
    m.labWhite.opacity = f.labOpacity;
    m.labGraphite.opacity = f.labOpacity;
    m.labAluminum.opacity = f.labOpacity;
    m.labGlass.opacity = f.labOpacity * 0.48;
    m.specimenStain.opacity = f.labOpacity * 0.88;
    m.stageLight.opacity = f.labOpacity;
    m.stageLight.emissiveIntensity = f.condenserGlow;

    if (slideGroupRef.current) slideGroupRef.current.position.z = f.slideZ;
    if (stageGroupRef.current) stageGroupRef.current.position.y = BIOTECH_LAYOUT.microscope.stageY + f.stageLiftY;
    if (turretGroupRef.current) turretGroupRef.current.rotation.y = f.turretYaw;

    // 2. Cellular Scale
    if (cellGroupRef.current) {
      cellGroupRef.current.visible = f.cellOpacity > 0.008;
      cellGroupRef.current.rotation.y = f.cellRotY;
      cellGroupRef.current.scale.setScalar(f.cellBreath);
    }
    m.membrane.opacity = f.cellOpacity * 0.44;
    m.cytoplasm.opacity = f.cellOpacity * 0.34;
    m.nucleus.opacity = f.cellOpacity * 0.42;
    m.mitochondria.opacity = f.cellOpacity * 0.94;
    m.chromosome.opacity = f.cellOpacity * 0.96;

    // 3. Molecular DNA Scale
    if (dnaGroupRef.current) {
      dnaGroupRef.current.visible = f.dnaOpacity > 0.008;
      dnaGroupRef.current.rotation.y = f.dnaRotY;
    }
    m.backboneA.opacity = f.dnaOpacity;
    m.backboneB.opacity = f.dnaOpacity;
    m.baseA.opacity = f.dnaOpacity;
    m.baseT.opacity = f.dnaOpacity;
    m.baseG.opacity = f.dnaOpacity;
    m.baseC.opacity = f.dnaOpacity;

    // 4. Analysis Scanner Ring
    if (scanRingRef.current) {
      scanRingRef.current.visible = f.scanRingOpacity > 0.01;
      scanRingRef.current.position.y = f.scanRingY;
    }
    m.scanRing.opacity = f.scanRingOpacity;

    // 5. Optical Iris Scale Transition Ring
    if (irisRef.current) {
      irisRef.current.visible = f.irisOpacity > 0.01;
      irisRef.current.scale.setScalar(f.irisScale);
    }
    m.irisRing.opacity = f.irisOpacity;

    const nowMs = state.clock.elapsedTime * 1000;
    if (onClockTick && (nowMs - lastUiSyncRef.current >= 50 || !isPlaying)) {
      lastUiSyncRef.current = nowMs;
      onClockTick(timeSec);
      controller.syncStageFromClock();
    }
  });

  const getBaseMat = (b: 'A' | 'T' | 'G' | 'C') => {
    if (b === 'A') return materials.baseA;
    if (b === 'T') return materials.baseT;
    if (b === 'G') return materials.baseG;
    return materials.baseC;
  };

  return (
    <group name="BiotechnologyHealthcareRoot">
      <StudioEnvironment profile={profile} floorY={BIOTECH_LAYOUT.floorY} />
      <StudioLighting profile={profile} floorY={BIOTECH_LAYOUT.floorY} />
      <IllustrationCameraRig poseRef={cameraPoseRef} />

      {/* === 01. LABORATORY SCALE — COMPOUND OPTICAL MICROSCOPE === */}
      <group ref={labGroupRef} name="LaboratoryScale">
        {/* Stable weighted base resting flush at floorY = -0.10 */}
        <mesh
          geometry={assets.baseGeom}
          material={materials.labWhite}
          position={[0, BIOTECH_LAYOUT.floorY + 0.07, 0.04]}
          castShadow={profile.enableShadows}
          receiveShadow
        />
        {/* Recessed condenser illuminator ring beneath stage */}
        <mesh
          material={materials.labGraphite}
          position={[0, BIOTECH_LAYOUT.floorY + 0.16, 0]}
        >
          <cylinderGeometry args={[0.14, 0.16, 0.05, 24]} />
        </mesh>
        <mesh
          material={materials.stageLight}
          position={[0, BIOTECH_LAYOUT.floorY + 0.188, 0]}
        >
          <cylinderGeometry args={[0.095, 0.095, 0.012, 24]} />
        </mesh>

        {/* Structural curved C-arm column */}
        <mesh
          material={materials.labWhite}
          position={[0, 0.62, -0.38]}
          castShadow={profile.enableShadows}
          receiveShadow
        >
          <boxGeometry args={[0.24, 1.24, 0.24]} />
        </mesh>
        {/* Upper cantilevered optical head arm */}
        <mesh
          material={materials.labWhite}
          position={[0, 1.24, -0.12]}
          castShadow={profile.enableShadows}
        >
          <boxGeometry args={[0.28, 0.22, 0.72]} />
        </mesh>
        {/* Angled binocular eyepiece barrel */}
        <group position={[0, 1.44, 0.08]} rotation={[-0.58, 0, 0]}>
          <mesh material={materials.labWhite} position={[0, 0.06, 0]}>
            <cylinderGeometry args={[0.095, 0.11, 0.16, 20]} />
          </mesh>
          <mesh material={materials.labGraphite} position={[-0.065, 0.24, 0]}>
            <cylinderGeometry args={[0.036, 0.04, 0.26, 16]} />
          </mesh>
          <mesh material={materials.labGraphite} position={[0.065, 0.24, 0]}>
            <cylinderGeometry args={[0.036, 0.04, 0.26, 16]} />
          </mesh>
          <mesh material={materials.labAluminum} position={[-0.065, 0.37, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.025, 16]} />
          </mesh>
          <mesh material={materials.labAluminum} position={[0.065, 0.37, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 0.025, 16]} />
          </mesh>
        </group>

        {/* Coarse & Fine Focus Knobs (bilateral precision aluminum/graphite) */}
        {[-1, 1].map((side) => (
          <group key={`knob-${side}`} position={[side * 0.145, 0.36, -0.34]}>
            <mesh material={materials.labGraphite} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.075, 0.075, 0.06, 18]} />
            </mesh>
            <mesh
              material={materials.labAluminum}
              position={[side * 0.042, 0, 0]}
              rotation={[0, 0, Math.PI / 2]}
            >
              <cylinderGeometry args={[0.042, 0.042, 0.04, 16]} />
            </mesh>
          </group>
        ))}

        {/* Rotating 3-Objective Turret Nosepiece */}
        <group ref={turretGroupRef} name="ObjectiveTurret" position={[0, 1.08, 0.0]}>
          <mesh material={materials.labGraphite}>
            <cylinderGeometry args={[0.145, 0.16, 0.07, 24]} />
          </mesh>
          {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang, i) => (
            <group
              key={`obj-${i}`}
              position={[Math.sin(ang) * 0.088, -0.14 - i * 0.02, Math.cos(ang) * 0.088]}
            >
              <mesh material={materials.labAluminum}>
                <cylinderGeometry args={[0.032, 0.024, 0.22 + i * 0.04, 14]} />
              </mesh>
              <mesh material={materials.labGraphite} position={[0, -0.09, 0]}>
                <cylinderGeometry args={[0.028, 0.02, 0.04, 14]} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Mechanical Sample Stage + Slide + Biological Specimen */}
        <group ref={stageGroupRef} position={[0, BIOTECH_LAYOUT.microscope.stageY, 0]}>
          <mesh
            geometry={assets.stageGeom}
            material={materials.labGraphite}
            castShadow={profile.enableShadows}
            receiveShadow
          />
          <mesh material={materials.stageLight} position={[0, 0.022, 0]}>
            <cylinderGeometry args={[0.068, 0.068, 0.005, 20]} />
          </mesh>
          {/* Side stage clip rails */}
          <mesh material={materials.labAluminum} position={[-0.22, 0.034, -0.04]}>
            <boxGeometry args={[0.03, 0.012, 0.34]} />
          </mesh>
          <mesh material={materials.labAluminum} position={[0.22, 0.034, -0.04]}>
            <boxGeometry args={[0.03, 0.012, 0.34]} />
          </mesh>
          {/* Moving Glass Microscope Slide */}
          <group ref={slideGroupRef} position={[0, 0.032, BIOTECH_LAYOUT.microscope.slideRestZ]}>
            <mesh material={materials.labGlass}>
              <boxGeometry args={[0.42, 0.016, 0.16]} />
            </mesh>
            <mesh material={materials.specimenStain} position={[0, 0.011, 0]}>
              <cylinderGeometry args={[0.052, 0.052, 0.008, 18]} />
            </mesh>
          </group>
        </group>
      </group>

      {/* === 02. CELLULAR SCALE — CUTAWAY EUKARYOTIC CELL === */}
      <group
        ref={cellGroupRef}
        name="CellularScale"
        position={[0, BIOTECH_LAYOUT.focalCenterY, 0]}
        visible={false}
      >
        {/* Cutaway translucent outer cell membrane (front-right hemisphere opened) */}
        <mesh material={materials.membrane}>
          <sphereGeometry
            args={[BIOTECH_LAYOUT.cell.membraneRadius, 32, 24, Math.PI * 0.42, Math.PI * 1.48]}
          />
        </mesh>
        {/* Subtle inner cytoplasm core */}
        <mesh material={materials.cytoplasm}>
          <sphereGeometry args={[BIOTECH_LAYOUT.cell.membraneRadius * 0.94, 24, 18]} />
        </mesh>
        {/* Nucleus envelope + inner nucleolus */}
        <mesh material={materials.nucleus}>
          <sphereGeometry args={[BIOTECH_LAYOUT.cell.nucleusRadius, 24, 20]} />
        </mesh>
        <mesh material={materials.chromosome} position={[0.04, 0.05, -0.02]}>
          <sphereGeometry args={[0.095, 16, 14]} />
        </mesh>
        {/* Golgi apparatus stacked cisternae arcs */}
        <group name="GolgiApparatus" position={[0.42, -0.08, -0.22]} rotation={[0.25, -0.45, 0.4]}>
          {[0, 1, 2, 3].map((gi) => (
            <mesh key={`gl-${gi}`} material={materials.mitochondria} position={[0, gi * 0.042, 0]}>
              <torusGeometry args={[0.11 + gi * 0.015, 0.016, 6, 16, Math.PI * 1.1]} />
            </mesh>
          ))}
        </group>
        {/* Endoplasmic reticulum curved membrane ribbon around nucleus */}
        <group name="EndoplasmicReticulum" position={[0, 0, 0]}>
          <mesh material={materials.backboneA} rotation={[Math.PI / 2.2, 0.3, 0]}>
            <torusGeometry args={[BIOTECH_LAYOUT.cell.nucleusRadius + 0.09, 0.018, 6, 22, Math.PI * 1.3]} />
          </mesh>
          <mesh material={materials.backboneB} rotation={[Math.PI / 1.7, -0.4, 0.6]}>
            <torusGeometry args={[BIOTECH_LAYOUT.cell.nucleusRadius + 0.14, 0.016, 6, 22, Math.PI * 1.15]} />
          </mesh>
        </group>
        {/* 4 organized bean-shaped Mitochondria organelles */}
        {[
          [-0.5, 0.24, 0.18, 0.4],
          [0.48, -0.22, 0.26, -0.6],
          [-0.38, -0.34, -0.26, 0.9],
          [0.42, 0.36, -0.18, -0.35],
        ].map(([x, y, z, rz], i) => (
          <mesh
            key={`mito-${i}`}
            material={materials.mitochondria}
            position={[x, y, z]}
            rotation={[0.2, 0.3 * i, rz]}
          >
            <capsuleGeometry args={[0.072, 0.16, 6, 14]} />
          </mesh>
        ))}
        {/* Paired X-shaped Chromosomes inside nucleus */}
        {[-0.08, 0.08].map((ox, i) => (
          <group key={`chr-${i}`} position={[ox, 0.0, i === 0 ? 0.06 : -0.06]} rotation={[0, i * 0.5, 0.2]}>
            <mesh geometry={assets.chromArmGeom} material={materials.chromosome} rotation={[0, 0, 0.42]} />
            <mesh geometry={assets.chromArmGeom} material={materials.chromosome} rotation={[0, 0, -0.42]} />
          </group>
        ))}
      </group>

      {/* === 03. MOLECULAR SCALE — RIGHT-HANDED B-DNA DOUBLE HELIX === */}
      <group
        ref={dnaGroupRef}
        name="MolecularScale"
        position={[0, BIOTECH_LAYOUT.focalCenterY, 0]}
        visible={false}
      >
        <mesh geometry={assets.strandAGeom} material={materials.backboneA} />
        <mesh geometry={assets.strandBGeom} material={materials.backboneB} />
        {assets.pairs.map((p) => (
          <group key={`bp-${p.index}`} position={[0, p.y, 0]} rotation={[0, -p.ang, 0]}>
            <mesh
              geometry={assets.halfRungGeom}
              material={getBaseMat(p.leftBase)}
              position={[BIOTECH_LAYOUT.dna.radius * 0.48, 0, 0]}
            />
            <mesh
              geometry={assets.halfRungGeom}
              material={getBaseMat(p.rightBase)}
              position={[-BIOTECH_LAYOUT.dna.radius * 0.48, 0, 0]}
            />
          </group>
        ))}
      </group>

      {/* Restrained Orange Molecular Analysis Scanning Ring */}
      <mesh
        ref={scanRingRef}
        material={materials.scanRing}
        position={[0, BIOTECH_LAYOUT.focalCenterY, 0]}
        rotation={[Math.PI / 2, 0, 0]}
        visible={false}
      >
        <torusGeometry args={[BIOTECH_LAYOUT.dna.radius + 0.16, 0.012, 8, 48]} />
      </mesh>

      {/* Subtle Optical Iris Ring anchoring scale transitions smoothly */}
      <mesh
        ref={irisRef}
        material={materials.irisRing}
        position={[0, BIOTECH_LAYOUT.focalCenterY, 0.1]}
        visible={false}
      >
        <torusGeometry args={[0.92, 0.01, 8, 48]} />
      </mesh>
    </group>
  );
}
