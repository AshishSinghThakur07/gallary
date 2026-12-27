import type { ElementType, ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface ContainerProps {
  children: ReactNode;
  as?: ElementType;
  bleed?: boolean;
  className?: string;
}

/**
 * Centered Swiss editorial container (max-width 1600px, responsive side margins
 * matching 48-80px desktop / 28-40px tablet / 20-24px mobile).
 */
export function Container({
  children,
  as: Component = 'div',
  bleed = false,
  className,
}: ContainerProps) {
  return (
    <Component className={cn(bleed ? 'w-full' : 'editorial-container', className)}>
      {children}
    </Component>
  );
}
