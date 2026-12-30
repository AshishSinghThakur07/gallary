import { useState } from 'react';
import { Info } from 'lucide-react';
import { Container, PaperEdge, PaperTexture } from '@/components';
import {
  COMMITTEE_ROLES,
  DIGNITARY_ROLES,
  getVisibleTeamMembers,
  TEAM_INTRO,
  type CommitteeSubcategory,
} from '@/config/team';
import { TeamMemberCard } from './TeamMemberCard';
import './team.css';

/**
 * Homepage Section — Team & Leadership ("The People Behind the Possibilities").
 * Divided clearly into Hon'ble Dignitaries (formal) and Organizing Committee
 * (filterable modern grid). Zero fabricated names, photos, or quotes.
 */
export function TeamSection() {
  const [committeeFilter, setCommitteeFilter] = useState<'all' | CommitteeSubcategory>('all');

  const dignitaries = getVisibleTeamMembers('dignitary');
  const allCommittee = getVisibleTeamMembers('committee');
  const filteredCommittee = getVisibleTeamMembers('committee', committeeFilter);

  const activeCommitteeTabs = COMMITTEE_ROLES.filter((role) =>
    allCommittee.some((m) => m.subcategory === role.id),
  );

  return (
    <section
      id="team"
      data-surface="ivory"
      aria-labelledby="team-heading"
      className="relative w-full bg-ivory-subtle text-navy overflow-x-clip scroll-mt-[var(--header-height-mobile-scrolled)] lg:scroll-mt-[var(--header-height-desktop-scrolled)]"
    >
      <PaperEdge
        variant="folded"
        fill="var(--palette-ivory-subtle)"
        backFill="var(--palette-ivory)"
        layerFill="#D9D3C4"
        position="top"
      />
      <PaperTexture tone="light" />

      <Container className="relative z-[1]">
        <div style={{ paddingBlock: 'var(--section-space)' }}>
          {/* Section Masthead */}
          <div className="flex flex-col gap-3 pb-8 border-b-2 border-navy">
            <div className="flex items-center justify-between gap-4">
              <span className="type-label text-red">{TEAM_INTRO.eyebrow}</span>
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-ink">
                Governance &amp; Organizers
              </span>
            </div>

            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
              <h2
                id="team-heading"
                className="m-0 type-section-arch text-navy max-w-[20ch]"
              >
                {TEAM_INTRO.heading.line1}{' '}
                <em className="type-editorial-italic font-normal text-red">
                  {TEAM_INTRO.heading.line2Emphasis}
                </em>
              </h2>
              <p className="m-0 text-[0.95rem] sm:text-[1.05rem] leading-[1.6] text-slate-ink max-w-[44ch] lg:text-right">
                {TEAM_INTRO.subtitle}
              </p>
            </div>
          </div>

          {/* B01 — Hon'ble Dignitaries */}
          <div id="team-dignitaries" className="mt-10 scroll-mt-24">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-navy/16">
              <div>
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-red">
                  {TEAM_INTRO.dignitaries.eyebrow}
                </span>
                <h3 className="m-0 mt-1 font-display font-bold text-[1.65rem] sm:text-[2rem] tracking-[-0.025em] text-navy">
                  {TEAM_INTRO.dignitaries.heading}
                </h3>
              </div>
              <p className="m-0 text-[0.875rem] text-slate-ink max-w-[42ch] sm:text-right">
                {TEAM_INTRO.dignitaries.description}
              </p>
            </div>

            {dignitaries.length > 0 ? (
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {dignitaries.map((member, idx) => (
                  <TeamMemberCard key={member.id} member={member} index={idx} />
                ))}
              </div>
            ) : (
              <div className="mt-6 bg-white border border-navy/16 p-6 sm:p-8 flex flex-col gap-6">
                <div
                  role="status"
                  className="flex items-start gap-2.5 text-[0.875rem] leading-relaxed text-slate-ink"
                >
                  <Info size={15} className="mt-0.5 text-orange shrink-0" aria-hidden="true" />
                  <span>{TEAM_INTRO.dignitaries.pendingNotice}</span>
                </div>

                <ul className="m-0 p-0 list-none grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {DIGNITARY_ROLES.map((role, idx) => (
                    <li
                      key={role.id}
                      className="flex flex-col gap-1 p-4 border border-navy/12 bg-ivory/65"
                    >
                      <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-red">
                        0{idx + 1} · {role.shortNote}
                      </span>
                      <span className="font-display font-semibold text-[1rem] text-navy leading-snug">
                        {role.label}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* B02 — Organizing Committee */}
          <div id="team-committee" className="mt-12 scroll-mt-24">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-navy/16">
              <div>
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-orange">
                  {TEAM_INTRO.committee.eyebrow}
                </span>
                <h3 className="m-0 mt-1 font-display font-bold text-[1.65rem] sm:text-[2rem] tracking-[-0.025em] text-navy">
                  {TEAM_INTRO.committee.heading}
                </h3>
              </div>
              <p className="m-0 text-[0.875rem] text-slate-ink max-w-[44ch] sm:text-right">
                {TEAM_INTRO.committee.description}
              </p>
            </div>

            {allCommittee.length > 0 ? (
              <>
                {activeCommitteeTabs.length > 1 && (
                  <div
                    role="group"
                    aria-label="Filter organizing committee by team"
                    className="mt-5 flex flex-wrap items-center gap-2"
                  >
                    <button
                      type="button"
                      aria-pressed={committeeFilter === 'all'}
                      onClick={() => setCommitteeFilter('all')}
                      className={`min-h-[44px] lg:min-h-[38px] px-3.5 text-[0.8125rem] font-semibold border cursor-pointer active:scale-[0.98] active:duration-[90ms] transition-[background-color,border-color,color,transform] ${
                        committeeFilter === 'all'
                          ? 'bg-navy text-ivory border-navy'
                          : 'bg-white text-navy border-navy/20 hover:border-navy'
                      }`}
                    >
                      All Teams
                    </button>
                    {activeCommitteeTabs.map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        aria-pressed={committeeFilter === tab.id}
                        onClick={() => setCommitteeFilter(tab.id)}
                        className={`min-h-[44px] lg:min-h-[38px] px-3.5 text-[0.8125rem] font-semibold border cursor-pointer active:scale-[0.98] active:duration-[90ms] transition-[background-color,border-color,color,transform] ${
                          committeeFilter === tab.id
                            ? 'bg-navy text-ivory border-navy'
                            : 'bg-white text-navy border-navy/20 hover:border-navy'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                )}

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {filteredCommittee.map((member, idx) => (
                    <TeamMemberCard key={member.id} member={member} index={idx} />
                  ))}
                </div>
              </>
            ) : (
              <div className="mt-6 bg-navy text-ivory p-6 sm:p-8 flex flex-col gap-6 border-t-[3px] border-t-orange">
                <div
                  role="status"
                  className="flex items-start gap-2.5 text-[0.875rem] leading-relaxed text-ivory/82"
                >
                  <Info size={15} className="mt-0.5 text-orange shrink-0" aria-hidden="true" />
                  <span>{TEAM_INTRO.committee.pendingNotice}</span>
                </div>

                <ul className="m-0 p-0 list-none grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {COMMITTEE_ROLES.map((role, idx) => (
                    <li
                      key={role.id}
                      className="flex items-baseline justify-between gap-3 p-4 border border-ivory/15 bg-navy-elevated/60"
                    >
                      <div className="min-w-0">
                        <span className="block font-display font-semibold text-[0.975rem] text-ivory leading-snug">
                          {role.label}
                        </span>
                        <span className="block mt-0.5 text-[0.75rem] text-ivory/68">
                          {role.shortNote}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] font-semibold text-orange shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
