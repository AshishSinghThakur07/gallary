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

