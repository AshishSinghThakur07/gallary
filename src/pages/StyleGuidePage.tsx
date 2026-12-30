import { GuideChecks } from '@/components/utility/GuideChecks';
import { lazy, Suspense, useState } from 'react';

const DevEnvironmentPreview = import.meta.env.DEV
  ? lazy(() => import('@/components/motion/exhibition-entrance/dev/EnvironmentPreview'))
  : null;
import { ArrowUpRight, Bookmark, Mail, Menu, Search, Share2 } from 'lucide-react';
import {
  AbstractGeometricPattern,
  AccessibleDialog,
  AnimatedArrowLink,
  CategoryLabel,
  ChapterMarker,
  CircularOutline,
  Container,
  DirectionalArrow,
  DottedPattern,
  EditorialArc,
  EditorialGrid,
  EditorialLabel,
  EmptyState,
  ErrorState,
  EventMeta,
  Figure,
  GeometricMotion,
  GeometricRule,
  GridItem,
  IconButton,
  ImageFrame,
  LoadingState,
  MinimalCircle,
  OrangeAsterisk,
  PageHeading,
  PrimaryButton,
  ProjectCard,
  QuoteBlock,
  SecondaryButton,
  Section,
  SectionDivider,
  SectionHeading,
  Skeleton,
  SplitScreenLayout,
  StaggerGroup,
  StatisticBlock,
  TextLink,
  TextReveal,
} from '@/components';
import {
  COLOR_SWATCHES,
  CONTRAST_PAIRS,
  SEMANTIC_TOKEN_MAP,
  SPACING_SCALE,
  TYPE_SCALE_SPEC,
  getContrastRatio,
} from '@/tokens/designTokens';
import { MOTION_DURATION_MS, MOTION_STAGGER_MS } from '@/lib/motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useRouteTransition } from '@/hooks/useRouteTransition';
import { cn } from '@/lib/cn';

const GUIDE_JUMP_LINKS = [
  { href: '#review-cases', label: 'Review cases' },
  { href: '#colors', label: '01 Colour' },
  { href: '#typography', label: '02 Typography' },
  { href: '#grid', label: '03 Grid' },
  { href: '#spacing', label: '04 Spacing' },
  { href: '#geometry', label: '05 Geometry' },
  { href: '#components', label: '06 Components' },
  { href: '#surfaces', label: '07 Surfaces' },
  { href: '#forms-states', label: '08 Forms & States' },
  { href: '#motion', label: '09 Motion' },
];

const MOTION_TIMING_ROWS = [
  { label: 'Hover Transitions', range: '160–240 ms', token: `${MOTION_DURATION_MS.hover} ms`, barPct: 18 },
  { label: 'Micro-Interactions', range: '220–350 ms', token: `${MOTION_DURATION_MS.micro} ms`, barPct: 26 },
  { label: 'Page Transitions', range: '300–500 ms', token: `${MOTION_DURATION_MS.page} ms`, barPct: 36 },
  { label: 'Content Reveals', range: '600–900 ms', token: `${MOTION_DURATION_MS.reveal} ms`, barPct: 68 },
  { label: 'Cinematic Entrances', range: '800–1200 ms', token: `${MOTION_DURATION_MS.cinematic} ms`, barPct: 92 },
  { label: 'Stagger Interval', range: '50–90 ms', token: `${MOTION_STAGGER_MS.base} ms`, barPct: 9 },
];

/**
 * Internal visual reference & living design system style guide for all
 * subsequent exhibition UI prompts.
 */
