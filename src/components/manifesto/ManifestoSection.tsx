import { useState } from 'react';
import { ArrowDown, Plus, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Container } from '@/components/layout';
import { ArchitecturalExperience } from '@/components/architectural-view';
import { PaperSceneFrame } from '@/components/internal-exhibition/PaperSceneFrame';
import { CHAPTER } from '@/config/event';
import { MANIFESTO_CONTENT } from '@/config/manifesto';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { ShowcaseScaleGrid } from '../statistics/ShowcaseScaleGrid';

const { curiosity, creativity, innovation } = MANIFESTO_CONTENT.about.blocks;
const stories = [
  [curiosity.title, 'Ask what a model is testing. Follow a question from the first sketch to a working experiment.'],
  [creativity.title, 'Look closely at the materials and shapes. A change in proportion can turn the same parts into a different design.'],
  [innovation.title, 'Watch a prototype run, then ask its makers which test changed their design and what they would try next.'],
];

export interface ManifestoSectionProps {
  showManifestoBanner?: boolean;
  showStatistics?: boolean;
}

export function ManifestoSection({ showManifestoBanner = true, showStatistics = true }: ManifestoSectionProps) {
  const [replay, setReplay] = useState(0);
  const reduced = useReducedMotion();
  return (
    <section id="about" aria-labelledby="about-title" className="scroll-mt-20">
      <div data-surface="navy" className="bg-navy text-ivory py-9 md:py-14">
        <Container className="grid gap-7 lg:grid-cols-2 lg:gap-14 items-center">
          <div>
            <span className="type-label text-orange">{CHAPTER.about} / About the exhibition</span>
            <h2 id="about-title" className="font-display font-bold tracking-tight leading-none text-[clamp(2.25rem,4.8vw,5rem)] mt-4">
              Learning out loud. <span className="type-editorial-italic text-orange font-normal">On campus.</span>
            </h2>
            {showManifestoBanner && <p className="my-5 text-ivory/85">{MANIFESTO_CONTENT.statement.subnote}</p>}
            {stories.map(([title, story], index) => (
              <details key={title} name="pillars" className="group border-t border-ivory/25">
                <summary className="flex min-h-14 gap-4 items-center cursor-pointer list-none">
                  <span className="type-label text-orange">0{index + 1}</span>
                  <span className="font-display font-semibold text-xl">{title}</span>
                  <Plus className="ml-auto group-open:rotate-45" size={18} aria-hidden />
                </summary>
                <p className="text-sm leading-relaxed text-ivory/85 ml-8 pb-4 max-w-lg">{story}</p>
              </details>
            ))}
            <Link to="/#exhibition" className="inline-flex gap-3 items-center mt-3 min-h-11 font-semibold text-orange underline-offset-4">
              Go to the exhibition hall <ArrowDown size={16} aria-hidden />
            </Link>
          </div>
          <div className="text-navy min-w-0">
            <PaperSceneFrame stampLabel="Scale model" stampSublabel="Exhibition hall" metaRight="Isometric study" tone="white" aspectClass="aspect-[16/10]">
              <ArchitecturalExperience />
            </PaperSceneFrame>
          </div>
        </Container>
      </div>
      {showStatistics && <Container className="py-9 md:py-12">
        <div className="flex items-center justify-between gap-4 mb-6">
          <h3 className="font-display font-semibold tracking-tight leading-tight text-[clamp(1.75rem,3.6vw,3.75rem)]">Exhibition impact report</h3>
          {!reduced && <button type="button" onClick={() => setReplay(n => n + 1)}
            className="inline-flex items-center gap-2 min-h-11 px-3 border border-navy/40 hover:bg-orange cursor-pointer text-sm font-semibold shrink-0"
            aria-label="Replay all impact report animations">
            <RotateCcw size={16} aria-hidden /> Replay
          </button>}
        </div>
        <ShowcaseScaleGrid replayCount={replay} />
      </Container>}
    </section>
  );
}
