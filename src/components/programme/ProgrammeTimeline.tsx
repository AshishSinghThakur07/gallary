import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Minus, Plus } from 'lucide-react';
import { Container, EditorialLabel, OrangeAsterisk } from '@/components';
import {
  PROGRAMME_DAYS,
  PROGRAMME_INTRO,
  PROGRAMME_SESSIONS,
} from '@/config/programme';
import { cn } from '@/lib/cn';

export interface ProgrammeTimelineProps {
  compact?: boolean;
}

/**
 * Swiss Editorial Programme Timeline (Prompt 11).
 * Oversized time typography, thin hairline rules, accessible accordions,
 * print-friendly styling, and clear provisional-schedule disclosure.
 */
export function ProgrammeTimeline({ compact = false }: ProgrammeTimelineProps) {
  const [activeDayId, setActiveDayId] = useState(PROGRAMME_DAYS[0]?.id ?? '');
  const [expandedId, setExpandedId] = useState<string | null>(
    PROGRAMME_SESSIONS[0]?.id ?? null,
  );

  const sessions = PROGRAMME_SESSIONS.filter((s) => s.dayId === activeDayId);
  const showDateTabs = PROGRAMME_DAYS.length > 1;

  return (
    <section
      id="programme"
      data-surface="ivory"
      aria-labelledby="programme-heading"
      className="w-full bg-ivory text-navy surface-paper border-b border-ivory-rule overflow-x-clip print:bg-white"
      style={{
        paddingBlock: compact ? 'var(--section-space-compact)' : 'var(--section-space)',
      }}
    >
      <Container>
        {/* INTRO */}
        <div className="editorial-grid items-end gap-y-6 pb-10 md:pb-12 border-b border-navy/20">
          <div className="col-span-4 md:col-span-8 lg:col-span-8 flex flex-col gap-5 min-w-0">
            <EditorialLabel variant="asterisk">
              {PROGRAMME_INTRO.chapterIndex} / {PROGRAMME_INTRO.chapterLabel}
            </EditorialLabel>
            <h2
              id="programme-heading"
              className="m-0 font-display font-semibold text-navy leading-[0.98] tracking-[-0.032em] text-[clamp(2.25rem,1.1rem+4.2vw,5.5rem)]"
            >
              {PROGRAMME_INTRO.heading.line1}{' '}
              <span className="type-editorial-italic font-normal text-red tracking-[-0.02em]">
                {PROGRAMME_INTRO.heading.line2Emphasis}
              </span>
            </h2>
          </div>

          <div className="col-span-4 md:col-span-8 lg:col-span-4 flex flex-col gap-2 lg:items-end lg:text-right">
            <span className="type-label text-navy">{PROGRAMME_INTRO.dateStatus}</span>
            <p className="type-body text-slate-ink max-w-sm lg:ml-auto">
              {PROGRAMME_INTRO.description}
            </p>
          </div>
        </div>

        {/* OPTIONAL MULTI-DAY TABS (omitted automatically for single-day outlines) */}
        {showDateTabs && (
          <div
            role="tablist"
            aria-label="Programme days"
            className="flex flex-wrap gap-6 pt-6 border-b border-ivory-rule"
          >
            {PROGRAMME_DAYS.map((day) => {
              const selected = day.id === activeDayId;
              return (
                <button
                  key={day.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveDayId(day.id)}
                  className={cn(
                    'pb-3 text-left border-b-2 transition-colors cursor-pointer bg-transparent',
                    selected
                      ? 'border-orange text-navy'
                      : 'border-transparent text-slate-ink hover:text-navy',
                  )}
                >
                  <span className="block font-display font-semibold text-[1rem]">{day.label}</span>
                  <span className="block type-label text-slate-ink">{day.dateNote}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* SWISS 12-COL TIMETABLE */}
        <ol className="m-0 p-0 list-none divide-y divide-navy/15 border-b border-navy/25">
          {sessions.map((session, idx) => {
            const isOpen = expandedId === session.id;
            const panelId = `programme-panel-${session.id}`;
            return (
              <li key={session.id} className="py-6 md:py-8">
                <div className="editorial-grid items-start gap-y-4">
                  {/* TIME (2 cols) */}
                  <div className="col-span-4 md:col-span-2 lg:col-span-2 flex md:flex-col items-baseline gap-2">
                    <span className="font-display font-bold type-tabular text-navy leading-none tracking-[-0.03em] text-[clamp(1.625rem,1.25rem+1.4vw,2.75rem)]">
                      {session.time}
                    </span>
                    <span className="type-label text-red">
                      Part {String(idx + 1).padStart(2, '0')}
                    </span>
                  </div>

                  {/* TITLE (5 cols) */}
                  <div className="col-span-4 md:col-span-4 lg:col-span-5 flex flex-col gap-2 min-w-0">
                    <h3 className="m-0 font-display font-semibold text-navy text-[clamp(1.25rem,1.05rem+0.9vw,1.875rem)] leading-[1.15] tracking-[-0.02em]">
                      {session.title}
                    </h3>
                    <p className="text-[0.9375rem] text-slate-ink leading-relaxed max-w-xl">
                      {session.summary}
                    </p>
                  </div>

                  {/* VENUE / CATEGORY (3 cols) */}
                  <div className="col-span-3 md:col-span-2 lg:col-span-3 flex flex-col gap-1 min-w-0">
                    <span className="type-label text-slate-ink">{session.category}</span>
                    <span className="text-[0.9375rem] text-navy font-medium leading-snug">
                      {session.venue}
                    </span>
                  </div>

                  {/* EXPAND CONTROL (2 cols) */}
                  <div className="col-span-1 md:col-span-8 lg:col-span-2 flex justify-end lg:pt-1">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => setExpandedId(isOpen ? null : session.id)}
                      aria-label={isOpen ? `Collapse ${session.title}` : `Expand ${session.title}`}
                      className={cn(
                        'inline-flex items-center justify-center gap-2 h-11 px-3 rounded-none border transition-colors cursor-pointer bg-transparent print:hidden',
                        isOpen
                          ? 'border-navy bg-orange text-navy'
                          : 'border-navy/30 text-navy hover:border-navy hover:bg-navy/[0.04]',
                      )}
                    >
                      <span className="hidden lg:inline type-label">
                        {isOpen ? 'Hide' : 'Details'}
                      </span>
                      {isOpen ? (
                        <Minus size={15} strokeWidth={2} aria-hidden="true" />
                      ) : (
                        <Plus size={15} strokeWidth={2} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                {/* EXPANDED ACCORDION BODY */}
                {isOpen && (
                  <div
                    id={panelId}
                    className="mt-5 pt-5 border-t border-ivory-rule grid grid-cols-1 lg:grid-cols-12 gap-5 items-baseline"
                  >
                    <div className="lg:col-span-5 lg:col-start-3 flex flex-col gap-2">
                      {session.details && (
                        <p className="text-[0.9375rem] text-slate-ink leading-relaxed">
                          {session.details}
                        </p>
                      )}
                    </div>
                    <div className="lg:col-span-3 flex flex-col gap-1">
                      <span className="type-label text-slate-ink">Duration</span>
                      <span className="text-[0.875rem] text-navy font-medium">
                        {session.duration ?? 'Open access'}
                      </span>
                    </div>
                    <div className="lg:col-span-2 flex lg:justify-end">
                      {session.categoryLink && (
                        <Link
                          to={session.categoryLink.to}
                          className="group inline-flex items-center gap-1.5 text-[0.875rem] font-semibold text-navy border-b border-orange hover:text-red hover:border-red no-underline py-1"
                        >
                          <span>{session.categoryLink.label}</span>
                          <ArrowUpRight size={14} aria-hidden="true" />
                        </Link>
                      )}
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ol>

        {/* DISCLOSURE */}
        <div className="mt-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-2.5 max-w-2xl">
            <OrangeAsterisk size={11} strokeWidth={2.6} className="mt-1 shrink-0" />
            <p className="type-label text-slate-ink leading-relaxed">
              {PROGRAMME_INTRO.disclaimer}
            </p>
          </div>
          <span className="type-label text-slate-ink shrink-0">
            {PROGRAMME_INTRO.timezoneNote}
          </span>
        </div>
      </Container>
    </section>
  );
}
