import { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Star } from 'lucide-react';
import Navbar from './components/Navbar';
import RadarView from './components/RadarView';
import AnalyzeView from './components/AnalyzeView';
import RoadmapView from './components/RoadmapView';
import ResourcesView from './components/ResourcesView';
import ProgressView from './components/ProgressView';
import SkillDeckModal from './components/SkillDeckModal';
import { JOB_ROLES } from './data/roles';
import {
  analyzeResumeForRole,
  computeReadinessMetrics,
  generateRoadmapPhases,
} from './utils/analyzer';
import { loadPersistedState, savePersistedState } from './utils/storageAdapter';
import studyWorkspaceBg from './assets/study-workspace-bg.jpg';

const DEFAULT_ROLE_ID = 'fullstack-developer';

export default function App() {
  const [state, setState] = useState(() => loadPersistedState(DEFAULT_ROLE_ID));
  const [quizOpen, setQuizOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  useEffect(() => {
    savePersistedState(state);
  }, [state]);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const showToast = (message, tone = 'emerald') => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ message, tone, id: Date.now() });
    toastTimer.current = setTimeout(() => setToast(null), 2400);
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
    () => generateRoadmapPhases(baseResults, currentOverrides),
    [baseResults, currentOverrides]
  );

  const hasResume = state.resumeText.trim().length >= 20;
  const hasData = hasResume || Object.keys(currentOverrides).length > 0;
  const bookmarks = state.bookmarks || [];

  const navigate = (viewId) => {
    setState((prev) => ({ ...prev, activeView: viewId }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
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

  const handleRunAnalysis = ({ role, text, sourceLabel, fileName }) => {
    const base = analyzeResumeForRole(text, role);
    const roleOverrides = state.overridesByRole[role.id] || {};
    const freshMetrics = computeReadinessMetrics(base, roleOverrides);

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
        updatedAt: new Date().toISOString(),
      },
      history: [...prev.history, snapshot],
    }));
    showToast(`Saved ${role.shortTitle || role.title} scan (${freshMetrics.score}%)`, 'emerald');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSetSkillStatus = (skillId, nextStatus, { silent = false } = {}) => {
    const skillObj = activeRole.skills.find((s) => s.id === skillId);
    const skillName = skillObj ? skillObj.name : skillId;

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

      const logEntry = {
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
        activityLog: [...prev.activityLog, logEntry],
      };
    });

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

  const handleDeleteSnapshot = (snapshotId) => {
    setState((prev) => ({
      ...prev,
      history: prev.history.filter((h) => h.id !== snapshotId),
    }));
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

  const handleClearHistory = () => {
    setState((prev) => ({
      ...prev,
      history: [],
      activityLog: [],
    }));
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
          onOpenQuiz={() => setQuizOpen(true)}
        />

        <main className="flex-1 pb-16">
          {state.activeView === 'dashboard' && (
            <RadarView
              roles={JOB_ROLES}
              activeRole={activeRole}
              customRole={state.customRole}
              onSelectRole={handleSelectRole}
              metrics={metrics}
              hasData={hasData}
              bookmarks={bookmarks}
              onToggleBookmark={handleToggleBookmark}
              onNavigate={navigate}
              onOpenQuiz={() => setQuizOpen(true)}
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
              onResumeChange={handleResumeChange}
              onJdChange={handleJdChange}
              onRunAnalysis={handleRunAnalysis}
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
              onOpenQuiz={() => setQuizOpen(true)}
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

        {/* Clean minimal footer */}
        <footer className="no-print border-t border-[#E4E8E3] bg-white/85 py-5">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-[#647569] sm:flex-row sm:px-6 lg:px-8">
            <p className="font-bold text-[#0C261D]">
              SkillGap<span className="text-[#F25C3B]">.</span> Interactive Career Learning
            </p>
            <p>Built with open resources from MIT OCW, Harvard CS50, MDN &amp; roadmap.sh</p>
          </div>
        </footer>
      </div>

      {/* Interactive 3D Flashcard Skill Check Modal */}
      <SkillDeckModal
        open={quizOpen}
        onClose={() => setQuizOpen(false)}
        role={activeRole}
        skills={activeRole.skills}
        onRateSkill={(id, status) => handleSetSkillStatus(id, status, { silent: true })}
        onGoToRoadmap={() => navigate('roadmap')}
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
