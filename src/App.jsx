import { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { CheckCircle2, Star, ExternalLink, X } from 'lucide-react';
import Navbar from './components/Navbar';
import RadarView from './components/RadarView';
import AnalyzeView from './components/AnalyzeView';
import RoadmapView from './components/RoadmapView';
import ResourcesView from './components/ResourcesView';
import ProgressView from './components/ProgressView';
import SkillDeckModal from './components/SkillDeckModal';
import CommandPalette from './components/CommandPalette';
import CompareTracksModal from './components/CompareTracksModal';
import FocusTimer from './components/FocusTimer';
import { JOB_ROLES, SAMPLE_RESUME } from './data/roles';
import {
  analyzeResumeForRole,
  computeReadinessMetrics,
  generateRoadmapPhases,
} from './utils/analyzer';
import { loadPersistedState, savePersistedState } from './utils/storageAdapter';
import { auth, googleProvider } from './firebase';
import {
  fetchUserWorkspace,
  saveUserProfile,
  createScanRecord,
  deleteScanRecord,
  createActivityRecord,
  clearUserHistory,
} from './utils/cloudSync';
import studyWorkspaceBg from './assets/study-workspace-bg.jpg';

const DEFAULT_ROLE_ID = 'fullstack-developer';

export default function App() {
  const [state, setState] = useState(() => loadPersistedState(DEFAULT_ROLE_ID));
  const [user, setUser] = useState(null);
  const [syncStatus, setSyncStatus] = useState('idle'); // 'idle' | 'loading' | 'saving' | 'error'
  const [authBanner, setAuthBanner] = useState(null);

  const [quizOpen, setQuizOpen] = useState(false);
  const [quizMode, setQuizMode] = useState('flashcards');
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  const [timerOpen, setTimerOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const toastTimer = useRef(null);
  const profileSaveTimer = useRef(null);
  const hydratedUidRef = useRef(null);

  const showToast = (message, tone = 'emerald') => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ message, tone, id: Date.now() });
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  };

  // Global keyboard shortcut: Cmd/Ctrl + K opens Command Palette
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((open) => !open);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
      if (profileSaveTimer.current) clearTimeout(profileSaveTimer.current);
    };
  }, []);

  // Always keep local fallback cache updated cleanly
  useEffect(() => {
    savePersistedState(state);
  }, [state]);

  // Listen to Firebase Auth state and load the user's private Firestore workspace
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        hydratedUidRef.current = null;
        setSyncStatus('idle');
        return;
      }

      setSyncStatus('loading');
      try {
        const { profile, scans, activities } = await fetchUserWorkspace(currentUser.uid);
        hydratedUidRef.current = currentUser.uid;
        setState((prev) => ({
          ...prev,
          ...(profile || {}),
          history: scans.length > 0 ? scans : prev.history,
          activityLog: activities.length > 0 ? activities : prev.activityLog,
        }));
        setSyncStatus('idle');
        showToast('Cloud workspace synced', 'emerald');
      } catch {
        setSyncStatus('error');
        showToast('Could not load cloud data', 'slate');
      }
    });
    return () => unsub();
  }, []);

  const {
    activeRoleId,
    customRole,
    resumeText,
    resumeMeta,
    overridesByRole,
    notes,
    bookmarks: stateBookmarks,
  } = state;

  // Debounced Firestore profile sync when signed in and hydrated (never sync temporary sample preview)
  useEffect(() => {
    if (!user || hydratedUidRef.current !== user.uid) return undefined;
    if (resumeMeta?.isSample) return undefined;
    if (profileSaveTimer.current) clearTimeout(profileSaveTimer.current);
    profileSaveTimer.current = setTimeout(async () => {
      setSyncStatus('saving');
      try {
        await saveUserProfile(user.uid, {
          activeRoleId,
          customRole,
          resumeText,
          resumeMeta,
          overridesByRole,
          notes,
          bookmarks: stateBookmarks,
        });
        setSyncStatus('idle');
      } catch {
        setSyncStatus('error');
      }
    }, 600);
    return () => clearTimeout(profileSaveTimer.current);
  }, [
    user,
    activeRoleId,
    customRole,
    resumeText,
    resumeMeta,
    overridesByRole,
    notes,
    stateBookmarks,
  ]);

  const handleSignIn = async () => {
    setAuthBanner(null);
    const standaloneUrl = new URL(window.location.href);
    if (standaloneUrl.hostname === '127.0.0.1') {
      standaloneUrl.hostname = 'localhost';
      window.location.replace(standaloneUrl.toString());
      return;
    }

    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code = err?.code || '';
      if (
        window.self !== window.top ||
        code === 'auth/popup-blocked' ||
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request' ||
        code === 'auth/unauthorized-domain'
      ) {
        setAuthBanner({
          url: standaloneUrl.toString(),
          message: 'Open in a standalone browser tab to complete Google Sign-In.',
        });
      } else {
        showToast('Sign-in failed. Please try again.', 'slate');
      }
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    hydratedUidRef.current = null;
    showToast('Signed out', 'slate');
  };

  const activeRole = useMemo(() => {
    if (state.activeRoleId === 'custom-jd' && state.customRole) {
      return state.customRole;
    }
    return JOB_ROLES.find((r) => r.id === state.activeRoleId) || JOB_ROLES[0];
  }, [state.activeRoleId, state.customRole]);

  const currentOverrides = useMemo(
    () => state.overridesByRole[activeRole.id] || {},
    [state.overridesByRole, activeRole.id]
  );

  const baseResults = useMemo(
    () => analyzeResumeForRole(state.resumeText, activeRole),
    [state.resumeText, activeRole]
  );

  const metrics = useMemo(
    () => computeReadinessMetrics(baseResults, currentOverrides),
    [baseResults, currentOverrides]
  );

  const roadmapPhases = useMemo(
    () => generateRoadmapPhases(baseResults, currentOverrides, activeRole.title),
    [baseResults, currentOverrides, activeRole.title]
  );

  const hasResume = state.resumeText.trim().length >= 20;
  const isSampleResume = Boolean(state.resumeMeta?.isSample && hasResume);
  const hasData = hasResume || Object.keys(currentOverrides).length > 0;
  const bookmarks = state.bookmarks || [];

  const handleLoadSample = ({ stayOnPage = false } = {}) => {
    setState((prev) => ({
      ...prev,
      activeView: stayOnPage ? prev.activeView : 'dashboard',
      activeRoleId: prev.activeRoleId === 'custom-jd' && !prev.customRole ? DEFAULT_ROLE_ID : prev.activeRoleId,
      resumeText: SAMPLE_RESUME,
      resumeMeta: {
        fileName: 'Sample_Resume_Priya.txt',
        source: 'Sample Resume',
        isSample: true,
        updatedAt: new Date().toISOString(),
      },
    }));
    showToast('Sample resume loaded — inspect score evidence below', 'amber');
    if (!stayOnPage) window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearResume = () => {
    setState((prev) => ({
      ...prev,
      resumeText: '',
      resumeMeta: null,
    }));
    showToast('Cleared resume preview', 'slate');
  };

  const navigate = (viewId) => {
    setState((prev) => ({ ...prev, activeView: viewId }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openFlashcards = () => {
    setQuizMode('flashcards');
    setQuizOpen(true);
  };

  const openConceptQuiz = () => {
    setQuizMode('quiz');
    setQuizOpen(true);
  };

  const handleSelectRole = (roleId) => {
    setState((prev) => ({ ...prev, activeRoleId: roleId }));
  };

  const handleResumeChange = (text, meta) => {
    setState((prev) => ({
      ...prev,
      resumeText: text,
      resumeMeta: meta,
    }));
  };

  const handleJdChange = (jdText, jdTitle) => {
    setState((prev) => ({
      ...prev,
      jdText,
      jdTitle,
    }));
  };

  const handleToggleBookmark = (siteId, siteName) => {
    const exists = bookmarks.includes(siteId);
    setState((prev) => {
      const current = prev.bookmarks || [];
      return {
        ...prev,
        bookmarks: exists
          ? current.filter((id) => id !== siteId)
          : [...current, siteId],
      };
    });
    showToast(
      exists ? `Removed ${siteName} from Saved` : `Saved ${siteName} to your shelf`,
      exists ? 'slate' : 'amber'
    );
  };

  const handleRunAnalysis = async ({ role, text, sourceLabel, fileName, isSample = false }) => {
    const base = analyzeResumeForRole(text, role);
    const roleOverrides = state.overridesByRole[role.id] || {};
    const freshMetrics = computeReadinessMetrics(base, roleOverrides);

    if (isSample) {
      setState((prev) => ({
        ...prev,
        activeView: 'dashboard',
        activeRoleId: role.id,
        customRole: role.isCustom ? role : prev.customRole,
        resumeText: text,
        resumeMeta: {
          fileName: fileName || 'Sample_Resume_Priya.txt',
          source: 'Sample Resume',
          isSample: true,
          updatedAt: new Date().toISOString(),
        },
      }));
      showToast(`Sample breakdown ready (${freshMetrics.score}%)`, 'amber');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const snapshot = {
      id: `scan-${Date.now()}`,
      timestamp: new Date().toISOString(),
      roleId: role.id,
      roleTitle: role.title,
      isCustom: Boolean(role.isCustom),
      customRoleSnapshot: role.isCustom ? role : null,
      source: role.isCustom ? 'Custom JD' : sourceLabel,
      score: freshMetrics.score,
      counts: freshMetrics.counts,
    };

    setState((prev) => ({
      ...prev,
      activeView: 'dashboard',
      activeRoleId: role.id,
      customRole: role.isCustom ? role : prev.customRole,
      resumeText: text,
      resumeMeta: {
        fileName: fileName || prev.resumeMeta?.fileName || null,
        source: sourceLabel,
        isSample: false,
        updatedAt: new Date().toISOString(),
      },
      history: [snapshot, ...prev.history],
    }));

    if (user) {
      try {
        await createScanRecord(user.uid, snapshot);
        showToast(`Saved ${role.shortTitle || role.title} scan to cloud (${freshMetrics.score}%)`, 'emerald');
      } catch {
        showToast('Saved locally — cloud sync failed', 'amber');
      }
    } else {
      showToast(`Scan ready (${freshMetrics.score}%) · Sign in to sync`, 'emerald');
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSetSkillStatus = (skillId, nextStatus, { silent = false } = {}) => {
    const skillObj = activeRole.skills.find((s) => s.id === skillId);
    const skillName = skillObj ? skillObj.name : skillId;
    let createdEntry = null;

    setState((prev) => {
      const roleObj =
        prev.activeRoleId === 'custom-jd' && prev.customRole
          ? prev.customRole
          : JOB_ROLES.find((r) => r.id === prev.activeRoleId) || JOB_ROLES[0];
      const existing = prev.overridesByRole[roleObj.id] || {};
      const updatedRoleOverrides = { ...existing, [skillId]: nextStatus };

      const base = analyzeResumeForRole(prev.resumeText, roleObj);
      const updatedMetrics = computeReadinessMetrics(base, updatedRoleOverrides);

      const labelMap = {
        matched: `Learned "${skillName}"`,
        partial: `Reviewing "${skillName}"`,
        missing: `Reset "${skillName}"`,
      };

      createdEntry = {
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toISOString(),
        type: nextStatus,
        roleTitle: roleObj.title,
        message: labelMap[nextStatus] || `Updated "${skillName}"`,
        newScore: updatedMetrics.score,
      };

      return {
        ...prev,
        overridesByRole: {
          ...prev.overridesByRole,
          [roleObj.id]: updatedRoleOverrides,
        },
        activityLog: [createdEntry, ...prev.activityLog],
      };
    });

    if (user && createdEntry) {
      createActivityRecord(user.uid, createdEntry).catch(() => {});
    }

    if (!silent) {
      if (nextStatus === 'matched') {
        showToast(`Marked "${skillName}" learned`, 'emerald');
      } else if (nextStatus === 'partial') {
        showToast(`Added "${skillName}" to reviewing`, 'amber');
      }
    }
  };

  const handleResetOverrides = () => {
    setState((prev) => {
      const nextOverrides = { ...prev.overridesByRole };
      delete nextOverrides[activeRole.id];
      return { ...prev, overridesByRole: nextOverrides };
    });
    showToast('Reset manual skill toggles', 'slate');
  };

  const handleToggleSkillComplete = (skillId, currentlyDone) => {
    handleSetSkillStatus(skillId, currentlyDone ? 'missing' : 'matched');
  };

  const handleUpdateNote = (skillId, text) => {
    setState((prev) => ({
      ...prev,
      notes: {
        ...prev.notes,
        [skillId]: text,
      },
    }));
  };

  const handleDeleteSnapshot = async (snapshotId) => {
    setState((prev) => ({
      ...prev,
      history: prev.history.filter((h) => h.id !== snapshotId),
    }));
    if (user) {
      deleteScanRecord(snapshotId).catch(() => {});
    }
  };

  const handleActivateRoleFromHistory = (snapshot) => {
    setState((prev) => ({
      ...prev,
      activeRoleId:
        snapshot.isCustom && snapshot.customRoleSnapshot ? 'custom-jd' : snapshot.roleId,
      customRole:
        snapshot.isCustom && snapshot.customRoleSnapshot
          ? snapshot.customRoleSnapshot
          : prev.customRole,
      activeView: 'dashboard',
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearHistory = async () => {
    const scanIds = state.history.map((h) => h.id);
    const activityIds = state.activityLog.map((a) => a.id);
    setState((prev) => ({
      ...prev,
      history: [],
      activityLog: [],
    }));
    if (user) {
      clearUserHistory(user.uid, scanIds, activityIds).catch(() => {});
    }
  };

  return (
    <div className="relative min-h-screen bg-[#FAFAF7] text-[#111C17]">
      {/* Subtle fixed study texture beneath interior views */}
      <div
        aria-hidden="true"
        className="no-print pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <img
          src={studyWorkspaceBg}
          alt=""
          className="h-full w-full object-cover object-center opacity-30"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(250,250,247,0.86) 0%, rgba(250,250,247,0.82) 100%)',
          }}
        />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar
          activeView={state.activeView}
          onNavigate={navigate}
          onOpenQuiz={openFlashcards}
          onOpenPalette={() => setPaletteOpen(true)}
          onToggleTimer={() => setTimerOpen((t) => !t)}
          timerOpen={timerOpen}
          user={user}
          syncStatus={syncStatus}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
        />

        {/* Standalone browser sign-in fallback when embedded or popup blocked */}
        {authBanner && (
          <div className="no-print flex items-center justify-center gap-3 bg-[#FFFBEB] px-4 py-2.5 text-xs font-semibold text-[#92400E] border-b border-[#FDE68A]">
            <span>{authBanner.message}</span>
            <a
              href={authBanner.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full bg-[#F59E0B] px-3 py-1 font-bold text-white hover:bg-[#D97706]"
            >
              Open in Browser to Sign In
              <ExternalLink className="h-3 w-3" />
            </a>
            <button
              type="button"
              onClick={() => setAuthBanner(null)}
              aria-label="Dismiss"
              className="rounded p-0.5 hover:bg-[#FDE68A]/50"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <main className="flex-1 pb-16">
          {state.activeView === 'dashboard' && (
            <RadarView
              roles={JOB_ROLES}
              activeRole={activeRole}
              customRole={state.customRole}
              onSelectRole={handleSelectRole}
              metrics={metrics}
              hasData={hasData}
              hasResume={hasResume}
              isSampleResume={isSampleResume}
              bookmarks={bookmarks}
              onToggleBookmark={handleToggleBookmark}
              onNavigate={navigate}
              onOpenQuiz={openFlashcards}
              onOpenConceptQuiz={openConceptQuiz}
              onOpenCompare={() => setCompareOpen(true)}
              onLoadSample={() => handleLoadSample({ stayOnPage: false })}
              onClearResume={handleClearResume}
              onSetSkillStatus={handleSetSkillStatus}
              onResetOverrides={handleResetOverrides}
            />
          )}

          {state.activeView === 'analyze' && (
            <AnalyzeView
              roles={JOB_ROLES}
              activeRole={activeRole}
              customRole={state.customRole}
              resumeText={state.resumeText}
              resumeMeta={state.resumeMeta}
              jdText={state.jdText}
              jdTitle={state.jdTitle}
              isSignedIn={Boolean(user)}
              onResumeChange={handleResumeChange}
              onJdChange={handleJdChange}
              onRunAnalysis={handleRunAnalysis}
              onLoadSample={handleLoadSample}
            />
          )}

          {state.activeView === 'roadmap' && (
            <RoadmapView
              activeRole={activeRole}
              roadmapPhases={roadmapPhases}
              metrics={metrics}
              hasData={hasData}
              notes={state.notes}
              onToggleSkillComplete={handleToggleSkillComplete}
              onUpdateNote={handleUpdateNote}
              onOpenQuiz={openFlashcards}
            />
          )}

          {state.activeView === 'resources' && (
            <ResourcesView
              bookmarks={bookmarks}
              onToggleBookmark={handleToggleBookmark}
            />
          )}

          {state.activeView === 'progress' && (
            <ProgressView
              activeRole={activeRole}
              metrics={metrics}
              hasData={hasData}
              roadmapPhases={roadmapPhases}
              notes={state.notes}
              history={state.history}
              activityLog={state.activityLog}
              onDeleteSnapshot={handleDeleteSnapshot}
              onActivateRoleFromHistory={handleActivateRoleFromHistory}
              onClearHistory={handleClearHistory}
            />
          )}
        </main>

        <footer className="no-print border-t border-[#E4E8E3] bg-white/85 py-5">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-[#647569] sm:flex-row sm:px-6 lg:px-8">
            <p className="font-bold text-[#0C261D]">
              SkillGap<span className="text-[#F25C3B]">.</span> Interactive Career Learning
            </p>
            <p>
              {user
                ? 'Synced securely to your private Firestore database'
                : 'Sign in with Google anytime to sync progress to the cloud'}
            </p>
          </div>
        </footer>
      </div>

      {/* Interactive Flashcards & Concept Quiz Modal */}
      <SkillDeckModal
        key={`${quizOpen}-${quizMode}`}
        open={quizOpen}
        initialMode={quizMode}
        onClose={() => setQuizOpen(false)}
        role={activeRole}
        skills={activeRole.skills}
        onRateSkill={(id, status) => handleSetSkillStatus(id, status, { silent: true })}
        onGoToRoadmap={() => navigate('roadmap')}
      />

      {/* Command Palette (⌘K / Ctrl+K) */}
      <CommandPalette
        key={paletteOpen ? 'palette-open' : 'palette-closed'}
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onNavigate={navigate}
        onSelectRole={handleSelectRole}
        onOpenQuiz={openFlashcards}
        onOpenCompare={() => setCompareOpen(true)}
        onOpenTimer={() => setTimerOpen(true)}
      />

      {/* Side-by-Side Track Comparator */}
      <CompareTracksModal
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        roles={JOB_ROLES}
        initialLeftId={activeRole.id}
        onSelectTrack={(id) => {
          handleSelectRole(id);
          showToast('Switched learning track', 'emerald');
        }}
      />

      {/* Floating Study Focus Timer */}
      <FocusTimer
        open={timerOpen}
        onClose={() => setTimerOpen(false)}
        onComplete={(msg) => showToast(msg, 'amber')}
      />

      {/* Pop-color Toast Feedback */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          className={`toast-pop fixed bottom-6 left-1/2 z-50 inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold text-white shadow-xl ${
            toast.tone === 'amber'
              ? 'bg-[#D97706]'
              : toast.tone === 'slate'
                ? 'bg-[#0C261D]'
                : 'bg-[#059669]'
          }`}
        >
          {toast.tone === 'amber' ? (
            <Star className="h-3.5 w-3.5 fill-white" />
          ) : (
            <CheckCircle2 className="h-3.5 w-3.5" />
          )}
          {toast.message}
        </div>
      )}
    </div>
  );
}
