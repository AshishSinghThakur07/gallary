import { Link } from 'react-router-dom';
import { ArrowUpRight, Plus } from 'lucide-react';
import { Container } from '@/components/layout';
import {
  SubmissionTrayIcon,
  TearOffCalendarIcon,
  TriFoldMapIcon,
} from '@/components/material-cta/MaterialCtaIcons';
import { EVENT } from '@/config/event';
import { PROGRAMME_SUBMISSION_ACTIONS } from '@/config/programme';
import { ACCESS, EXHIBITOR_FAQS, VISITOR_FAQS } from '@/config/visit';
import './catalogue.css';

const audiences = [
  { title: 'Visitors', items: VISITOR_FAQS, day: 2 },
  { title: 'Exhibitors', items: EXHIBITOR_FAQS, day: 1 },
];

function calendarLink(day: string) {
  const date = day.replaceAll('-', '');
  const stamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const contents = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//RRGI//TECHEXPO//EN',
    'BEGIN:VEVENT', 'UID:rrgi-techexpo-' + date + '@rrgi', 'DTSTAMP:' + stamp,
    'DTSTART;VALUE=DATE:' + date, 'SUMMARY:' + EVENT.name,
    'LOCATION:' + EVENT.venue, 'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n');
  return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(contents);
}

export function VisitPage() {
  const submission = PROGRAMME_SUBMISSION_ACTIONS.find(action => action.id === 'submit-idea')?.href;
  const travel = [
    ['Directions', ACCESS.directions], ['Campus gate', ACCESS.gate],
    ['Hours (IST)', ACCESS.hoursIST], ['Accessible route', ACCESS.accessibleRoute],
    ['Help desk', ACCESS.helpDesk], ['Contact', EVENT.contact],
  ].filter(([, value]) => value);

  return (
    <Container className="py-8 md:py-12">
      <h1 className="catalogue-title mt-3 mb-6">
        Plan Your <span className="heading-accent">Visit</span>
      </h1>
      <section aria-label="Visit essentials" className="p-5 md:p-8 bg-navy text-ivory border-l-4 border-orange">
        <dl className="grid md:grid-cols-3 gap-4 md:gap-7">
          {[
            ['Exhibition date', EVENT.date],
            ['Venue', EVENT.venue],
            ['Entry', ACCESS.entryPolicy ?? 'Policy awaiting confirmation'],
          ].map(([label, value]) => (
            <div key={label}><dt className="type-label text-orange">{label}</dt>
              <dd className="m-0 mt-1 text-xl font-semibold font-display">{value}</dd></div>
          ))}
        </dl>
        <div className="mt-6 flex flex-wrap gap-3 items-center">
          <Link className="mcta-gate-pass" to="/#phase-03">
            <span>Day 2 programme</span>
            <span className="mcta-pass-stamp" aria-hidden="true">
              <ArrowUpRight size={16} strokeWidth={2.2} />
            </span>
          </Link>
          {EVENT.campusDay && (
            <a
              className="mcta-chip mcta-dark-chip"
              href={calendarLink(EVENT.campusDay)}
              download="RRGI-TECHEXPO.ics"
            >
              <TearOffCalendarIcon />
              <span>Add to calendar</span>
            </a>
          )}
        </div>
      </section>
      {(travel.length > 0 || ACCESS.mapUrl || ACCESS.accessibilityEmail || ACCESS.contactEmail) && (
        <section className="border-b border-navy/25 py-7">
          <h2 className="type-subsection text-center mb-3">
            Getting <span className="heading-accent">There</span>
          </h2>
          <dl className="grid sm:grid-cols-2 gap-3">
            {travel.map(([label, value]) => (
              <div key={label}><dt className="font-semibold">{label}</dt><dd className="m-0">{value}</dd></div>
            ))}
          </dl>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-4">
            {ACCESS.mapUrl && (
              <a
                className="mcta-chip mcta-chip--compact"
                href={ACCESS.mapUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <TriFoldMapIcon />
                <span>Open campus map</span>
                <ArrowUpRight size={14} className="mcta-arrow" aria-hidden />
              </a>
            )}
            {ACCESS.accessibilityEmail && <a className="inline-flex items-center min-h-[44px] py-2" href={'mailto:' + ACCESS.accessibilityEmail}>Email accessibility support</a>}
            {ACCESS.contactEmail && <a className="inline-flex items-center min-h-[44px] py-2" href={'mailto:' + ACCESS.contactEmail}>Email the help desk</a>}
          </div>
        </section>
      )}
      <div className="grid gap-8 lg:grid-cols-2 py-8">
        {audiences.map(group => (
          <section key={group.title}>
            <h2 className="type-subsection text-center mb-4">{group.title}</h2>
            {group.items.map(faq => (
              <details key={faq.id} className="group border-t border-navy/20">
                <summary className="flex items-center justify-between gap-3 list-none min-h-14 py-3 cursor-pointer font-semibold">
                  {faq.question}<Plus className="shrink-0 transition-transform duration-[260ms] ease-[var(--ease-entrance)] group-open:rotate-45" size={18} aria-hidden />
                </summary>
                <p className="text-slate-ink pb-4">{faq.answer}</p>
              </details>
            ))}
            {group.day === 1 && (
              <div className="flex flex-wrap items-center gap-x-5 gap-y-3 mt-4">
                <Link to="/#phase-01" className="inline-flex items-center min-h-12 underline font-semibold">
                  Day 1 programme <ArrowUpRight size={17} aria-hidden />
                </Link>
                {submission && (
                  <a
                    href={submission}
                    target={/^https?:\/\//i.test(submission) ? '_blank' : undefined}
                    rel={/^https?:\/\//i.test(submission) ? 'noopener noreferrer' : undefined}
                    className="mcta-chip"
                  >
                    <SubmissionTrayIcon />
                    <span>Submit your idea</span>
                    <ArrowUpRight size={15} className="mcta-arrow" aria-hidden />
                  </a>
                )}
              </div>
            )}
          </section>
        ))}
      </div>
    </Container>
  );
}
