import { ALL_PROJECTS } from '@/config/projects';

export const lastSearchKey = 'rrgi:last-project-search';

export function filterProjects(query: string, category: string, sort: string) {
  const words = query.toLowerCase().trim().split(/\s+/);
  const results = ALL_PROJECTS.filter(project => {
    if (category !== 'all' && project.categoryId !== category) return false;
    // Legacy subject labels are not verified stall identifiers.
    const fields = [project.title, project.category, project.description, project.team, project.stall, project.index]
      .join(' ').toLowerCase();
    return words.every(word => fields.includes(word));
  });
  if (sort === 'title') results.sort((a, b) => a.title.localeCompare(b.title));
  return results;
}

export function directoryQuery(params: URLSearchParams) {
  const safe = new URLSearchParams();
  for (const key of ['q', 'category', 'sort', 'view']) {
    const value = params.get(key);
    if (value) safe.set(key, value);
  }
  return safe.size ? '?' + safe.toString() : '';
}

export function previousQuery() {
  try {
    return directoryQuery(new URLSearchParams(sessionStorage.getItem(lastSearchKey) ?? ''));
  } catch {
    return '';
  }
}
