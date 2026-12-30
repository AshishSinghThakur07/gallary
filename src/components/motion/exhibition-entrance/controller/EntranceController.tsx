import { SVGExhibitionScene } from '../fallback/SVGExhibitionScene';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { ACCESSIBILITY_CONFIG } from '../config/accessibilityConfig';
import {
  ENTRANCE_POLICY,
  type SessionOutcome,
} from '../config/entrancePolicy';
import { TRANSITION_CONFIG } from '../config/transitionConfig';
import type { EntranceRendererMode } from '../fallback/config/svgSceneConfig';
import { useEntranceEligibility } from '../hooks/useEntranceEligibility';
import { useEntranceTimeout } from '../hooks/useEntranceTimeout';
import { useFocusRestoration } from '../hooks/useFocusRestoration';
import { usePageVisibility } from '../hooks/usePageVisibility';
import { SkipEntranceButton } from '../ui/SkipEntranceButton';
import { applyTemporaryInert } from '../utils/accessibilityUtils';
import { writeEntranceSession } from '../utils/sessionStorageUtils';
import {
  EntranceSlotContext,
  type RendererSlotAPI,
} from './entranceSlotContext';
import {
  canControllerTransition,
  getNextFallbackMode,
  isControllerTerminal,
  type ControllerLifecycleState,
  type ControllerTerminalState,
} from './entranceStateMachine';

export interface EntranceControllerProps {
  /** Current router pathname used for route eligibility (defaults to '/'). */
  pathname?: string;
  /** Disables sessionStorage writes & ignores saved markers (DEV preview only). */
  devPreviewMode?: boolean;
  /** Explicit renderer override (DEV preview only). */
  forceMode?: EntranceRendererMode | null;
  /** Prevents Escape key shortcut from colliding with active modals/menus. */
  isExternalDialogOpen?: boolean;
  /** Optional scroll lock while active (restores exact prior value safely). */
  lockScroll?: boolean;
  /** Lazy ReactNode slot for 3D experience (`FULL_3D` | `OPTIMIZED_3D`). */
  render3D?: ReactNode;
  /** Lazy ReactNode slot for lightweight SVG fallback (`SVG`). */
  renderSVG?: ReactNode;
  /** Minimal ReactNode slot for zero-animation static fallback (`STATIC`). */
  renderStatic?: ReactNode;
  /** Fired on every lifecycle state transition. */
  onStateChange?: (state: ControllerLifecycleState, mode: EntranceRendererMode) => void;
  /** Fired strictly once when the controller enters a terminal state. */
  onTerminate?: (
    state: ControllerTerminalState,
    outcome: SessionOutcome,
    mode: EntranceRendererMode,
  ) => void;
}

/**
 * Authoritative AN-16 operational controller orchestrating:
 * - Route eligibility -> session marker -> reduced motion -> capability selection
 * - Non-blocking render slots (prevents eager Three.js imports when bypassed)
 * - Generation-token cancellation against stale async imports / callbacks
 * - Single idempotent terminal transition + fail-open initialization & total deadlines
 * - Safe scroll lock, bfcache handling, tab visibility reconciliation, & Skip intro
 */
