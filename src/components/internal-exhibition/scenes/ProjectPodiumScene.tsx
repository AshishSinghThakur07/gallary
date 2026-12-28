import { EVENT } from '@/config/event';
import type { ExhibitionProject } from '@/config/projects';
import { BrandedSignage } from '../BrandedSignage';
import { INTERNAL_SCENE_TOKENS } from '../exhibitionVisualTokens';
import { ScrollSceneController } from '../ScrollSceneController';
import { paintFasciaBanner } from '../signageCanvas';
import { StudioRig } from '../StudioRig';

function PodiumExhibitWorld({ project }: { project: ExhibitionProject }) {
  const { materials, palette } = INTERNAL_SCENE_TOKENS;
  return (
    <group name="ProjectPodiumWorld">
      <StudioRig background={palette.deepNavy} contactShadowScale={12} />
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.8, 0.9, 1.4]} />
        <meshStandardMaterial {...materials.ivory} />
      </mesh>
      <mesh position={[0, 0.92, 0]} receiveShadow>
        <boxGeometry args={[2.9, 0.06, 1.5]} />
        <meshStandardMaterial {...materials.navyFrame} />
      </mesh>
      <BrandedSignage
        cacheKey={`podium-plaque-${project.id}`}
        width={2.1}
        height={0.3}
        resolution={[1024, 160]}
        draw={(ctx, w, h) =>
          paintFasciaBanner(ctx, w, h, project.title, `EXHIBIT ${project.index} · ${project.category}`, 'navy')
        }
        position={[0, 0.48, 0.71]}
      />
      {/* Backlit display frame showcasing verified exhibition reference */}
      <mesh position={[0, 1.85, -0.25]} castShadow>
        <boxGeometry args={[2.55, 1.6, 0.08]} />
        <meshStandardMaterial {...materials.charcoal} />
      </mesh>
      <mesh position={[0, 1.85, -0.2]}>
        <planeGeometry args={[2.38, 1.44]} />
        <meshStandardMaterial color={palette.warmIvory} roughness={0.8} metalness={0.02} />
      </mesh>
      <BrandedSignage
        cacheKey={`podium-spec-${project.id}`}
        width={2.36}
        height={1.42}
        resolution={[1024, 620]}
        draw={(ctx, w, h) => {
          paintFasciaBanner(ctx, w, h, project.title, `RRGI EXHIBITION 2026 · ${project.category}`, 'ivory');
          ctx.font = `500 26px ${INTERNAL_SCENE_TOKENS.fonts.body}`;
          ctx.fillStyle = palette.industrialNavy;
          ctx.textAlign = 'center';
          ctx.fillText(project.stall ?? EVENT.venue, w / 2, h - 64);
        }}
        position={[0, 1.85, -0.18]}
      />
    </group>
  );
}

export default function ProjectPodiumScene({ project }: { project: ExhibitionProject }) {
  return (
    <ScrollSceneController
      cameraPosition={[1.6, 2.05, 4.9]}
      cameraFov={38}
      fallbackTitle={project.title}
      fallbackVariant="stall"
    >
      <PodiumExhibitWorld project={project} />
    </ScrollSceneController>
  );
}
