import { useEffect, useRef, useState, type RefObject } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/cn';
import {
  createBrandingTimeline,
  type BrandingAnimationController,
  type BrandingRevealState,
} from '../animation/brandingTimeline';
import { BRANDING_CONFIG } from '../config/brandingConfig';

export interface BrandingHandoffHandle {
  readonly timeline: gsap.core.Timeline;
  readonly play: (timeScale?: number) => void;
  readonly pause: () => void;
  readonly reset: () => void;
  readonly seek: (normalizedProgress: number) => void;
  readonly completeImmediately: () => void;
  /** Exposed DOM handles reserved for AN-13 exit transition choreography. */
  readonly rootRef: RefObject<HTMLDivElement | null>;
  readonly wordmarkRef: RefObject<HTMLDivElement | null>;
  readonly accentRef: RefObject<HTMLSpanElement | null>;
}

export interface EntranceBrandingProps {
  /** Renders the optional verified tagline from MENU_EDITORIAL_META.statement. */
  showTagline?: boolean;
  /** Renders immediately in settled state (useful for static / completed inspection). */
  startCompleted?: boolean;
  /**
   * Optional standalone override when rendered without the homepage H1.
   * Defaults to `false` (`aria-hidden="true"`) to avoid duplicate headings.
   */
  isPrimaryLabel?: boolean;
  /** Dev-only reduced-motion preview override (combined with OS preference). */
  forceReducedMotion?: boolean;
  /** Optional alignment inside the upper safe area ('center' | 'start'). */
  align?: 'center' | 'start';
  /** Fired on meaningful reveal state transitions ('HIDDEN' | 'REVEALING' | 'SETTLED'). */
  onStateChange?: (state: BrandingRevealState) => void;
  /** Exposes composable handoff handle for MasterEntranceTimeline & AN-13. */
  onControllerReady?: (handle: BrandingHandoffHandle | null) => void;
  className?: string;
}

/**
 * Accessible HTML screen-space event wordmark overlay for AN-12.
 *
 * Uses architectural overflow masking + GPU-composited GSAP transforms synced
 * directly into AN-10's MasterEntranceTimeline `brandingSlot` (`10.40–11.40s`),
 * positioned in the upper negative-space band reserved by the closing shot.
 *
 * Visual restraint:
 * - Zero modal card, zero backdrop blur, zero glow, zero rainbow gradients.
 * - Strictly ONE accent treatment: a single thin Signature Orange hairline rule.
 * - Official copy strictly sourced from SITE_BRAND: "RRGI TECHEXPO".
 */
