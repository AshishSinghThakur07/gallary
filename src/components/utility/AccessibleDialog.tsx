import { useEffect, useId, useRef, type ReactNode } from 'react';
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
}

/**
 * Native <dialog>-backed editorial modal delivering keyboard focus trapping,
 * Escape dismissal, backdrop click closing, focus restoration & scroll lock.
 */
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
}: AccessibleDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }

    if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          onClose();
        }
      }}
      data-surface="ivory"
      className={cn(
        'editorial-dialog m-auto w-[calc(100%-2rem)] p-0 rounded-none border border-navy bg-ivory text-navy',
        'shadow-[var(--shadow-dialog)] max-h-[88svh] overflow-y-auto',
        maxWidthClass,
        className,
      )}
    >
      <div className="flex flex-col">
        <div className="flex items-start justify-between gap-6 p-6 md:p-8 border-b border-ivory-rule">
          <div className="flex flex-col gap-2 min-w-0">
            {eyebrow && <span className="type-label text-slate-ink">{eyebrow}</span>}
            <h2 id={titleId} className="type-subsection text-[1.75rem] md:text-[2.25rem]">
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className="text-[0.9375rem] text-slate-ink leading-relaxed max-w-xl">
                {description}
              </p>
            )}
          </div>
          <IconButton
            icon={<X size={20} strokeWidth={1.5} />}
            label="Close dialog"
            variant="outline"
            onClick={onClose}
          />
        </div>

        <div className="p-6 md:p-8">{children}</div>

        {footer && (
          <div className="flex flex-wrap items-center justify-end gap-3 px-6 py-5 md:px-8 border-t border-ivory-rule bg-ivory-subtle">
            {footer}
          </div>
        )}
      </div>
    </dialog>
  );
}
