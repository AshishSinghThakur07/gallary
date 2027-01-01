import { useId } from 'react';
import './materialCta.css';

/** Sealed kraft-and-ivory sponsorship dossier envelope whose flap peels open on hover. */
export function DossierEnvelopeIcon() {
  const uid = useId().replace(/:/g, '');
  const bodyGrad = `${uid}-eb`;
  const flapGrad = `${uid}-ef`;

  return (
    <span className="mcta-icon-stage" aria-hidden="true">
      <span className="mcta-env-scene">
        <span className="mcta-env-back" />
        <span className="mcta-env-letter" />
        <span className="mcta-env-clip" />
        <svg className="mcta-env-front" viewBox="0 0 24 16" fill="none">
          <defs>
            <linearGradient id={bodyGrad} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#efe2cb" />
              <stop offset="100%" stopColor="#dbc7a6" />
            </linearGradient>
          </defs>
          <path
            d="M0,0 L12,8.2 L24,0 V15 Q24,16 23,16 H1 Q0,16 0,15 Z"
            fill={`url(#${bodyGrad})`}
            stroke="#a68a62"
            strokeWidth="0.7"
          />
          <path d="M0.6,15.2 L8.8,7.4 M23.4,15.2 L15.2,7.4" stroke="#b99c72" strokeWidth="0.55" />
        </svg>
        <svg className="mcta-env-flap" viewBox="0 0 24 9" fill="none">
          <defs>
            <linearGradient id={flapGrad} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f6ecda" />
              <stop offset="100%" stopColor="#dfc9a6" />
            </linearGradient>
          </defs>
          <path d="M0.5,0.4 H23.5 L12,8.4 Z" fill={`url(#${flapGrad})`} stroke="#a68a62" strokeWidth="0.7" strokeLinejoin="round" />
          <circle cx="12" cy="6.2" r="1.8" fill="#e87718" stroke="#fff9f0" strokeWidth="0.5" />
        </svg>
      </span>
    </span>
  );
}

/** Stacked pair of matte photo prints that fan slightly apart on hover. */
export function PhotoPrintsIcon() {
  const uid = useId().replace(/:/g, '');
  const skyGrad = `${uid}-ps`;

  return (
    <span className="mcta-icon-stage" aria-hidden="true">
      <svg className="mcta-prints-svg" viewBox="0 0 28 26" fill="none">
        <defs>
          <linearGradient id={skyGrad} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#dbe6f5" />
            <stop offset="100%" stopColor="#7c98be" />
          </linearGradient>
        </defs>
        {/* Under print */}
        <g className="mcta-print-back">
          <rect x="4" y="4" width="16" height="19" rx="1.2" fill="#efeae0" stroke="#b9b1a1" strokeWidth="0.7" />
          <rect x="5.8" y="5.8" width="12.4" height="11.2" fill="#2d4166" />
          <circle cx="14.5" cy="9.2" r="1.8" fill="#ff9f33" />
          <path d="M5.8,14.5 L10,10.8 L14,14 L18.2,12 V17 H5.8 Z" fill="#182746" />
        </g>
        {/* Top print */}
        <g className="mcta-print-front">
          <rect x="7" y="2.5" width="16.5" height="19.5" rx="1.2" fill="#fffdf9" stroke="#aca394" strokeWidth="0.75" />
          <rect x="8.8" y="4.3" width="12.9" height="11.4" fill={`url(#${skyGrad})`} />
          <circle cx="12.3" cy="7.6" r="1.6" fill="#ff8500" />
          <path d="M8.8,13.6 L13.4,9.8 L17.2,12.8 L21.7,10.5 V15.7 H8.8 Z" fill="#1e3a6d" />
          <line x1="9.5" y1="18.6" x2="17" y2="18.6" stroke="#c8c0b2" strokeWidth="1" strokeLinecap="round" />
        </g>
      </svg>
    </span>
  );
}

