interface VisualProps {
  className?: string;
}

/** Custom animated single-color printer icon for the Print Programme button. */
export function AnimatedPrinterIcon({ className = '' }: VisualProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      className={`prog-printer-icon ${className}`}
    >
      <path d="M5 7V3h10v4" className="prog-printer-top" />
      <rect x="2.5" y="7" width="15" height="7" />
      <circle cx="14.5" cy="10" r="0.7" fill="currentColor" stroke="none" />
      <g className="prog-printer-sheet">
        <rect x="5" y="11.5" width="10" height="6" fill="var(--palette-white)" />
        <line x1="7" y1="13.8" x2="13" y2="13.8" />
        <line x1="7" y1="15.8" x2="11" y2="15.8" />
      </g>
    </svg>
  );
}
