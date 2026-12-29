import {
  ExhibitionCategories,
  HeroSection,
  LeadershipMessage,
  ManifestoSection,
  ProgrammeTimeline,
} from '@/components';

import { GalleryNotice } from './GalleryPage';
import './sponsors.css';

const partners: {role:string; name?:string; logo?:string}[] = [
  {role:'Host Institution', name:'RRGI'},
  {role:'Organising Society', name:'HACKLANCE'},
  {role:'Title Sponsor'},
  {role:'Technology Sponsor'},
];

export function FoundationHomePage() {
  return (
    <>
      <HeroSection />
      <ManifestoSection />
      <ExhibitionCategories />
      <LeadershipMessage />
      <ProgrammeTimeline />
      <section id="sponsors" aria-labelledby="partner-heading">
        <h2 id="partner-heading">Sponsors &amp; Partners</h2>
        <div className="partner-grid">
          {partners.map(({role,name,logo}) => (
            <article key={role}>
              <h3>{role}</h3>
              <div className="partner-media">
                {logo ? <img src={logo} alt={name ?? role} /> : name ? <strong>{name}</strong> : <span>Revealing Soon</span>}
              </div>
            </article>
          ))}
        </div>
      </section>
      <GalleryNotice />
    </>
  );
}
