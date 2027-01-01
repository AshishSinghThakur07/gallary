import { useId } from 'react';
import { EVENT } from '@/config/event';
import './heroEventCards.css';

/* Simplified real boundary polygon of Uttar Pradesh (geohacker/india GeoJSON,
   cosine-latitude projected at 27°N into viewBox 0 0 88 64). */
const UP_PATH =
  'M21.7,6L24.1,7.3L22.5,10.1L24.5,12.6L27.3,10.9L30.8,13.3L29.4,14.4L34.1,17.9L36.6,17.6L37.9,19L39,18.1L41.7,20.2L42.2,19.2L51,25.5L56.6,26.6L56.8,28.2L60.8,29.6L61.3,28.4L63.1,28.7L68.1,34.6L64.7,36.3L66.6,36.9L65.7,39L69.7,41.8L66,41.9L60.9,46L62.3,50.3L59.9,55.6L58.2,56L56.3,54.1L57.2,50.8L56.3,49.7L53.8,50.3L48.8,45.9L48.3,46.8L46.8,46.1L46.3,47.9L43.6,47.8L44.1,45.9L40.1,47.2L41,46.1L39.9,44.1L37.1,45.5L37.1,46.6L34.1,46.5L34.7,45.3L33.4,44.8L33.2,46.5L31.4,45.3L30.5,46.1L30.5,43.1L29.7,44.6L27.4,45.2L31.1,52.3L29.9,53.6L28,52L26.8,52.5L25.6,48.4L27.5,46.4L26.5,44.5L27.5,43.1L30,42.6L32.2,36.3L31.3,34.5L26,33.3L26,32.4L20.6,33.8L22.9,31.9L21.2,31.6L22.3,30.6L19.8,27.4L21.4,22.6L19,18.3L18.3,12.2Z';

const LUCKNOW_X = 44.6;
const LUCKNOW_Y = 33.3;

function CalendarMiniature() {
  return (
    <div className="hec-cal-scene" aria-hidden="true">
      <span className="hec-cal-ao" />
      <span className="hec-cal-stand" />

      {/* Layered base paper stack revealed beneath the flipping top leaf */}
      <div className="hec-cal-stack">
        <div className="hec-cal-under-header" />
        <div className="hec-cal-under-grid">
          <span className="hec-cal-under-dot" />
          <span className="hec-cal-under-dot" />
          <span className="hec-cal-under-dot hec-cal-under-dot--accent" />
          <span className="hec-cal-under-dot" />
          <span className="hec-cal-under-dot" />
          <span className="hec-cal-under-dot" />
          <span className="hec-cal-under-dot" />
          <span className="hec-cal-under-dot" />
          <span className="hec-cal-under-dot" />
          <span className="hec-cal-under-dot" />
          <span className="hec-cal-under-dot" />
          <span className="hec-cal-under-dot" />
          <span className="hec-cal-under-dot" />
          <span className="hec-cal-under-dot" />
          <span className="hec-cal-under-dot" />
        </div>
        <span className="hec-cal-under-shadow" />
      </div>

      {/* Flipping front paper sheet hinged on the metallic binding rings */}
      <div className="hec-cal-leaf">
        <div className="hec-cal-face hec-cal-face--front">
          <div className="hec-cal-front-header">
            <span className="hec-cal-header-bar" />
          </div>
          <div className="hec-cal-front-body">
            <span className="hec-cal-cell hec-cal-cell--soft" />
            <span className="hec-cal-cell" />
            <span className="hec-cal-cell" />
            <span className="hec-cal-cell" />
            <span className="hec-cal-cell" />
            <span className="hec-cal-cell hec-cal-cell--mark" />
            <span className="hec-cal-cell" />
            <span className="hec-cal-cell" />
            <span className="hec-cal-cell" />
            <span className="hec-cal-cell" />
            <span className="hec-cal-cell" />
            <span className="hec-cal-cell hec-cal-cell--soft" />
          </div>
          <span className="hec-cal-front-sheen" />
        </div>
        <div className="hec-cal-face hec-cal-face--back" />
      </div>

      {/* Metallic twin-loop binding rings rendered above the hinge plane */}
      <div className="hec-cal-rings">
        <span className="hec-cal-ring" />
        <span className="hec-cal-ring" />
        <span className="hec-cal-ring" />
        <span className="hec-cal-ring" />
      </div>
    </div>
  );
}

