import { useState } from 'react';
import { Globe, UserRound } from 'lucide-react';
import type { TeamMemberRecord } from '@/config/team';

export interface TeamMemberCardProps {
  member: TeamMemberRecord;
  index: number;
}

/**
 * Supports formal Hon'ble Dignitary portrait cards and expressive compact
 * Organizing Committee cards. Uses verified data only.
 */
export function TeamMemberCard({ member, index }: TeamMemberCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const isDignitary = member.category === 'dignitary';
  const showPhoto = member.photo && !imgFailed;

  if (isDignitary) {
    return (
      <article
        className="team-dignitary-card team-card-enter bg-white border border-navy/10 rounded-[var(--radius-lg)] flex flex-col min-w-0 overflow-hidden"
        style={{ animationDelay: `${Math.min(index * 55, 280)}ms` }}
      >
        <div className="relative aspect-[4/5] w-full bg-ivory-subtle overflow-hidden border-b border-navy/10">
          {showPhoto ? (
            <img
              src={member.photo!.src}
              alt={member.photo!.alt}
              width={member.photo!.width}
              height={member.photo!.height}
              loading="lazy"
              onError={() => setImgFailed(true)}
              className="team-portrait-img size-full object-cover object-top"
            />
          ) : (
            <div className="size-full flex items-center justify-center text-navy/35">
              <UserRound size={48} strokeWidth={1.25} aria-hidden="true" />
            </div>
          )}
        </div>

        <div className="p-5 sm:p-6 flex flex-col gap-2 flex-1">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-red">
            <span className="team-designation-line">{member.designation}</span>
          </span>
          <h4 className="m-0 font-display font-bold text-[1.25rem] tracking-[-0.02em] text-navy leading-snug">
            {member.name}
          </h4>
          <p className="m-0 text-[0.8125rem] text-slate-ink">
            {member.affiliation ?? member.department}
          </p>
          {member.message && (
            <blockquote className="m-0 mt-2 pt-3 border-t border-navy/12 text-[0.875rem] leading-relaxed text-navy/85 italic font-editorial">
              “{member.message}”
            </blockquote>
          )}
        </div>
      </article>
    );
  }

  return (
    <article
      className="team-committee-card team-card-enter bg-white border border-navy/10 rounded-[12px] flex flex-col min-w-0 overflow-hidden"
      style={{ animationDelay: `${Math.min(index * 45, 280)}ms` }}
    >
      <div className="relative aspect-[4/4] w-full bg-ivory-subtle overflow-hidden border-b border-navy/10">
        {showPhoto ? (
          <img
            src={member.photo!.src}
            alt={member.photo!.alt}
            width={member.photo!.width}
            height={member.photo!.height}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="team-portrait-img size-full object-cover object-top"
          />
        ) : (
          <div className="size-full flex items-center justify-center text-navy/30">
            <UserRound size={40} strokeWidth={1.3} aria-hidden="true" />
          </div>
        )}
      </div>

      <div className="p-4 sm:p-5 flex flex-col gap-1.5 flex-1">
        <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.13em] text-orange">
          <span className="team-designation-line">{member.designation}</span>
        </span>
        <h4 className="m-0 font-display font-semibold text-[1.0625rem] tracking-[-0.015em] text-navy leading-snug">
          {member.name}
        </h4>
        <p className="m-0 text-[0.8125rem] text-slate-ink">{member.department}</p>

        {(member.socials?.linkedin || member.socials?.portfolio) && (
          <div className="team-socials mt-auto pt-3 flex items-center gap-2.5">
            {member.socials.linkedin && (
              <a
                href={member.socials.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${member.name} on LinkedIn`}
                className="inline-flex items-center justify-center w-11 h-11 lg:w-8 lg:h-8 border border-navy/20 text-navy hover:bg-navy hover:text-ivory active:scale-[0.95] active:duration-[90ms] transition-[background-color,color,transform] duration-[var(--duration-button)]"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M19 3A2 2 0 0 1 21 5v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
                </svg>
              </a>
            )}
            {member.socials.portfolio && (
              <a
                href={member.socials.portfolio}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${member.name} portfolio`}
                className="inline-flex items-center justify-center w-11 h-11 lg:w-8 lg:h-8 border border-navy/20 text-navy hover:bg-orange hover:text-navy hover:border-orange active:scale-[0.95] active:duration-[90ms] transition-[background-color,border-color,color,transform] duration-[var(--duration-button)]"
              >
                <Globe size={14} aria-hidden="true" />
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
