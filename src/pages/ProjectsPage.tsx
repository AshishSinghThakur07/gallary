import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, LayoutGrid, List, Search, X } from 'lucide-react';
import { Container } from '@/components/layout';
import { PhotoPreview } from '@/components/gallery/PhotoPreview';
import { EXHIBITION_CATEGORIES } from '@/config/categories';
import { ALL_PROJECTS } from '@/config/projects';
import { CHAPTER, EVENT } from '@/config/event';
import { useProjectTileReveals } from '@/hooks/useProjectTileTilt';
import { directoryQuery, filterProjects, lastSearchKey } from '@/lib/directory';
import './catalogue.css';

export function ProjectsPage() {
  const [params, setParams] = useSearchParams();
  const query = params.get('q') ?? '';
  const category = params.get('category') || 'all';
  const sort = params.get('sort') === 'title' ? 'title' : 'index';
  const grid = params.get('view') === 'grid';
  const [previewId, setPreviewId] = useState('');
  const listRef = useRef<HTMLUListElement>(null);
  const results = filterProjects(query, category, sort);
  useProjectTileReveals(listRef, `${grid}-${category}-${sort}-${query}`);
  const preview = results.find(item => item.id === previewId) ?? results[0];
  const search = directoryQuery(params);
  const active = [
    { key: 'q', title: query.trim() },
    { key: 'category', title: category === 'all' ? '' :
      EXHIBITION_CATEGORIES.find(c => c.id === category)?.title ?? category },
    { key: 'sort', title: sort === 'title' ? 'A–Z' : '' },
  ].filter(item => item.title);

  useEffect(() => {
    try { sessionStorage.setItem(lastSearchKey, search); } catch { /* Private browsing can block storage. */ }
  }, [search]);

  function update(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (!value || (key === 'category' && value === 'all') || (key === 'sort' && value === 'index')) {
      next.delete(key);
    } else next.set(key, value);
    setParams(next, { replace: true });
  }

  function reset() {
    setParams(grid ? { view: 'grid' } : {}, { replace: true });
  }

  return (
    <Container className="catalogue py-7 md:py-12">
      <span className="type-label text-red">{CHAPTER.projects} / Online collection</span>
      <div className="flex gap-3 items-center justify-between my-4">
        <h1 className="catalogue-title">Projects <span className="text-red">{ALL_PROJECTS.length}</span></h1>
        <div role="group" aria-label="Result layout" className="flex">
          <button aria-label="List view" aria-pressed={!grid} onClick={() => update('view', '')}><List size={18} /></button>
          <button aria-label="Grid view" aria-pressed={grid} onClick={() => update('view', 'grid')}><LayoutGrid size={18} /></button>
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-[1.45fr_1fr]">
        <div className="relative">
          <Search aria-hidden size={19} className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"/>
          <input className="editorial-input w-full h-12 text-base sm:text-[0.9375rem]" type="search" enterKeyHint="search" autoComplete="off" placeholder="Project, team or stall"
            aria-label="Search projects, teams and stalls" value={query} onChange={e => update('q', e.target.value)} />
          {query && <button type="button" aria-label="Clear search" className="absolute right-0 top-0 h-full"
            onClick={() => update('q', '')}><X size={16} /></button>}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <select className="editorial-select" aria-label="Filter by discipline" value={category}
            onChange={e => update('category', e.target.value)}>
            <option value="all">All subjects</option>
            {EXHIBITION_CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
          <select className="editorial-select" aria-label="Sort projects" value={sort}
            onChange={e => update('sort', e.target.value)}>
            <option value="index">Exhibit no.</option><option value="title">Title A–Z</option>
          </select>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 items-center py-3 border-b border-navy/30">
        <p className="mr-auto text-sm" role="status">{results.length} {results.length === 1 ? 'result' : 'results'}</p>
        {active.map(item => (
          <button key={item.key} onClick={() => update(item.key, '')} aria-label={'Remove ' + item.title}
            className="max-w-full"><span className="truncate max-w-44">{item.title}</span><X size={14} /></button>
        ))}
        {active.length > 0 && <button type="button" onClick={reset}>Reset filters</button>}
      </div>
      {!results.length ? (
        <div className="py-12">
          <h2 className="type-subsection">No matching projects</h2>
          <p className="mt-3">Try a team name or clear a filter to see more exhibits.</p>
        </div>
      ) : (
        <div className={grid ? '' : 'grid gap-8 lg:grid-cols-[1.3fr_1fr]'}>
          <ul ref={listRef} className={grid ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 py-5' : 'divide-y divide-navy/20'}>
            {results.map((project, i) => (
              <li key={project.id} data-tile-reveal="">
                <Link to={project.to + search} onFocus={() => setPreviewId(project.id)}
                  onMouseEnter={() => setPreviewId(project.id)}
                  className={'project-dir-tile group grid gap-4 text-navy no-underline hover:bg-white focus-visible:bg-white ' +
                    (grid ? 'p-2 -m-2 pb-4 border-b border-navy/25' : 'grid-cols-[26%_1fr] lg:grid-cols-1 px-2 -mx-2 py-5 items-center')}>
                  <div className={grid ? 'overflow-hidden aspect-[8/5] bg-ivory-subtle' : 'overflow-hidden aspect-square lg:hidden bg-ivory-subtle'}>
                    <PhotoPreview src={project.media.src} alt={project.media.alt} width={project.media.width}
                      height={project.media.height} loading={i < 2 ? 'eager' : 'lazy'}
                      sizes={grid ? '(min-width: 1024px) 30vw, (min-width: 640px) 48vw, 95vw' : '26vw'}
                      className="project-tile-media w-full h-full object-cover" />
                  </div>
                  <div className="min-w-0">
                    <span className="type-label text-red">{project.index} / {project.category}</span>
                    <h2 className="flex items-start justify-between gap-1 my-1 font-display font-bold text-lg sm:text-2xl leading-tight">
                      {project.title}<ArrowUpRight aria-hidden size={18} className="project-tile-arrow shrink-0 group-hover:text-red"/>
                    </h2>
                    <p className="text-sm text-slate-ink">{project.team}{project.stall && ' · ' + project.stall}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
          {!grid && preview && <aside aria-label="Project preview" className="hidden lg:block self-start sticky top-24 pt-6">
            <PhotoPreview src={preview.media.src} alt={preview.media.alt} sizes="40vw" className="aspect-[8/5] w-full object-cover" />
            <p className="type-label text-red mt-4">{preview.category} · {preview.stall ?? EVENT.venue}</p>
            <h2 className="type-subsection my-2">{preview.title}</h2>
            <p className="text-slate-ink">{preview.description}</p>
          </aside>}
        </div>
      )}
    </Container>
  );
}
