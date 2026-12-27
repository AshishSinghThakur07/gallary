import { GSAP_EASE, MOTION_DURATION_MS, MOTION_STAGGER_MS } from '@/lib/motion';

/**
 * Centralized motion tokens for the Cinematic Isometric Exhibition Assembly.
 * Reuses repository GSAP easing and duration foundations without introducing
 * playful bounce or elastic springs.
 */

export const ENTRANCE_DURATION_SEC = {
  instant: 0,
  micro: MOTION_DURATION_MS.hoverFast / 1000,    // 0.16s
  fast: MOTION_DURATION_MS.micro / 1000,         // 0.28s
  standard: 0.45,
  assembly: 0.8,
  reveal: MOTION_DURATION_MS.reveal / 1000,      // 0.75s
  cinematic: MOTION_DURATION_MS.cinematic / 1000, // 1.00s
} as const;

export const ENTRANCE_EASING = {
  smoothEntrance: GSAP_EASE.entrance, // 'power3.out'
  mechanicalMove: 'power2.inOut',
  architecturalEmerge: 'power3.inOut',
  componentPlacement: 'power2.out',
  cameraAccelerate: 'sine.inOut',
  cameraDecelerate: 'expo.out',
  brandingReveal: GSAP_EASE.entrance, // 'power3.out'
  overlayExit: GSAP_EASE.panel,       // 'power2.inOut'
} as const;

export const ENTRANCE_STAGGER_SEC = {
  micro: MOTION_STAGGER_MS.tight / 1000,       // 0.05s
  structural: MOTION_STAGGER_MS.base / 1000,   // 0.07s
  exhibit: MOTION_STAGGER_MS.wide / 1000,      // 0.09s
  sequentialAssembly: 0.12,
} as const;
