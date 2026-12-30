import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { Container } from '@/components/layout';
import { ALL_PROJECTS } from '@/config/projects';
import { directoryQuery, previousQuery } from '@/lib/directory';
import './catalogue.css';

const pairs = [
  ['autonomous-rover-platform', 'hydroponic-water-loop'],
  ['solar-prototype-study', 'spatial-proportion-pavilion'],
  ['geometric-print-series', 'heritage-craft-archive'],
];

export function ProjectDetailPage() {
  const { projectId } = useParams();
  const [params] = useSearchParams();
  const [failed, setFailed] = useState('');
  const index = ALL_PROJECTS.findIndex(item => item.id === projectId);
  const project = ALL_PROJECTS[index];
  const query = directoryQuery(params);

  if (!project) return (
    <Container className="py-16">
      <p className="type-label text-red">Exhibition directory</p>
      <h1 className="catalogue-title my-5">Project unavailable</h1>
      <p>This project may have moved or its link may be incomplete.</p>
      <Link className="inline-flex items-center gap-2 min-h-12 mt-4" to={'/projects' + (query || previousQuery())}>
        <ArrowLeft size={16}/> Back to results
      </Link>
    </Container>
  );

  const total = ALL_PROJECTS.length;
  const previous = ALL_PROJECTS[(index + total - 1) % total];
  const next = ALL_PROJECTS[(index + 1) % total];
  const pair = pairs.find(ids => ids.includes(project.id));
  const related = ALL_PROJECTS.find(item => item.id !== project.id && pair?.includes(item.id));
  const photo = project.media;

  return (
    <Container className="pb-12 pt-3 md:pt-6">
      <Link className="inline-flex items-center gap-2 min-h-11 font-semibold mb-3" to={'/projects' + query}>
        <ArrowLeft size={16} aria-hidden/> Back to results
      </Link>
      <article>
        <div className="grid gap-5 lg:grid-cols-2 lg:gap-x-12 items-center">
          <header>
            <span className="type-label text-red">Exhibit {project.index}</span>
            <h1 className="catalogue-title my-3">{project.title}</h1>
            <p className="type-body max-w-xl text-slate-ink">{project.description}</p>
          </header>
          <figure className="lg:row-span-2 m-0">
            {failed !== photo.src
              ? <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} decoding="async"
                  className="w-full max-h-[50svh] lg:max-h-[65svh] object-contain bg-ivory-subtle"
                  onError={() => setFailed(photo.src)} />
              : <p className="p-6 bg-white">Photograph unavailable</p>}
            <figcaption className="text-sm text-slate-ink mt-2">{photo.caption}</figcaption>
          </figure>
          <dl className="grid grid-cols-2 border-y border-navy/20 gap-4 py-5">
            {[
              ['Team', project.team ?? 'To be announced'],
              ['Discipline', project.category],
              ['Stall', project.stall ?? 'Assignment pending'],
            ].map(([label, value], i) => <div key={label} className={i === 0 ? 'col-span-2' : ''}>
              <dt className="type-label text-red">{label}</dt><dd className="m-0 mt-1 font-semibold">{value}</dd>
            </div>)}
          </dl>
        </div>
        <div className="my-9 md:my-14 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {project.chapters?.map(chapter => (
            <section key={chapter.index} className="border-t border-navy/25 pt-4">
              <span className="type-label text-red">{chapter.index}</span>
              <h2 className="text-2xl font-display font-bold my-2">{chapter.title}</h2>
              <p className="text-slate-ink leading-relaxed">{chapter.body}</p>
            </section>
          ))}
        </div>
      </article>
      {related && <Link to={related.to + query} className="flex items-center justify-between gap-4 p-5 bg-navy text-ivory no-underline">
        <span><span className="type-label text-orange block">Related exhibit</span>
          <span className="font-display text-xl font-semibold">{related.title}</span></span>
        <ArrowUpRight className="shrink-0" aria-hidden />
      </Link>}
      {total > 1 && <nav aria-label="Browse projects" className="grid grid-cols-2 gap-4 mt-6">
        <Link to={previous.to + query} className="inline-flex flex-col justify-center min-h-[44px] py-2"><span className="type-label block">← Previous</span>{previous.title}</Link>
        <Link to={next.to + query} className="inline-flex flex-col justify-center min-h-[44px] py-2 text-right"><span className="type-label block">Next →</span>{next.title}</Link>
      </nav>}
    </Container>
  );
}
