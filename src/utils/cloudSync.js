import {
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  collection,
  query,
  where,
  limit,
  getDocs,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';

function safeString(val, maxLen) {
  return String(val ?? '').slice(0, maxLen);
}

function clampScore(n) {
  const num = Number(n);
  if (Number.isNaN(num)) return 0;
  return Math.max(0, Math.min(100, Math.round(num)));
}

/**
 * Loads the authenticated user's profile, scans, and activities from Firestore.
 * Every query is strictly filtered by ownerId == uid to match firestore.rules.
 */
export async function fetchUserWorkspace(uid) {
  const profilePath = `profiles/${uid}`;
  let profile = null;
  let scans = [];
  let activities = [];

  try {
    const snap = await getDoc(doc(db, 'profiles', uid));
    if (snap.exists()) {
      const data = snap.data();
      let customRole = null;
      let overridesByRole = {};
      let notes = {};

      try {
        if (data.customRoleJson) customRole = JSON.parse(data.customRoleJson);
      } catch {
        customRole = null;
      }
      try {
        overridesByRole = JSON.parse(data.overridesJson || '{}');
      } catch {
        overridesByRole = {};
      }
      try {
        notes = JSON.parse(data.notesJson || '{}');
      } catch {
        notes = {};
      }

      profile = {
        activeRoleId: data.activeRoleId,
        customRole,
        resumeText: data.resumeText || '',
        resumeMeta: data.resumeText
          ? {
              fileName: data.resumeFileName || null,
              source: data.resumeSource || 'Cloud Sync',
            }
          : null,
        overridesByRole,
        notes,
        bookmarks: Array.isArray(data.bookmarks) ? data.bookmarks : [],
      };
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, profilePath);
  }

  try {
    const scansQuery = query(
      collection(db, 'scans'),
      where('ownerId', '==', uid),
      limit(100)
    );
    const snap = await getDocs(scansQuery);
    scans = snap.docs
      .map((d) => {
        const data = d.data();
        let customRoleSnapshot = null;
        try {
          if (data.customRoleJson) {
            customRoleSnapshot = JSON.parse(data.customRoleJson);
          }
        } catch {
          customRoleSnapshot = null;
        }
        return {
          id: d.id,
          timestamp: data.createdAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
          roleId: data.roleId,
          roleTitle: data.roleTitle,
          isCustom: Boolean(data.isCustom),
          customRoleSnapshot,
          source: data.source,
          score: data.score,
          counts: {
            matched: data.matchedCount,
            partial: data.partialCount,
            missing: data.missingCount,
          },
        };
      })
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'scans');
  }

  try {
    const actQuery = query(
      collection(db, 'activities'),
      where('ownerId', '==', uid),
      limit(100)
    );
    const snap = await getDocs(actQuery);
    activities = snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          timestamp: data.createdAt?.toDate?.()?.toISOString?.() || new Date().toISOString(),
          type: data.type,
          roleTitle: data.roleTitle,
          message: data.message,
          newScore: data.newScore,
        };
      })
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'activities');
  }

  return { profile, scans, activities };
}

/**
 * Persists the user's workspace settings, resume text, skill overrides,
 * notes, and unique bookmarks to /profiles/{uid}.
 */
export async function saveUserProfile(uid, state) {
  const path = `profiles/${uid}`;
  const uniqueBookmarks = Array.from(new Set(state.bookmarks || [])).slice(0, 50);

  const payload = {
    uid: safeString(uid, 128),
    activeRoleId: safeString(state.activeRoleId || 'fullstack-developer', 64),
    overridesJson: safeString(JSON.stringify(state.overridesByRole || {}), 30000),
    notesJson: safeString(JSON.stringify(state.notes || {}), 40000),
    bookmarks: uniqueBookmarks,
    updatedAt: serverTimestamp(),
  };

  if (state.customRole) {
    const customJson = JSON.stringify(state.customRole);
    if (customJson.length <= 30000) {
      payload.customRoleJson = customJson;
    }
  }
  if (typeof state.resumeText === 'string' && state.resumeText.length > 0) {
    payload.resumeText = safeString(state.resumeText, 40000);
  }
  if (state.resumeMeta?.fileName) {
    payload.resumeFileName = safeString(state.resumeMeta.fileName, 200);
  }
  if (state.resumeMeta?.source) {
    payload.resumeSource = safeString(state.resumeMeta.source, 60);
  }

  try {
    await setDoc(doc(db, 'profiles', uid), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function createScanRecord(uid, snapshot) {
  const path = `scans/${snapshot.id}`;
  const payload = {
    ownerId: safeString(uid, 128),
    roleId: safeString(snapshot.roleId, 64),
    roleTitle: safeString(snapshot.roleTitle, 120),
    isCustom: Boolean(snapshot.isCustom),
    source: safeString(snapshot.source || 'Direct Paste', 60),
    score: clampScore(snapshot.score),
    matchedCount: Math.max(0, Math.min(100, Math.trunc(snapshot.counts?.matched ?? 0))),
    partialCount: Math.max(0, Math.min(100, Math.trunc(snapshot.counts?.partial ?? 0))),
    missingCount: Math.max(0, Math.min(100, Math.trunc(snapshot.counts?.missing ?? 0))),
    createdAt: serverTimestamp(),
  };

  if (snapshot.customRoleSnapshot) {
    const json = JSON.stringify(snapshot.customRoleSnapshot);
    if (json.length <= 30000) {
      payload.customRoleJson = json;
    }
  }

  try {
    await setDoc(doc(db, 'scans', snapshot.id), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function deleteScanRecord(scanId) {
  const path = `scans/${scanId}`;
  try {
    await deleteDoc(doc(db, 'scans', scanId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export async function createActivityRecord(uid, entry) {
  const path = `activities/${entry.id}`;
  const allowedType = ['matched', 'partial', 'missing'].includes(entry.type)
    ? entry.type
    : 'missing';
  const payload = {
    ownerId: safeString(uid, 128),
    type: allowedType,
    roleTitle: safeString(entry.roleTitle, 120),
    message: safeString(entry.message, 240),
    newScore: clampScore(entry.newScore),
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'activities', entry.id), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function clearUserHistory(uid, scanIds, activityIds) {
  const batch = writeBatch(db);
  for (const id of scanIds) {
    batch.delete(doc(db, 'scans', id));
  }
  for (const id of activityIds) {
    batch.delete(doc(db, 'activities', id));
  }
  try {
    if (scanIds.length > 0 || activityIds.length > 0) {
      await batch.commit();
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `batch:${uid}`);
  }
}
