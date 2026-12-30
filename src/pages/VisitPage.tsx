import { Link } from 'react-router-dom';
import { ArrowUpRight, Plus } from 'lucide-react';
import { Container } from '@/components/layout';
import { EVENT } from '@/config/event';
import { PROGRAMME_SUBMISSION_ACTIONS } from '@/config/programme';
import { ACCESS, EXHIBITOR_FAQS, VISITOR_FAQS } from '@/config/visit';
import './catalogue.css';

const audiences = [
  { title: 'Visitors', items: VISITOR_FAQS, day: 2, programme: 'Campus exhibition' },
  { title: 'Exhibitors', items: EXHIBITOR_FAQS, day: 1, programme: 'Idea and PPT submission' },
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
      <h1 className="catalogue-title mt-3 mb-6">Plan your visit</h1>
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
          <Link className="inline-flex min-h-12 px-4 gap-2 items-center bg-orange text-navy no-underline font-semibold"
            to="/#phase-03">Day 2 programme <ArrowUpRight size={17}/></Link>
          {EVENT.campusDay && (
            <a className="inline-flex min-h-11 items-center underline" href={calendarLink(EVENT.campusDay)} download="RRGI-TECHEXPO.ics">
              Add to calendar
            </a>
          )}
        </div>
      </section>
      <section className="border-b border-navy/25 py-7">
        <h2 className="type-subsection mb-3">Getting there</h2>
        <dl className="grid sm:grid-cols-2 gap-3">
          {travel.map(([label, value]) => (
            <div key={label}><dt className="font-semibold">{label}</dt><dd className="m-0">{value}</dd></div>
          ))}
        </dl>
        {(!ACCESS.gate || !ACCESS.hoursIST || !ACCESS.accessibleRoute) &&
          <p className="text-slate-ink mt-2">Check the gate, opening hours and accessible route here before travelling. Some details are still pending.</p>}
        <div className="flex flex-wrap gap-x-6">
          {ACCESS.mapUrl && <a className="inline-flex items-center min-h-[44px] py-2" href={ACCESS.mapUrl}>Open campus map ↗</a>}
          {ACCESS.accessibilityEmail && <a className="inline-flex items-center min-h-[44px] py-2" href={'mailto:' + ACCESS.accessibilityEmail}>Email accessibility support</a>}
          {ACCESS.contactEmail && <a className="inline-flex items-center min-h-[44px] py-2" href={'mailto:' + ACCESS.contactEmail}>Email the help desk</a>}
        </div>
      </section>
      <div className="grid gap-8 lg:grid-cols-2 py-8">
        {audiences.map(group => (
          <section key={group.title}>
            <h2 className="type-subsection mb-4">{group.title}</h2>
            {group.items.map(faq => (
              <details key={faq.id} className="group border-t border-navy/20">
                <summary className="flex items-center justify-between gap-3 list-none min-h-14 py-3 cursor-pointer font-semibold">
                  {faq.question}<Plus className="shrink-0 transition-transform duration-[260ms] ease-[var(--ease-entrance)] group-open:rotate-45" size={18} aria-hidden />
                </summary>
                <p className="text-slate-ink pb-4">{faq.answer}</p>
              </details>
            ))}
            <Link to={group.day === 1 ? '/#phase-01' : '/#phase-03'} className="inline-flex items-center min-h-12 underline font-semibold">
              Day {group.day} · {group.programme} ↗
            </Link>
            {group.day === 1 && submission && <a href={submission} className="inline-flex items-center min-h-[44px] py-2 underline">Submit your idea</a>}
          </section>
        ))}
      </div>
    </Container>
  );
}
