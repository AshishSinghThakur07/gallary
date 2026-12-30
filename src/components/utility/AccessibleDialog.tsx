import { useId, useLayoutEffect, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/cn';
import { IconButton } from '@/components/buttons';

export interface AccessibleDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  maxWidthClass?: string;
  className?: string;
  closeLabel?: string;
  fullscreen?: boolean;
  onKeyDown?: (event: KeyboardEvent<HTMLDialogElement>) => void;
}

/** Native modality keeps the page inert, even when this dialog is nested in a carousel. */
export function AccessibleDialog({
  open,
  onClose,
  title,
  eyebrow,
  description,
  children,
  footer,
  maxWidthClass = 'max-w-2xl',
  className,
  closeLabel = 'Close dialog',
  fullscreen = false,
  onKeyDown,
}: AccessibleDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    const trigger = document.activeElement;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    return () => {
      dialog.close();
      document.body.style.overflow = overflow;
      if (trigger instanceof HTMLElement && trigger.isConnected) {
        trigger.focus({ preventScroll: true });
      }
    };
  }, [open]);

  const handleKey = (event: KeyboardEvent<HTMLDialogElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.key !== 'Tab') return;
    const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(
      'a[href], button, input, select, textarea, [tabindex]',
    )).filter(el => el.tabIndex >= 0 && !el.matches(':disabled') && el.getClientRects().length);
    const first = items[0];
    const last = items.at(-1);
    if (document.activeElement === (event.shiftKey ? first : last)) {
      event.preventDefault();
      (event.shiftKey ? last : first)?.focus();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onKeyDown={handleKey}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      data-surface={fullscreen ? 'navy' : 'ivory'}
      className={cn(
        'editorial-dialog m-auto p-0 rounded-none overflow-y-auto',
        fullscreen
          ? 'w-full h-dvh max-w-none max-h-none border-0 bg-navy text-ivory pt-[env(safe-area-inset-top)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]'
          : 'w-[calc(100%-2rem)] max-h-[88dvh] border border-navy bg-ivory text-navy',
        !fullscreen && maxWidthClass,
        className,
      )}
    >
      <div className={cn('flex flex-col', fullscreen && 'h-full')}>
        <div className={cn(
          'flex items-center justify-between gap-4 shrink-0 border-b',
          fullscreen ? 'px-4 sm:px-8 py-3 border-ivory/20' : 'p-4 sm:p-6 border-ivory-rule',
        )}>
          <div className="min-w-0" aria-live={fullscreen ? 'polite' : undefined}>
            {eyebrow && <span className={cn('type-label', fullscreen ? 'text-orange' : 'text-red')}>{eyebrow}</span>}
            <h2 id={titleId} className={fullscreen ? 'truncate text-base font-semibold' : 'type-subsection mt-1'}>
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className="type-body text-slate-ink mt-2">{description}</p>
            )}
          </div>
          <IconButton
            icon={<X size={20} strokeWidth={1.5} />}
            label={closeLabel}
            tone={fullscreen ? 'light' : 'dark'}
            onClick={onClose}
          />
        </div>
        <div className={fullscreen ? 'relative flex flex-1 min-h-32' : 'p-4 sm:p-6'}>{children}</div>
        {footer && (
          <div className={cn(
            'flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-4 border-t shrink-0',
            fullscreen ? 'border-ivory/15 pb-[max(1rem,env(safe-area-inset-bottom))]' : 'border-ivory-rule bg-ivory-subtle',
          )}>
            {footer}
          </div>
        )}
      </div>
    </dialog>
  );
}
