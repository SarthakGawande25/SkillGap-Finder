import { useMemo, useState } from 'react';
import {
  CheckSquare,
  Square,
  ExternalLink,
  Clock,
  FolderGit2,
  NotebookPen,
  Sparkles,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { SKILL_LIBRARY } from '../data/roles';

const PHASE_ACCENTS = {
  critical: {
    pill: 'bg-[#FBECE9] text-[#A43E2D] border-[#F0CFC8]',
    dot: 'bg-[#C05440]',
    bar: 'bg-[#C05440]',
  },
  high: {
    pill: 'bg-[#FBF4E6] text-[#8F5E15] border-[#ECDCB8]',
    dot: 'bg-[#C48B28]',
    bar: 'bg-[#C48B28]',
  },
  medium: {
    pill: 'bg-[#EAF2EC] text-[#356042] border-[#CBE0D1]',
    dot: 'bg-[#4A7C59]',
    bar: 'bg-[#4A7C59]',
  },
};

export default function RoadmapView({
  activeRole,
  roadmapPhases,
  metrics,
  notes,
  onToggleSkillComplete,
  onUpdateNote,
  onNavigate,
}) {
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'remaining' | 'completed'
  const [openNotes, setOpenNotes] = useState({});

  const allRoadmapSkills = useMemo(
    () => roadmapPhases.flatMap((p) => p.skills),
    [roadmapPhases]
  );
  const completedCount = useMemo(
    () => allRoadmapSkills.filter((s) => s.status === 'matched').length,
    [allRoadmapSkills]
  );
  const totalCount = allRoadmapSkills.length;
  const completionPct =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 100;

  const missingSkillIds = useMemo(
    () =>
      new Set(
        metrics.items.filter((i) => i.status !== 'matched').map((i) => i.id)
      ),
    [metrics.items]
  );

  const toggleNoteEditor = (skillId) => {
    setOpenNotes((prev) => ({ ...prev, [skillId]: !prev[skillId] }));
  };

  return (
    <div className="view-enter mx-auto max-w-7xl space-y-6 px-4 py-7 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#1A241D] sm:text-[28px]">
            Learning Roadmap
          </h1>
          <p className="mt-1 text-sm text-[#58695E]">
            Personalized phased plan generated from your skill gaps for{' '}
            <span className="font-medium text-[#2E4836]">{activeRole.title}</span>
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-[#F2F6F2] p-1 self-start sm:self-auto">
          {[
            { id: 'all', label: `All (${totalCount})` },
            { id: 'remaining', label: `Remaining (${totalCount - completedCount})` },
            { id: 'completed', label: `Done (${completedCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterMode(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all tabular-nums ${
                filterMode === tab.id
                  ? 'bg-white text-[#1A241D] shadow-xs'
                  : 'text-[#5A6A5F] hover:text-[#1A241D]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Progress Card */}
      <section className="editorial-card p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-[#1A241D]">
                Roadmap Completion
              </span>
              <span className="rounded-full bg-[#EAF2EC] px-2.5 py-0.5 text-xs font-semibold text-[#2E573B] tabular-nums">
                {completionPct}%
              </span>
            </div>
            <p className="mt-1 text-[13px] text-[#5F7064] tabular-nums">
              {totalCount === 0
                ? 'Your resume covers every required skill for this role!'
                : `${completedCount} of ${totalCount} gap skills completed · ~${metrics.remainingHours} hrs remaining`}
            </p>
          </div>
          <div className="flex items-center gap-3 text-right">
            <div>
              <span className="block text-[11px] font-medium uppercase tracking-wide text-[#708075]">
                Live Readiness
              </span>
              <span className="text-2xl font-bold text-[#355E42] tabular-nums">
                {metrics.score}%
              </span>
            </div>
          </div>
        </div>
        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#EDF2ED]">
          <div
            className="h-full rounded-full bg-[#4A7C59] transition-all duration-500 ease-out"
            style={{ width: `${completionPct}%` }}
          />
        </div>
      </section>

      {/* Phased Roadmap */}
      {totalCount === 0 ? (
        <section className="editorial-card flex flex-col items-center justify-center px-6 py-14 text-center">
          <CheckCircle2 className="h-10 w-10 text-[#4A7C59]" />
          <h2 className="mt-3 text-base font-semibold text-[#1A241D]">
            Zero remaining gaps detected
          </h2>
          <p className="mt-1 max-w-md text-sm text-[#5E6F63]">
            Your profile matches every requirement for {activeRole.title}. Jump into the
            portfolio projects below or test yourself against a different role.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('analyze')}
            className="mt-4 rounded-xl bg-[#4A7C59] px-4 py-2 text-sm font-medium text-white hover:bg-[#3E694B]"
          >
            Try Another Role
          </button>
        </section>
      ) : (
        <div className="space-y-6">
          {roadmapPhases.map((phase) => {
            const visibleSkills = phase.skills.filter((s) => {
              if (filterMode === 'remaining') return s.status !== 'matched';
              if (filterMode === 'completed') return s.status === 'matched';
              return true;
            });

            if (visibleSkills.length === 0 && filterMode !== 'all') return null;

            const accent = PHASE_ACCENTS[phase.accent] || PHASE_ACCENTS.medium;
            const phaseHours = phase.skills
              .filter((s) => s.status !== 'matched')
              .reduce((sum, s) => sum + s.effectiveHours, 0);
            const phaseDone = phase.skills.filter((s) => s.status === 'matched').length;

            return (
              <section key={phase.id} className="space-y-3">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${accent.pill}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${accent.dot}`} />
                        {phase.label}
                      </span>
                      <h2 className="text-lg font-semibold text-[#1A241D]">
                        {phase.title}
                      </h2>
                    </div>
                    <p className="mt-1 text-[13px] text-[#607065]">{phase.subtitle}</p>
                  </div>
                  <div className="flex items-center gap-3 text-xs font-medium text-[#5D6E62] tabular-nums">
                    <span>
                      {phaseDone}/{phase.skills.length} done
                    </span>
                    {phaseHours > 0 && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-[#F0F4F0] px-2 py-1">
                        <Clock className="h-3 w-3 text-[#4A7C59]" />~{phaseHours}h left
                      </span>
                    )}
                  </div>
                </div>

                {phase.skills.length === 0 ? (
                  <div className="editorial-card flex items-center gap-2.5 px-5 py-4 text-[13px] text-[#4C6553]">
                    <CheckCircle2 className="h-4 w-4 text-[#4A7C59]" />
                    No gaps in this phase — great foundation already in place.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                    {visibleSkills.map((skill) => {
                      const isDone = skill.status === 'matched';
                      const isPartial = skill.status === 'partial';
                      const noteValue = notes[skill.id] || '';
                      const noteExpanded = Boolean(openNotes[skill.id] || noteValue.trim());

                      return (
                        <article
                          key={skill.id}
                          className={`editorial-card-interactive flex flex-col justify-between p-5 ${
                            isDone ? 'bg-[#F8FBF8]/90 opacity-90' : ''
                          }`}
                        >
                          <div>
                            <div className="flex items-start justify-between gap-3">
                              <button
                                type="button"
                                onClick={() => onToggleSkillComplete(skill.id, isDone)}
                                className="group flex flex-1 items-start gap-3 text-left"
                                aria-pressed={isDone}
                              >
                                <span className="mt-0.5 shrink-0 text-[#4A7C59] transition-transform group-hover:scale-105">
                                  {isDone ? (
                                    <CheckSquare className="h-5 w-5" strokeWidth={2} />
                                  ) : (
                                    <Square
                                      className="h-5 w-5 text-[#94A598] group-hover:text-[#4A7C59]"
                                      strokeWidth={1.8}
                                    />
                                  )}
                                </span>
                                <div className="min-w-0">
                                  <h3
                                    className={`text-[15px] font-semibold leading-snug ${
                                      isDone
                                        ? 'text-[#556B5C] line-through decoration-[#8CA693]'
                                        : 'text-[#1A241D]'
                                    }`}
                                  >
                                    {skill.name}
                                  </h3>
                                  <p className="mt-0.5 text-xs text-[#6B7C70]">
                                    {skill.category}
                                    {isPartial && !isDone ? ' · Currently Partial' : ''}
                                  </p>
                                </div>
                              </button>

                              <div className="flex shrink-0 flex-col items-end gap-1">
                                <span
                                  className={`rounded-md border px-2 py-0.5 text-[10.5px] font-semibold ${accent.pill}`}
                                >
                                  {skill.weight}
                                </span>
                                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#647569] tabular-nums">
                                  <Clock className="h-3 w-3" />~{skill.effectiveHours}h
                                </span>
                              </div>
                            </div>

                            <p className="mt-2.5 pl-8 text-[13px] leading-relaxed text-[#526257]">
                              {skill.description}
                            </p>

                            {/* 2 Verified Free Learning Resource Links */}
                            <div className="mt-3.5 pl-8">
                              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#738478]">
                                Free Learning Resources
                              </p>
                              <div className="flex flex-col gap-1.5 sm:flex-row sm:flex-wrap">
                                {(skill.resources || []).slice(0, 2).map((res) => (
                                  <a
                                    key={res.url}
                                    href={res.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#DCE5DC] bg-[#F8FAF8] px-2.5 py-1.5 text-xs font-medium text-[#2F583B] transition-colors hover:border-[#4A7C59] hover:bg-[#EAF2EC]"
                                  >
                                    <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-semibold text-[#56745F]">
                                      {res.type}
                                    </span>
                                    <span className="max-w-[200px] truncate">{res.label}</span>
                                    <ExternalLink className="h-3 w-3 shrink-0 text-[#668B71]" />
                                  </a>
                                ))}
                              </div>
                            </div>
                          </div>

                          {/* Personal Notes */}
                          <div className="mt-4 border-t border-[#F0F4F0] pl-8 pt-3">
                            <button
                              type="button"
                              onClick={() => toggleNoteEditor(skill.id)}
                              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5A6D60] hover:text-[#2B4E36]"
                            >
                              <NotebookPen className="h-3.5 w-3.5 text-[#4A7C59]" />
                              {noteValue.trim() ? 'Personal Notes (saved)' : 'Add Personal Note'}
                              {noteExpanded ? (
                                <ChevronUp className="h-3.5 w-3.5" />
                              ) : (
                                <ChevronDown className="h-3.5 w-3.5" />
                              )}
                            </button>

                            {noteExpanded && (
                              <textarea
                                rows={2}
                                value={noteValue}
                                onChange={(e) => onUpdateNote(skill.id, e.target.value)}
                                placeholder="Track key takeaways, practice links, or project ideas..."
                                className="mt-2 w-full resize-y rounded-lg border border-[#DDE5DD] bg-[#FBFDFB] px-3 py-2 text-xs leading-relaxed text-[#1A241D] placeholder:text-[#96A39A] focus:border-[#4A7C59] focus:bg-white"
                              />
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {/* Portfolio Mini-Projects Section */}
      {activeRole.projects?.length > 0 && (
        <section className="space-y-3 pt-2">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EAF2EC] text-[#4A7C59]">
              <FolderGit2 className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-[#1A241D]">
                Suggested Portfolio Mini-Projects
              </h2>
              <p className="text-[13px] text-[#607065]">
                Combine your gap skills into concrete resume proof tailored for {activeRole.title}.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {activeRole.projects.map((project, idx) => (
              <article
                key={project.title}
                className="editorial-card flex flex-col justify-between p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF2EC] px-2.5 py-0.5 text-[11px] font-semibold text-[#315B3E]">
                      <Sparkles className="h-3 w-3" />
                      Project {idx + 1} · {project.difficulty}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-[#66766B] tabular-nums">
                      <Clock className="h-3.5 w-3.5 text-[#4A7C59]" />
                      {project.duration}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-semibold text-[#1A241D]">
                    {project.title}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[#526257]">
                    {project.description}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#F0F4F0] pt-3">
                  {(project.skills || []).map((skillId) => {
                    const info = SKILL_LIBRARY[skillId];
                    if (!info) return null;
                    const isGap = missingSkillIds.has(skillId);
                    return (
                      <span
                        key={skillId}
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                          isGap
                            ? 'border-[#F0CFC8] bg-[#FBECE9] text-[#9A3A2A]'
                            : 'border-[#DCE5DC] bg-[#F4F8F4] text-[#4C6453]'
                        }`}
                      >
                        {info.name}
                        {isGap ? ' · Gap' : ''}
                      </span>
                    );
                  })}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
