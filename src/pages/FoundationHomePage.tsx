import {
  ExhibitionCategories,
  FeaturedProjects,
  GalleryPreviewSection,
  HeroSection,
  InauguralImpactPreview,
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
      <ProgrammeTimeline />
      <InauguralImpactPreview />
      <SponsorsSection />
      <TeamSection />
      <GalleryPreviewSection />
    </>
  );
}
