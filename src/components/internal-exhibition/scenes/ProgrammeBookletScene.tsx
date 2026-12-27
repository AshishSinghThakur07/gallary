import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { PROGRAMME_SESSIONS } from '@/config/programme';
import { BrandedSignage } from '../BrandedSignage';
import { INTERNAL_SCENE_TOKENS } from '../exhibitionVisualTokens';
import { ScrollSceneController } from '../ScrollSceneController';
import {
  paintBookletCover,
  paintBookletInsidePage,
} from '../signageCanvas';
import { StudioRig } from '../StudioRig';

function BookletWorld() {
  const coverHingeRef = useRef<THREE.Group>(null);
  const rootRef = useRef<THREE.Group>(null);
  const elapsedRef = useRef(0);
  const { materials, palette } = INTERNAL_SCENE_TOKENS;

  const insideItems = useMemo(
    () =>
      PROGRAMME_SESSIONS.map((s) => ({
        idx: s.time,
        title: s.title,
        venue: `${s.category} · ${s.venue}`,
      })),
    [],
  );

  const drawInside = useMemo(
    () => (ctx: CanvasRenderingContext2D, w: number, h: number) =>
      paintBookletInsidePage(ctx, w, h, insideItems),
    [insideItems],
  );

  useFrame((_, rawDelta) => {
    const dt = Math.min(0.05, rawDelta);
    elapsedRef.current = Math.min(8, elapsedRef.current + dt);
    const t = elapsedRef.current;

    // 0-2s closed -> 2-4s open cover naturally -> 4-8s calm readable tilt
    const openRaw = Math.max(0, Math.min(1, (t - 1.6) / 2.2));
    const easedOpen = openRaw * openRaw * (3 - 2 * openRaw);

    if (coverHingeRef.current) {
      coverHingeRef.current.rotation.y = -easedOpen * 2.55;
    }
    if (rootRef.current) {
      rootRef.current.rotation.x = 0.24 - easedOpen * 0.14;
      rootRef.current.rotation.y = -0.18 + easedOpen * 0.18;
      rootRef.current.position.y = 0.36 + easedOpen * 0.08;
    }
  });

  return (
    <group name="ProgrammeBookletWorld">
      <StudioRig background={palette.ivorySubtle} contactShadowScale={10} />

      {/* Architectural display counter */}
      <mesh position={[0, -0.18, 0]} receiveShadow>
        <boxGeometry args={[10, 0.36, 7]} />
        <meshStandardMaterial {...materials.ivory} />
      </mesh>

      {/* Physical exhibition programme booklet */}
      <group ref={rootRef} position={[0, 0.36, 0]}>
        {/* Back hardcover & paper block */}
        <mesh position={[0.92, -0.05, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.9, 0.04, 2.48]} />
          <meshStandardMaterial {...materials.navyFrame} />
        </mesh>
        <mesh position={[0.91, 0.01, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.82, 0.08, 2.38]} />
          <meshStandardMaterial {...materials.ivoryWall} />
        </mesh>
        <BrandedSignage
          cacheKey="programme-booklet-page"
          width={1.76}
          height={2.32}
          resolution={[768, 1024]}
          draw={drawInside}
          position={[0.91, 0.054, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        />

        {/* Hinged front hardcover opening cleanly along spine x = 0 */}
        <group ref={coverHingeRef} position={[0, 0.06, 0]}>
          <mesh position={[0.92, 0.02, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.9, 0.04, 2.48]} />
            <meshStandardMaterial {...materials.navyFrame} />
          </mesh>
          <BrandedSignage
            cacheKey="programme-booklet-cover"
            width={1.86}
            height={2.44}
            resolution={[768, 1024]}
            draw={paintBookletCover}
            position={[0.92, 0.043, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          />
        </group>
      </group>
    </group>
  );
}

export function ProgrammeBookletStage() {
  return (
    <ScrollSceneController
      cameraPosition={[0.6, 3.6, 3.4]}
      cameraFov={38}
      fallbackTitle="RRGI Exhibition Programme Booklet"
      fallbackVariant="booklet"
      ariaLabel="Interactive 3D exhibition programme booklet opening to reveal the schedule"
    >
      <BookletWorld />
    </ScrollSceneController>
  );
}

export default ProgrammeBookletStage;
