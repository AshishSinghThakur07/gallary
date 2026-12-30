import { lazy, useState } from 'react';
import { DeferredScene } from '@/components/internal-exhibition/DeferredScene';
import { getIllustrationDefinition, IllustrationFallback } from '@/components/engineering-illustrations';
import { EXHIBITION_THEMES as themes } from './config/exhibitionThemes';
import './themes.css';

const Viewer = lazy(
  () => import('@/components/engineering-illustrations/components/EngineeringIllustrationViewer'),
);

export function InteractiveExhibition() {
  const [active, setActive] = useState(themes[0]);
  const definition = getIllustrationDefinition(active.id)!;

  return (
    <>
      <h2 id="explore-exhibition-heading" className="type-section-arch mb-6">Engineering themes</h2>
      <div className="theme-browser">
        <div role="group" aria-label="Engineering themes" className="theme-picker">
          {themes.map((theme) => (
            <button
              key={theme.id}
              type="button"
              aria-pressed={active.id === theme.id}
              aria-controls="theme-viewer"
              aria-label={theme.title}
              data-number={theme.code}
              onClick={() => setActive(theme)}
            >
              <span className="hidden lg:inline">{theme.title}</span>
              <span className="lg:hidden">{theme.shortTitle}</span>
            </button>
          ))}
        </div>
        <div id="theme-viewer" className="theme-viewer">
          <p className="sr-only" role="status">{active.title}</p>
          <DeferredScene fallback={<IllustrationFallback definition={definition} />}>
            <Viewer definition={definition} minimal className="h-full" />
          </DeferredScene>
        </div>
      </div>
    </>
  );
}
