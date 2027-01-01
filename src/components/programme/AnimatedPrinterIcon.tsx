interface VisualProps {
  className?: string;
}

/** Tactile paper-feed printer miniature for the Print Programme control. */
export function AnimatedPrinterIcon({ className = '' }: VisualProps) {
  return (
    <svg
      viewBox="0 0 22 21"
      width="18"
      height="17"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`prog-printer-icon ${className}`}
    >
      {/* Rear input paper stack */}
      <path d="M6 6.8V2.8h10v4" fill="#fffdf9" stroke="currentColor" className="prog-printer-top" />
      {/* Printer housing body with subtle top highlight */}
      <rect x="2.5" y="6.8" width="17" height="7.4" rx="1.6" fill="#e9e3d8" />
      <line x1="4" y1="8.1" x2="18" y2="8.1" stroke="#ffffff" strokeOpacity="0.8" strokeWidth="0.9" />
      {/* Paper exit slot recess */}
      <rect x="5" y="11.2" width="12" height="1.5" rx="0.5" fill="#101b35" stroke="none" />
      {/* Status indicator dot */}
      <circle cx="16.5" cy="9.7" r="0.85" fill="#ff8500" stroke="none" />
      {/* Printed sheet slipping cleanly out of feed tray on hover */}
      <g className="prog-printer-sheet">
        <rect x="6" y="11.8" width="10" height="6.2" rx="0.5" fill="#fffdf9" stroke="currentColor" strokeWidth="1.1" />
        <line x1="7.8" y1="13.8" x2="14.2" y2="13.8" stroke="#101b35" strokeOpacity="0.55" strokeWidth="0.9" />
        <line x1="7.8" y1="15.8" x2="12" y2="15.8" stroke="#ff8500" strokeWidth="0.95" />
      </g>
    </svg>
  );
}