export function StyleGuidePage() {
  const prefersReducedMotion = useReducedMotion();
  const { replayEntrance } = useRouteTransition();
  const [showGridOverlay, setShowGridOverlay] = useState(false);
  const [paperTextureOn, setPaperTextureOn] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [motionReplayKey, setMotionReplayKey] = useState(0);
  const [surfaceTransitionDark, setSurfaceTransitionDark] = useState(false);

  return (
    <div className="relative motion-page-enter">
      {/* Live Swiss Editorial Grid Overlay (toggleable from Grid section or masthead) */}
      {showGridOverlay && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[var(--z-overlay)]"
        >
          <div className="editorial-container h-full">
            <div className="editorial-grid h-full">
              {Array.from({ length: 12 }).map((_, idx) => (
                <div
                  key={idx}
                  className={cn(
                    'h-full bg-orange/10 border-x border-orange/35',
                    idx >= 4 && idx < 8 && 'hidden md:block',
                    idx >= 8 && 'hidden lg:block',
                  )}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Masthead */}
      <Section surface="ivory" spacing="compact" paperTexture={paperTextureOn} bordered>
        <Container>
          <PageHeading
            chapter="SG"
            eyebrow="Internal Design Reference"
            title={
              <>
                Visual Style{' '}
                <span className="type-editorial-italic text-red font-normal">
                  Guide
                </span>
              </>
            }
            subtitle="Complete visual specification covering colours, contrast, fluid typography, the Swiss 12/8/4 grid, spacing, geometric brand marks, reusable components, forms, states, and motion foundations."
            meta={
              <div className="flex flex-col gap-3">
                <span className="type-label text-navy">Quick Tools</span>
                <SecondaryButton
                  size="sm"
                  surface="ivory"
                  onClick={() => setShowGridOverlay((prev) => !prev)}
                  aria-pressed={showGridOverlay}
                >
                  {showGridOverlay ? 'Hide Grid Overlay' : 'Show Grid Overlay'}
                </SecondaryButton>
                <SecondaryButton
                  size="sm"
                  surface="ivory"
                  onClick={() => setPaperTextureOn((prev) => !prev)}
                  aria-pressed={paperTextureOn}
                >
                  {paperTextureOn ? 'Paper Grain: On' : 'Paper Grain: Off'}
                </SecondaryButton>
              </div>
            }
          />

          <nav
            aria-label="Style guide sections"
            className="flex flex-wrap items-center gap-x-6 gap-y-3 pt-6"
          >
            {GUIDE_JUMP_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="type-label text-slate-ink hover:text-navy motion-underline no-underline whitespace-nowrap py-1"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </Container>
      </Section>

      {/* =================================================================
          01. COLOUR SYSTEM & ACCESSIBLE COMBINATIONS
          ================================================================= */}
      <GuideChecks />

      <Section id="colors" surface="white" spacing="default" bordered>
        <Container>
          <SectionHeading
            chapter="01"
            label="Chromatic Identity"
            align="split"
            title={
              <>
                Global{' '}
                <span className="type-editorial-italic text-red font-normal">
                  Colour
                </span>{' '}
                System
              </>
            }
            description="Six core tokens plus strictly derived neutral and interactive shades. Zero decorative accent hues added outside this palette."
          />

          {/* Ratio bar 60 / 25 / 10 / 5 */}
          <div className="mt-10 md:mt-14">
            <div className="flex items-center justify-between mb-3">
              <EditorialLabel variant="dot">Target Distribution Ratio</EditorialLabel>
              <span className="type-label type-tabular text-slate-ink">60 / 25 / 10 / 5</span>
            </div>
            <div className="flex h-12 w-full border border-navy overflow-hidden">
              <div className="bg-ivory flex items-center px-3 text-navy type-label shrink-0" style={{ width: '60%' }}>
                <span className="truncate">Ivory · 60%</span>
              </div>
              <div className="bg-navy flex items-center px-3 text-ivory type-label shrink-0" style={{ width: '25%' }}>
                <span className="truncate">Navy · 25%</span>
              </div>
              <div className="bg-orange flex items-center px-2 text-navy type-label shrink-0" style={{ width: '10%' }}>
                <span className="hidden sm:inline truncate">10%</span>
              </div>
              <div className="bg-red flex items-center px-2 text-ivory type-label shrink-0" style={{ width: '5%' }}>
                <span className="hidden md:inline truncate">5%</span>
              </div>
            </div>
          </div>

          {/* Primary & Neutral Swatches */}
          <div className="mt-12">
            <h3 className="type-label text-slate-ink mb-5">Primary &amp; Supporting Neutrals</h3>
            <EditorialGrid rowGap="var(--space-6)">
              {COLOR_SWATCHES.filter((s) => s.group !== 'derived').map((swatch) => (
                <GridItem key={swatch.token} span={4} mdSpan={4} lgSpan={4}>
                  <div className="border border-ivory-rule bg-ivory flex flex-col h-full">
                    <div
                      className="h-28 w-full border-b border-ivory-rule flex items-end justify-between p-3"
                      style={{ backgroundColor: swatch.hex }}
                    >
                      <span
                        className="type-label type-tabular px-2 py-0.5"
                        style={{
                          color:
                            swatch.hex === '#101B35' || swatch.hex === '#C93632' || swatch.hex === '#68717D'
                              ? '#F7F4EC'
                              : '#101B35',
                        }}
                      >
                        {swatch.hex}
                      </span>
                      {swatch.share && (
                        <span
                          className="type-label"
                          style={{
                            color:
                              swatch.hex === '#101B35' || swatch.hex === '#C93632'
                                ? '#F7F4EC'
                                : '#101B35',
                          }}
                        >
                          {swatch.share}
                        </span>
                      )}
                    </div>
                    <div className="p-4 flex flex-col gap-1.5 flex-1">
                      <span className="font-display font-semibold text-[1.125rem] text-navy">
                        {swatch.name}
                      </span>
                      <code className="text-[0.75rem] text-slate-ink font-mono">{swatch.token}</code>
                      <p className="text-[0.875rem] text-slate-ink leading-snug mt-1">
                        {swatch.role}
                      </p>
                    </div>
                  </div>
                </GridItem>
              ))}
            </EditorialGrid>
          </div>

          {/* Derived State Shades */}
          <div className="mt-12">
            <h3 className="type-label text-slate-ink mb-5">Derived Neutral &amp; State Tokens</h3>
            <EditorialGrid rowGap="var(--space-4)">
              {COLOR_SWATCHES.filter((s) => s.group === 'derived').map((swatch) => (
                <GridItem key={swatch.token} span={4} mdSpan={4} lgSpan={4}>
                  <div className="flex items-stretch h-full border border-ivory-rule bg-white">
                    <div
                      className="w-16 shrink-0 border-r border-ivory-rule"
                      style={{ backgroundColor: swatch.hex }}
                    />
                    <div className="p-3.5 min-w-0 flex-1 flex flex-col justify-between gap-1">
                      <div>
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-display font-semibold text-[0.9375rem] text-navy">
                            {swatch.name}
                          </span>
                          <span className="type-label type-tabular text-slate-ink shrink-0">{swatch.hex}</span>
                        </div>
                        <code className="block text-[0.75rem] text-slate-ink font-mono break-all">{swatch.token}</code>
                      </div>
                      <p className="text-[0.8125rem] text-slate-ink leading-snug">{swatch.role}</p>
                    </div>
                  </div>
                </GridItem>
              ))}
            </EditorialGrid>
          </div>

          {/* Semantic Token Mapping Table */}
          <div className="mt-14">
            <h3 className="type-label text-slate-ink mb-4">Semantic Token Architecture</h3>
            <div className="overflow-x-auto border-t border-navy">
              <table className="w-full border-collapse text-left min-w-[560px]">
                <thead>
                  <tr className="border-b border-ivory-rule">
                    <th className="py-3 pr-4 type-label text-slate-ink">Category</th>
                    <th className="py-3 px-4 type-label text-slate-ink">CSS Custom Property</th>
                    <th className="py-3 pl-4 type-label text-slate-ink">Mapped Value</th>
                  </tr>
                </thead>
                <tbody>
                  {SEMANTIC_TOKEN_MAP.map((row) => (
                    <tr key={row.token} className="border-b border-ivory-rule">
                      <td className="py-3 pr-4 text-[0.875rem] font-medium text-navy">{row.category}</td>
                      <td className="py-3 px-4 font-mono text-[0.8125rem] text-navy">{row.token}</td>
                      <td className="py-3 pl-4 text-[0.875rem] text-slate-ink">{row.mapsTo}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Accessible Contrast Matrix */}
          <div className="mt-14">
            <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 mb-5">
              <h3 className="type-label text-slate-ink">Accessible Colour Combinations (WCAG 2.1)</h3>
              <span className="text-[0.8125rem] text-slate-ink">
                Live calculated ratios — note Muted Slate (#68717D) on Ivory is 4.50:1 (rounded); Slate Ink (#59626E) guarantees 5.62:1 AA+.
              </span>
            </div>
            <EditorialGrid rowGap="var(--space-4)">
              {CONTRAST_PAIRS.map((pair) => {
                const ratio = getContrastRatio(pair.fgHex, pair.bgHex);
                const statusText =
                  pair.allowed === 'prohibited'
                    ? 'Prohibited'
                    : ratio >= 7
                      ? 'AAA'
                      : ratio >= 4.5
                        ? 'AA Pass'
                        : 'Large / Graphic';
                return (
                  <GridItem key={pair.label} span={4} mdSpan={4} lgSpan={4}>
                    <div
                      className="h-full border border-ivory-rule p-5 flex flex-col justify-between gap-4"
                      style={{ backgroundColor: pair.bgHex, color: pair.fgHex }}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="font-display font-semibold text-[1.125rem] leading-tight">
                          {pair.label}
                        </span>
                        <span
                          className={cn(
                            'type-label type-tabular px-2 py-0.5 border shrink-0',
                            pair.allowed === 'prohibited'
                              ? 'border-current opacity-95'
                              : 'border-current/40',
                          )}
                        >
                          {ratio.toFixed(2)}:1 · {statusText}
                        </span>
                      </div>
                      <p className="text-[0.8125rem] leading-snug opacity-95">
                        {pair.fgName} ({pair.fgHex}) on {pair.bgName} ({pair.bgHex}) — {pair.usage}
                      </p>
                    </div>
                  </GridItem>
                );
              })}
            </EditorialGrid>
          </div>
        </Container>
      </Section>

      {/* =================================================================
          02. PREMIUM TYPOGRAPHY SYSTEM
          ================================================================= */}
      <Section id="typography" surface="ivory" spacing="default" paperTexture={paperTextureOn} bordered>
        <Container>
          <SectionHeading
            chapter="02"
            label="Type Architecture"
            align="split"
            title={
              <>
                Fluid{' '}
                <span className="type-editorial-italic text-red font-normal">
                  Typography
                </span>{' '}
                System
              </>
            }
            description="Three self-hosted variable font families—Space Grotesk, Fraunces & Manrope—scaled smoothly across breakpoints using CSS clamp()."
          />

          {/* Family Specimens */}
          <div className="mt-12 editorial-grid gap-y-8 border-b border-ivory-rule pb-12">
            <div className="col-span-4 md:col-span-8 lg:col-span-4 flex flex-col gap-3">
              <EditorialLabel variant="asterisk">Display &amp; Numerals</EditorialLabel>
              <p className="font-display font-bold text-[3rem] leading-none tracking-[-0.04em] text-navy">
                Space Grotesk
              </p>
              <p className="text-[0.875rem] text-slate-ink leading-relaxed">
                Weights 500, 600, 700. Headlines, exhibition branding, project titles, oversized statements, statistics.
              </p>
              <span className="type-label type-tabular text-navy pt-2">
                01 02 03 04 05 06 07 08 09
              </span>
            </div>

            <div className="col-span-4 md:col-span-8 lg:col-span-4 flex flex-col gap-3 lg:border-l lg:border-ivory-rule lg:pl-8">
              <EditorialLabel variant="asterisk" tone="accent">Editorial Serif</EditorialLabel>
              <p className="type-editorial-italic text-[3rem] leading-none text-red">
                Fraunces
              </p>
              <p className="text-[0.875rem] text-slate-ink leading-relaxed">
                Weights 400, 500, 600 (Roman &amp; Italic variable axes). Artistic emphasis, quotes, storytelling, principal’s message.
              </p>
              <span className="type-editorial text-[1.125rem] text-navy pt-2">
                Curiosity, proportion &amp; voice.
              </span>
            </div>

            <div className="col-span-4 md:col-span-8 lg:col-span-4 flex flex-col gap-3 lg:border-l lg:border-ivory-rule lg:pl-8">
              <EditorialLabel variant="asterisk">Body &amp; Interface</EditorialLabel>
              <p className="font-sans font-semibold text-[3rem] leading-none tracking-[-0.025em] text-navy">
                Manrope
              </p>
              <p className="text-[0.875rem] text-slate-ink leading-relaxed">
                Weights 400, 500, 600, 700. Body copy, navigation, buttons, form labels, metadata &amp; supporting UI.
              </p>
              <span className="font-sans text-[0.9375rem] text-navy pt-2">
                Aa Bb Cc Dd Ee — 16–18px reading measure.
              </span>
            </div>
          </div>

          {/* Complete Fluid Scale Specimen */}
          <div className="mt-10 divide-y divide-ivory-rule">
            {TYPE_SCALE_SPEC.map((spec) => {
              const specimenClass =
                spec.token === '--text-hero'
                  ? 'type-hero'
                  : spec.token === '--text-statement'
                    ? 'type-statement'
                    : spec.token === '--text-section'
                      ? 'type-section'
                      : spec.token === '--text-subsection'
                        ? 'type-subsection'
                        : spec.token === '--text-project'
                          ? 'type-project'
                          : spec.token === '--text-subheading'
                            ? 'type-subheading'
                            : spec.token === '--text-body'
                              ? 'type-body max-w-2xl'
                              : spec.token === '--text-nav'
                                ? 'type-nav'
                                : 'type-label';
              return (
                <div
                  key={spec.token}
                  className="py-7 md:py-9 editorial-grid items-baseline gap-y-3"
                >
                  <div className="col-span-4 md:col-span-3 lg:col-span-3 flex flex-col gap-1">
                    <span className="font-display font-semibold text-[0.9375rem] text-navy">
                      {spec.role}
                    </span>
                    <span className="font-mono text-[0.75rem] text-slate-ink">{spec.token}</span>
                    <span className="type-label text-slate-ink pt-1">
                      D: {spec.desktop} · M: {spec.mobile}
                    </span>
                  </div>
                  <div className="col-span-4 md:col-span-5 lg:col-span-9 min-w-0">
                    <p className={cn(specimenClass, 'text-navy')}>{spec.sample}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Expressive Serif / Sans / Outline Pairings */}
          <div className="mt-14 p-6 md:p-12 bg-navy text-ivory border border-navy" data-surface="navy">
            <div className="flex flex-col gap-6">
              <ChapterMarker index="MIX" label="Serif + Sans + Outline Pairing" tone="light" />
              <p className="type-statement text-ivory">
                Where{' '}
                <span className="type-editorial-italic font-normal text-orange">
                  observation
                </span>{' '}
                becomes{' '}
                <span className="type-outline text-ivory">architecture</span>
              </p>
              <p className="type-lead text-ivory/78 max-w-2xl">
                Selective contrast between geometric Space Grotesk headlines, expressive italic
                Fraunces accents, and calm Manrope prose creates unmistakable editorial rhythm.
              </p>
            </div>
          </div>
        </Container>
      </Section>

      {/* =================================================================
          03. SWISS EDITORIAL GRID SYSTEM
          ================================================================= */}
      <Section id="grid" surface="white" spacing="default" bordered>
        <Container>
          <SectionHeading
            chapter="03"
            label="Responsive Structure"
            align="split"
            title="Swiss Editorial Grid"
            description="12 columns on desktop (max 1600px, 48–80px margins, 24–32px gaps), 8 columns on tablet (28–40px margins, 20–24px gaps), and 4 columns on mobile (20–24px margins, 12–16px gaps)."
            actions={
              <SecondaryButton
                onClick={() => setShowGridOverlay((prev) => !prev)}
                aria-pressed={showGridOverlay}
              >
                {showGridOverlay ? 'Hide Live Overlay' : 'Toggle Live Overlay'}
              </SecondaryButton>
            }
          />

          <div className="mt-12 flex flex-col gap-12">
            {/* Asymmetric Editorial Layout */}
            <div>
              <EditorialLabel variant="ruled" className="mb-4">
                Composition A — Asymmetric Editorial (7 / 1 gap / 4)
              </EditorialLabel>
              <EditorialGrid>
                <GridItem span={4} mdSpan={5} lgSpan={7}>
                  <div className="p-6 bg-ivory border border-ivory-rule min-h-32 flex flex-col justify-between">
                    <span className="type-label text-slate-ink">lgSpan=7 · mdSpan=5 · span=4</span>
                    <span className="font-display font-semibold text-navy">Primary Narrative Column</span>
                  </div>
                </GridItem>
                <GridItem span={4} mdSpan={3} lgSpan={4} lgStart={9}>
                  <div className="p-6 bg-navy text-ivory min-h-32 flex flex-col justify-between">
                    <span className="type-label text-orange">lgStart=9 · lgSpan=4</span>
                    <span className="font-display font-semibold">Offset Annotation</span>
                  </div>
                </GridItem>
              </EditorialGrid>
            </div>

            {/* Selective Bento Grid */}
            <div>
              <EditorialLabel variant="ruled" className="mb-4">
                Composition B — Selective Bento (6 / 3 / 3 + 4 / 8)
              </EditorialLabel>
              <EditorialGrid>
                <GridItem span={4} mdSpan={8} lgSpan={6}>
                  <div className="p-6 bg-ivory-subtle border border-ivory-rule min-h-36 flex flex-col justify-between">
                    <span className="type-label text-slate-ink">Featured Story (6 cols)</span>
                    <span className="type-subheading text-navy font-semibold">Wide Curatorial Lead</span>
                  </div>
                </GridItem>
                <GridItem span={2} mdSpan={4} lgSpan={3}>
                  <div className="p-6 bg-orange text-navy min-h-36 flex flex-col justify-between">
                    <span className="type-label">Highlight (3)</span>
                    <span className="font-display font-bold text-[1.75rem]">14</span>
                  </div>
                </GridItem>
                <GridItem span={2} mdSpan={4} lgSpan={3}>
                  <div className="p-6 bg-white border border-navy min-h-36 flex flex-col justify-between">
                    <span className="type-label text-slate-ink">Index (3)</span>
                    <span className="font-display font-semibold text-navy">Studio Hall</span>
                  </div>
                </GridItem>
                <GridItem span={4} mdSpan={3} lgSpan={4}>
                  <div className="p-6 bg-navy text-ivory min-h-28 flex flex-col justify-between">
                    <span className="type-label text-ivory/75">Secondary (4)</span>
                    <span className="font-display font-medium">Archive Index</span>
                  </div>
                </GridItem>
                <GridItem span={4} mdSpan={5} lgSpan={8}>
                  <div className="p-6 bg-ivory border border-ivory-rule min-h-28 flex flex-col justify-between">
                    <span className="type-label text-slate-ink">Panoramic Plate (8)</span>
                    <span className="font-display font-medium text-navy">Wide Documentary Media Track</span>
                  </div>
                </GridItem>
              </EditorialGrid>
            </div>

            {/* Split-Screen Composition */}
            <div>
              <EditorialLabel variant="ruled" className="mb-4">
                Composition C — SplitScreenLayout (60 / 40 with vertical hairline)
              </EditorialLabel>
              <SplitScreenLayout
                ratio="60-40"
                divided
                className="py-6 border-y border-ivory-rule"
                left={
                  <div className="flex flex-col gap-2">
                    <span className="type-label text-slate-ink">Left Pane (7/12)</span>
                    <p className="type-subheading text-navy font-semibold">
                      Generous editorial proportion with optional sticky positioning.
                    </p>
                  </div>
                }
                right={
                  <div className="flex flex-col gap-2">
                    <span className="type-label text-slate-ink">Right Pane (5/12)</span>
                    <p className="text-[0.9375rem] text-slate-ink leading-relaxed">
                      Stacks intentionally on mobile with optional reverse order so imagery or headlines stay prominent.
                    </p>
                  </div>
                }
              />
            </div>

            {/* Multi-column Storytelling */}
            <div>
              <EditorialLabel variant="ruled" className="mb-4">
                Composition D — Multi-Column Storytelling (4 / 4 / 4)
              </EditorialLabel>
              <EditorialGrid>
                {['Research', 'Prototype', 'Exhibit'].map((step, i) => (
                  <GridItem key={step} span={4} mdSpan={4} lgSpan={4}>
                    <div className="pt-4 border-t border-navy flex flex-col gap-2">
                      <span className="type-label type-tabular text-red">0{i + 1}</span>
                      <span className="font-display font-semibold text-[1.25rem] text-navy">{step}</span>
                      <p className="text-[0.875rem] text-slate-ink leading-relaxed">
                        Aligned baseline reading rhythm maintaining uniform column spacing across desktop, tablet, and mobile.
                      </p>
                    </div>
                  </GridItem>
                ))}
              </EditorialGrid>
            </div>
          </div>
        </Container>
      </Section>

      {/* =================================================================
          04. 8PX SPACING SYSTEM
          ================================================================= */}
      <Section id="spacing" surface="ivory" spacing="default" paperTexture={paperTextureOn} bordered>
        <Container>
          <SectionHeading
            chapter="04"
            label="Spatial Rhythm"
            title="8px Spacing System"
            description="Consistent scale tokens governing internal padding, gutters, and section breathing room (Desktop 112–160px · Tablet 80–112px · Mobile 56–80px)."
          />

          <div className="mt-10 flex flex-col divide-y divide-ivory-rule border-y border-ivory-rule">
            {SPACING_SCALE.map((step) => (
              <div
                key={step.name}
                className="py-3 grid grid-cols-[120px_72px_1fr] sm:grid-cols-[160px_88px_1fr] items-center gap-4"
              >
                <code className="font-mono text-[0.8125rem] text-navy">{step.token}</code>
                <span className="type-label type-tabular text-slate-ink">{step.px}px</span>
                <div className="w-full overflow-hidden">
                  <div
                    className="h-5 bg-navy transition-[width] duration-[var(--duration-card)] ease-[var(--ease-entrance)]"
                    style={{ width: `min(100%, ${step.px}px)` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {/* =================================================================
          05. GEOMETRIC BRANDING LANGUAGE
          ================================================================= */}
      <Section id="geometry" surface="white" spacing="default" bordered>
        <Container>
          <SectionHeading
            chapter="05"
            label="Swiss Graphic Marks"
            title="Geometric Branding"
            description="Restrained CSS & inline SVG elements maintaining uniform stroke weight to complement typography without crowding student photography."
          />

          <div className="mt-12 editorial-grid gap-y-6">
            {[
              { name: 'Orange Asterisk', node: <OrangeAsterisk size={44} /> },
              { name: 'Minimal Circle', node: <MinimalCircle size={28} color="var(--palette-red)" /> },
              { name: 'Circular Outline', node: <CircularOutline size={52} color="var(--palette-navy)" /> },
              { name: 'Quarter Arc', node: <EditorialArc size={56} variant="quarter" color="var(--palette-navy)" /> },
              { name: 'Half Arc', node: <EditorialArc size={56} variant="half" color="var(--palette-navy)" /> },
              { name: 'Double Arc', node: <EditorialArc size={56} variant="double" color="var(--palette-orange)" /> },
              { name: 'Directional Arrows', node: <div className="flex gap-3 text-navy"><DirectionalArrow direction="right" size={22} /><DirectionalArrow direction="up-right" size={22} /><DirectionalArrow direction="down" size={22} /></div> },
              { name: 'Dotted Pattern', node: <DottedPattern cols={6} rows={3} gap={11} color="var(--palette-navy)" /> },
              { name: 'Horizontal Rule', node: <div className="w-28 text-navy"><GeometricRule accent="tick-ends" /></div> },
              { name: 'Vertical Rule', node: <div className="h-14 text-navy"><GeometricRule orientation="vertical" accent="dot-start" /></div> },
              { name: 'Chapter Marker', node: <ChapterMarker index="07" label="Hall B" /> },
              { name: 'Geometric Emblem', node: <AbstractGeometricPattern size={76} /> },
            ].map((item) => (
              <GridItem key={item.name} span={2} mdSpan={4} lgSpan={3}>
                <div className="min-h-36 h-full p-4 md:p-5 border border-ivory-rule bg-ivory flex flex-col items-center justify-between gap-3">
                  <div className="flex-1 flex items-center justify-center">{item.node}</div>
                  <span className="type-label text-slate-ink text-center leading-tight">{item.name}</span>
                </div>
              </GridItem>
            ))}
          </div>
        </Container>
      </Section>

      {/* =================================================================
          06. BUTTONS, LINKS, LABELS & CONTENT COMPONENTS
          ================================================================= */}
      <Section id="components" surface="ivory" spacing="default" paperTexture={paperTextureOn} bordered>
        <Container>
          <SectionHeading
            chapter="06"
            label="Interactive & Content Kit"
            title="Buttons, Links & Cards"
            description="Sharp-edged interactive controls with deep navy text on signature orange CTAs, animated hairline underlines, and CLS-safe exhibition media frames."
          />

          {/* Buttons — Light Surface */}
          <div className="mt-12 p-6 md:p-10 bg-white border border-ivory-rule">
            <EditorialLabel variant="dot" className="mb-6">Controls on Light Surface</EditorialLabel>
            <div className="flex flex-wrap items-center gap-4">
              <PrimaryButton size="lg">Explore Exhibition</PrimaryButton>
              <PrimaryButton size="md">Book Visit</PrimaryButton>
              <PrimaryButton size="sm">Filter</PrimaryButton>
              <PrimaryButton disabled>Disabled</PrimaryButton>
            </div>
            <div className="flex flex-wrap items-center gap-4 mt-5">
              <SecondaryButton size="lg" showArrow>View Archive</SecondaryButton>
              <SecondaryButton size="md">Schedule</SecondaryButton>
              <SecondaryButton size="sm" surface="ivory">Ivory Fill</SecondaryButton>
              <SecondaryButton disabled>Disabled</SecondaryButton>
            </div>
            <div className="flex flex-wrap items-center gap-6 mt-6 pt-6 border-t border-ivory-rule">
              <TextLink href="#components" showArrow>Editorial Text Link</TextLink>
              <TextLink href="#components" tone="accent" showArrow>Artistic Emphasis Link</TextLink>
              <TextLink href="#components" persistentUnderline={false}>Subtle Hover Underline</TextLink>
              <div className="flex items-center gap-2 ml-auto">
                <IconButton icon={<Search size={18} strokeWidth={1.6} />} label="Search exhibition" />
                <IconButton icon={<Bookmark size={18} strokeWidth={1.6} />} label="Save project" variant="ghost" />
                <IconButton icon={<ArrowUpRight size={18} strokeWidth={1.6} />} label="Open detail" variant="accent" />
                <IconButton icon={<Menu size={18} strokeWidth={1.6} />} label="Menu disabled" disabled />
              </div>
            </div>
          </div>

          {/* Buttons — Dark Surface */}
          <div className="mt-6 p-6 md:p-10 bg-navy text-ivory" data-surface="navy">
            <EditorialLabel variant="dot" tone="light" className="mb-6">Controls on Deep Navy Surface</EditorialLabel>
            <div className="flex flex-wrap items-center gap-4">
              <PrimaryButton>Register Now</PrimaryButton>
              <SecondaryButton tone="light" showArrow>Curator Notes</SecondaryButton>
              <SecondaryButton tone="light" disabled>Disabled</SecondaryButton>
              <TextLink href="#components" tone="light" showArrow>Inverted Text Link</TextLink>
              <div className="flex items-center gap-2 ml-auto">
                <IconButton icon={<Share2 size={18} strokeWidth={1.6} />} label="Share" tone="light" />
                <IconButton icon={<Mail size={18} strokeWidth={1.6} />} label="Contact" tone="light" variant="ghost" />
              </div>
            </div>
            <div className="mt-6 max-w-xl">
              <AnimatedArrowLink href="#components" sublabel="Dual-arrow track interaction" tone="light">
                Browse Full Project Index
              </AnimatedArrowLink>
            </div>
          </div>

          {/* Labels & Categories */}
          <div className="mt-12 flex flex-col gap-6">
            <EditorialLabel variant="ruled">Editorial &amp; Category Labels</EditorialLabel>
            <div className="flex flex-wrap items-center gap-6">
              <EditorialLabel variant="plain">Plain Metadata</EditorialLabel>
              <EditorialLabel variant="dot">With Orange Dot</EditorialLabel>
              <EditorialLabel variant="asterisk">With Asterisk</EditorialLabel>
              <EditorialLabel variant="ruled">Ruled Lead</EditorialLabel>
              <EditorialLabel variant="asterisk" tone="accent">Emphasis Red</EditorialLabel>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <CategoryLabel variant="outline">Physics</CategoryLabel>
              <CategoryLabel variant="navy">Featured Hall</CategoryLabel>
              <CategoryLabel variant="orange">Opening Keynote</CategoryLabel>
              <CategoryLabel variant="editorial">Artistic Essay</CategoryLabel>
              <CategoryLabel variant="subtle">Grade XI–XII</CategoryLabel>
            </div>
          </div>

          {/* EventMeta */}
          <div className="mt-12">
            <EditorialLabel variant="ruled" className="mb-4">EventMeta Row Pattern (Illustrative Data)</EditorialLabel>
            <EventMeta
              items={[
                { label: 'Dates', value: '14–16 Nov', note: 'Illustrative placeholder' },
                { label: 'Hours', value: '09:30–17:00', note: 'Guided tours hourly' },
                { label: 'Venue', value: 'Atrium & Hall B', note: 'Main Campus' },
                { label: 'Admission', value: 'Open Entry', note: 'Registration optional' },
              ]}
            />
          </div>

          {/* Project Cards & ImageFrame / Figure */}
          <div className="mt-14">
            <EditorialLabel variant="ruled" className="mb-6">Project Cards (Illustrative Placeholder Media)</EditorialLabel>
            <EditorialGrid rowGap="var(--space-10)">
              <GridItem span={4} mdSpan={4} lgSpan={6}>
                <ProjectCard
                  index="01"
                  featured
                  category="Architecture"
                  title="Modular Courtyard Canopy"
                  subtitle="Passive shade geometry from recycled bamboo"
                  description="A full-scale structural study testing daylight diffusion and wind resistance for outdoor school gathering spaces."
                  students="Placeholder — Grade XI Studio"
                  aspect="16/9"
                  to="/style-guide#components"
                />
              </GridItem>
              <GridItem span={4} mdSpan={4} lgSpan={3}>
                <ProjectCard
                  index="02"
                  category="Physics"
                  title="Acoustic Chamber Study"
                  description="Measuring reverberation decay across cork, felt and fluted timber baffles."
                  students="Placeholder — Lab Team A"
                  aspect="4/3"
                  to="/style-guide#components"
                />
              </GridItem>
              <GridItem span={4} mdSpan={4} lgSpan={3}>
                <ProjectCard
                  index="03"
                  category="Fine Arts"
                  title="Botanical Cyanotypes"
                  description="Sun-printed flora cataloging seasonal changes across the campus courtyard."
                  students="Placeholder — Printmaking"
                  aspect="4/3"
                  to="/style-guide#components"
                />
              </GridItem>
            </EditorialGrid>
          </div>

          {/* Figure & Image Aspects */}
          <div className="mt-14">
            <EditorialLabel variant="ruled" className="mb-6">Figure, ImageCaption &amp; Aspect Presets</EditorialLabel>
            <EditorialGrid rowGap="var(--space-8)">
              <GridItem span={4} mdSpan={5} lgSpan={7}>
                <Figure
                  aspect="3/2"
                  figureNumber="FIG. 01"
                  caption="Documentary landscape plate with reserved intrinsic dimensions to prevent layout shift."
                  credit="Placeholder Media"
                />
              </GridItem>
              <GridItem span={4} mdSpan={3} lgSpan={5}>
                <Figure
                  aspect="4/5"
                  figureNumber="FIG. 02"
                  caption="Portrait framing reserved for sculptures, posters, and student portraits."
                  credit="Placeholder Media"
                />
              </GridItem>
            </EditorialGrid>
          </div>

          {/* Statistics & Quote */}
          <div className="mt-14 pt-12 border-t border-ivory-rule">
            <SplitScreenLayout
              ratio="5-7"
              align="center"
              left={
                <div className="grid grid-cols-2 gap-6">
                  <StatisticBlock value="48" suffix="+" label="Illustrative Works" accent="orange" />
                  <StatisticBlock value="06" label="Disciplines" accent="red" />
                </div>
              }
              right={
                <QuoteBlock
                  author="Dr. A. Placeholder"
                  role="Principal’s Message Specimen"
                  accent="red"
                >
                  An exhibition succeeds when visitors leave with better questions than the ones they brought through the door.
                </QuoteBlock>
              }
            />
          </div>
        </Container>
      </Section>

      {/* =================================================================
          07. BORDERS, SHADOWS & SURFACES
          ================================================================= */}
      <Section id="surfaces" surface="white" spacing="default" bordered>
        <Container>
          <SectionHeading
            chapter="07"
            label="Tactile Character"
            title="Borders, Shadows & Surfaces"
            description="Predominantly sharp 0–6px geometry, thin 1px hairlines, minimal elevation, and optional subtle static paper grain. No glassmorphism or gratuitous gradients."
          />

          <div className="mt-10 editorial-grid gap-y-6">
            {[
              { label: 'Sharp Default (0px)', radius: 'var(--radius-none)', shadow: 'var(--shadow-none)', desc: 'Cards, buttons, image frames, inputs.' },
              { label: 'Subtle XS (2px)', radius: 'var(--radius-xs)', shadow: 'var(--shadow-subtle)', desc: 'Rare utility micro-surfaces only.' },
              { label: 'Editorial SM (4px)', radius: 'var(--radius-sm)', shadow: 'var(--shadow-none)', desc: 'Compact tags or optional embeds.' },
              { label: 'Upper Cap MD (6px)', radius: 'var(--radius-md)', shadow: 'var(--shadow-dialog)', desc: 'Maximum allowed corner radius.' },
            ].map((item) => (
              <GridItem key={item.label} span={4} mdSpan={4} lgSpan={3}>
                <div
                  className="p-6 h-full bg-ivory border border-navy flex flex-col justify-between gap-6"
                  style={{ borderRadius: item.radius, boxShadow: item.shadow }}
                >
                  <span className="type-label text-navy">{item.label}</span>
                  <p className="text-[0.875rem] text-slate-ink">{item.desc}</p>
                </div>
              </GridItem>
            ))}
          </div>

          <div className="mt-10 flex flex-col gap-5">
            <SectionDivider variant="hairline" label="Hairline (1px Ivory Rule)" />
            <SectionDivider variant="strong" chapter="02" label="Strong Structural Rule" />
            <SectionDivider variant="dotted" label="Dotted Editorial Rule" />
            <SectionDivider variant="accent" withMark label="Signature Orange Accent Rule" />
          </div>
        </Container>
      </Section>

      {/* =================================================================
          08. FORM CONTROLS & UTILITY STATES + DIALOG
          ================================================================= */}
      <Section id="forms-states" surface="ivory" spacing="default" paperTexture={paperTextureOn} bordered>
        <Container>
          <SectionHeading
            chapter="08"
            label="Forms & Resilience"
            title="Inputs, States & Dialog"
            description="Accessible form controls, loading/empty/error feedback states, skeletons, and a native WAI-ARIA modal dialog."
          />

          {/* Form Controls */}
          <form
            onSubmit={(e) => e.preventDefault()}
            className="mt-12 p-6 md:p-10 bg-white border border-ivory-rule"
          >
            <EditorialGrid rowGap="var(--space-6)">
              <GridItem span={4} mdSpan={4} lgSpan={4}>
                <label htmlFor="sg-name" className="block type-label text-navy mb-2">
                  Visitor Name
                </label>
                <input
                  id="sg-name"
                  type="text"
                  placeholder="Enter full name"
                  className="editorial-input"
                />
              </GridItem>
              <GridItem span={4} mdSpan={4} lgSpan={4}>
                <label htmlFor="sg-email" className="block type-label text-red mb-2">
                  Email (Error State)
                </label>
                <input
                  id="sg-email"
                  type="email"
                  defaultValue="invalid-address"
                  aria-invalid="true"
                  aria-describedby="sg-email-error"
                  className="editorial-input"
                />
                <p id="sg-email-error" className="text-[0.8125rem] text-red mt-1.5">
                  Please enter a valid school or personal email address.
                </p>
              </GridItem>
              <GridItem span={4} mdSpan={4} lgSpan={4}>
                <label htmlFor="sg-disabled" className="block type-label text-slate-ink mb-2">
                  Disabled Field
                </label>
                <input
                  id="sg-disabled"
                  type="text"
                  value="Read-only exhibition code"
                  disabled
                  className="editorial-input"
                />
              </GridItem>
              <GridItem span={4} mdSpan={4} lgSpan={6}>
                <label htmlFor="sg-discipline" className="block type-label text-navy mb-2">
                  Select Discipline
                </label>
                <select id="sg-discipline" className="editorial-select" defaultValue="science">
                  <option value="science">Sciences &amp; Robotics</option>
                  <option value="arts">Fine Arts &amp; Print</option>
                  <option value="architecture">Architecture &amp; Design</option>
                  <option value="humanities">Humanities &amp; Archives</option>
                </select>
              </GridItem>
              <GridItem span={4} mdSpan={4} lgSpan={6}>
                <label htmlFor="sg-notes" className="block type-label text-navy mb-2">
                  Curatorial Question
                </label>
                <textarea
                  id="sg-notes"
                  rows={2}
                  placeholder="Optional message for student presenters"
                  className="editorial-textarea"
                />
              </GridItem>
              <GridItem span={4} mdSpan={8} lgSpan={12}>
                <div className="flex flex-wrap items-center gap-6 pt-2">
                  <label className="inline-flex items-center gap-3 cursor-pointer text-[0.9375rem] text-navy">
                    <input type="checkbox" className="editorial-checkbox" defaultChecked />
                    <span>Include guided studio tour</span>
                  </label>
                  <label className="inline-flex items-center gap-3 cursor-pointer text-[0.9375rem] text-navy">
                    <input type="radio" name="session" className="editorial-radio" defaultChecked />
                    <span>Morning session</span>
                  </label>
                  <label className="inline-flex items-center gap-3 cursor-pointer text-[0.9375rem] text-navy">
                    <input type="radio" name="session" className="editorial-radio" />
                    <span>Afternoon session</span>
                  </label>
                  <div className="sm:ml-auto">
                    <PrimaryButton type="submit" size="sm">Preview Submit</PrimaryButton>
                  </div>
                </div>
              </GridItem>
            </EditorialGrid>
          </form>

          {/* Utility States */}
          <div className="mt-12 editorial-grid gap-y-6">
            <GridItem span={4} mdSpan={4} lgSpan={4}>
              <LoadingState
                label="Loading Gallery"
                detail="Fetching approved student exhibition metadata."
                className="h-full"
              />
            </GridItem>
            <GridItem span={4} mdSpan={4} lgSpan={4}>
              <EmptyState
                title="No Saved Projects"
                description="Bookmark works during your visit to build a printable shortlist."
                className="h-full"
              />
            </GridItem>
            <GridItem span={4} mdSpan={4} lgSpan={4}>
              <ErrorState
                code="503"
                title="Archive Unavailable"
                description="Please retry in a moment. Existing navigation remains accessible."
                className="h-full"
              />
            </GridItem>
          </div>

          {/* Skeletons + Dialog Trigger */}
          <div className="mt-8 editorial-grid gap-y-6 items-stretch">
            <GridItem span={4} mdSpan={4} lgSpan={6}>
              <div className="p-6 bg-white border border-ivory-rule flex flex-col gap-4 h-full">
                <div className="flex items-center justify-between">
                  <EditorialLabel variant="plain">Skeleton Loading Pattern</EditorialLabel>
                  <LoadingState variant="inline" label="Syncing" />
                </div>
                <Skeleton variant="media" className="aspect-[16/7]" />
                <Skeleton variant="heading" />
                <Skeleton variant="text" />
                <Skeleton variant="text" className="w-2/3" />
              </div>
            </GridItem>
            <GridItem span={4} mdSpan={4} lgSpan={6}>
              <div className="p-6 md:p-8 bg-navy text-ivory flex flex-col justify-between gap-6 h-full" data-surface="navy">
                <div className="flex flex-col gap-3">
                  <EditorialLabel variant="dot" tone="light">Accessible Modal Primitive</EditorialLabel>
                  <h3 className="type-subheading font-semibold text-ivory">
                    Native Dialog Component
                  </h3>
                  <p className="text-[0.9375rem] text-ivory/78 leading-relaxed max-w-md">
                    Built on native <code>&lt;dialog&gt;</code> with focus trapping, Escape dismissal, backdrop click closing, focus restoration, and body scroll lock.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <PrimaryButton onClick={() => setDialogOpen(true)}>
                    Open Accessible Dialog
                  </PrimaryButton>
                </div>
              </div>
            </GridItem>
          </div>
        </Container>
      </Section>

      {/* =================================================================
          09. MOTION FOUNDATION
          ================================================================= */}
      <Section id="motion" surface="white" spacing="default">
        <Container>
          <SectionHeading
            chapter="09"
            label="Motion Tokens & Preview"
            align="split"
            title={
              <>
                Cinematic{' '}
                <span className="type-editorial-italic text-red font-normal">
                  Motion
                </span>{' '}
                Foundation
              </>
            }
            description="Centralized timing tokens, GSAP entrance/curtain choreography, reusable TextReveal and GeometricMotion primitives, and strict prefers-reduced-motion safeguards."
            actions={
              <div className="flex flex-wrap gap-3">
                <SecondaryButton onClick={replayEntrance} disabled={prefersReducedMotion}>
                  Replay Entrance
                </SecondaryButton>
                <PrimaryButton onClick={() => setMotionReplayKey((k) => k + 1)}>
                  Replay Primitives
                </PrimaryButton>
              </div>
            }
          />

          <div className="mt-8 flex flex-wrap items-center gap-4 pb-8 border-b border-ivory-rule">
            <CategoryLabel variant={prefersReducedMotion ? 'editorial' : 'navy'}>
              prefers-reduced-motion: {prefersReducedMotion ? 'reduce' : 'no-preference'}
            </CategoryLabel>
            <span className="text-[0.875rem] text-slate-ink">
              Essential content remains immediately readable when animations are disabled.
            </span>
          </div>

          {/* Timing Chart */}
          <div className="mt-10 flex flex-col divide-y divide-ivory-rule border-b border-ivory-rule">
            {MOTION_TIMING_ROWS.map((row) => (
              <div
                key={row.label}
                className="py-4 grid grid-cols-1 sm:grid-cols-[200px_130px_1fr] items-center gap-3"
              >
                <span className="font-display font-semibold text-[0.9375rem] text-navy">{row.label}</span>
                <span className="type-label type-tabular text-slate-ink">{row.range}</span>
                <div className="flex items-center gap-4">
                  <div className="flex-1 h-2 bg-ivory-subtle overflow-hidden">
                    <div className="h-full bg-orange" style={{ width: `${row.barPct}%` }} />
                  </div>
                  <span className="font-mono text-[0.75rem] text-navy w-16 text-right">{row.token}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Live Motion Foundation Preview */}
          <div key={motionReplayKey} className="mt-12 editorial-grid gap-y-8 items-start">
            <GridItem span={4} mdSpan={4} lgSpan={6}>
              <div className="flex flex-col gap-5 p-6 bg-ivory border border-ivory-rule">
                <EditorialLabel variant="asterisk">GSAP TextReveal &amp; StaggerGroup</EditorialLabel>
                <div className="flex flex-col gap-1">
                  <TextReveal
                    as="p"
                    mode="lines"
                    replayKey={motionReplayKey}
                    className="type-subsection text-navy"
                  >
                    Precision &amp;
                  </TextReveal>
                  <TextReveal
                    as="p"
                    mode="words"
                    delay={0.12}
                    replayKey={motionReplayKey}
                    className="type-subsection type-editorial-italic font-normal text-red"
                  >
                    Quiet Restraint
                  </TextReveal>
                </div>
                <StaggerGroup
                  delay={0.2}
                  stagger={0.07}
                  replayKey={motionReplayKey}
                  className="flex flex-col gap-2 pt-3 border-t border-ivory-rule"
                >
                  <span className="type-label text-slate-ink">— Line mask reveal (power3.out)</span>
                  <span className="type-label text-slate-ink">— Word mask reveal (60ms stagger)</span>
                  <span className="type-label text-slate-ink">— Descender-safe overflow clip</span>
                </StaggerGroup>
              </div>
            </GridItem>

            <GridItem span={4} mdSpan={4} lgSpan={6}>
              <div className="flex flex-col gap-5">
                <div
                  data-surface="navy"
                  className="p-8 bg-navy text-ivory border border-navy flex flex-col items-center justify-center gap-4 min-h-40"
                >
                  <GeometricMotion size={32} replayKey={motionReplayKey} />
                  <span className="type-label text-ivory/75">
                    GeometricMotion — Symbol &amp; Drafting Rule Reveal
                  </span>
                </div>
                <ImageFrame
                  aspect="16/9"
                  maskState="visible"
                  placeholderLabel="Image Mask Reveal — clip-path inset transition (1000ms editorial ease)"
                />
                <div
                  data-surface={surfaceTransitionDark ? 'navy' : 'ivory'}
                  className={cn(
                    'motion-surface-transition p-5 border flex flex-wrap items-center justify-between gap-4',
                    surfaceTransitionDark
                      ? 'bg-navy text-ivory border-navy'
                      : 'bg-ivory text-navy border-ivory-rule',
                  )}
                >
                  <span className="type-label">
                    Surface Colour Transition ({MOTION_DURATION_MS.page}ms)
                  </span>
                  <SecondaryButton
                    size="sm"
                    tone={surfaceTransitionDark ? 'light' : 'dark'}
                    onClick={() => setSurfaceTransitionDark((d) => !d)}
                  >
                    Toggle Surface
                  </SecondaryButton>
                </div>
              </div>
            </GridItem>
          </div>
        </Container>
      </Section>

      {/* Accessible Dialog Instance */}
      <AccessibleDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        eyebrow="Phase 01 — Modal Primitive"
        title="Exhibition Foundation Ready"
        description="Press Escape, click outside, or use the close button to dismiss and restore focus automatically."
        footer={
          <>
            <SecondaryButton size="sm" onClick={() => setDialogOpen(false)}>
              Cancel
            </SecondaryButton>
            <PrimaryButton size="sm" onClick={() => setDialogOpen(false)}>
              Acknowledge
            </PrimaryButton>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <p className="type-body text-navy">
            This dialog inherits the global typography, Warm Ivory canvas, hairline border rules,
            sharp corners, and dual high-contrast keyboard focus indicators defined in{' '}
            <code className="font-mono text-[0.875rem]">src/styles/tokens.css</code>.
          </p>
          <SectionDivider variant="hairline" />
          <p className="text-[0.875rem] text-slate-ink">
            All remaining 19 exhibition sections can import components directly from{' '}
            <code className="font-mono text-[0.8125rem]">@/components</code> without defining new tokens.
          </p>
        </div>
      </AccessibleDialog>

      {import.meta.env.DEV && DevEnvironmentPreview && (
        <Section surface="ivory" spacing="compact" paperTexture>
          <Container>
            <Suspense fallback={<div className="type-label text-slate-ink">Loading 3D preview…</div>}>
              <DevEnvironmentPreview />
            </Suspense>
          </Container>
        </Section>
      )}
    </div>
  );
}
