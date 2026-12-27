import { useCallback, useEffect, useRef } from 'react';
import { ACCESSIBILITY_CONFIG } from '../config/accessibilityConfig';

/**
 * Captures valid prior focus when the entrance activates and restores focus
 * safely with `preventScroll: true` upon dismissal — falling back to
 * `#main-content` rather than blindly focusing `document.body`.
 */
export function useFocusRestoration(active: boolean): {
  readonly restoreFocus: () => void;
} {
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const restoredRef = useRef(false);

  useEffect(() => {
    if (!active || typeof document === 'undefined') return;
    restoredRef.current = false;
    const current = document.activeElement;
    if (
      current instanceof HTMLElement &&
      current !== document.body &&
      current !== document.documentElement
    ) {
      previousFocusRef.current = current;
    } else {
      previousFocusRef.current = null;
    }
  }, [active]);

  const restoreFocus = useCallback(() => {
    if (restoredRef.current || typeof document === 'undefined') return;
    restoredRef.current = true;

    const prev = previousFocusRef.current;
    previousFocusRef.current = null;

    if (prev && prev.isConnected && !prev.hasAttribute('inert')) {
      try {
        prev.focus({ preventScroll: true });
        return;
      } catch {
        // Fall through to safe landmark fallback
      }
    }

    const fallback = document.querySelector<HTMLElement>(
      ACCESSIBILITY_CONFIG.restoreFallbackSelector,
    );
    if (fallback && !fallback.hasAttribute('inert')) {
      try {
        fallback.focus({ preventScroll: true });
      } catch {
        // No-op if environment refuses programmatic focus
      }
    }
  }, []);

  return { restoreFocus };
}
