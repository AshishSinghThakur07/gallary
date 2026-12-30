import type { GalleryPlate } from '@/config/gallery';
import { PhotoPreview } from './PhotoPreview';
import './gallery.css';

interface PhotoGridProps {
  photos: GalleryPlate[];
  onOpen: (index: number) => void;
  preview?: boolean;
}

export function PhotoGrid({ photos, onOpen, preview = false }: PhotoGridProps) {
  const spread = photos.length === 6;
  return (
    <div className={spread ? 'photo-grid photo-spread' : 'photo-grid'}>
      {photos.map((photo, i) => (
        <button
          key={photo.id}
          type="button"
          onClick={() => onOpen(i)}
          aria-label={'View ' + photo.title}
          aria-haspopup="dialog"
        >
          <PhotoPreview
            src={photo.src}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            loading={!preview && i < 3 ? 'eager' : 'lazy'}
            sizes={spread
              ? photo.sizes ?? '94vw'
              : '(min-width: 1600px) 720px, (min-width: 640px) 46vw, 94vw'}
          />
        </button>
      ))}
    </div>
  );
}
