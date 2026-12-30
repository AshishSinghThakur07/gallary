import {
  ExhibitionCategories,
  FeaturedProjects,
  GalleryPreviewSection,
  HeroSection,
  ManifestoSection,
  ProgrammeTimeline,
  SponsorsSection,
  TeamSection,
} from '@/components';
import { SHOW_PROJECTS } from '@/config/navigation';

export function FoundationHomePage() {
  return (
    <>
      <HeroSection />
      <ManifestoSection />
      <ExhibitionCategories />
      {SHOW_PROJECTS && <FeaturedProjects />}
      <ProgrammeTimeline />
      <SponsorsSection />
      <TeamSection />
      <GalleryPreviewSection />
    </>
  );
}
