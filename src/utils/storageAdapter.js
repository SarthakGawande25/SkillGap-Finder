/**
 * Database-ready persistence adapter for SkillGap Radar.
 *
 * Currently backed by browser localStorage with an empty initial state
 * (zero pre-seeded sample or statistical records). When attaching a real
 * backend database (e.g., Firestore, Supabase, PostgreSQL, or a REST API),
 * replace the three functions below while keeping the same contract.
 */

const STORAGE_KEY = 'skillgap_radar_db_ready_v2';
const LEGACY_KEYS = ['skillgap_radar_state_v1'];

export function createEmptyState(defaultRoleId) {
  return {
    activeView: 'dashboard',
    activeRoleId: defaultRoleId,
    customRole: null,
    resumeText: '',
    resumeMeta: null,
    jdText: '',
    jdTitle: '',
    overridesByRole: {},
    notes: {},
    bookmarks: [],
    history: [],
    activityLog: [],
  };
}

export function loadPersistedState(defaultRoleId) {
  try {
    // Clean up any legacy seeded sample state from v1
    for (const legacyKey of LEGACY_KEYS) {
      if (window.localStorage.getItem(legacyKey)) {
        window.localStorage.removeItem(legacyKey);
      }
    }

    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyState(defaultRoleId);
    const parsed = JSON.parse(raw);
    return {
      ...createEmptyState(defaultRoleId),
      ...parsed,
      overridesByRole: parsed.overridesByRole || {},
      notes: parsed.notes || {},
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      history: Array.isArray(parsed.history) ? parsed.history : [],
      activityLog: Array.isArray(parsed.activityLog) ? parsed.activityLog : [],
    };
  } catch {
    return createEmptyState(defaultRoleId);
  }
}

export function savePersistedState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

export function clearPersistedState(defaultRoleId) {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
  return createEmptyState(defaultRoleId);
}
