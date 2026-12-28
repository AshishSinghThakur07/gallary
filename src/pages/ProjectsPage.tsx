import { CHAPTER, EVENT } from '@/config/event';
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, Search, X } from 'lucide-react';
import {
  Container,
  EditorialLabel,
  EmptyState,
  OrangeAsterisk,
  PageHeading,
  SecondaryButton,
  Section,
} from '@/components';
import { EXHIBITION_CATEGORIES } from '@/config/categories';
import { ALL_PROJECTS, type ExhibitionProject } from '@/config/projects';
import { cn } from '@/lib/cn';

type SortMode = 'index' | 'title';

/**
 * Premium editorial Project Directory (Prompt 13).
 * URL-synchronized search, category filtering, sorting, live result count,
 * floating sticky side preview on desktop, and inline photos on mobile.
 */
export function ProjectsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') ?? '';
  const selectedCategory = searchParams.get('category') ?? 'all';
  const sortMode = (searchParams.get('sort') as SortMode) || 'index';
  const [previewProject, setPreviewProject] = useState<ExhibitionProject | null>(
    ALL_PROJECTS[0] ?? null,
  );

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || (key === 'category' && value === 'all') || (key === 'sort' && value === 'index')) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const clearFilters = () => {
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const filteredProjects = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = ALL_PROJECTS.filter((project) => {
      const matchesCategory =
        selectedCategory === 'all' || project.categoryId === selectedCategory;
      const matchesQuery =
        !q ||
        project.title.toLowerCase().includes(q) ||
        project.category.toLowerCase().includes(q) ||
        project.description.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });

    if (sortMode === 'title') {
      return [...list].sort((a, b) => a.title.localeCompare(b.title));
    }
    return list;
  }, [query, selectedCategory, sortMode]);

  const activePreview =
    previewProject && filteredProjects.some((p) => p.id === previewProject.id)
      ? previewProject
      : filteredProjects[0] ?? null;

  const hasFilters = Boolean(query.trim() || selectedCategory !== 'all' || sortMode !== 'index');

  return (
    <div>
      {/* HEADER */}
      <Section surface="ivory" spacing="directory" paperTexture bordered>
        <Container>
          <PageHeading
            variant="directory"
            chapter={CHAPTER.projects}
            eyebrow="Exhibition Catalogue"
            title={
              <>
                Explore the{' '}
                <span className="type-editorial-italic text-red font-normal">
                  Innovations.
                </span>
              </>
            }
            subtitle="Search by title or subject, or browse the projects selected for the online collection."
            meta={
              <div className="flex flex-wrap items-baseline gap-2">
                <span className="sr-only">Online collection</span>
                <span className="font-display font-bold type-tabular text-[2rem] leading-none text-navy">
                  {ALL_PROJECTS.length}
                </span>
                <span className="type-action text-slate-ink">projects online</span>
              </div>
            }
          />
        </Container>
      </Section>

      {/* SEARCH & FILTER BAR */}
      <Section surface="white" spacing="directory" bordered>
        <Container>
          <div className="flex flex-col gap-6">
            <div className="editorial-grid items-end gap-y-4">
              <div className="col-span-4 md:col-span-5 lg:col-span-6">
                <label htmlFor="project-search" className="block type-label text-navy mb-2">
                  Search Projects
                </label>
                <div className="relative">
                  <Search
                    size={16}
                    aria-hidden="true"
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-ink"
                  />
                  <input
                    id="project-search"
                    type="search"
                    value={query}
                    onChange={(e) => updateParam('q', e.target.value)}
                    placeholder="Title or subject"
                    className="editorial-input"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => updateParam('q', '')}
                      aria-label="Clear search query"
                      className="absolute right-0.5 top-1/2 -translate-y-1/2 h-11 w-11 inline-flex items-center justify-center text-navy hover:text-red cursor-pointer bg-transparent border-0"
                    >
                      <X size={16} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              <div className="col-span-4 md:col-span-3 lg:col-span-3">
                <label htmlFor="project-sort" className="block type-label text-navy mb-2">
                  Sort Order
                </label>
                <select
                  id="project-sort"
                  value={sortMode}
                  onChange={(e) => updateParam('sort', e.target.value)}
                  className="editorial-select"
                >
                  <option value="index">Catalogue Index</option>
                  <option value="title">Title (A–Z)</option>
                </select>
              </div>

              <div className="col-span-4 md:col-span-8 lg:col-span-3 flex items-center lg:justify-end gap-4 pb-1">
                <span aria-live="polite" className="type-label type-tabular text-slate-ink">
                  {filteredProjects.length} {filteredProjects.length === 1 ? 'Project' : 'Projects'}
                </span>
                {hasFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="min-h-11 type-action text-red border-b border-red hover:text-navy hover:border-navy cursor-pointer bg-transparent py-0.5"
                  >
                    Clear all
                  </button>
                )}
              </div>
            </div>

            {/* Category Filter Pills */}
            <div
              role="group"
              aria-label="Filter projects by subject"
              className="flex flex-wrap items-center gap-2"
            >
              <button
                type="button"
                aria-pressed={selectedCategory === 'all'}
                onClick={() => updateParam('category', 'all')}
                className={cn(
                  'min-h-11 px-3.5 py-2 type-action border rounded-none transition-colors cursor-pointer',
                  selectedCategory === 'all'
                    ? 'bg-orange text-navy border-orange'
                    : 'bg-transparent text-navy border-navy/25 hover:border-navy',
                )}
              >
                All subjects
              </button>
              {EXHIBITION_CATEGORIES.map((category) => {
                const active = selectedCategory === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => updateParam('category', category.id)}
                    className={cn(
                      'min-h-11 px-3.5 py-2 type-action border rounded-none transition-colors cursor-pointer',
                      active
                        ? 'bg-orange text-navy border-orange'
                        : 'bg-transparent text-navy border-navy/25 hover:border-navy',
                    )}
                  >
                    {category.title}
                  </button>
                );
              })}
            </div>
          </div>
        </Container>
      </Section>

      {/* EDITORIAL LIST + STABLE SIDE PREVIEW */}
      <Section surface="ivory" spacing="directory" paperTexture>
        <Container>
          {filteredProjects.length === 0 ? (
            <EmptyState
              label="No Matching Projects"
              title="No entries match your current filters."
              description="Try a different keyword or reset the subject filter to browse the online collection."
              action={
                <SecondaryButton onClick={clearFilters}>
                  Reset filters
                </SecondaryButton>
              }
            />
          ) : (
            <div className="editorial-grid items-start gap-y-12">
              {/* LEFT: Editorial Catalogue Rows */}
              <div className="col-span-4 md:col-span-8 lg:col-span-8">
                <ul className="m-0 p-0 list-none border-t border-navy/25 divide-y divide-navy/15 border-b">
                  {filteredProjects.map((project) => {
                    const isActive = activePreview?.id === project.id;
                    return (
                      <li key={project.id}>
                        <Link
                          to={project.to}
                          onMouseEnter={() => setPreviewProject(project)}
                          onFocus={() => setPreviewProject(project)}
                          className="group block py-6 md:py-8 no-underline text-navy transition-colors hover:bg-white/60 px-2 -mx-2"
                        >
                          <div className="flex flex-col gap-4">
                            {/* Mobile inline photo */}
                            <div className="lg:hidden relative w-full aspect-[16/10] overflow-hidden border border-navy/15 bg-ivory-subtle">
                              <img
                                src={project.media.src}
                                alt={project.media.alt}
                                width={project.media.width}
                                height={project.media.height}
                                loading="lazy"
                                decoding="async"
                                className="h-full w-full object-cover object-center"
                              />
                            </div>

                            <div className="flex items-start justify-between gap-6">
                              <div className="flex flex-col gap-2 min-w-0">
                                <div className="inline-flex items-center gap-3">
                                  <span
                                    className={cn(
                                      'type-label type-tabular',
                                      isActive ? 'text-navy underline decoration-orange decoration-2 underline-offset-4' : 'text-red',
                                    )}
                                  >
                                    {project.index}
                                  </span>
                                  <span aria-hidden="true" className="text-navy/30">/</span>
                                  <span className="type-label text-slate-ink">
                                    {project.category}
                                  </span>
                                </div>

                                <h2 className="m-0 font-display font-semibold text-navy tracking-[-0.028em] leading-[1.06] text-[clamp(1.625rem,1.2rem+1.6vw,2.75rem)] group-hover:text-red transition-colors">
                                  {project.title}
                                </h2>

                                <p className="text-[0.9375rem] text-slate-ink leading-relaxed max-w-2xl">
                                  {project.description}
                                </p>
                              </div>

                              <span
                                aria-hidden="true"
                                className="inline-flex items-center justify-center h-11 w-11 shrink-0 border border-navy/25 group-hover:bg-orange group-hover:border-navy text-navy transition-colors"
                              >
                                <ArrowUpRight
                                  size={18}
                                  strokeWidth={1.8}
                                  className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                                />
                              </span>
                            </div>
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* RIGHT: Stable Desktop Preview Frame (never obscures rows) */}
              {activePreview && (
                <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-28 min-w-0">
                  <div className="flex flex-col gap-4 p-5 border border-navy/20 bg-white">
                    <div className="flex items-center justify-between gap-2">
                      <EditorialLabel variant="dot">
                        Preview · {activePreview.index}
                      </EditorialLabel>
                      <OrangeAsterisk size={12} strokeWidth={2.6} />
                    </div>

                    <div className="relative w-full aspect-[4/3] overflow-hidden border border-ivory-rule bg-ivory-subtle">
                      <img
                        key={activePreview.id}
                        src={activePreview.media.src}
                        alt={activePreview.media.alt}
                        width={activePreview.media.width}
                        height={activePreview.media.height}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover object-center transition-opacity duration-300"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <span className="font-display font-semibold text-navy text-[1.125rem] leading-tight">
                        {activePreview.title}
                      </span>
                      <span className="type-label text-slate-ink">
                        {activePreview.category} · {activePreview.stall ?? EVENT.venue}
                      </span>
                    </div>
                  </div>
                </aside>
              )}
            </div>
          )}
        </Container>
      </Section>
    </div>
  );
}