/** Mini tri-fold paper map swatch that flattens slightly with a rising orange pin. */
export function TriFoldMapIcon() {
  return (
    <span className="mcta-icon-stage" aria-hidden="true">
      <svg className="mcta-map-svg" viewBox="0 0 26 22" fill="none">
        {/* Left fold */}
        <g className="mcta-map-fold-left">
          <rect x="1.5" y="5" width="7.6" height="14" rx="0.5" fill="#e8eff8" stroke="#99acc9" strokeWidth="0.65" />
          <path d="M2,13.5 C4.5,12 6.8,10.5 9.1,9.5" stroke="#2563eb" strokeOpacity="0.6" strokeWidth="1" fill="none" />
          <line x1="3.5" y1="5" x2="5.5" y2="19" stroke="#ffffff" strokeOpacity="0.7" strokeWidth="0.7" />
        </g>
        {/* Center panel */}
        <rect x="9.1" y="5" width="7.8" height="14" fill="#f9fbff" stroke="#8fa3c4" strokeWidth="0.65" />
        <path d="M9.1,9.5 C12,11 14,13 16.9,14" stroke="#2563eb" strokeOpacity="0.7" strokeWidth="1.05" fill="none" />
        <path d="M11.2,18.5 L14.5,5.5" stroke="#d9d1c2" strokeWidth="0.75" />
        {/* Right fold */}
        <g className="mcta-map-fold-right">
          <rect x="16.9" y="5" width="7.6" height="14" rx="0.5" fill="#dde7f4" stroke="#99acc9" strokeWidth="0.65" />
          <path d="M16.9,14 C19.5,13 21.5,11 24.1,10.2" stroke="#2563eb" strokeOpacity="0.55" strokeWidth="1" fill="none" />
        </g>
        {/* Ground shadow under pin */}
        <ellipse className="mcta-map-pin-dot" cx="13" cy="12.6" rx="2.1" ry="0.9" fill="#101b35" />
        {/* Tiny raised orange location pin */}
        <g className="mcta-map-pin">
          <path
            d="M13,2.2 C10.9,2.2 9.4,3.8 9.4,5.8 C9.4,8.6 13,12.2 13,12.2 C13,12.2 16.6,8.6 16.6,5.8 C16.6,3.8 15.1,2.2 13,2.2 Z"
            fill="#ff8500"
            stroke="#101b35"
            strokeWidth="0.65"
          />
          <circle cx="13" cy="5.7" r="1.45" fill="#fffdf8" />
        </g>
      </svg>
    </span>
  );
}

/** Miniature perforated tear-off calendar slip for VisitPage Add to calendar (.ics). */
export function TearOffCalendarIcon() {
  return (
    <span className="mcta-icon-stage" aria-hidden="true">
      <svg className="mcta-tear-svg" viewBox="0 0 24 24" fill="none">
        {/* Backing card */}
        <rect x="3" y="4" width="18" height="16" rx="2" fill="#e6dfd2" stroke="#b3a997" strokeWidth="0.7" />
        {/* Red binding header */}
        <path d="M3,6 Q3,4 5,4 H19 Q21,4 21,6 V9 H3 Z" fill="#dc2626" />
        <rect x="6.5" y="2.5" width="2.2" height="3.2" rx="1" fill="#8b95a5" stroke="#101b35" strokeWidth="0.45" />
        <rect x="15.3" y="2.5" width="2.2" height="3.2" rx="1" fill="#8b95a5" stroke="#101b35" strokeWidth="0.45" />
        {/* Perforated tear-off lower slip */}
        <g className="mcta-tear-slip">
          <rect x="3.2" y="9.2" width="17.6" height="10.8" rx="1.4" fill="#fffdf9" stroke="#aca292" strokeWidth="0.65" />
          <line x1="4.4" y1="10.6" x2="19.6" y2="10.6" stroke="#b3a997" strokeWidth="0.65" strokeDasharray="1.5 1.5" />
          <rect x="6.5" y="13" width="3.5" height="2" rx="0.5" fill="#dc2626" />
          <rect x="11.2" y="13" width="3.5" height="2" rx="0.5" fill="#d0c8b9" />
          <rect x="15.8" y="13" width="2.4" height="2" rx="0.5" fill="#d0c8b9" />
          <rect x="6.5" y="16.2" width="3.5" height="2" rx="0.5" fill="#d0c8b9" />
          <rect x="11.2" y="16.2" width="3.5" height="2" rx="0.5" fill="#d0c8b9" />
        </g>
      </svg>
    </span>
  );
}

/** Miniature manila submission folder + peeking slide card for VisitPage Submit your idea. */
export function SubmissionTrayIcon() {
  return (
    <span className="mcta-icon-stage" aria-hidden="true">
      <svg className="mcta-folder-svg" viewBox="0 0 26 22" fill="none">
        {/* Back folder tab */}
        <path d="M2,5 Q2,3.5 3.5,3.5 H10 L11.8,5.5 H22.5 Q24,5.5 24,7 V19 Q24,20.5 22.5,20.5 H3.5 Q2,20.5 2,19 Z" fill="#c9ae82" stroke="#9b7f54" strokeWidth="0.65" />
        {/* Peeking pitch-deck slide card */}
        <g className="mcta-folder-slide">
          <rect x="5" y="6" width="16" height="11" rx="1" fill="#fffdf8" stroke="#b9ad97" strokeWidth="0.65" />
          <rect x="6.8" y="7.8" width="12.4" height="2.2" rx="0.5" fill="#f97316" />
          <line x1="6.8" y1="11.8" x2="15.2" y2="11.8" stroke="#8592a6" strokeWidth="0.8" strokeLinecap="round" />
        </g>
        {/* Front folder pocket */}
        <path d="M1.5,11 Q1.5,9.8 2.8,9.8 H23.2 Q24.5,9.8 24.5,11 V19.2 Q24.5,20.5 23.2,20.5 H2.8 Q1.5,20.5 1.5,19.2 Z" fill="#e9d8bc" stroke="#a6895c" strokeWidth="0.65" />
        <line x1="3" y1="10.7" x2="23" y2="10.7" stroke="#fffaf0" strokeOpacity="0.7" strokeWidth="0.6" />
      </svg>
    </span>
  );
}
