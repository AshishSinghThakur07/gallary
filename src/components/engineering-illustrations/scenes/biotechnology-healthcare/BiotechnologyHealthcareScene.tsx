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

const VIAL_COLORS = ['#2FA89B', '#FF8500', '#C93632', '#4D8BD6'] as const;

/**
 * Completely redesigned IA-06 Biotechnology & Healthcare — Unified Bio-Genomics Lab.
 * All stations stay permanently visible on a sleek circular optical bench:
 *   Left   : Compound optical microscope with illuminated beam cone
 *   Center : 22-pair B-DNA double helix with dual sweeping laser scan rings
 *   Right  : Glass bio-reactor cylinder with rotating eukaryotic cell & mitochondria
 *   Front  : 4-vial reagent rack + live curved telemetry pulses linking all 3 stations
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
  const extraMats = useMemo(() => {
    const beam = new THREE.MeshBasicMaterial({
      color: '#63D2C6',
      transparent: true,
      opacity: 0.2,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const pulse = new THREE.MeshBasicMaterial({
      color: '#FF8500',
      transparent: true,
      opacity: 0.95,
    });
    const conduit = new THREE.MeshStandardMaterial({
      color: '#2A3E52',
      roughness: 0.4,
      metalness: 0.65,
    });
    const vials = VIAL_COLORS.map(
      (hex) =>
        new THREE.MeshStandardMaterial({
          color: hex,
          emissive: new THREE.Color(hex),
          emissiveIntensity: 0.35,
          roughness: 0.25,
          metalness: 0.12,
        }),
    );
    const benchTop = new THREE.MeshStandardMaterial({
      color: '#18263C',
      roughness: 0.45,
      metalness: 0.35,
    });
    const benchTrim = new THREE.MeshStandardMaterial({
      color: '#63D2C6',
      emissive: new THREE.Color('#2FA89B'),
      emissiveIntensity: 0.4,
      roughness: 0.3,
      metalness: 0.5,
    });
    return {
      beam,
      pulse,
      conduit,
      vials,
      benchTop,
      benchTrim,
      dispose: () => {
        beam.dispose();
        pulse.dispose();
        conduit.dispose();
        vials.forEach((m) => m.dispose());
        benchTop.dispose();
        benchTrim.dispose();
      },
    };
  }, []);

  const assets = useMemo(() => {
    const { dna } = BIOTECH_LAYOUT;
    const baseGeom = new RoundedBoxGeometry(0.76, 0.12, 0.92, 3, 0.028);
    const stageGeom = new RoundedBoxGeometry(0.54, 0.036, 0.5, 2, 0.01);

    const ptsA: THREE.Vector3[] = [];
    const ptsB: THREE.Vector3[] = [];
    const samples = 72;
    for (let i = 0; i <= samples; i++) {
      const f = i / samples;
      const y = (f - 0.5) * dna.height;
      const ang = f * Math.PI * 2 * dna.turns;
      ptsA.push(new THREE.Vector3(Math.cos(ang) * dna.radius, y, Math.sin(ang) * dna.radius));
      ptsB.push(new THREE.Vector3(Math.cos(ang + Math.PI) * dna.radius, y, Math.sin(ang + Math.PI) * dna.radius));
    }

    const strandAGeom = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsA), 72, 0.032, 10, false);
    const strandBGeom = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ptsB), 72, 0.032, 10, false);

    const pairs = dna.sequence.map((pair, i) => {
      const f = (i + 0.5) / dna.basePairCount;
      return {
        index: i,
        f,
        y: (f - 0.5) * dna.height,
        ang: f * Math.PI * 2 * dna.turns,
        leftBase: pair[0] as 'A' | 'T' | 'G' | 'C',
        rightBase: pair[1] as 'A' | 'T' | 'G' | 'C',
      };
    });

    const halfRungGeom = new THREE.CylinderGeometry(0.016, 0.016, dna.radius * 0.94, 8);
    halfRungGeom.rotateZ(Math.PI / 2);

    const leftCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.92, 0.06, 0.14),
      new THREE.Vector3(-0.5, 0.06, 0.38),
      new THREE.Vector3(-0.18, 0.08, 0.14),
    ]);
    const rightCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.2, 0.08, 0.14),
      new THREE.Vector3(0.54, 0.06, 0.34),
      new THREE.Vector3(0.92, 0.06, 0.08),
    ]);
    const leftPipe = new THREE.TubeGeometry(leftCurve, 28, 0.014, 8, false);
    const rightPipe = new THREE.TubeGeometry(rightCurve, 28, 0.014, 8, false);

    return {
      baseGeom,
      stageGeom,
      strandAGeom,
      strandBGeom,
      pairs,
      halfRungGeom,
      leftCurve,
      rightCurve,
      leftPipe,
      rightPipe,
    };
  }, []);

  const materialsRef = useRef(materials);
  const extraMatsRef = useRef(extraMats);

  useEffect(() => {
    materialsRef.current = materials;
    extraMatsRef.current = extraMats;
    return () => {
      materials.dispose();
      extraMats.dispose();
      assets.baseGeom.dispose();
      assets.stageGeom.dispose();
      assets.strandAGeom.dispose();
      assets.strandBGeom.dispose();
      assets.halfRungGeom.dispose();
      assets.leftPipe.dispose();
      assets.rightPipe.dispose();
    };
  }, [materials, extraMats, assets]);

  const stationsRef = useRef<THREE.Group>(null);
  const stageGroupRef = useRef<THREE.Group>(null);
  const slideGroupRef = useRef<THREE.Group>(null);
  const turretGroupRef = useRef<THREE.Group>(null);
  const beamRef = useRef<THREE.Mesh>(null);
  const vesselRef = useRef<THREE.Group>(null);
  const cellRef = useRef<THREE.Group>(null);
  const dnaGroupRef = useRef<THREE.Group>(null);
  const pairRefs = useRef<Array<THREE.Group | null>>([]);
  const scanRing1Ref = useRef<THREE.Mesh>(null);
  const scanRing2Ref = useRef<THREE.Mesh>(null);
  const vialRefs = useRef<Array<THREE.Group | null>>([]);
  const pulseLRef = useRef<THREE.Mesh>(null);
  const pulseRRef = useRef<THREE.Mesh>(null);

  const initialFrame = useMemo(
    () => evaluateBiotechTimeline(controller.clock.getTime(), isDesktopAspect),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const cameraPoseRef = useRef<IllustrationCameraPose>(initialFrame.camera);
  const readyFiredRef = useRef(false);
  const lastUiSyncRef = useRef(0);
  const tmpVec = useMemo(() => new THREE.Vector3(), []);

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

    // Permanent full visibility on all laboratory materials
    const m = materialsRef.current;
    const xm = extraMatsRef.current;
    m.labWhite.opacity = 1;
    m.labGraphite.opacity = 1;
    m.labAluminum.opacity = 1;
    m.labGlass.opacity = 0.34;
    m.specimenStain.opacity = 0.94;
    m.stageLight.opacity = 1;
    m.stageLight.emissiveIntensity = 1.05;
    m.backboneA.opacity = Math.max(0.05, f.dnaBuild);
    m.backboneB.opacity = Math.max(0.05, f.dnaBuild);
    m.baseA.opacity = 1;
    m.baseT.opacity = 1;
    m.baseG.opacity = 1;
    m.baseC.opacity = 1;
    m.membrane.opacity = f.cellOpacity * 0.42;
    m.cytoplasm.opacity = f.cellOpacity * 0.28;
    m.nucleus.opacity = f.cellOpacity * 0.82;
    m.mitochondria.opacity = f.cellOpacity;
    m.chromosome.opacity = f.cellOpacity;
    m.scanRing.opacity = f.scanRingOpacity;

    if (stationsRef.current) stationsRef.current.position.y = f.labRiseY;
    if (slideGroupRef.current) slideGroupRef.current.position.z = f.scopeSlideZ;
    if (stageGroupRef.current) {
      stageGroupRef.current.position.y = BIOTECH_LAYOUT.microscope.stageY + f.stageLiftY;
    }
    if (turretGroupRef.current) turretGroupRef.current.rotation.y = f.turretYaw;
    if (beamRef.current) {
      xm.beam.opacity = f.beamOpacity;
      beamRef.current.visible = f.beamOpacity > 0.01;
    }

    if (vesselRef.current) {
      vesselRef.current.scale.set(1, f.chamberScaleY, 1);
    }
    if (cellRef.current) {
      cellRef.current.rotation.y = f.cellRotY;
      cellRef.current.rotation.x = Math.sin(f.cellRotY * 0.5) * 0.14;
      cellRef.current.scale.setScalar(f.cellBreath);
    }

    if (dnaGroupRef.current) {
      dnaGroupRef.current.rotation.y = f.dnaRotY;
      dnaGroupRef.current.scale.set(1, Math.max(0.08, f.dnaBuild), 1);
    }
    assets.pairs.forEach((p, idx) => {
      const grp = pairRefs.current[idx];
      if (!grp) return;
      grp.visible = f.dnaBuild >= p.f * 0.92;
    });

    if (scanRing1Ref.current) {
      scanRing1Ref.current.visible = f.scanRingOpacity > 0.02;
      scanRing1Ref.current.position.y = f.scanRingY;
    }
    if (scanRing2Ref.current) {
      scanRing2Ref.current.visible = f.scanRingOpacity > 0.02;
      scanRing2Ref.current.position.y = f.scanRing2Y;
    }

    vialRefs.current.forEach((v, idx) => {
      if (v) v.position.y = 0.08 + f.vialDrop[idx];
      xm.vials[idx].emissiveIntensity = 0.25 + f.vialGlow[idx] * 0.85;
    });

    if (pulseLRef.current) {
      pulseLRef.current.visible = f.pulseActive > 0.05;
      assets.leftCurve.getPointAt(f.pulseLeftU, tmpVec);
      pulseLRef.current.position.copy(tmpVec);
    }
    if (pulseRRef.current) {
      pulseRRef.current.visible = f.pulseActive > 0.05;
      assets.rightCurve.getPointAt(f.pulseRightU, tmpVec);
      pulseRRef.current.position.copy(tmpVec);
    }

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

      {/* === CIRCULAR BRUSHED-TITANIUM OPTICAL LAB PLINTH === */}
      <group name="LabPlinth">
        <mesh material={materials.labGraphite} position={[0, -0.07, 0]} receiveShadow>
          <cylinderGeometry args={[BIOTECH_LAYOUT.plinthRadius, BIOTECH_LAYOUT.plinthRadius + 0.08, 0.14, 48]} />
        </mesh>
        <mesh material={extraMats.benchTop} position={[0, 0.015, 0]} receiveShadow>
          <cylinderGeometry args={[BIOTECH_LAYOUT.plinthRadius - 0.08, BIOTECH_LAYOUT.plinthRadius - 0.06, 0.03, 48]} />
        </mesh>
        <mesh material={extraMats.benchTrim} position={[0, 0.032, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[BIOTECH_LAYOUT.plinthRadius - 0.14, BIOTECH_LAYOUT.plinthRadius - 0.11, 64]} />
        </mesh>
      </group>

      {/* === UNIFIED STATIONS === */}
      <group ref={stationsRef}>
        {/* 1. LEFT STATION — COMPOUND OPTICAL MICROSCOPE */}
        <group name="MicroscopeStation" position={BIOTECH_LAYOUT.microscope.pos} rotation={[0, 0.34, 0]}>
          <mesh
            geometry={assets.baseGeom}
            material={materials.labWhite}
            position={[0, 0.09, 0.02]}
            castShadow={profile.enableShadows}
            receiveShadow
          />
          <mesh material={materials.labGraphite} position={[0, 0.17, 0]}>
            <cylinderGeometry args={[0.13, 0.15, 0.04, 24]} />
          </mesh>
          <mesh material={materials.stageLight} position={[0, 0.195, 0]}>
            <cylinderGeometry args={[0.09, 0.09, 0.012, 24]} />
          </mesh>
          {/* Structural C-arm column + optical arm */}
          <mesh material={materials.labWhite} position={[0, 0.56, -0.3]} castShadow={profile.enableShadows}>
            <boxGeometry args={[0.2, 0.96, 0.2]} />
          </mesh>
          <mesh material={materials.labWhite} position={[0, 1.04, -0.08]} castShadow={profile.enableShadows}>
            <boxGeometry args={[0.24, 0.18, 0.62]} />
          </mesh>
          {/* Binocular Eyepiece Head */}
          <group position={[0, 1.2, 0.08]} rotation={[-0.55, 0, 0]}>
            <mesh material={materials.labWhite} position={[0, 0.05, 0]}>
              <cylinderGeometry args={[0.085, 0.095, 0.14, 20]} />
            </mesh>
            {[-0.058, 0.058].map((ox) => (
              <group key={ox} position={[ox, 0.2, 0]}>
                <mesh material={materials.labGraphite}>
                  <cylinderGeometry args={[0.032, 0.036, 0.22, 16]} />
                </mesh>
                <mesh material={materials.labAluminum} position={[0, 0.115, 0]}>
                  <cylinderGeometry args={[0.036, 0.036, 0.022, 16]} />
                </mesh>
              </group>
            ))}
          </group>
          {/* Turret Nosepiece */}
          <group ref={turretGroupRef} position={[0, 0.91, 0]}>
            <mesh material={materials.labGraphite}>
              <cylinderGeometry args={[0.125, 0.14, 0.06, 24]} />
            </mesh>
            {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((ang, i) => (
              <mesh
                key={i}
                material={materials.labAluminum}
                position={[Math.sin(ang) * 0.075, -0.12 - i * 0.015, Math.cos(ang) * 0.075]}
              >
                <cylinderGeometry args={[0.026, 0.02, 0.19 + i * 0.03, 14]} />
              </mesh>
            ))}
          </group>
          {/* Stage + Moving Specimen Slide + Translucent Optical Beam */}
          <group ref={stageGroupRef} position={[0, BIOTECH_LAYOUT.microscope.stageY, 0]}>
            <mesh geometry={assets.stageGeom} material={materials.labGraphite} castShadow={profile.enableShadows} />
            <mesh material={materials.stageLight} position={[0, 0.02, 0]}>
              <cylinderGeometry args={[0.06, 0.06, 0.005, 20]} />
            </mesh>
            <group ref={slideGroupRef} position={[0, 0.028, BIOTECH_LAYOUT.microscope.slideExamZ]}>
              <mesh material={materials.labGlass}>
                <boxGeometry args={[0.38, 0.014, 0.14]} />
              </mesh>
              <mesh material={materials.specimenStain} position={[0, 0.01, 0]}>
                <cylinderGeometry args={[0.045, 0.045, 0.008, 18]} />
              </mesh>
            </group>
          </group>
          <mesh ref={beamRef} material={extraMats.beam} position={[0, 0.68, 0]}>
            <cylinderGeometry args={[0.03, 0.11, 0.34, 20, 1, true]} />
          </mesh>
        </group>

        {/* 2. CENTER HERO — ILLUMINATED B-DNA DOUBLE HELIX */}
        <group name="GenomicCenterpiece" position={[0, 0, BIOTECH_LAYOUT.dna.posZ]}>
          <mesh material={materials.labAluminum} position={[0, 0.055, 0]} receiveShadow>
            <cylinderGeometry args={[0.56, 0.64, 0.05, 36]} />
          </mesh>
          <mesh material={extraMats.benchTrim} position={[0, 0.084, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.42, 0.45, 48]} />
          </mesh>

          <group ref={dnaGroupRef} position={[0, BIOTECH_LAYOUT.focalCenterY + 0.12, 0]}>
            <mesh geometry={assets.strandAGeom} material={materials.backboneA} />
            <mesh geometry={assets.strandBGeom} material={materials.backboneB} />
            {assets.pairs.map((p, idx) => (
              <group
                key={p.index}
                ref={(el) => {
                  pairRefs.current[idx] = el;
                }}
                position={[0, p.y, 0]}
                rotation={[0, -p.ang, 0]}
              >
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

          {/* Dual Counter-Sweeping Laser Scan Rings */}
          <mesh ref={scanRing1Ref} material={materials.scanRing} position={[0, BIOTECH_LAYOUT.focalCenterY, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[BIOTECH_LAYOUT.dna.radius + 0.18, 0.012, 10, 48]} />
          </mesh>
          <mesh ref={scanRing2Ref} material={extraMats.benchTrim} position={[0, BIOTECH_LAYOUT.focalCenterY, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[BIOTECH_LAYOUT.dna.radius + 0.23, 0.008, 8, 48]} />
          </mesh>
        </group>

        {/* 3. RIGHT STATION — GLASS BIO-REACTOR & LIVING EUKARYOTIC CELL */}
        <group name="BioReactorStation" position={[BIOTECH_LAYOUT.cell.chamberPos[0], 0, BIOTECH_LAYOUT.cell.chamberPos[2]]}>
          {/* Heavy metallic base pedestal */}
          <mesh material={materials.labGraphite} position={[0, 0.11, 0]} castShadow={profile.enableShadows} receiveShadow>
            <cylinderGeometry args={[0.52, 0.58, 0.16, 32]} />
          </mesh>
          <mesh material={materials.labAluminum} position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.48, 0.5, 0.04, 32]} />
          </mesh>

          <group ref={vesselRef} position={[0, 0.22, 0]}>
            {/* Translucent glass cylinder containment vessel */}
            <mesh material={materials.labGlass} position={[0, 0.5, 0]}>
              <cylinderGeometry args={[0.46, 0.46, 1.0, 32, 1, true]} />
            </mesh>
            {/* Top brushed stainless cap + breather port */}
            <mesh material={materials.labAluminum} position={[0, 1.02, 0]}>
              <cylinderGeometry args={[0.49, 0.49, 0.06, 32]} />
            </mesh>
            <mesh material={materials.labGraphite} position={[0, 1.09, 0]}>
              <cylinderGeometry args={[0.14, 0.18, 0.09, 20]} />
            </mesh>
            <mesh material={extraMats.benchTrim} position={[0, 1.14, 0]}>
              <cylinderGeometry args={[0.04, 0.04, 0.04, 16]} />
            </mesh>

            {/* Suspended Living Eukaryotic Cell */}
            <group ref={cellRef} position={[0, 0.5, 0]}>
              <mesh material={materials.membrane}>
                <sphereGeometry args={[BIOTECH_LAYOUT.cell.membraneRadius * 0.72, 28, 22]} />
              </mesh>
              <mesh material={materials.cytoplasm}>
                <sphereGeometry args={[BIOTECH_LAYOUT.cell.membraneRadius * 0.65, 22, 18]} />
              </mesh>
              <mesh material={materials.nucleus}>
                <sphereGeometry args={[BIOTECH_LAYOUT.cell.nucleusRadius * 0.78, 20, 16]} />
              </mesh>
              {[
                [0.2, 0.08, 0.08, 0.5],
                [-0.18, -0.09, 0.1, -0.7],
                [0.06, -0.16, -0.14, 1.1],
                [-0.12, 0.16, -0.08, 0.2],
              ].map(([x, y, z, rz], i) => (
                <mesh key={i} material={materials.mitochondria} position={[x, y, z]} rotation={[0.3, i * 0.8, rz]}>
                  <capsuleGeometry args={[0.032, 0.07, 5, 10]} />
                </mesh>
              ))}
            </group>
          </group>
        </group>

        {/* 4. FOREGROUND — 4-VIAL REAGENT CAROUSEL */}
        <group name="ReagentCarousel" position={[0, 0.03, 1.08]}>
          <mesh material={materials.labGraphite} position={[0, 0.05, 0]} castShadow={profile.enableShadows}>
            <boxGeometry args={[1.08, 0.08, 0.34]} />
          </mesh>
          {[-0.36, -0.12, 0.12, 0.36].map((vx, i) => (
            <group
              key={i}
              ref={(el) => {
                vialRefs.current[i] = el;
              }}
              position={[vx, 0.08, 0]}
            >
              <mesh material={materials.labGlass} position={[0, 0.14, 0]}>
                <cylinderGeometry args={[0.055, 0.055, 0.24, 16]} />
              </mesh>
              <mesh material={extraMats.vials[i]} position={[0, 0.09, 0]}>
                <cylinderGeometry args={[0.044, 0.044, 0.14, 16]} />
              </mesh>
              <mesh material={materials.labAluminum} position={[0, 0.27, 0]}>
                <cylinderGeometry args={[0.042, 0.042, 0.032, 16]} />
              </mesh>
            </group>
          ))}
        </group>

        {/* 5. LIVE CURVED BIO-TELEMETRY CONDUITS + MOVING DATA PULSES */}
        <mesh geometry={assets.leftPipe} material={extraMats.conduit} />
        <mesh geometry={assets.rightPipe} material={extraMats.conduit} />
        <mesh ref={pulseLRef} material={extraMats.pulse}>
          <sphereGeometry args={[0.036, 12, 10]} />
        </mesh>
        <mesh ref={pulseRRef} material={extraMats.benchTrim}>
          <sphereGeometry args={[0.036, 12, 10]} />
        </mesh>
      </group>
    </group>
  );
}
