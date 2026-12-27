import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { BrandedSignage } from '../BrandedSignage';
import { INTERNAL_SCENE_TOKENS } from '../exhibitionVisualTokens';
import { ScrollSceneController } from '../ScrollSceneController';
import { paintFasciaBanner } from '../signageCanvas';
import { StudioRig } from '../StudioRig';

const MINI_BOOTHS: ReadonlyArray<[number, number, number]> = [
  [-1.7, 0, -1.0],
  [0, 0, -1.0],
  [1.7, 0, -1.0],
  [-1.7, 0, 1.0],
  [0, 0, 1.0],
  [1.7, 0, 1.0],
];

function MiniatureModelWorld() {
  const turntableRef = useRef<THREE.Group>(null);
  const riseRef = useRef<THREE.Group>(null);
  const progressRef = useRef(0);
  const { materials, palette } = INTERNAL_SCENE_TOKENS;

  const drawPlaque = useMemo(
    () => (ctx: CanvasRenderingContext2D, w: number, h: number) =>
      paintFasciaBanner(ctx, w, h, 'RRGI EXHIBITION 2026', 'CONCEPTUAL SCALE MODEL', 'navy'),
    [],
  );

  useFrame((_, rawDelta) => {
    const dt = Math.min(0.05, rawDelta);
    progressRef.current = Math.min(1, progressRef.current + dt * 0.42);
    const eased = 1 - Math.pow(1 - progressRef.current, 3);

    if (riseRef.current) {
      riseRef.current.scale.y = 0.08 + eased * 0.92;
      riseRef.current.position.y = (1 - eased) * -0.15;
    }
    if (turntableRef.current) {
      turntableRef.current.rotation.y = Math.sin(progressRef.current * Math.PI * 0.5) * 0.14 - 0.14;
      turntableRef.current.rotation.y += Math.sin(performance.now() * 0.00028) * 0.16;
    }
  });

  return (
    <group name="MiniatureModelWorld">
      <StudioRig background={palette.ivorySubtle} contactShadowScale={12} />

      <group ref={turntableRef}>
        {/* Presentation plinth */}
        <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.2, 0.36, 4.2]} />
          <meshStandardMaterial {...materials.navyFrame} />
        </mesh>
        <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
          <boxGeometry args={[5.9, 0.1, 3.9]} />
          <meshStandardMaterial {...materials.ivory} />
        </mesh>

        {/* Front model baseplate label */}
        <BrandedSignage
          cacheKey="miniature-baseplate"
          width={3.6}
          height={0.28}
          resolution={[1024, 96]}
          draw={drawPlaque}
          position={[0, 0.18, 2.11]}
        />

        {/* Rising miniature exhibition pavilion */}
        <group ref={riseRef} position={[0, 0.45, 0]}>
          {/* Central walkway strip */}
          <mesh position={[0, 0.015, 0]} receiveShadow>
            <boxGeometry args={[5.3, 0.03, 0.65]} />
            <meshStandardMaterial {...materials.timber} />
          </mesh>

          {MINI_BOOTHS.map(([x, , z], idx) => (
            <group key={idx} position={[x, 0.03, z]}>
              <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
                <boxGeometry args={[1.18, 0.68, 0.78]} />
                <meshStandardMaterial {...materials.ivoryWall} />
              </mesh>
              <mesh position={[0, 0.72, 0]} castShadow>
                <boxGeometry args={[1.24, 0.08, 0.84]} />
                <meshStandardMaterial {...materials.navyFrame} />
              </mesh>
              <mesh position={[0, 0.72, 0.43]}>
                <boxGeometry args={[0.72, 0.035, 0.02]} />
                <meshStandardMaterial
                  color={idx === 3 ? palette.editorialRed : palette.signatureOrange}
                  roughness={0.38}
                  metalness={0.14}
                />
              </mesh>
            </group>
          ))}

          {/* Tiny entrance canopy frame */}
          <mesh position={[0, 0.42, 1.62]} castShadow>
            <boxGeometry args={[1.65, 0.09, 0.22]} />
            <meshStandardMaterial {...materials.orange} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

export function MiniatureModelStage() {
  return (
    <ScrollSceneController
      cameraPosition={[5.4, 3.6, 5.8]}
      cameraFov={38}
      fallbackTitle="Conceptual Exhibition Scale Model"
      fallbackVariant="miniature"
      ariaLabel="Interactive 3D architectural scale miniature of the exhibition pavilion"
    >
      <MiniatureModelWorld />
    </ScrollSceneController>
  );
}

export default MiniatureModelStage;
