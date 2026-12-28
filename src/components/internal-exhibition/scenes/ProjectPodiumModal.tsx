import { lazy } from 'react';
import { Link } from 'react-router-dom';
import type { ExhibitionProject } from '@/config/projects';
import { AccessibleDialog } from '@/components/utility/AccessibleDialog';
import { DeferredScene } from '../DeferredScene';

const ProjectPodiumScene = lazy(() => import('./ProjectPodiumScene'));

export interface ProjectPodiumModalProps {
  project: ExhibitionProject | null;
  onClose: () => void;
}

export function ProjectPodiumModal({ project, onClose }: ProjectPodiumModalProps) {
  if (!project) return null;
  return (
    <AccessibleDialog
      open
      onClose={onClose}
      title={project.title}
      eyebrow={'Exhibit ' + project.index + ' · ' + project.category}
      closeLabel="Close 3D podium preview"
      maxWidthClass="max-w-4xl"
      footer={
        <Link to={project.to} className="inline-flex items-center min-h-11 bg-orange px-5 font-semibold text-navy">
          View project
        </Link>
      }
    >
      <div className="aspect-[16/10] max-h-[55dvh] w-full overflow-hidden border border-navy/20">
        <DeferredScene
          fallback={
            <img src={project.media.src} alt={project.media.alt} className="size-full object-contain" />
          }
        >
          <ProjectPodiumScene project={project} />
        </DeferredScene>
      </div>
    </AccessibleDialog>
  );
}

export default ProjectPodiumModal;
