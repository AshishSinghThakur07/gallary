import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { GalleryPlate } from '@/config/gallery';

export interface GalleryLightboxProps {
  plates: GalleryPlate[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

/**
 * Accessible fullscreen exhibition photography viewer (Prompt 15).
 * Supports Escape close, ArrowLeft/ArrowRight navigation, focus management,
 * body scroll lock, and clean caption/credit attribution.
 */
export function GalleryLightbox({
  plates,
  activeIndex,
  onClose,
  onNavigate,
}: GalleryLightboxProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const isOpen = activeIndex !== null && plates[activeIndex] !== undefined;

  useEffect(() => {
    if (!isOpen) return;
    triggerRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const frame = window.requestAnimationFrame(() => closeRef.current?.focus());

    return () => {
      window.cancelAnimationFrame(frame);
      document.body.style.overflow = prevOverflow;
      triggerRef.current?.focus();
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || activeIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onNavigate((activeIndex + 1) % plates.length);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onNavigate((activeIndex - 1 + plates.length) % plates.length);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, activeIndex, plates.length, onClose, onNavigate]);

  if (!isOpen || activeIndex === null) return null;
  const plate = plates[activeIndex];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Gallery viewer: ${plate.title}`}
      data-surface="navy"
      className="fixed inset-0 z-[var(--z-dialog)] bg-navy text-ivory flex flex-col"
    >
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-4 px-5 sm:px-8 h-16 border-b border-ivory/15 shrink-0">
        <div className="inline-flex items-center gap-3 type-label type-tabular">
          <span className="text-orange">{String(activeIndex + 1).padStart(2, '0')}</span>
          <span className="text-ivory/40">/</span>
          <span className="text-ivory/75">{String(plates.length).padStart(2, '0')}</span>
          <span aria-hidden="true" className="hidden sm:inline text-ivory/30">—</span>
          <span className="hidden sm:inline text-ivory truncate max-w-xs">{plate.title}</span>
        </div>

        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close image viewer"
          className="inline-flex items-center gap-2 h-10 px-3 border border-ivory/30 text-ivory hover:border-orange hover:text-orange cursor-pointer bg-transparent rounded-none"
        >
          <span className="hidden sm:inline type-label">Close</span>
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      {/* Main Plate Area */}
      <div className="relative flex-1 flex items-center justify-center p-4 sm:p-8 min-h-0">
        <button
          type="button"
          onClick={() => onNavigate((activeIndex - 1 + plates.length) % plates.length)}
          aria-label="Previous image"
          className="absolute left-3 sm:left-6 z-10 inline-flex items-center justify-center h-11 w-11 border border-ivory/35 bg-navy/85 text-ivory hover:border-orange hover:text-orange cursor-pointer rounded-none"
        >
          <ChevronLeft size={20} aria-hidden="true" />
        </button>

        <img
          src={plate.src}
          alt={plate.alt}
          width={plate.width}
          height={plate.height}
          className="max-h-full max-w-full object-contain border border-ivory/15"
        />

        <button
          type="button"
          onClick={() => onNavigate((activeIndex + 1) % plates.length)}
          aria-label="Next image"
          className="absolute right-3 sm:right-6 z-10 inline-flex items-center justify-center h-11 w-11 border border-ivory/35 bg-navy/85 text-ivory hover:border-orange hover:text-orange cursor-pointer rounded-none"
        >
          <ChevronRight size={20} aria-hidden="true" />
        </button>
      </div>

      {/* Bottom Caption Bar */}
      <div className="px-5 sm:px-8 py-4 border-t border-ivory/15 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 shrink-0">
        <div className="flex flex-col gap-0.5">
          <span className="font-display font-medium text-ivory text-[1rem]">{plate.title}</span>
          <span className="text-[0.8125rem] text-ivory/75">{plate.caption}</span>
        </div>
        <span className="type-label text-orange shrink-0">{plate.credit}</span>
      </div>
    </div>
  );
}
