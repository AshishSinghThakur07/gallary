import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/cn';
import { ENTRANCE_POLICY } from '../config/entrancePolicy';
import { TRANSITION_CONFIG } from '../config/transitionConfig';

export interface SkipEntranceButtonProps {
  /** Invoked immediately on click, Enter, or Space activation. */
  onSkip: () => void;
  /** Optional custom positioning override (defaults to bottom-right safe area). */
  className?: string;
}

/**
 * Accessible, immediately available skip button rendered above the entrance
 * overlay in the bottom-right safe area. Zero glassmorphism, >=44px touch
 * target, crisp keyboard focus indicator, and official brand tokens.
 */
export function SkipEntranceButton({
  onSkip,
  className,
}: SkipEntranceButtonProps) {
  return (
    <button
      type="button"
      onClick={onSkip}
      data-entrance-skip
      data-entrance-control
      className={cn(
        'fixed pointer-events-auto cursor-pointer inline-flex items-center justify-center gap-2',
        'min-h-[44px] min-w-[44px] max-w-[calc(100vw-2rem)] px-4 py-2 rounded-none',
        'border border-ivory/60 bg-navy text-ivory',
        'type-label tracking-[0.14em] uppercase leading-none whitespace-nowrap',
        'transition-colors duration-150 ease-[var(--ease-standard)]',
        'hover:border-orange hover:text-orange',
        'focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2',
        'right-[max(env(safe-area-inset-right),clamp(1rem,3vw,2rem))]',
        'bottom-[max(env(safe-area-inset-bottom),clamp(1rem,3vh,2rem))]',
        className,
      )}
      style={{ zIndex: TRANSITION_CONFIG.layers.controls }}
    >
      <span>{ENTRANCE_POLICY.skipButtonLabel}</span>
      <ArrowRight size={13} strokeWidth={2} aria-hidden="true" />
    </button>
  );
}
