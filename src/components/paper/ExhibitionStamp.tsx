import { cn } from '@/lib/cn';

export interface ExhibitionStampProps {
  label: string;
  sublabel?: string;
  tone?: 'dark' | 'light' | 'orange';
  className?: string;
}

/**
 * Restrained archival rubber-stamp index mark for printed exhibition sheets.
 */
export function ExhibitionStamp({
  label,
  sublabel,
  tone = 'dark',
  className,
}: ExhibitionStampProps) {
  const toneClass =
    tone === 'light'
      ? 'border-ivory/45 text-ivory'
      : tone === 'orange'
        ? 'border-orange text-navy bg-orange/12'
        : 'border-navy/35 text-navy';

  return (
    <span
      className={cn(
        'inline-flex flex-col items-start gap-0.5 px-2.5 py-1.5 border rounded-none leading-none select-none',
        toneClass,
        className,
      )}
    >
      <span className="font-display font-bold uppercase tracking-[0.14em] text-[0.6875rem] type-tabular">
        {label}
      </span>
      {sublabel && (
        <span className="font-sans font-medium uppercase tracking-[0.12em] text-[0.625rem] opacity-75">
          {sublabel}
        </span>
      )}
    </span>
  );
}
