import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Container } from '@/components/layout';
import { PhotoPrintsIcon } from '@/components/material-cta/MaterialCtaIcons';
import { GALLERY_PLATES } from '@/config/gallery';
import { GalleryLightbox } from './GalleryLightbox';
import { PhotoGrid } from './PhotoGrid';

export function GalleryPreviewSection() {
  const [current, setCurrent] = useState<number | null>(null);

  return (
    <section id="gallery" aria-labelledby="gallery-heading" className="bg-ivory">
      <Container className="py-[var(--section-space)]">
        <div className="section-masthead">
          <h2 id="gallery-heading" className="type-section-arch">
            Visual <span className="heading-accent">Gallery</span>
          </h2>
          <Link to="/gallery" className="mcta-chip">
            <PhotoPrintsIcon />
            <span>Full gallery</span>
            <ArrowUpRight size={15} className="mcta-arrow" aria-hidden />
          </Link>
        </div>
        <PhotoGrid photos={GALLERY_PLATES} onOpen={setCurrent} preview />
      </Container>
      <GalleryLightbox
        plates={GALLERY_PLATES}
        activeIndex={current}
        onClose={() => setCurrent(null)}
        onNavigate={setCurrent}
      />
    </section>
  );
}
