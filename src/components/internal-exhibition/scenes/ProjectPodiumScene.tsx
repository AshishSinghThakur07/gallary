import { useTexture } from '@react-three/drei';
import type { ExhibitionProject } from '@/config/projects';
import { BrandedSignage } from '../BrandedSignage';
import { INTERNAL_SCENE_TOKENS } from '../exhibitionVisualTokens';
import { ScrollSceneController } from '../ScrollSceneController';
import { paintFasciaBanner } from '../signageCanvas';
import { StudioRig } from '../StudioRig';

function PodiumExhibitWorld({ project }: { project: ExhibitionProject }) {
  const photo = useTexture(project.media.src);
  const ratio = project.media.width / project.media.height;
  const width = Math.min(2.38, 1.44 * ratio);
  const { materials, palette } = INTERNAL_SCENE_TOKENS;
  return (
    <group name="ProjectPodiumWorld" position={[0, -1.24, 0]}>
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
      <mesh position={[0, 1.85, -0.25]} castShadow>
        <boxGeometry args={[width + .12, width / ratio + .12, .08]} />
        <meshStandardMaterial {...materials.charcoal} />
      </mesh>
      <mesh position={[0, 1.85, -0.2]}>
        <planeGeometry args={[width, width / ratio]} />
        <meshBasicMaterial map={photo} toneMapped={false} />
      </mesh>
    </group>
  );
}

export default function ProjectPodiumScene({ project }: { project: ExhibitionProject }) {
  return (
    <ScrollSceneController
      cameraPosition={[1.45, 1.05, 5.1]}
      frameloop="demand"
      cameraFov={38}
      fallbackTitle={project.title}
      ariaLabel={project.media.alt}
      fallbackContent={<img className="size-full object-contain" src={project.media.src} alt={project.media.alt} />}
    >
      <PodiumExhibitWorld project={project} />
    </ScrollSceneController>
  );
}
