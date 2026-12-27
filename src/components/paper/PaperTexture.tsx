import { cn } from '@/lib/cn';

export interface PaperTextureProps {
  tone?: 'light' | 'dark' | 'accent';
  className?: string;
}

/**
 * Ultra-subtle static printed-paper grain overlay matching global design tokens.
 * Zero per-frame animation or SVG filter thrashing.
 */
export function PaperTexture({ tone = 'light', className }: PaperTextureProps) {
  return (
    <span
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-0 z-0', className)}
      style={{
        backgroundImage: 'var(--texture-paper)',
        backgroundRepeat: 'repeat',
        opacity:
          tone === 'dark'
            ? 'var(--texture-paper-opacity-dark)'
            : tone === 'accent'
              ? 0.04
              : 'var(--texture-paper-opacity-light)',
        mixBlendMode: tone === 'dark' ? 'screen' : 'multiply',
      }}
    />
  );
}
