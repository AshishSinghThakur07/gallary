import { MENU_EDITORIAL_META, SITE_BRAND } from '@/config/navigation';
import { ENTRANCE_CONFIG } from './entranceConfig';
import { ENTRANCE_COLOR_TOKENS } from './materialTokens';
import { ENTRANCE_EASING } from './motionTokens';
import { MASTER_TIMELINE_CONFIG } from './timelineConfig';

/**
 * Single authoritative configuration for the AN-12 Premium Branding Reveal.
 *
 * Copy is sourced strictly from `SITE_BRAND` and `MENU_EDITORIAL_META` in
 * `src/config/navigation.ts` — no invented taglines or alternate event names.
 * Accent policy: ONE restrained accent treatment (a single thin Signature
 * Orange architectural hairline rule). The wordmark remains pure Warm Ivory.
 */
const BRAND_TOKENS = SITE_BRAND.fullName.split(' ');

export const BRANDING_CONFIG = {
  copy: {
    /** Official canonical event name: 'RRGI EXHIBITION 2026' */
    fullName: SITE_BRAND.fullName,
    /** Primary wordmark tokens derived directly from SITE_BRAND.fullName */
    prefix: BRAND_TOKENS[0] ?? 'RRGI',
    title: BRAND_TOKENS[1] ?? 'EXHIBITION',
    year: BRAND_TOKENS[2] ?? '2026',
    /** Verified approved tagline reused verbatim from MENU_EDITORIAL_META */
    tagline: MENU_EDITORIAL_META.statement,
  },

  /**
   * Local 0.00–1.25s choreography synced 1:1 with
   * `MASTER_TIMELINE_CONFIG.slots.branding` (8.15–9.40s) so the official
   * wordmark holds cleanly over the balanced wide exhibition reveal.
   */
  timing: {
    masterStartSec: MASTER_TIMELINE_CONFIG.slots.branding.start,
    totalDurationSec: MASTER_TIMELINE_CONFIG.slots.branding.duration,
    accent: { start: 0.0, duration: 0.24 },
    primary: { start: 0.08, duration: 0.42 },
    year: { start: 0.24, duration: 0.36 },
    tagline: { start: 0.36, duration: 0.34 },
    reducedMotionFadeSec: 0.14,
  },

  easing: {
    wordmark: ENTRANCE_EASING.brandingReveal, // 'power3.out'
    accent: 'power2.out',
    tagline: 'power2.out',
  },

  /**
   * Brand colors strictly referenced from ENTRANCE_COLOR_TOKENS (sourced from
   * src/styles/tokens.css). Zero extra decorative colors or glows.
   */
  colors: {
    primaryText: ENTRANCE_COLOR_TOKENS.brandingPrimary, // #F7F4EC (Warm Ivory)
    taglineText: 'rgba(247, 244, 236, 0.78)',            // --color-text-inverse-secondary
    accentRule: ENTRANCE_COLOR_TOKENS.brandingAccent,   // #FF8500 (Signature Orange)
  },

  /**
   * Font readiness guard so slow font loading degrades gracefully to system-ui
   * rather than blocking the reveal or triggering late layout jitter.
   */
  fontReadyTimeoutMs: ENTRANCE_CONFIG.fontReadyTimeoutMs,

  /**
   * Visual policy: strictly one accent treatment (`hairline`) rather than
   * combining orange text + orange bar + glowing dot.
   */
  accentVariant: 'hairline' as const,

  /**
   * Upper negative-space framing tuned to AN-11 Shot 04 (`heroReveal`,
   * 2.70–3.50s) so the wordmark never collides with the isometric pavilion or
   * robotic assembly.
   */
  layout: {
    desktopMode: 'two-line' as const, // 'RRGI EXHIBITION' / '2026'
    mobileMode: 'stacked' as const,   // 'RRGI' / 'EXHIBITION' / '2026'
  },
} as const;

export type BrandingAccentVariant = typeof BRANDING_CONFIG.accentVariant;
