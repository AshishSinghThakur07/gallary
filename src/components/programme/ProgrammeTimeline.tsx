import { Link } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { ArrowRight, ArrowUpRight, Info, MapPin, Printer } from 'lucide-react';
import { Container, OrangeAsterisk, PaperEdge, PaperTexture } from '@/components';
import { EVENT } from '@/config/event';
import {
  PROGRAMME_INTRO,
  PROGRAMME_TWO_DAY_CONFIG as days,
  type ProgrammeDayConfig,
} from '@/config/programme';
import './programme.css';

export interface ProgrammeTimelineProps {
  compact?: boolean;
}

function DayColumn({ config }: { config: ProgrammeDayConfig }) {
  const isDark = config.surface === 'navy';
  const unconfigured = config.actions.filter((a) => !a.href);
  const configured = config.actions.filter((a) => Boolean(a.href));

  return (
    <div
      id={`programme-${config.id}`}
      data-surface={config.surface}
      className={
        isDark
          ? 'flex flex-col justify-between p-6 sm:p-8 lg:p-10 bg-navy text-ivory border-t-[3px] border-t-orange'
          : 'flex flex-col justify-between p-6 sm:p-8 lg:p-10 bg-white text-navy border-t-[3px] border-t-navy'
      }
    >
      <div className="flex flex-col gap-6">
        {/* Day Masthead */}
        <div
          className={
            isDark
              ? 'flex flex-col gap-3 pb-6 border-b border-ivory/18'
              : 'flex flex-col gap-3 pb-6 border-b border-navy/16'
          }
        >
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={
                isDark
                  ? 'font-mono text-[10px] font-bold uppercase tracking-[0.16em] px-2.5 py-1 bg-orange text-navy'
                  : 'font-mono text-[10px] font-bold uppercase tracking-[0.16em] px-2.5 py-1 bg-navy text-ivory'
              }
            >
              {config.label}
            </span>
            <span
              className={
                isDark
                  ? 'font-mono text-[10px] font-semibold uppercase tracking-[0.16em] px-2.5 py-1 border border-ivory/25 text-orange'
                  : 'font-mono text-[10px] font-semibold uppercase tracking-[0.16em] px-2.5 py-1 border border-navy/25 text-red'
              }
            >
              {config.modeLabel}
            </span>
          </div>

          <h3 className="m-0 font-display font-bold tracking-[-0.035em] leading-[1.02] text-[clamp(1.85rem,1.4rem+1.6vw,2.75rem)]">
            {config.themeLine1}{' '}
            <span
              className={
                isDark
                  ? 'type-editorial-italic font-normal text-orange'
                  : 'type-editorial-italic font-normal text-red'
              }
            >
              {config.themeEmphasis}
            </span>
          </h3>

          <p
            className={
              isDark
                ? 'm-0 text-[0.9375rem] leading-[1.6] text-ivory/82 max-w-[46ch]'
                : 'm-0 text-[0.9375rem] leading-[1.6] text-slate-ink max-w-[46ch]'
            }
          >
            {config.description}
          </p>

          <span
            className={
              isDark
                ? 'font-mono text-[10px] uppercase tracking-[0.1em] text-ivory/68'
                : 'font-mono text-[10px] uppercase tracking-[0.1em] text-slate-ink'
            }
          >
            {config.statusNote}
          </span>
        </div>

        {/* Static Ordered Stage Schedule (zero animations, zero SVG/WebGL) */}
        <ol
          className={
            isDark
              ? 'm-0 p-0 list-none flex flex-col divide-y divide-ivory/15'
              : 'm-0 p-0 list-none flex flex-col divide-y divide-navy/12'
          }
        >
          {config.stages.map((stage) => (
            <li key={stage.id} className="py-5 first:pt-0 last:pb-0 flex gap-4 sm:gap-5 items-start">
              <span
                className={
                  isDark
                    ? 'font-display font-bold type-tabular leading-none text-[1.65rem] text-orange shrink-0 w-9'
                    : 'font-display font-bold type-tabular leading-none text-[1.65rem] text-navy shrink-0 w-9'
                }
              >
                {stage.index}
              </span>

              <div className="flex flex-col gap-1.5 min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={
                      isDark
                        ? 'font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-orange'
                        : 'font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-red'
                    }
                  >
                    {stage.category}
                  </span>
                  <span
                    className={
                      isDark
                        ? 'inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.08em] text-ivory/65'
                        : 'inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.08em] text-slate-ink'
                    }
                  >
                    <MapPin size={11} aria-hidden="true" />
                    {stage.modeOrVenue}
                  </span>
                </div>

                <h4 className="m-0 font-display font-semibold text-[1.125rem] leading-[1.22] tracking-[-0.015em]">
                  {stage.title}
                </h4>
                <p
                  className={
                    isDark
                      ? 'm-0 text-[0.875rem] leading-[1.58] text-ivory/82'
                      : 'm-0 text-[0.875rem] leading-[1.58] text-slate-ink'
                  }
                >
                  {stage.summary}
                </p>
                {stage.details && (
                  <p
                    className={
                      isDark
                        ? 'm-0 text-[0.8125rem] leading-[1.52] text-ivory/65'
                        : 'm-0 text-[0.8125rem] leading-[1.52] text-slate-ink/85'
                    }
                  >
                    {stage.details}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  {stage.note && (
                    <span
                      className={
                        isDark
                          ? 'font-mono text-[9.5px] uppercase tracking-[0.07em] text-orange/85'
                          : 'font-mono text-[9.5px] uppercase tracking-[0.07em] text-red'
                      }
                    >
                      {stage.note}
                    </span>
                  )}
                  {stage.action && (
                    <Link
                      to={stage.action.to}
                      className={
                        isDark
                          ? 'inline-flex items-center gap-1 text-[0.8125rem] font-semibold text-orange no-underline border-b border-orange/60 hover:text-ivory'
                          : 'inline-flex items-center gap-1 text-[0.8125rem] font-semibold text-navy no-underline border-b border-orange hover:text-red'
                      }
                    >
                      <span>{stage.action.label}</span>
                      <ArrowUpRight size={13} aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>

      {/* Footer actions / honest confirmation notice */}
      <div
        className={
          isDark
            ? 'mt-8 pt-6 border-t border-ivory/18 flex flex-col gap-3'
            : 'mt-8 pt-6 border-t border-navy/16 flex flex-col gap-3'
        }
      >
        {configured.length > 0 && (
          <div className="flex flex-wrap items-center gap-2.5">
            {configured.map((act) => (
              <Link
                key={act.id}
                to={act.href!}
                className={
                  act.variant === 'primary'
                    ? 'inline-flex items-center gap-2 min-h-[42px] px-4 py-2 bg-orange text-navy text-[0.875rem] font-semibold no-underline border border-orange hover:bg-[#E67700]'
                    : isDark
                      ? 'inline-flex items-center gap-2 min-h-[42px] px-4 py-2 bg-transparent text-ivory text-[0.875rem] font-semibold no-underline border border-ivory/30 hover:border-orange hover:text-orange'
                      : 'inline-flex items-center gap-2 min-h-[42px] px-4 py-2 bg-ivory text-navy text-[0.875rem] font-semibold no-underline border border-navy/25 hover:border-navy'
                }
              >
                <span>{act.label}</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            ))}
          </div>
        )}

        {unconfigured.length > 0 && (
          <div
            role="status"
            className="flex items-start gap-2.5 p-3.5 border border-navy/18 bg-ivory/65 text-slate-ink"
          >
            <Info size={14} className="mt-0.5 text-orange shrink-0" aria-hidden="true" />
            <p className="m-0 text-[0.8125rem] leading-snug">
              <strong className="text-navy font-semibold">Submission Links Pending:</strong>{' '}
              Official URLs for {unconfigured.map((a) => a.label).join(', ')} will be published
              once confirmed — no live portal is connected yet.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

/** Static print broadsheet independent of screen layout. */
function PrintedProgramme() {
  return createPortal(
    <div className="printed-programme">
      {days.map((day) => (
        <article key={day.id}>
          <p>{EVENT.name} · {EVENT.date}</p>
          <h2>Day {Number(day.dayNumber)} · {day.modeLabel}</h2>
          <p>{day.description}</p>
          {day.stages.map((stage) => (
            <section key={stage.id}>
              <h3>{stage.index} · {stage.title}</h3>
              <strong>{stage.modeOrVenue}</strong>
              <p>{[stage.summary, stage.details].filter(Boolean).join(' ')}</p>
            </section>
          ))}
        </article>
      ))}
    </div>,
    document.body,
  );
}

/**
 * Section 06 (`#programme`) — Event Programme.
 * Redesigned as a pure static two-day Swiss editorial broadsheet with ZERO
 * animations, ZERO WebGL scenes, and ZERO hover motion.
 */
export function ProgrammeTimeline({ compact = false }: ProgrammeTimelineProps) {
  return (
    <section
      id="programme"
      data-surface="ivory"
      aria-labelledby="programme-heading"
      className="relative w-full bg-ivory text-navy overflow-x-clip scroll-mt-[var(--header-height-mobile-scrolled)] lg:scroll-mt-[var(--header-height-desktop-scrolled)] print:hidden"
    >
      <PaperEdge
        variant="folded"
        fill="var(--palette-ivory)"
        backFill="var(--palette-ivory-subtle)"
        layerFill="#D9D3C4"
        position="top"
      />
      <PaperTexture tone="light" />

      <Container className="relative z-[1]">
        <div
          style={{
            paddingBlock: compact
              ? 'var(--section-space-compact)'
              : 'var(--section-space)',
          }}
        >
          {/* Editorial Masthead */}
          <div className="flex flex-col gap-3 pb-7 border-b-2 border-navy">
            <div className="flex items-center justify-between gap-4">
              <span className="type-label text-red">
                {PROGRAMME_INTRO.chapterIndex} / Event Programme
              </span>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-ink">
                {EVENT.name}
              </span>
            </div>

            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
              <h2
                id="programme-heading"
                className="m-0 type-section-arch normal-case not-italic text-navy"
              >
                {PROGRAMME_INTRO.heading.line1}{' '}
                <span className="type-editorial-italic font-normal text-red tracking-[-0.02em]">
                  {PROGRAMME_INTRO.heading.line2Emphasis}
                </span>
              </h2>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-3 shrink-0">
                <div className="flex flex-col lg:items-end leading-tight">
                  <span className="type-label text-navy">Two-Day Schedule</span>
                  <span className="text-[0.8125rem] text-slate-ink">
                    {EVENT.date} · Day 01 Online · Day 02 On Campus
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 border border-navy bg-white text-navy hover:bg-orange rounded-none type-label cursor-pointer"
                >
                  <Printer size={14} aria-hidden="true" />
                  <span>Print Programme</span>
                </button>
              </div>
            </div>

            <p className="m-0 pt-1 text-[0.95rem] sm:text-[1.0625rem] leading-[1.6] text-slate-ink max-w-[66ch]">
              {PROGRAMME_INTRO.description}
            </p>
          </div>

          {/* Static Side-by-Side Two-Day Broadsheet */}
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 border border-navy/22 shadow-[0_12px_28px_rgba(16,27,53,0.06)]">
            {days.map((day) => (
              <DayColumn key={day.id} config={day} />
            ))}
          </div>

          {/* Honest Disclaimer */}
          <div className="mt-6 pt-5 border-t border-navy/18 flex items-start gap-2.5">
            <OrangeAsterisk size={11} strokeWidth={2.6} className="mt-1 shrink-0" />
            <p className="type-label text-slate-ink leading-relaxed m-0">
              {PROGRAMME_INTRO.disclaimer}
            </p>
          </div>
        </div>
      </Container>

      <PrintedProgramme />
    </section>
  );
}
