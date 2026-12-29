import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Container } from '@/components/layout';
import { CHAPTER } from '@/config/event';
import { PRIMARY_LEADERSHIP_MESSAGE, type LeadershipMessageRecord } from '@/config/leadership';
import { ALL_PROJECTS } from '@/config/projects';

export interface LeadershipMessageProps {
  record?: LeadershipMessageRecord;
}

function Letter({ record }: { record: LeadershipMessageRecord }) {
  const [failed, setFailed] = useState(false);
  if (!record.isApproved || !record.name?.trim() || !record.designation?.trim() ||
      !record.paragraphs.some(p => p.trim())) return null;

  return (
    <article className="relative overflow-hidden mt-10 px-6 py-8 sm:p-12 bg-ivory text-navy">
      <span aria-hidden className="absolute top-0 right-0 border-[18px] border-t-navy border-r-navy border-b-[#dfd9ce] border-l-[#dfd9ce]" />
      <h3 className="type-label mb-5">A message from leadership</h3>
      <div className="flex flex-wrap items-center gap-4">
        {record.portrait && !failed && <img src={record.portrait.src} alt={record.portrait.alt}
          width={record.portrait.width} height={record.portrait.height} onError={() => setFailed(true)}
          className="size-24 object-cover" loading="lazy" />}
        <div>
          <p className="font-display text-2xl font-bold">{record.name}</p>
          <p>{record.designation} · {record.institution}</p>
        </div>
      </div>
      <blockquote className="my-5 max-w-3xl text-2xl md:text-3xl leading-snug font-display">
        {record.excerptPrefix}<em className="type-editorial-italic text-red">{record.excerptEmphasis}</em>{record.excerptSuffix}
      </blockquote>
      <details className="group max-w-3xl">
        <summary className="font-semibold underline underline-offset-4 cursor-pointer py-3">
          <span className="group-open:hidden">Read full message</span>
          <span className="hidden group-open:inline">Close message</span>
        </summary>
        {[...record.paragraphs, ...(record.extendedParagraphs ?? [])].map((paragraph, i) => (
          <p key={i} className="my-4 leading-relaxed">{paragraph}</p>
        ))}
        {record.signatureSrc && <img src={record.signatureSrc} alt="" className="max-w-40" loading="lazy" />}
      </details>
    </article>
  );
}

export function LeadershipMessage({ record = PRIMARY_LEADERSHIP_MESSAGE }: LeadershipMessageProps) {
  return (
    <section id="innovators" data-surface="navy" aria-labelledby="innovators-heading" className="scroll-mt-20 bg-navy text-ivory py-10 md:py-16">
      <Container>
        <span className="type-label text-orange">{CHAPTER.innovators} / Innovators</span>
        <h2 id="innovators-heading" className="type-directory my-6">Meet the <em className="type-editorial-italic font-normal">makers.</em></h2>
        <ul className="grid lg:grid-cols-2 gap-x-12 list-none m-0 p-0">
          {ALL_PROJECTS.filter(p => p.team).map(project => (
            <li key={project.id} className="border-t border-ivory/25">
              <Link to={project.to} className="group flex items-center gap-3 md:gap-5 py-4 text-ivory no-underline">
                <img src={project.media.src} className="size-14 md:size-24 object-cover shrink-0" alt="" loading="lazy" />
                <span className="flex-1 min-w-0">
                  <strong className="block font-display text-base sm:text-xl leading-tight group-hover:text-orange">{project.team}</strong>
                  <span className="block text-sm mt-1 text-ivory/80">{project.title}</span>
                </span>
                <ArrowUpRight size={20} aria-hidden className="text-orange shrink-0" />
              </Link>
            </li>
          ))}
        </ul>
        <Letter record={record} />
      </Container>
    </section>
  );
}
