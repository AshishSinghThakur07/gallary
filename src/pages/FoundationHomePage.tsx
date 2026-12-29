import {
  ExhibitionCategories,
  FeaturedProjects,
  GalleryPreviewSection,
  HeroSection,
  InauguralImpactPreview,
  LeadershipMessage,
  ManifestoSection,
  ProgrammeTimeline,
  SponsorsSection,
  TeamSection,
} from '@/components';

export function FoundationHomePage() {
  return (
    <>
      <HeroSection />
      <ManifestoSection />
      <ExhibitionCategories />
      <FeaturedProjects />
      <LeadershipMessage />
      <ProgrammeTimeline />
      <InauguralImpactPreview />
      <SponsorsSection />
      <TeamSection />
      <GalleryPreviewSection />
    </>
  );
}
