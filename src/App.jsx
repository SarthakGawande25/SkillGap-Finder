import { useEffect, useMemo, useState } from 'react';
import Navbar from './components/Navbar';
import RadarView from './components/RadarView';
import AnalyzeView from './components/AnalyzeView';
import RoadmapView from './components/RoadmapView';
import ProgressView from './components/ProgressView';
import { JOB_ROLES, SAMPLE_RESUME } from './data/roles';
import {
  analyzeResumeForRole,
  computeReadinessMetrics,
  generateRoadmapPhases,
} from './utils/analyzer';

const STORAGE_KEY = 'skillgap_radar_state_v1';

function buildInitialState() {
  const defaultRole = JOB_ROLES.find((r) => r.id === 'fullstack-developer') || JOB_ROLES[0];
  const baseResults = analyzeResumeForRole(SAMPLE_RESUME, defaultRole);
  const metrics = computeReadinessMetrics(baseResults, {});

  return {
    activeView: 'dashboard',
    activeRoleId: defaultRole.id,
    customRole: null,
    resumeText: SAMPLE_RESUME,
    resumeMeta: {
      fileName: 'Sample_Resume_Aarav.txt',
      source: 'Sample Resume',
      updatedAt: new Date().toISOString(),
    },
    jdText: '',
    jdTitle: '',
    // Per-role user status overrides: { [roleId]: { [skillId]: 'matched'|'partial'|'missing' } }
    overridesByRole: {},
    // Personal notes per skill: { [skillId]: string }
    notes: {},
    history: [
      {
        id: 'scan-seed-1',
        timestamp: new Date().toISOString(),
        roleId: defaultRole.id,
        roleTitle: defaultRole.title,
        isCustom: false,
        source: 'Sample Resume',
        score: metrics.score,
        counts: metrics.counts,
      },
    ],
    activityLog: [],
  };
}

function loadPersistedState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildInitialState();
    const parsed = JSON.parse(raw);
    return {
      ...buildInitialState(),
      ...parsed,
      overridesByRole: parsed.overridesByRole || {},
      notes: parsed.notes || {},
      history: Array.isArray(parsed.history) ? parsed.history : [],
      activityLog: Array.isArray(parsed.activityLog) ? parsed.activityLog : [],
    };
  } catch {
    return buildInitialState();
  }
}

export default function App() {
  const [state, setState] = useState(loadPersistedState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues silently in private browsing modes
    }
  }, [state]);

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

  const handleLoadSample = (options = {}) => {
    const stayOnPage = Boolean(options?.stayOnPage);
    const meta = {
      fileName: 'Sample_Resume_Aarav.txt',
      source: 'Sample Resume',
      updatedAt: new Date().toISOString(),
    };

    setState((prev) => {
      const targetRole =
        prev.activeRoleId === 'custom-jd' && prev.customRole
          ? prev.customRole
          : JOB_ROLES.find((r) => r.id === prev.activeRoleId) || JOB_ROLES[0];
      const base = analyzeResumeForRole(SAMPLE_RESUME, targetRole);
      const nextMetrics = computeReadinessMetrics(base, prev.overridesByRole[targetRole.id] || {});
      const shouldAddScan = !stayOnPage || prev.resumeText.trim().length < 20;

      return {
        ...prev,
        resumeText: SAMPLE_RESUME,
        resumeMeta: meta,
        history: shouldAddScan
          ? [
              ...prev.history,
              {
                id: `scan-${Date.now()}`,
                timestamp: new Date().toISOString(),
                roleId: targetRole.id,
                roleTitle: targetRole.title,
                isCustom: Boolean(targetRole.isCustom),
                source: 'Sample Resume',
                score: nextMetrics.score,
                counts: nextMetrics.counts,
              },
            ]
          : prev.history,
      };
    });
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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSetSkillStatus = (skillId, nextStatus) => {
    setState((prev) => {
      const roleObj =
        prev.activeRoleId === 'custom-jd' && prev.customRole
          ? prev.customRole
          : JOB_ROLES.find((r) => r.id === prev.activeRoleId) || JOB_ROLES[0];
      const existing = prev.overridesByRole[roleObj.id] || {};
      const updatedRoleOverrides = { ...existing, [skillId]: nextStatus };

      const base = analyzeResumeForRole(prev.resumeText, roleObj);
      const updatedMetrics = computeReadinessMetrics(base, updatedRoleOverrides);
      const skill = base.find((s) => s.id === skillId);
      const skillName = skill ? skill.name : skillId;

      const labelMap = {
        matched: `Marked "${skillName}" as Learned`,
        partial: `Marked "${skillName}" In Progress`,
        missing: `Reset "${skillName}" to Missing`,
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
  };

  const handleResetOverrides = () => {
    setState((prev) => {
      const nextOverrides = { ...prev.overridesByRole };
      delete nextOverrides[activeRole.id];
      return { ...prev, overridesByRole: nextOverrides };
    });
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
      activeRoleId: snapshot.isCustom && snapshot.customRoleSnapshot ? 'custom-jd' : snapshot.roleId,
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
    <div className="min-h-screen bg-[#F8FAF8] text-[#1A241D]">
      <Navbar
        activeView={state.activeView}
        onNavigate={navigate}
        activeRole={activeRole}
        readinessScore={metrics.score}
        hasResume={hasResume}
      />

      <main className="pb-14">
        {state.activeView === 'dashboard' && (
          <RadarView
            roles={JOB_ROLES}
            activeRole={activeRole}
            customRole={state.customRole}
            onSelectRole={handleSelectRole}
            metrics={metrics}
            hasResume={hasResume}
            onNavigate={navigate}
            onSetSkillStatus={handleSetSkillStatus}
            onResetOverrides={handleResetOverrides}
            onLoadSample={handleLoadSample}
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
            onLoadSample={handleLoadSample}
          />
        )}

        {state.activeView === 'roadmap' && (
          <RoadmapView
            activeRole={activeRole}
            roadmapPhases={roadmapPhases}
            metrics={metrics}
            notes={state.notes}
            onToggleSkillComplete={handleToggleSkillComplete}
            onUpdateNote={handleUpdateNote}
            onNavigate={navigate}
          />
        )}

        {state.activeView === 'progress' && (
          <ProgressView
            activeRole={activeRole}
            metrics={metrics}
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

      <footer className="no-print border-t border-[#E6ECE6] bg-white/60 py-5">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-[#6F7F74] sm:flex-row sm:px-6 lg:px-8">
          <p>SkillGap Radar · 100% client-side analysis with local browser storage</p>
          <p>Built for students &amp; early-career engineers</p>
        </div>
      </footer>
    </div>
  );
}
