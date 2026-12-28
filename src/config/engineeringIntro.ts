import { MENU_EDITORIAL_META, SITE_BRAND } from '@/config/navigation';

/**
 * Typed frontend configuration for Experience B — the pre-rendered
 * "One Journey. Multiple Disciplines." cinematic engineering intro (`EI-28`–`EI-29`).
 *
 * IMPORTANT: No video URLs are marked active until real compressed files exist
 * under `public/media/engineering-journey/`. While `hasAvailableMedia` is false,
 * `BrandedEntrance` safely renders the lightweight static branding fallback so
 * zero broken 404 media requests are ever issued.
 */
export interface EngineeringIntroMediaSources {
  readonly desktopMp4: string | null;
  readonly mobileMp4: string | null;
  readonly posterDesktop: string | null;
  readonly posterMobile: string | null;
}

export interface EngineeringIntroConfig {
  readonly enabled: boolean;
  readonly hasAvailableMedia: boolean;
  readonly eventName: string;
  /** Reuses verified site tagline from `navigation.ts:118` (`MENU_EDITORIAL_META.statement`). */
  readonly tagline: string;
  readonly shortDurationSec: number;
  readonly fullDurationSec: number;
  readonly fps: 30;
  readonly muted: true;
  readonly playsInline: true;
  readonly initTimeoutMs: number;
  readonly stallTimeoutMs: number;
  readonly sessionKey: string;
  readonly eligibleRoutes: readonly string[];
  readonly bypassOnReducedMotion: boolean;
  readonly allowEscapeKeyDismiss: boolean;
  readonly skipButtonLabel: string;
  readonly sources: {
    readonly intro: EngineeringIntroMediaSources;
    readonly full: EngineeringIntroMediaSources;
  };
  /** Accessible summary describing the complete journey for screen readers / non-video contexts. */
  readonly narrativeDescription: string;
  /** Exact EI-28 target paths inside `public/media/engineering-journey/`. */
  readonly plannedPublicPaths: {
    readonly introDesktop: string;
    readonly introMobile: string;
    readonly filmDesktop: string;
    readonly filmMobile: string;
    readonly introPosterDesktop: string;
    readonly introPosterMobile: string;
    readonly filmPosterDesktop: string;
    readonly filmPosterMobile: string;
  };
}

export const ENGINEERING_INTRO_CONFIG: EngineeringIntroConfig = {
  enabled: false,
  hasAvailableMedia: false,
  eventName: SITE_BRAND.fullName,
  tagline: MENU_EDITORIAL_META.statement,
  shortDurationSec: 8.0,
  fullDurationSec: 25.0,
  fps: 30,
  muted: true,
  playsInline: true,
  initTimeoutMs: 3200,
  stallTimeoutMs: 4500,
  sessionKey: 'rrgi-exhibition-2026-intro-v1',
  eligibleRoutes: ['/'],
  bypassOnReducedMotion: true,
  allowEscapeKeyDismiss: true,
  skipButtonLabel: 'Skip intro',
  sources: {
    intro: {
      desktopMp4: null,
      mobileMp4: null,
      posterDesktop: null,
      posterMobile: null,
    },
    full: {
      desktopMp4: null,
      mobileMp4: null,
      posterDesktop: null,
      posterMobile: null,
    },
  },
  narrativeDescription:
    'Electronic circuit signals activate a six-axis industrial robotic arm, which assembles an inline-four engine and installs it alongside an electric motor into a compact hybrid vehicle. Solar panels unfold to charge a modular battery pack that the robot seats inside the vehicle. The completed car drives across a newly constructed cable-stayed bridge to an institutional research building, where a student exits, enters a laboratory, and releases an orange droplet into a clear beaker. The expanding liquid ripple resolves into the official RRGI EXHIBITION 2026 identity.',
  plannedPublicPaths: {
    introDesktop: '/media/engineering-journey/intro-desktop.mp4',
    introMobile: '/media/engineering-journey/intro-mobile.mp4',
    filmDesktop: '/media/engineering-journey/film-desktop.mp4',
    filmMobile: '/media/engineering-journey/film-mobile.mp4',
    introPosterDesktop: '/media/engineering-journey/intro-desktop.webp',
    introPosterMobile: '/media/engineering-journey/intro-mobile.webp',
    filmPosterDesktop: '/media/engineering-journey/film-desktop.webp',
    filmPosterMobile: '/media/engineering-journey/film-mobile.webp',
  },
} as const;

export function selectEngineeringVideoSource(
  sources: EngineeringIntroMediaSources,
): { src: string | null; poster: string | null } {
  if (typeof window === 'undefined') {
    return { src: sources.desktopMp4, poster: sources.posterDesktop };
  }
  const isMobilePortrait =
    window.innerWidth < 768 && window.innerHeight >= window.innerWidth;
  return isMobilePortrait && sources.mobileMp4
    ? { src: sources.mobileMp4, poster: sources.posterMobile ?? sources.posterDesktop }
    : { src: sources.desktopMp4, poster: sources.posterDesktop };
}

export function shouldBypassForDataSaver(): boolean {
  if (typeof navigator === 'undefined') return false;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return Boolean(conn?.saveData);
}

export function recordIntroSession(outcome: 'completed' | 'skipped' | 'fallback'): void {
  try {
    window.sessionStorage.setItem(
      ENGINEERING_INTRO_CONFIG.sessionKey,
      JSON.stringify({ v: 1, outcome, ts: Date.now() }),
    );
  } catch {
    // Gracefully ignore unavailable sessionStorage (private/sandboxed contexts)
  }
}
