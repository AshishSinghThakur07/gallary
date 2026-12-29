import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Container } from '@/components/layout';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { EVENT } from '@/config/event';
import { EXHIBITION_THEMES } from '@/components/exhibition/interactive/config/exhibitionThemes';
import { getIllustrationDefinition, IllustrationFallback } from '@/components/engineering-illustrations';
import { filterProjects } from '@/lib/directory';

export function GuideChecks() {
  const reduced = useReducedMotion();
  const [zone, setZone] = useState(0);
  const [query, setQuery] = useState('sample without matches');
  const results = filterProjects(query, 'all', 'index');
  const model = getIllustrationDefinition(EXHIBITION_THEMES[zone].id);
  return (
    <section id="review-cases" className="py-10 scroll-mt-24">
      <Container>
        <h2 className="type-subsection">Review cases</h2>
        <div className="grid gap-6 mt-5 lg:grid-cols-2">
          <div>
            <div className="w-full max-w-[320px] bg-white p-3 border border-navy/30">
              <div className="flex items-center justify-between gap-2">
                <strong>RRGI Exhibition</strong>
                <Link to="/visit" className="inline-flex items-center min-h-11 bg-orange text-navy px-3">Visit ↗</Link>
              </div>
              <p className="my-3">Date · {EVENT.date}</p>
              <Link className="block border border-navy p-3 focus-visible:outline-4 focus-visible:outline-red"
                to="/?day=1#programme">View the complete presentation and submission programme</Link>
            </div>
            <p className="my-3">Motion preference · {reduced ? 'Reduced' : 'Standard'}. Press Tab to inspect focus.</p>
            <label>Try an empty search
              <input type="search" className="editorial-input mt-1" value={query} onChange={e => setQuery(e.target.value)} />
            </label>
            <p role="status" className="mt-2">{results.length ? results.length + ' results' : 'No matching projects'}</p>
          </div>
          <div>
            <h3 className="font-bold mb-2">Static discipline map</h3>
            <div className="flex flex-wrap gap-1 mb-3">
              {EXHIBITION_THEMES.map((item, i) => <button key={item.id} type="button"
                className="min-h-11 border px-2 aria-pressed:bg-navy aria-pressed:text-white cursor-pointer"
                aria-pressed={i === zone} onClick={() => setZone(i)}>{item.code} · {item.shortTitle}</button>)}
            </div>
            {model && <div className="aspect-[16/10]"><IllustrationFallback definition={model}/></div>}
          </div>
        </div>
      </Container>
    </section>
  );
}
