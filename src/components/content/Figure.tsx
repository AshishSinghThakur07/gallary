import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { ImageFrame, type ImageFrameProps } from './ImageFrame';
import { ImageCaption } from './ImageCaption';

export interface FigureProps extends Omit<ImageFrameProps, 'children'> {
  figureNumber?: string;
  caption: ReactNode;
  credit?: string;
  tone?: 'dark' | 'light';
  frameClassName?: string;
}

/**
 * Semantic <figure> pairing a CLS-safe ImageFrame and structured ImageCaption.
 */
export function Figure({
  figureNumber,
  caption,
  credit,
  tone = 'dark',
  frameClassName,
  className,
  ...frameProps
}: FigureProps) {
  return (
    <figure className={cn('m-0 flex flex-col gap-3', className)}>
      <ImageFrame
        {...frameProps}
        placeholderTone={frameProps.placeholderTone ?? (tone === 'light' ? 'navy' : 'ivory')}
        className={frameClassName}
      />
      <ImageCaption figure={figureNumber} credit={credit} tone={tone}>
        {caption}
      </ImageCaption>
    </figure>
  );
}
