import { useEffect, useState } from 'react';

/**
 * Tracks document tab visibility changes so active decorative entrances never
 * burn GPU work while hidden or extend indefinitely after backgrounding.
 */
export function usePageVisibility(
  onVisibilityChange?: (isHidden: boolean) => void,
): boolean {
  const [isHidden, setIsHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.hidden : false,
  );

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const handleChange = () => {
      const hidden = document.hidden;
      setIsHidden(hidden);
      onVisibilityChange?.(hidden);
    };
    document.addEventListener('visibilitychange', handleChange);
    return () => document.removeEventListener('visibilitychange', handleChange);
  }, [onVisibilityChange]);

  return isHidden;
}
