import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Box } from 'lucide-react';
import { Container } from '@/components/layout';
import { PhotoPreview } from '@/components/gallery/PhotoPreview';
import { FEATURED_PROJECTS, type ExhibitionProject } from '@/config/projects';
import { useScrollReveals } from '@/hooks/useScrollReveals';
import { useProjectTileTilt } from '@/hooks/useProjectTileTilt';
import { ProjectPodiumModal } from '@/components/internal-exhibition/scenes/ProjectPodiumModal';

interface TileProps {
  project: ExhibitionProject;
  onOpen: (project: ExhibitionProject) => void;
}

function ProjectTile({ project, onOpen }: TileProps) {
  const surface = useRef<HTMLElement>(null);
  const tilt = useProjectTileTilt(surface);
  const { media } = project;

  return (
    <li data-tile-reveal="" className="project-tile-shell group first:col-span-2 sm:col-span-2 sm:nth-[n+4]:col-span-3">
      <article ref={surface} {...tilt} className="project-tile-surface bg-white h-full flex flex-col">
        <Link to={project.to} className="block flex-1 no-underline hover:text-red">
          <div className="aspect-[4/3] sm:aspect-[8/5] overflow-hidden bg-ivory-subtle">
            <PhotoPreview
              src={media.src} alt={media.alt} width={media.width} height={media.height}
              sizes="(min-width: 1600px) 680px, (min-width: 640px) 45vw, 92vw"
              loading="lazy" className="project-tile-media size-full object-cover"
            />
          </div>
          <h3 className="p-3 sm:p-5 pb-0 sm:pb-0 font-display font-bold leading-tight tracking-tight text-base sm:text-2xl">
            {project.title}
          </h3>
        </Link>
        <div className="flex items-center justify-between gap-1 pl-3 pr-1 sm:pl-5 sm:pr-3 py-1">
          <p className="max-[400px]:hidden group-first:block text-sm text-slate-ink">{project.category}</p>
          <button
            type="button"
            aria-label={'Preview ' + project.title + ' in 3D'}
            title="3D preview"
            aria-haspopup="dialog"
            onClick={() => onOpen(project)}
            className="project-tile-icon ml-auto shrink-0 grid place-items-center size-11 cursor-pointer hover:text-red"
          >
            <Box size={19} aria-hidden />
          </button>
        </div>
      </article>
    </li>
  );
}

export function FeaturedProjects() {
  const list = useRef<HTMLUListElement>(null);
  const [selected, setSelected] = useState<ExhibitionProject | null>(null);
  useScrollReveals('featured', list);

  return (
    <section id="projects" aria-labelledby="featured-projects-heading">
      <Container className="py-[var(--section-space)]">
        <div className="section-masthead">
          <h2 id="featured-projects-heading" className="type-section-arch">
            Student <span className="heading-accent">projects</span>
          </h2>
          <Link to="/projects" className="section-link">All projects <ArrowUpRight size={18} aria-hidden /></Link>
        </div>
        <ul ref={list} className="grid grid-cols-2 sm:grid-cols-6 gap-3 sm:gap-5 lg:gap-7">
          {FEATURED_PROJECTS.map(project => (
            <ProjectTile key={project.id} project={project} onOpen={setSelected} />
          ))}
        </ul>
      </Container>
      <ProjectPodiumModal project={selected} onClose={() => setSelected(null)} />
    </section>
  );
}
