import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { GalleryPlate } from '@/config/gallery';
import { AccessibleDialog } from '@/components/utility/AccessibleDialog';
import { IconButton } from '@/components/buttons';

export interface GalleryLightboxProps {
  plates: GalleryPlate[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

export function GalleryLightbox({
  plates,
  activeIndex,
  onClose,
  onNavigate,
}: GalleryLightboxProps) {
  if (activeIndex === null || !plates[activeIndex]) return null;
  const plate = plates[activeIndex];
  const step = (direction: number) => onNavigate((activeIndex + direction + plates.length) % plates.length);

  return (
    <AccessibleDialog
      open
      fullscreen
      onClose={onClose}
      closeLabel="Close image viewer"
      title={plate.title}
      eyebrow={'Image ' + (activeIndex + 1) + ' / ' + plates.length}
      onKeyDown={(event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        step(event.key === 'ArrowLeft' ? -1 : 1);
      }}
      footer={
        <>
          <p className="text-sm text-ivory/85">{plate.caption}</p>
          <span className="type-label text-orange">{plate.credit}</span>
        </>
      }
    >
      <div className="relative flex flex-1 items-center justify-center p-3 sm:p-6">
        <img
          src={plate.src}
          alt={plate.alt}
          width={plate.width}
          height={plate.height}
          className="size-full object-contain"
        />
        {plates.length > 1 && (
          <>
            <IconButton label="Previous image" icon={<ChevronLeft />} tone="light"
              className="absolute left-3 sm:left-6 bg-navy/90" onClick={() => step(-1)} />
            <IconButton label="Next image" icon={<ChevronRight />} tone="light"
              className="absolute right-3 sm:right-6 bg-navy/90" onClick={() => step(1)} />
          </>
        )}
      </div>
    </AccessibleDialog>
  );
}