export function EntranceBranding({
  showTagline = false,
  startCompleted = false,
  isPrimaryLabel = false,
  forceReducedMotion = false,
  align = 'center',
  onStateChange,
  onControllerReady,
  className,
}: EntranceBrandingProps) {
  const osReducedMotion = useReducedMotion();
  const reducedMotion = osReducedMotion || forceReducedMotion;

  const rootRef = useRef<HTMLDivElement | null>(null);
  const wordmarkRef = useRef<HTMLDivElement | null>(null);
  const prefixRef = useRef<HTMLSpanElement | null>(null);
  const titleRef = useRef<HTMLSpanElement | null>(null);
  const yearRef = useRef<HTMLSpanElement | null>(null);
  const accentRef = useRef<HTMLSpanElement | null>(null);
  const taglineRef = useRef<HTMLParagraphElement | null>(null);

  const controllerRef = useRef<BrandingAnimationController | null>(null);
  const stateCbRef = useRef(onStateChange);
  const readyCbRef = useRef(onControllerReady);
  const [fontsReady, setFontsReady] = useState(false);

  useEffect(() => {
    stateCbRef.current = onStateChange;
    readyCbRef.current = onControllerReady;
  });

  // Non-blocking font readiness guard with capped timeout (zero artificial delay)
  useEffect(() => {
    let active = true;
    const markReady = () => {
      if (active) setFontsReady(true);
    };

    if (typeof document === 'undefined' || !('fonts' in document)) {
      markReady();
      return () => {
        active = false;
      };
    }

    const timer = window.setTimeout(markReady, BRANDING_CONFIG.fontReadyTimeoutMs);
    document.fonts.ready.then(
      () => {
        window.clearTimeout(timer);
        markReady();
      },
      () => {
        window.clearTimeout(timer);
        markReady();
      },
    );

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, []);

  // Build composable GSAP branding controller synced with master timeline
  useEffect(() => {
    const controller = createBrandingTimeline(
      {
        root: rootRef.current,
        accent: accentRef.current,
        primaryLines: [prefixRef.current, titleRef.current],
        year: yearRef.current,
        tagline: showTagline ? taglineRef.current : null,
      },
      {
        reducedMotion,
        showTagline,
        onStateChange: (next) => stateCbRef.current?.(next),
      },
    );
    controllerRef.current = controller;

    if (startCompleted) {
      controller.completeImmediately();
    }

    readyCbRef.current?.({
      timeline: controller.timeline,
      play: (scale) => controller.play(scale),
      pause: () => controller.pause(),
      reset: () => controller.reset(),
      seek: (progress) => controller.seek(progress),
      completeImmediately: () => controller.completeImmediately(),
      rootRef,
      wordmarkRef,
      accentRef,
    });

    return () => {
      readyCbRef.current?.(null);
      controller.destroy();
      controllerRef.current = null;
    };
  }, [reducedMotion, showTagline, startCompleted]);

  const isCentered = align === 'center';

  return (
    <div
      ref={rootRef}
      data-fonts-ready={fontsReady ? 'true' : 'false'}
      data-branding-accent={BRANDING_CONFIG.accentVariant}
      aria-hidden={isPrimaryLabel ? undefined : 'true'}
      role={isPrimaryLabel ? 'img' : 'presentation'}
      aria-label={isPrimaryLabel ? BRANDING_CONFIG.copy.fullName : undefined}
      className={cn(
        'pointer-events-none select-none absolute inset-x-0 top-0 z-10',
        'pl-[max(env(safe-area-inset-left),clamp(0.9rem,4vw,3.5rem))] pr-[max(env(safe-area-inset-right),clamp(0.9rem,4vw,3.5rem))]',
        'pt-[max(env(safe-area-inset-top),clamp(0.95rem,4.2vh,3rem))]',
        'opacity-0 will-change-transform',
        isCentered ? 'flex flex-col items-center text-center' : 'flex flex-col items-start text-left',
        className,
      )}
    >
      <div
        ref={wordmarkRef}
        className={cn(
          'flex flex-col gap-[clamp(0.35rem,0.9vh,0.65rem)] max-w-[92%]',
          isCentered ? 'items-center' : 'items-start',
        )}
      >
        {/* Primary editorial wordmark — universal brand colors on crisp white plate */}
        <div
          className={cn(
            'overflow-hidden flex flex-col sm:flex-row sm:items-baseline sm:gap-[0.3em] bg-white px-4 py-2 rounded-[6px]',
            isCentered ? 'items-center' : 'items-start',
          )}
        >
          <span
            ref={prefixRef}
            className="inline-block font-brand font-extrabold uppercase tracking-[-0.035em] leading-[0.98] text-[clamp(1.1rem,3.2vw,2.75rem)] will-change-transform text-brand-rrgi"
          >
            {BRANDING_CONFIG.copy.prefix}
          </span>
          <span
            ref={titleRef}
            className="inline-block font-brand font-extrabold uppercase tracking-[-0.035em] leading-[0.98] text-[clamp(1.1rem,3.2vw,2.75rem)] will-change-transform"
          >
            <span className="text-brand-tech">TECH</span>
            <span className="text-brand-expo">EXPO</span>
          </span>
        </div>

        {/* Architectural datum line (single Signature Orange accent) + optional year */}
        <div
          className={cn(
            'flex items-center',
            BRANDING_CONFIG.copy.year && 'gap-[clamp(0.65rem,1.4vw,1.1rem)]',
            isCentered ? 'justify-center' : 'justify-start',
          )}
        >
          <span
            ref={accentRef}
            className="block h-[2px] w-[clamp(2.5rem,5.5vw,4.5rem)] origin-left will-change-transform"
            style={{ backgroundColor: BRANDING_CONFIG.colors.accentRule }}
          />
          {BRANDING_CONFIG.copy.year && (
            <span className="overflow-hidden inline-flex items-center">
              <span
                ref={yearRef}
                className="inline-block font-display font-medium tabular-nums tracking-[0.18em] leading-none text-[clamp(0.875rem,1.55vw,1.25rem)] will-change-transform"
                style={{ color: BRANDING_CONFIG.colors.primaryText }}
              >
                {BRANDING_CONFIG.copy.year}
              </span>
            </span>
          )}
        </div>

        {/* Optional verified tagline — exact MENU_EDITORIAL_META.statement */}
        {showTagline && (
          <div className="overflow-hidden mt-[clamp(0.15rem,0.5vh,0.4rem)]">
            <p
              ref={taglineRef}
              className="m-0 font-editorial italic font-normal leading-[1.3] text-[clamp(0.8125rem,1.2vw,1rem)] will-change-transform"
              style={{ color: BRANDING_CONFIG.colors.taglineText }}
            >
              {BRANDING_CONFIG.copy.tagline}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
