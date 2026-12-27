import { createContext, useContext } from 'react';
import type { EntranceRendererMode } from '../fallback/config/svgSceneConfig';

export interface RendererSlotAPI {
  readonly activeMode: EntranceRendererMode;
  readonly isGenerationCurrent: (gen: number) => boolean;
  readonly generation: number;
  readonly markReady: () => void;
  readonly markPlaying: () => void;
  readonly markTransitioning: () => void;
  readonly complete: () => void;
  readonly reportFailure: () => void;
}

export const EntranceSlotContext = createContext<RendererSlotAPI | null>(null);

/**
 * Child renderers (`FULL_3D`, `OPTIMIZED_3D`, `SVG`, `STATIC`) consume the
 * authoritative controller slot API via Context (idiomatic React 19 pattern).
 * Extracted from `EntranceController.tsx` so Fast Refresh has zero warnings.
 */
export function useEntranceSlot(): RendererSlotAPI | null {
  return useContext(EntranceSlotContext);
}
