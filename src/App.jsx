import { useEffect, useMemo, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import Navbar from './components/Navbar';
import RadarView from './components/RadarView';
import AnalyzeView from './components/AnalyzeView';
import RoadmapView from './components/RoadmapView';
import ResourcesView from './components/ResourcesView';
import ProgressView from './components/ProgressView';
import { JOB_ROLES, EDUCATIONAL_PLATFORMS } from './data/roles';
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

  useEffect(() => {
    savePersistedState(state);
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
  const hasData = hasResume || Object.keys(currentOverrides).length > 0;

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
        missing: `Reset "${skillName}" to To Learn`,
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
    <div className="relative min-h-screen bg-[#F8FAF8] text-[#1A241D]">
      {/* Subtle fixed educational background photo with airy sage-white wash */}
      <div
        aria-hidden="true"
        className="no-print pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <img
          src={studyWorkspaceBg}
          alt=""
          className="h-full w-full object-cover object-center opacity-50"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(248,250,248,0.82) 0%, rgba(248,250,248,0.78) 50%, rgba(240,246,241,0.86) 100%)',
          }}
        />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar
          activeView={state.activeView}
          onNavigate={navigate}
          activeRole={activeRole}
          readinessScore={metrics.score}
          hasResume={hasData}
        />

        <main className="flex-1 pb-14">
          {state.activeView === 'dashboard' && (
            <RadarView
              roles={JOB_ROLES}
              activeRole={activeRole}
              customRole={state.customRole}
              onSelectRole={handleSelectRole}
              metrics={metrics}
              hasData={hasData}
              onNavigate={navigate}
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
              onNavigate={navigate}
            />
          )}

          {state.activeView === 'resources' && <ResourcesView />}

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

        {/* Academic Footer referencing real educational websites */}
        <footer className="no-print border-t border-[#DFE7DF] bg-white/85 py-6 backdrop-blur-sm">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
            <div className="text-xs text-[#647569]">
              <p className="font-semibold text-[#233328]">
                SkillGap Radar · Student Learning &amp; Career Hub
              </p>
              <p className="mt-0.5">
                Database-ready architecture · Clean empty state awaiting backend connection
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
              {EDUCATIONAL_PLATFORMS.slice(0, 5).map((site) => (
                <a
                  key={site.id}
                  href={site.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-[#3C6A4A] hover:underline"
                >
                  {site.name}
                  <ExternalLink className="h-3 w-3" />
                </a>
              ))}
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
