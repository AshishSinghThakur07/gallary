import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface SplitScreenLayoutProps {
  left: ReactNode;
  right: ReactNode;
  ratio?: '50-50' | '60-40' | '40-60' | '7-5' | '5-7';
  align?: 'start' | 'center' | 'end' | 'stretch';
  sticky?: 'none' | 'left' | 'right';
  reverseOnMobile?: boolean;
  divided?: boolean;
  className?: string;
}

const RATIO_SPANS: Record<
  NonNullable<SplitScreenLayoutProps['ratio']>,
  { left: string; right: string }
> = {
  '50-50': {
    left: 'col-span-4 md:col-span-4 lg:col-span-6',
    right: 'col-span-4 md:col-span-4 lg:col-span-6',
  },
  '60-40': {
    left: 'col-span-4 md:col-span-5 lg:col-span-7',
    right: 'col-span-4 md:col-span-3 lg:col-span-5',
  },
  '40-60': {
    left: 'col-span-4 md:col-span-3 lg:col-span-5',
    right: 'col-span-4 md:col-span-5 lg:col-span-7',
  },
  '7-5': {
    left: 'col-span-4 md:col-span-5 lg:col-span-7',
    right: 'col-span-4 md:col-span-3 lg:col-span-5',
  },
  '5-7': {
    left: 'col-span-4 md:col-span-3 lg:col-span-5',
    right: 'col-span-4 md:col-span-5 lg:col-span-7',
  },
};

const ALIGN_CLASSES: Record<NonNullable<SplitScreenLayoutProps['align']>, string> = {
  start: 'items-start',
  center: 'items-center',
  end: 'items-end',
  stretch: 'items-stretch',
};

/**
 * Responsive two-column editorial split supporting sticky anchor panes,
 * hairline dividers, and intentional mobile stacking order.
 */
export function SplitScreenLayout({
  left,
  right,
  ratio = '50-50',
  align = 'start',
  sticky = 'none',
  reverseOnMobile = false,
  divided = false,
  className,
}: SplitScreenLayoutProps) {
  const spans = RATIO_SPANS[ratio];

  return (
    <div className={cn('editorial-grid', ALIGN_CLASSES[align], className)}>
      <div
        className={cn(
          spans.left,
          'min-w-0',
          reverseOnMobile && 'order-2 lg:order-1',
          sticky === 'left' && 'lg:sticky lg:top-12',
          divided && 'lg:pr-8 lg:border-r lg:border-ivory-rule',
        )}
      >
        {left}
      </div>
      <div
        className={cn(
          spans.right,
          'min-w-0',
          reverseOnMobile && 'order-1 lg:order-2',
          sticky === 'right' && 'lg:sticky lg:top-12',
          divided && 'lg:pl-2',
        )}
      >
        {right}
      </div>
    </div>
  );
}
