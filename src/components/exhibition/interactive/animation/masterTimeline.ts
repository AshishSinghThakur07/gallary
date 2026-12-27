export interface MasterTimelineSlot {
  setTransition(tl: gsap.core.Timeline | null): void;
  setDemonstration(tl: gsap.core.Timeline | null): void;
  cancelTransition(): void;
  cancelDemonstration(): void;
  cancelAll(): void;
}

/**
 * Authoritative single-slot GSAP timeline guard.
 * Guarantees at most ONE camera transition and ONE active demonstration
 * timeline can run at any time inside the interactive exhibition.
 */
export function createMasterTimelineSlot(): MasterTimelineSlot {
  let activeTransition: gsap.core.Timeline | null = null;
  let activeDemo: gsap.core.Timeline | null = null;

  return {
    setTransition(tl) {
      activeTransition?.kill();
      activeTransition = tl;
    },
    setDemonstration(tl) {
      activeDemo?.kill();
      activeDemo = tl;
    },
    cancelTransition() {
      activeTransition?.kill();
      activeTransition = null;
    },
    cancelDemonstration() {
      activeDemo?.kill();
      activeDemo = null;
    },
    cancelAll() {
      activeTransition?.kill();
      activeTransition = null;
      activeDemo?.kill();
      activeDemo = null;
    },
  };
}
