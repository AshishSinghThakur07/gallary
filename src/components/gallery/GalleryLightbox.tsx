import { useEffect, useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Link2, ZoomIn, ZoomOut } from 'lucide-react';
import type { GalleryPlate } from '@/config/gallery';
import { AccessibleDialog } from '@/components/utility/AccessibleDialog';
import { IconButton } from '@/components/buttons';

export interface GalleryLightboxProps {
  plates: GalleryPlate[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

function ImageTools({ link, zoom, toggle }: { link: string; zoom: boolean; toggle: () => void }) {
  const [copied, setCopied] = useState(false);
  const [manual, setManual] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setManual(false);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => {
        setCopied(false);
        copyTimerRef.current = null;
      }, 1400);
    } catch {
      setManual(true);
    }
  }
  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <button className="inline-flex items-center gap-2 min-h-11 px-1 cursor-pointer active:scale-[0.96] active:duration-[90ms] transition-transform" type="button" onClick={toggle} aria-pressed={zoom}>
        {zoom ? <ZoomOut size={18}/> : <ZoomIn size={18}/>} {zoom ? 'Fit image' : 'Zoom in'}
      </button>
      <button className="inline-flex items-center gap-2 min-h-11 px-1 cursor-pointer active:scale-[0.96] active:duration-[90ms] transition-transform" type="button" onClick={copy}>
        {copied ? <Check size={18} className="text-orange" aria-hidden="true" /> : <Link2 size={18} aria-hidden="true" />}
        <span aria-live="polite">{copied ? 'Link copied' : 'Copy link'}</span>
      </button>
      {manual && <input aria-label="Shareable image link" className="bg-white text-navy p-2 min-h-12 text-base w-full" value={link} readOnly onFocus={e => e.target.select()} />}
    </div>
  );
}

export function GalleryLightbox({ plates, activeIndex, onClose, onNavigate }: GalleryLightboxProps) {
  const [magnified, setMagnified] = useState<string | null>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  if (activeIndex === null || !plates[activeIndex]) return null;
  const plate = plates[activeIndex];
  const zoom = magnified === plate.id;
  const link = new URL('/gallery', window.location.origin);
  const filter = new URLSearchParams(window.location.search).get('filter');
  if (filter && filter === plate.category) link.searchParams.set('filter', filter);
  link.searchParams.set('image', plate.id);
  function close() {
    setMagnified(null);
    onClose();
  }
  const step = (direction: number) => {
    setMagnified(null);
    onNavigate((activeIndex + direction + plates.length) % plates.length);
  };
  return (
    <AccessibleDialog open fullscreen title={plate.title} closeLabel="Close image viewer"
      eyebrow={'Image ' + (activeIndex + 1) + ' / ' + plates.length} onClose={close}
      onKeyDown={event => {
        if (event.target instanceof HTMLInputElement || plates.length < 2) return;
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        step(event.key === 'ArrowLeft' ? -1 : 1);
      }}
      footer={<>
        <p className="text-sm text-ivory/90">{plate.caption} · {plate.credit}</p>
        <ImageTools key={plate.id} link={link.href} zoom={zoom} toggle={() => setMagnified(zoom ? null : plate.id)} />
      </>}>
      <div className="relative flex-1 min-w-0">
        <div key={plate.id} className={'absolute inset-0 overflow-auto ' + (zoom ? '' : 'touch-pan-y')}
          onTouchStart={e => {
            const touch = e.touches[0];
            start.current = e.touches.length === 1 && !zoom ? { x: touch.clientX, y: touch.clientY } : null;
          }}
          onTouchCancel={() => { start.current = null; }}
          onTouchEnd={e => {
            const origin = start.current;
            start.current = null;
            if (!origin || zoom || plates.length < 2 || e.touches.length) return;
            const dx = e.changedTouches[0].clientX - origin.x;
            const dy = e.changedTouches[0].clientY - origin.y;
            if (Math.abs(dx) > 48 && Math.abs(dx) > 1.4 * Math.abs(dy)) step(dx > 0 ? -1 : 1);
          }}>
          <img src={plate.src} alt={plate.alt} width={plate.width} height={plate.height}
            className={zoom ? 'w-[200%] h-[200%] max-w-none object-contain' : 'size-full p-3 object-contain'} />
        </div>
        {plates.length > 1 && <>
          <IconButton label="Previous image" icon={<ChevronLeft />} tone="light"
            className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 bg-navy/90" onClick={() => step(-1)} />
          <IconButton label="Next image" icon={<ChevronRight />} tone="light"
            className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 bg-navy/90" onClick={() => step(1)} />
        </>}
      </div>
    </AccessibleDialog>
  );
}
