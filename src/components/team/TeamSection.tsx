import { useState } from 'react';
import { Container } from '@/components/layout';
import {
  COMMITTEE_ROLES,
  getVisibleTeamMembers,
  type CommitteeSubcategory,
  type TeamMemberRecord,
} from '@/config/team';
import { TeamMemberCard } from './TeamMemberCard';
import './team.css';

function Members({ members }: { members: TeamMemberRecord[] }) {
  return (
    <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {members.map((member, i) => <TeamMemberCard key={member.id} member={member} index={i} />)}
    </div>
  );
}

export function TeamSection() {
  const [filter, setFilter] = useState<'all' | CommitteeSubcategory>('all');
  const dignitaries = getVisibleTeamMembers('dignitary');
  const committee = getVisibleTeamMembers('committee');
  const roles = COMMITTEE_ROLES.filter(role => committee.some(m => m.subcategory === role.id));

  return (
    <section id="team" aria-labelledby="team-heading" className="bg-white">
      <Container className="py-[var(--section-space)]">
        <h2 id="team-heading" className="type-section-arch">
          Our <span className="heading-accent">Team</span>
        </h2>
        {dignitaries.length === 0 && committee.length === 0 && (
          <p className="text-slate-ink mt-3 text-center">Dignitaries and organizers will be announced soon.</p>
        )}
        {dignitaries.length > 0 && (
          <div id="team-dignitaries" className="mt-8 scroll-mt-24">
            <h3 className="type-subsection text-center">Dignitaries</h3>
            <Members members={dignitaries} />
          </div>
        )}
        {committee.length > 0 && (
          <div id="team-committee" className="mt-8 scroll-mt-24">
            <h3 className="type-subsection text-center">
              Organizing <span className="heading-accent">Committee</span>
            </h3>
            {roles.length > 1 && (
              <div className="flex flex-wrap justify-center gap-2 mt-4" role="group" aria-label="Committee roles">
                {[{ id: 'all' as const, label: 'All' }, ...roles].map(role => (
                  <button key={role.id} type="button" aria-pressed={filter === role.id}
                    onClick={() => setFilter(role.id)}
                    className="text-sm min-h-11 px-3 border border-navy/20 cursor-pointer aria-pressed:bg-navy aria-pressed:text-ivory">
                    {role.label}
                  </button>
                ))}
              </div>
            )}
            <Members members={getVisibleTeamMembers('committee', filter)} />
          </div>
        )}
      </Container>
    </section>
  );
}
