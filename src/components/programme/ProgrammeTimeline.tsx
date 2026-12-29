import { useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { Printer } from 'lucide-react';
import { Container } from '@/components/layout';
import { EVENT } from '@/config/event';
import { PROGRAMME_INTRO, PROGRAMME_TWO_DAY_CONFIG as days } from '@/config/programme';
import { useDesktopLayout } from '@/hooks/useDesktopLayout';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { IdeaToRealityTransition } from './IdeaToRealityTransition';
import { ProgrammeDaySection } from './ProgrammeDaySection';
import './programme.css';

export interface ProgrammeTimelineProps {
  compact?: boolean;
}

function SubmissionNote() {
  const hasPortal = days[0].actions.some(action => action.id === 'submit-idea' && action.href);
  return (
    <div className="border-l-4 border-orange bg-white text-navy p-4 sm:px-6 mb-6">
      <p className="font-semibold">Day 1 · Submit your idea and PPT online</p>
      <p className="mt-1 text-sm leading-relaxed">
        Describe the problem, explain how your idea works and include a practical application. Prepare one presentation file.
        {' '}{EVENT.submissionDeadlineIST ? 'Submit by ' + EVENT.submissionDeadlineIST + ' IST.' : 'Deadline to be announced.'}
        {' '}{hasPortal ? 'Use the submission link under Day 1.' : 'The submission link and file requirements will appear here once confirmed.'}
      </p>
    </div>
  );
}

/** Keep paper output independent of active tabs, collapsed rows and WebGL. */
function PrintedProgramme() {
  return createPortal(
    <div className="printed-programme">
      {days.map(day => (
        <article key={day.id}>
          <p>{EVENT.name} · {EVENT.date}</p>
          <h2>Day {Number(day.dayNumber)} · {day.modeLabel}</h2>
          <p>{day.description}</p>
          {day.id === 'day-01' ? <SubmissionNote /> : <p>{EVENT.venue}</p>}
          {day.stages.map(stage => (
            <section key={stage.id}>
              <h3>{stage.timeIST ? stage.timeIST + ' IST' : stage.index} · {stage.title}</h3>
              <strong>{stage.modeOrVenue}</strong>
              <p>{stage.summary} {stage.details}</p>
            </section>
          ))}
          {day.actions.filter(action => action.href && day.id === 'day-01').map(action =>
            <p key={action.id}>{action.label} · {action.href}</p>)}
          {EVENT.contact && <p>Contact · {EVENT.contact}</p>}
        </article>
      ))}
    </div>, document.body,
  );
}

export function ProgrammeTimeline(props: ProgrammeTimelineProps) {
  const [params] = useSearchParams();
  const day = params.get('day');
  return <ProgrammeBook key={day} {...props} initialDay={day === '2' ? 1 : 0} linked={day === '1' || day === '2'} />;
}

function ProgrammeBook({ compact = false, initialDay, linked }: ProgrammeTimelineProps & {
  initialDay: number; linked: boolean;
}) {
  const book = useDesktopLayout();
  const reduced = useReducedMotion();
  const [day, setDay] = useState(initialDay);
  const [stage, setStage] = useState<string | null>(null);
  const tabs = useRef<HTMLDivElement>(null);

  return (
    <section id="programme" aria-labelledby="programme-heading" className="scroll-mt-20 bg-ivory text-navy py-10 md:py-16">
      <Container>
        <span className="type-label text-red">{PROGRAMME_INTRO.chapterIndex} / Event programme</span>
        <div className="flex flex-wrap items-end justify-between gap-4 my-5">
          <h2 id="programme-heading" className="type-directory">
            {PROGRAMME_INTRO.heading.line1} <em className="type-editorial-italic text-red font-normal">{PROGRAMME_INTRO.heading.line2Emphasis}</em>
          </h2>
          <button type="button" onClick={() => window.print()}
            className="inline-flex gap-2 items-center min-h-11 px-4 border border-navy text-sm font-semibold hover:bg-orange cursor-pointer">
            <Printer size={16} aria-hidden /> Print programme
          </button>
        </div>
        <p className="mb-5 text-slate-ink">Two days · {EVENT.date} · All confirmed times in IST</p>
        <SubmissionNote />
        {!book && (
          <div role="tablist" aria-label="Programme days" className="grid grid-cols-2 gap-1" ref={tabs}
            onKeyDown={event => {
              if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
              event.preventDefault();
              const next = event.key === 'Home' ? 0 : event.key === 'End' ? days.length - 1 :
                (day + (event.key === 'ArrowRight' ? 1 : -1) + days.length) % days.length;
              setDay(next);
              tabs.current?.querySelectorAll('button')[next].focus();
            }}>
            {days.map((item, i) => (
              <button key={item.id} type="button" id={'tab-' + item.id} role="tab" aria-selected={day === i}
                aria-controls={'panel-' + item.id} onClick={() => setDay(i)} tabIndex={day === i ? 0 : -1}
                className="cursor-pointer py-3 border border-navy/25 text-sm font-semibold aria-selected:bg-orange">
                Day {i + 1} <span className="block text-xs">{item.modeLabel}</span>
              </button>
            ))}
          </div>
        )}
        <div className="grid lg:grid-cols-2 border border-navy/20 shadow-[0_10px_26px_rgba(16,27,53,.08)]">
          {days.map((item, i) => (
            <div key={item.id} id={'panel-' + item.id} hidden={!book && i !== day}
              role={book ? undefined : 'tabpanel'} aria-labelledby={book ? undefined : 'tab-' + item.id}
              className={book && linked && day === i ? 'min-w-0 border-t-4 border-orange' : 'min-w-0'}>
              <ProgrammeDaySection config={item} reducedMotion={reduced}
                activeStageId={stage} onActivateStage={setStage} />
            </div>
          ))}
        </div>
        {EVENT.contact && <p className="my-5">Contact · {EVENT.contact}</p>}
        {!compact && <details className="mt-4">
          <summary className="py-4 cursor-pointer font-semibold">Follow an idea from slide to prototype</summary>
          <IdeaToRealityTransition reducedMotion={reduced} />
        </details>}
      </Container>
      <PrintedProgramme />
    </section>
  );
}