function CampusMiniature({ uid }: { uid: string }) {
  const plinthTop = `${uid}-pt`;
  const wallLeft = `${uid}-wl`;
  const wallRight = `${uid}-wr`;
  const glowGrad = `${uid}-eg`;
  const pinGrad = `${uid}-pg`;
  const aoGrad = `${uid}-ao`;

  return (
    <svg
      className="hec-venue-svg"
      viewBox="0 0 80 68"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={aoGrad} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#101b35" stopOpacity="0.22" />
          <stop offset="68%" stopColor="#101b35" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#101b35" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={plinthTop} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#e3e8f0" />
        </linearGradient>
        <linearGradient id={wallLeft} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#e8ecf2" />
        </linearGradient>
        <linearGradient id={wallRight} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#cfd7e4" />
          <stop offset="100%" stopColor="#aeb9cb" />
        </linearGradient>
        <radialGradient id={glowGrad} cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#ffcf82" stopOpacity="0.92" />
          <stop offset="50%" stopColor="#f59e0b" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={pinGrad} x1="0.2" y1="0" x2="0.85" y2="1">
          <stop offset="0%" stopColor="#264073" />
          <stop offset="58%" stopColor="#101b35" />
          <stop offset="100%" stopColor="#0a1224" />
        </linearGradient>
      </defs>

      {/* Contact ambient occlusion beneath plinth */}
      <ellipse cx="40" cy="59.5" rx="33" ry="6.5" fill={`url(#${aoGrad})`} />

      {/* Raised beveled architectural platform */}
      <polygon points="8,49 40,36 72,49 40,61" fill={`url(#${plinthTop})`} stroke="#cbd3df" strokeWidth="0.6" />
      <polygon points="8,49 40,61 40,64.2 8,52.2" fill="#bcc6d4" />
      <polygon points="40,61 72,49 72,52.2 40,64.2" fill="#98a4b8" />
      {/* Subtle courtyard walk */}
      <polygon points="33,51.2 40,54 47,51.2 40,48.5" fill="#d3dbe6" />

      {/* Soft ground shadow cast by building mass */}
      <polygon points="22,50 40,42.5 59,49.5 41,56" fill="#101b35" fillOpacity="0.1" />

      {/* Left institutional wing */}
      <polygon points="18,36 28,32 28,45 18,49" fill={`url(#${wallLeft})`} stroke="#ccd3de" strokeWidth="0.4" />
      <polygon points="18,36 28,32 34,34.4 24,38.4" fill="#d9e0ea" />
      <polygon points="18,35.2 28,31.2 28,32.5 18,36.5" fill="#101b35" />
      {/* Left wing recessed windows */}
      <polygon points="20.4,37.8 22.8,36.9 22.8,39.6 20.4,40.5" fill="#465978" />
      <polygon points="24.2,36.3 26.5,35.4 26.5,38.1 24.2,39" fill="#465978" />
      <polygon points="20.4,42 22.8,41.1 22.8,43.8 20.4,44.7" fill="#354866" />
      <polygon points="24.2,40.5 26.5,39.6 26.5,42.3 24.2,43.2" fill="#354866" />

      {/* Right institutional wing */}
      <polygon points="52,32 62,36 62,49 52,45" fill={`url(#${wallRight})`} stroke="#a9b4c7" strokeWidth="0.4" />
      <polygon points="46,34.4 52,32 62,36 56,38.4" fill="#cbd3e0" />
      <polygon points="52,31.2 62,35.2 62,36.5 52,32.5" fill="#182746" />
      {/* Right wing windows */}
      <polygon points="53.6,35.4 55.9,36.3 55.9,39 53.6,38.1" fill="#314261" />
      <polygon points="57.4,36.9 59.7,37.8 59.7,40.5 57.4,39.6" fill="#314261" />
      <polygon points="53.6,39.6 55.9,40.5 55.9,43.2 53.6,42.3" fill="#253550" />
      <polygon points="57.4,41.1 59.7,42 59.7,44.7 57.4,43.8" fill="#253550" />

      {/* Main central academic block */}
      <polygon points="26,28 40,22.4 40,46.8 26,52.4" fill={`url(#${wallLeft})`} stroke="#cfd6e2" strokeWidth="0.45" />
      <polygon points="40,22.4 54,28 54,52.4 40,46.8" fill={`url(#${wallRight})`} stroke="#a6b2c6" strokeWidth="0.45" />
      {/* Central flat roof & navy parapet fascia */}
      <polygon points="25.5,27.6 40,21.8 54.5,27.6 40,33.4" fill="#f6f8fb" stroke="#cbd3df" strokeWidth="0.4" />
      <polygon points="25.5,27.6 40,33.4 40,35.4 25.5,29.6" fill="#1b2d52" />
      <polygon points="40,33.4 54.5,27.6 54.5,29.6 40,35.4" fill="#101b35" />

      {/* Front facade upper windows */}
      <polygon points="29,34 32,35.2 32,38.4 29,37.2" fill="#364a6c" />
      <polygon points="34.2,36.1 37.2,37.3 37.2,40.5 34.2,39.3" fill="#364a6c" />
      <polygon points="42.8,37.3 45.8,36.1 45.8,39.3 42.8,40.5" fill="#283956" />
      <polygon points="48,35.2 51,34 51,37.2 48,38.4" fill="#283956" />

      {/* Subtle architectural entrance portico & steps */}
      <polygon points="35.6,43 40,44.8 40,51.2 35.6,49.4" fill="#dce3ed" />
      <polygon points="40,44.8 44.4,43 44.4,49.4 40,51.2" fill="#bac4d4" />
      <polygon points="37.4,44.8 40,45.8 40,51.2 37.4,50.1" className="hec-door-window" />
      <polygon points="40,45.8 42.6,44.8 42.6,50.1 40,51.2" className="hec-door-window" />
      {/* Center mullion */}
      <line x1="40" y1="45.8" x2="40" y2="51.2" stroke="#eef2f6" strokeWidth="0.6" />
      {/* Illuminated entrance glow (activates smoothly on hover) */}
      <g className="hec-entrance-glow">
        <ellipse cx="40" cy="50.5" rx="9" ry="5.5" fill={`url(#${glowGrad})`} />
        <polygon points="35.2,51.2 40,53.2 44.8,51.2 40,49.2" fill="#ffd99a" fillOpacity="0.45" />
      </g>

      {/* Detached pin ground shadow ellipse on roof */}
      <ellipse className="hec-pin-shadow" cx="40" cy="27.2" rx="4.2" ry="1.8" fill="#101b35" />

      {/* Sculpted architectural location marker */}
      <g className="hec-pin-group">
        <path
          d="M40 5.5C35.8 5.5 32.5 8.8 32.5 13C32.5 18.4 40 25.4 40 25.4C40 25.4 47.5 18.4 47.5 13C47.5 8.8 44.2 5.5 40 5.5Z"
          fill={`url(#${pinGrad})`}
          stroke="#f8fafc"
          strokeWidth="0.9"
        />
        {/* Rim specular highlight */}
        <path
          d="M35.2 10.6C35.9 8.7 37.8 7.4 40 7.4"
          stroke="#ffffff"
          strokeOpacity="0.55"
          strokeWidth="0.9"
          strokeLinecap="round"
        />
        {/* Inner marker bead */}
        <circle cx="40" cy="12.7" r="3" fill="#f7f4ec" />
        <circle cx="40" cy="12.7" r="1.4" fill="#ff8500" />
      </g>
    </svg>
  );
}

