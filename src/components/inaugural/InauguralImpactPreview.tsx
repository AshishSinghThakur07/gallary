import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Container } from '@/components/layout';

export function InauguralImpactPreview() {
  return (
    <section id="inaugural-impact-preview" data-surface="navy" className="bg-navy text-ivory">
      <Container className="py-9 sm:py-12">
        <Link to="/inaugural-impact" className="group flex items-center justify-center gap-3 text-center no-underline">
          <h2 className="type-section-arch">
            Inaugural <span className="heading-accent">Edition</span>
          </h2>
          <ArrowUpRight aria-hidden className="size-8 sm:size-12 text-orange transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
        </Link>
      </Container>
    </section>
  );
}
