import {
  ENTRANCE_POLICY,
  type EntranceSessionRecord,
  type SessionOutcome,
} from '../config/entrancePolicy';

const VALID_OUTCOMES = new Set<SessionOutcome>([
  'completed',
  'skipped',
  'reduced-motion',
  'fallback-completed',
  'bypassed',
  'failed-open',
]);

/**
 * In-memory fallback used ONLY when browser sessionStorage is unavailable or
 * throws (e.g. SecurityError / disabled storage). Note: does NOT survive a
 * full page reload, only the current SPA session lifetime.
 */
const memoryStore = new Map<string, EntranceSessionRecord>();
let storageFailed = false;

function isValidRecord(value: unknown): value is EntranceSessionRecord {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    candidate.version === ENTRANCE_POLICY.sessionSchemaVersion &&
    typeof candidate.outcome === 'string' &&
    VALID_OUTCOMES.has(candidate.outcome as SessionOutcome) &&
    typeof candidate.completedAt === 'number' &&
    Number.isFinite(candidate.completedAt)
  );
}

/**
 * Safely reads the versioned entrance session marker. Never throws and never
 * repeatedly retries a storage backend that has already failed.
 */
export function readEntranceSession(): EntranceSessionRecord | null {
  const memRecord = memoryStore.get(ENTRANCE_POLICY.sessionKey);
  if (memRecord) return memRecord;
  if (storageFailed || typeof window === 'undefined') return null;

  try {
    const raw = window.sessionStorage.getItem(ENTRANCE_POLICY.sessionKey);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isValidRecord(parsed)) {
      // Drop malformed / unknown-version records silently so access is never blocked
      window.sessionStorage.removeItem(ENTRANCE_POLICY.sessionKey);
      return null;
    }
    return parsed;
  } catch {
    storageFailed = true;
    return null;
  }
}

/**
 * Safely persists the minimal non-personal session completion marker.
 * Stores strictly `{ version, outcome, completedAt }` — zero tracking or IDs.
 */
export function writeEntranceSession(outcome: SessionOutcome): EntranceSessionRecord {
  const record: EntranceSessionRecord = {
    version: ENTRANCE_POLICY.sessionSchemaVersion,
    outcome,
    completedAt: Date.now(),
  };

  memoryStore.set(ENTRANCE_POLICY.sessionKey, record);

  if (!storageFailed && typeof window !== 'undefined') {
    try {
      window.sessionStorage.setItem(
        ENTRANCE_POLICY.sessionKey,
        JSON.stringify(record),
      );
    } catch {
      storageFailed = true;
    }
  }

  return record;
}

/**
 * Clears session & in-memory markers (used strictly by DEV preview controls).
 */
export function clearEntranceSession(): void {
  memoryStore.delete(ENTRANCE_POLICY.sessionKey);
  if (!storageFailed && typeof window !== 'undefined') {
    try {
      window.sessionStorage.removeItem(ENTRANCE_POLICY.sessionKey);
    } catch {
      storageFailed = true;
    }
  }
}

/** Exposes storage degradation status for diagnostics only. */
export function isSessionStorageDegraded(): boolean {
  return storageFailed;
}

/**
 * Detects a true browser page reload (F5 / Ctrl+R / Ctrl+Shift+R) via
 * Navigation Timing Level 2, falling back to legacy `performance.navigation`.
 * Returns `false` for SPA navigations and browser back/forward history jumps.
 */
export function isReloadNavigation(): boolean {
  if (typeof window === 'undefined' || typeof performance === 'undefined') {
    return false;
  }
  try {
    const entries = performance.getEntriesByType?.('navigation');
    if (entries && entries.length > 0) {
      const navEntry = entries[0] as PerformanceNavigationTiming;
      return navEntry.type === 'reload';
    }
    const legacy = (
      performance as Performance & { navigation?: { type?: number } }
    ).navigation;
    return legacy?.type === 1;
  } catch {
    return false;
  }
}
