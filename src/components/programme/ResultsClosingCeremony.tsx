import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { ResultDeclarationAnimation } from './ExhibitionPhaseAnimations';
import { PrizeClosingFinaleAnimation } from './ExhibitionFinaleAnimation';

/**
 * Day 2, 06 — Unified Results & Closing Ceremony tile.
 * Preserves BOTH original animations in a coordinated seamless sequence:
 *  - Sequence A (0–5.9s): Official result envelope opens and reveals RESULT DECLARATION
 *  - Sequences B–E (5.9s+): Ceremonial stage, burgundy curtains part, trophy rises,
 *    supporting awards appear & closing composition settles cleanly.
 * Click/tap anywhere on the tile replays the full sequence from Sequence A.
 */
export function ResultsClosingCeremonyAnimation() {
  const reduced = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<'results' | 'ceremony'>('results');
  const [seed, setSeed] = useState(0);
  const [hasEntered, setHasEntered] = useState(() => typeof IntersectionObserver === 'undefined');
  const activePhase = reduced ? 'ceremony' : phase;

  useEffect(() => {
    if (hasEntered || reduced) return;
    const el = wrapRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setHasEntered(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [hasEntered, reduced]);

  useEffect(() => {
    if (reduced || !hasEntered || phase === 'ceremony') return;
    // Play full Sequence A (envelope open at 2.05s, display at 3.7s, title at 4.8s, sheen at 5.6s)
    // before smoothly crossfading into fresh Closing Ceremony curtain-part & trophy-rise.
    const timer = window.setTimeout(() => setPhase('ceremony'), 5900);
    return () => window.clearTimeout(timer);
  }, [reduced, hasEntered, phase, seed]);

  const handleReplay = () => {
    if (reduced) return;
    setPhase('results');
    setSeed((s) => s + 1);
  };

  return (
    <div
      ref={wrapRef}
      role={reduced ? 'img' : 'button'}
      tabIndex={reduced ? undefined : 0}
      aria-label={
        reduced
          ? 'Results declaration, prize distribution and closing ceremony'
          : 'Replay Results and Closing Ceremony'
      }
      data-ceremony-phase={activePhase}
      onClick={reduced ? undefined : handleReplay}
      onKeyDown={
        reduced
          ? undefined
          : (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleReplay();
              }
            }
      }
      className="relative w-full h-full overflow-hidden bg-[#FDFBF7] [&[role=button]]:cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-[-2px]"
    >
      {/* Sequence A — Result Declaration envelope & announcement */}
      <div
        aria-hidden={activePhase !== 'results'}
        className="pointer-events-none absolute inset-0 transition-[opacity,transform] duration-[700ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{
          opacity: activePhase === 'results' ? 1 : 0,
          transform: activePhase === 'results' ? 'scale(1)' : 'scale(0.985)',
        }}
      >
        <ResultDeclarationAnimation key={`res-${seed}`} interactive={false} />
      </div>

      {/* Sequences B–E — Ceremonial stage, mounted on handoff (or immediately under reduced motion) */}
      {activePhase === 'ceremony' && (
        <div
          aria-hidden={false}
          className="pointer-events-none absolute inset-0 transition-[opacity,transform] duration-[750ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{
            opacity: 1,
            transform: 'scale(1)',
          }}
        >
          <PrizeClosingFinaleAnimation key={`cer-${seed}`} interactive={false} />
        </div>
      )}
    </div>
  );
}
