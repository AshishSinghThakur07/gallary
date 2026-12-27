import { useEffect } from 'react';
import { X } from 'lucide-react';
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
          ctx.fillText(project.stall ?? 'Main Campus Atrium', w / 2, h - 64);
        }}
        position={[0, 1.85, -0.18]}
      />
    </group>
  );
}

export interface ProjectPodiumModalProps {
  project: ExhibitionProject | null;
  onClose: () => void;
}

/**
 * On-demand lazy 3D Museum Display Podium modal for inspecting a featured
 * exhibit without adding off-screen WebGL cost to S04.
 */
export function ProjectPodiumModal({ project, onClose }: ProjectPodiumModalProps) {
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`3D display preview: ${project.title}`}
      className="fixed inset-0 z-[var(--z-dialog)] flex items-center justify-center p-4 bg-navy/80"
    >
      <div className="relative w-full max-w-4xl bg-ivory border-2 border-navy p-4 sm:p-6 flex flex-col gap-4">
        <div className="flex items-start justify-between gap-4 border-b border-navy/20 pb-3">
          <div>
            <span className="type-label text-red">
              Exhibit {project.index} · {project.category}
            </span>
            <h3 className="m-0 font-display font-bold text-navy text-[1.5rem]">
              {project.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close 3D podium preview"
            className="h-10 w-10 inline-flex items-center justify-center border border-navy/30 bg-white text-navy hover:bg-orange cursor-pointer rounded-none"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="aspect-[16/10] w-full overflow-hidden border border-navy/20">
          <ScrollSceneController
            cameraPosition={[1.6, 2.05, 4.9]}
            cameraFov={38}
            fallbackTitle={project.title}
            fallbackVariant="stall"
          >
            <PodiumExhibitWorld project={project} />
          </ScrollSceneController>
        </div>

        <p className="text-[0.875rem] text-slate-ink m-0">
          Authentic exhibit photograph preserved directly on the catalogue card. Close to return or open the full project sheet for complete specifications.
        </p>
      </div>
    </div>
  );
}

export default ProjectPodiumModal;