export function EntranceController({
  pathname = '/',
  devPreviewMode = false,
  forceMode = null,
  isExternalDialogOpen = false,
  lockScroll = false,
  render3D,
  renderSVG,
  renderStatic,
  onStateChange,
  onTerminate,
}: EntranceControllerProps) {
  const prefersReducedMotion = useReducedMotion();
  const eligibility = useEntranceEligibility({
    pathname,
    ignoreSession: devPreviewMode,
    forceMode,
  });

  const initialMode = eligibility.selection.mode;
  const initialTerminal = initialMode === 'BYPASS';

  const [state, setState] = useState<ControllerLifecycleState>(
    initialTerminal ? 'BYPASSED' : 'INITIALISING',
  );
  const [activeMode, setActiveMode] = useState<EntranceRendererMode>(initialMode);
  const [generation, setGeneration] = useState(1);

  const stateRef = useRef<ControllerLifecycleState>(state);
  const modeRef = useRef<EntranceRendererMode>(activeMode);
  const generationRef = useRef(1);
  const isMountedRef = useRef(true);
  const terminatedRef = useRef(initialTerminal);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const prevOverflowRef = useRef<string | null>(null);
  const prevHtmlOverflowRef = useRef<string | null>(null);
  const prevPaddingRightRef = useRef<string | null>(null);
  const appliedOverflowRef = useRef<string | null>(null);
  const restoreInertRef = useRef<(() => void) | null>(null);

  const isBlockingActive = !isControllerTerminal(state) && activeMode !== 'BYPASS';
  const { restoreFocus } = useFocusRestoration(isBlockingActive && !devPreviewMode);

  const stateCbRef = useRef(onStateChange);
  const terminateCbRef = useRef(onTerminate);

  useEffect(() => {
    stateCbRef.current = onStateChange;
    terminateCbRef.current = onTerminate;
  });

  const restoreScroll = useCallback(() => {
    if (typeof document === 'undefined' || prevOverflowRef.current === null) return;
    // Restore ONLY if no external menu/dialog subsequently took ownership
    if (document.body.style.overflow === appliedOverflowRef.current) {
      document.body.style.overflow = prevOverflowRef.current;
      if (prevPaddingRightRef.current !== null) {
        document.body.style.paddingRight = prevPaddingRightRef.current;
      }
    }
    if (
      prevHtmlOverflowRef.current !== null &&
      document.documentElement.style.overflow === appliedOverflowRef.current
    ) {
      document.documentElement.style.overflow = prevHtmlOverflowRef.current;
    }
    prevOverflowRef.current = null;
    prevHtmlOverflowRef.current = null;
    prevPaddingRightRef.current = null;
    appliedOverflowRef.current = null;
  }, []);

  const transitionTo = useCallback((next: ControllerLifecycleState): boolean => {
    if (!canControllerTransition(stateRef.current, next)) return false;
    stateRef.current = next;
    setState(next);
    stateCbRef.current?.(next, modeRef.current);
    return true;
  }, []);

  const finalizeRef = useRef<
    (terminal: ControllerTerminalState, outcome: SessionOutcome) => void
  >(() => {});

  const timeouts = useEntranceTimeout({
    onInitTimeout: () => {
      if (terminatedRef.current) return;
      if (stateRef.current !== 'INITIALISING') return;
      const next = getNextFallbackMode(
        modeRef.current,
        timeouts.getRemainingBudgetMs(),
      );
      if (next === 'BYPASS') {
        finalizeRef.current('FAILED_OPEN', 'failed-open');
        return;
      }
      generationRef.current += 1;
      setGeneration(generationRef.current);
      modeRef.current = next;
      setActiveMode(next);
      transitionTo('FALLBACK');
    },
    onTotalDeadline: () => {
      if (terminatedRef.current) return;
      finalizeRef.current('FAILED_OPEN', 'failed-open');
    },
  });

  const finalize = useCallback(
    (terminal: ControllerTerminalState, outcome: SessionOutcome) => {
      if (terminatedRef.current) return;
      terminatedRef.current = true;
      generationRef.current += 1;
      timeouts.clearAllTimers();
      restoreInertRef.current?.();
      restoreInertRef.current = null;
      restoreScroll();
      restoreFocus();
      stateRef.current = terminal;
      setState(terminal);
      if (!devPreviewMode) {
        writeEntranceSession(outcome);
      }
      stateCbRef.current?.(terminal, modeRef.current);
      terminateCbRef.current?.(terminal, outcome, modeRef.current);
    },
    [devPreviewMode, restoreScroll, restoreFocus, timeouts],
  );

  useEffect(() => {
    finalizeRef.current = finalize;
  }, [finalize]);

  // Start single authoritative initialization & overall deadline timers once
  useEffect(() => {
    if (initialTerminal || terminatedRef.current) return;
    timeouts.startTotalDeadline(
      modeRef.current === 'SVG'
        ? ENTRANCE_POLICY.svgDeadlineMs
        : ENTRANCE_POLICY.totalDeadlineMs,
    );
    if (modeRef.current === 'FULL_3D' || modeRef.current === 'OPTIMIZED_3D') {
      timeouts.startInitTimer();
    }
    return () => {
      timeouts.clearAllTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTerminal]);

  // Safe temporary background `inert` isolation (Option A: prevents invisible tab behind overlay)
  useEffect(() => {
    if (!isBlockingActive || devPreviewMode) {
      restoreInertRef.current?.();
      restoreInertRef.current = null;
      return;
    }
    restoreInertRef.current = applyTemporaryInert(
      ACCESSIBILITY_CONFIG.inertSelectors,
      containerRef.current,
    );
    return () => {
      restoreInertRef.current?.();
      restoreInertRef.current = null;
    };
  }, [isBlockingActive, devPreviewMode]);

  // Safe scroll lock management (never fights external menu/dialog locks)
  useEffect(() => {
    if (!lockScroll || isControllerTerminal(state)) {
      restoreScroll();
      return;
    }
    if (typeof document !== 'undefined' && prevOverflowRef.current === null) {
      const scrollbarWidth = Math.max(0, window.innerWidth - document.documentElement.clientWidth);
      prevOverflowRef.current = document.body.style.overflow;
      prevHtmlOverflowRef.current = document.documentElement.style.overflow;
      prevPaddingRightRef.current = document.body.style.paddingRight;
      appliedOverflowRef.current = 'hidden';
      if (scrollbarWidth > 0) {
        document.body.style.paddingRight = `${scrollbarWidth}px`;
      }
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
    }
    return () => {
      restoreScroll();
    };
  }, [lockScroll, state, restoreScroll]);

  // Mid-playback reduced-motion flip bypasses immediately
  useEffect(() => {
    if (
      prefersReducedMotion &&
      ENTRANCE_POLICY.bypassOnReducedMotion &&
      !devPreviewMode &&
      !terminatedRef.current
    ) {
      finalize('BYPASSED', 'reduced-motion');
    }
  }, [prefersReducedMotion, devPreviewMode, finalize]);

  // Reconcile tab backgrounding against overall deadline on resume
  usePageVisibility((hidden) => {
    if (terminatedRef.current) return;
    if (!hidden && timeouts.getRemainingBudgetMs() <= 0) {
      finalize('FAILED_OPEN', 'failed-open');
    }
  });

  // Guard against bfcache restoration replaying a finished entrance
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted && !terminatedRef.current && !devPreviewMode) {
        finalize('BYPASSED', 'bypassed');
      }
    };
    window.addEventListener('pageshow', handlePageShow);
    return () => window.removeEventListener('pageshow', handlePageShow);
  }, [devPreviewMode, finalize]);

  // Optional non-conflicting Escape shortcut (yields to open menus/modals)
  useEffect(() => {
    if (
      !ENTRANCE_POLICY.allowEscapeKeyDismiss ||
      isExternalDialogOpen ||
      isControllerTerminal(state)
    ) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !terminatedRef.current) {
        finalize('SKIPPED', 'skipped');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isExternalDialogOpen, state, finalize]);

  // Invalidate any pending async callbacks STRICTLY on true unmount (never on re-render)
  const restoreScrollRef = useRef(restoreScroll);
  const clearTimersRef = useRef(timeouts.clearAllTimers);
  useEffect(() => {
    restoreScrollRef.current = restoreScroll;
    clearTimersRef.current = timeouts.clearAllTimers;
  });
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      restoreScrollRef.current();
      clearTimersRef.current();
    };
  }, []);

  const isGenerationCurrent = useCallback(
    (gen: number) =>
      isMountedRef.current && gen === generationRef.current && !terminatedRef.current,
    [],
  );

  const markReady = useCallback(() => {
    if (terminatedRef.current) return;
    timeouts.clearInitTimer();
    transitionTo('READY');
  }, [timeouts, transitionTo]);

  const markPlaying = useCallback(() => {
    if (terminatedRef.current) return;
    timeouts.clearInitTimer();
    transitionTo('PLAYING');
  }, [timeouts, transitionTo]);

  const markTransitioning = useCallback(() => {
    if (terminatedRef.current) return;
    transitionTo('TRANSITIONING');
  }, [transitionTo]);

  const handleCompleteSlot = useCallback(() => {
    if (terminatedRef.current) return;
    const isFallback = modeRef.current === 'SVG' || modeRef.current === 'STATIC';
    finalize('COMPLETED', isFallback ? 'fallback-completed' : 'completed');
  }, [finalize]);

  const reportFailure = useCallback(() => {
    if (terminatedRef.current) return;
    timeouts.clearInitTimer();
    const next = getNextFallbackMode(
      modeRef.current,
      timeouts.getRemainingBudgetMs(),
    );
    if (next === 'BYPASS') {
      finalize('FAILED_OPEN', 'failed-open');
      return;
    }
    generationRef.current += 1;
    setGeneration(generationRef.current);
    modeRef.current = next;
    setActiveMode(next);
    transitionTo('FALLBACK');
  }, [timeouts, finalize, transitionTo]);

  const slotApi = useMemo<RendererSlotAPI>(
    () => ({
      activeMode,
      generation,
      isGenerationCurrent,
      markReady,
      markPlaying,
      markTransitioning,
      complete: handleCompleteSlot,
      reportFailure,
    }),
    [
      activeMode,
      generation,
      isGenerationCurrent,
      markReady,
      markPlaying,
      markTransitioning,
      handleCompleteSlot,
      reportFailure,
    ],
  );

  if (isControllerTerminal(state) || activeMode === 'BYPASS') {
    return null;
  }

  return (
    <div
      ref={containerRef}
      data-entrance-controller
      data-entrance-state={state}
      data-entrance-mode={activeMode}
      className="fixed inset-0 z-[var(--z-entrance)] pointer-events-auto overflow-hidden"
      style={{
        backgroundColor:
          state === 'TRANSITIONING'
            ? 'transparent'
            : TRANSITION_CONFIG.colors.panelSurface,
      }}
    >
      <EntranceSlotContext.Provider value={slotApi}>
        <div className="relative w-full h-full">
          {(activeMode === 'FULL_3D' || activeMode === 'OPTIMIZED_3D') && render3D}
          {activeMode === 'SVG' && renderSVG}
          {activeMode === 'STATIC' && renderStatic}
          {state === 'INITIALISING' && activeMode !== 'STATIC' && (
            <div aria-hidden="true" className="absolute inset-0 pointer-events-none bg-navy">
              <SVGExhibitionScene startCompleted />
            </div>
          )}
        </div>
      </EntranceSlotContext.Provider>

      {/* Subtle bottom-left editorial identifier (fades out cleanly before doors part) */}
      <div
        aria-hidden="true"
        className="fixed pointer-events-none select-none flex flex-col justify-center min-h-11 px-2 sm:px-3 py-2 gap-1.5 bg-[#101827]/90 border-l-2 border-orange max-w-[calc(100vw-12.5rem)] sm:max-w-none left-[max(env(safe-area-inset-left),clamp(1rem,3vw,2.25rem))] bottom-[max(env(safe-area-inset-bottom),clamp(1.25rem,3.2vh,2.25rem))]"
        style={{
          zIndex: TRANSITION_CONFIG.layers.controls,
          opacity: state === 'TRANSITIONING' ? 0 : 1,
          transition: 'opacity var(--duration-micro) var(--ease-exit)',
        }}
      >
        <span className="font-display font-bold uppercase text-[0.625rem] sm:text-xs tracking-[0.10em] text-ivory leading-none">
          RRGI TECHEXPO
        </span>
        <span className="hidden sm:block font-sans font-medium uppercase text-[0.625rem] tracking-[0.2em] text-ivory/80 leading-none">
          Engineering • Innovation • Technology
        </span>
      </div>

      {/* Immediately accessible skip button (fades quietly during final door reveal) */}
      <div
        style={{
          opacity: state === 'TRANSITIONING' ? 0 : 1,
          pointerEvents: state === 'TRANSITIONING' ? 'none' : 'auto',
          transition: 'opacity var(--duration-micro) var(--ease-exit)',
        }}
      >
        <SkipEntranceButton onSkip={() => finalize('SKIPPED', 'skipped')} />
      </div>
    </div>
  );
}
