import { useMemo, useState } from 'react';
import {
  CheckSquare,
  Square,
  ExternalLink,
  FolderGit2,
  NotebookPen,
  Sparkles,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { SKILL_LIBRARY } from '../data/roles';
import campusBanner from '../assets/campus-courtyard.jpg';

const PHASE_ACCENTS = {
  critical: {
    pill: 'bg-[#FFF0EC] text-[#C93B1D] border-[#FBC9BE]',
    dot: 'bg-[#F25C3B]',
  },
  high: {
    pill: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
    dot: 'bg-[#F59E0B]',
  },
  medium: {
    pill: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
    dot: 'bg-[#059669]',
  },
};

export default function RoadmapView({
  activeRole,
  roadmapPhases,
  metrics,
  hasData,
  notes,
  onToggleSkillComplete,
  onUpdateNote,
  onOpenQuiz,
}) {
  const [filterMode, setFilterMode] = useState('all');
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
    hasData && totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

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
      {/* Bold Courtyard Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-[#0C261D] shadow-md">
        <img
          src={campusBanner}
          alt="University library courtyard representing structured learning"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(96deg, rgba(12,38,29,0.92) 0%, rgba(12,38,29,0.74) 56%, rgba(12,38,29,0.28) 100%)',
          }}
        />
        <div className="relative flex flex-col justify-between gap-5 px-6 py-9 sm:flex-row sm:items-end sm:px-10">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
              {activeRole.shortTitle || activeRole.title} Roadmap
            </h1>
            <p className="mt-2 max-w-xl text-sm text-white/85 sm:text-base">
              Three clear study phases with official docs, practice links, and hands-on
              portfolio projects.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenQuiz}
            className="btn-tactile inline-flex shrink-0 items-center gap-2 self-start rounded-2xl bg-[#F25C3B] px-5 py-3 text-xs font-bold text-white shadow-lg hover:bg-[#DC4828] sm:self-auto"
          >
            <Sparkles className="h-4 w-4" />
            Practice Flashcards
          </button>
        </div>
      </section>

      {/* Compact Filter & Progress Bar */}
      <section className="editorial-card flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2.5">
            <span className="text-sm font-bold text-[#0C261D]">Track Progress</span>
            {hasData && (
              <span className="rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-xs font-bold text-[#047857] tabular-nums">
                {completedCount}/{totalCount} · {completionPct}%
              </span>
            )}
          </div>
          <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[#EDF0EC]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#059669] via-[#10B981] to-[#F59E0B] transition-all duration-500"
              style={{ width: `${completionPct}%` }}
            />
          </div>
        </div>

        <div className="inline-flex shrink-0 self-start rounded-xl bg-[#F3F5F2] p-1 sm:self-auto">
          {[
            { id: 'all', label: `All (${totalCount})` },
            { id: 'remaining', label: 'To Learn' },
            { id: 'completed', label: 'Done' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterMode(tab.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                filterMode === tab.id
                  ? 'bg-[#0C261D] text-white'
                  : 'text-[#526357] hover:text-[#0C261D]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {/* Phased Roadmap */}
      {totalCount === 0 ? (
        <section className="editorial-card flex flex-col items-center justify-center px-6 py-14 text-center">
          <CheckCircle2 className="h-10 w-10 text-[#059669]" />
          <h2 className="mt-3 text-base font-bold text-[#0C261D]">
            All topics complete!
          </h2>
          <p className="mt-1 text-sm text-[#5E6F63]">
            Build the portfolio projects below to lock in what you learned.
          </p>
        </section>
      ) : (
        <div className="space-y-8">
          {roadmapPhases.map((phase) => {
            const visibleSkills = phase.skills.filter((s) => {
              if (filterMode === 'remaining') return s.status !== 'matched';
              if (filterMode === 'completed') return s.status === 'matched';
              return true;
            });

            if (visibleSkills.length === 0 && filterMode !== 'all') return null;
            const accent = PHASE_ACCENTS[phase.accent] || PHASE_ACCENTS.medium;

            return (
              <section key={phase.id} className="space-y-3.5">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-[11px] font-bold ${accent.pill}`}
                  >
                    <span className={`h-2 w-2 rounded-full ${accent.dot}`} />
                    {phase.label}
                  </span>
                  <h2 className="text-lg font-bold text-[#0C261D]">{phase.title}</h2>
                </div>

                {phase.skills.length === 0 ? (
                  <div className="editorial-card flex items-center gap-2.5 px-5 py-4 text-[13px] text-[#4C6553]">
                    <CheckCircle2 className="h-4 w-4 text-[#059669]" />
                    No remaining topics in this phase.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                    {visibleSkills.map((skill) => {
                      const isDone = skill.status === 'matched' && hasData;
                      const noteValue = notes[skill.id] || '';
                      const noteExpanded = Boolean(openNotes[skill.id] || noteValue.trim());

                      return (
                        <article
                          key={skill.id}
                          className={`editorial-card-interactive flex flex-col justify-between p-5 ${
                            isDone ? 'border-[#6EE7B7] bg-[#F7FEF9]' : ''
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
                                <span className="mt-0.5 shrink-0 transition-transform group-hover:scale-105">
                                  {isDone ? (
                                    <CheckSquare className="h-5 w-5 text-[#059669]" strokeWidth={2.2} />
                                  ) : (
                                    <Square
                                      className="h-5 w-5 text-[#9AA99F] group-hover:text-[#059669]"
                                      strokeWidth={2}
                                    />
                                  )}
                                </span>
                                <div className="min-w-0">
                                  <h3
                                    className={`text-[15px] font-bold leading-snug ${
                                      isDone
                                        ? 'text-[#047857] line-through decoration-[#34D399]'
                                        : 'text-[#0C261D]'
                                    }`}
                                  >
                                    {skill.name}
                                  </h3>
                                  <p className="mt-0.5 text-xs font-medium text-[#6B7C70]">
                                    {skill.category}
                                  </p>
                                </div>
                              </button>

                              <span
                                className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${accent.pill}`}
                              >
                                {skill.weight}
                              </span>
                            </div>

                            <p className="mt-2.5 pl-8 text-[13px] leading-relaxed text-[#526257]">
                              {skill.description}
                            </p>

                            <div className="mt-3.5 flex flex-wrap gap-2 pl-8">
                              {(skill.resources || []).slice(0, 2).map((res) => (
                                <a
                                  key={res.url}
                                  href={res.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#DCE5E3] bg-[#F0FDFA] px-2.5 py-1.5 text-xs font-bold text-[#0F766E] transition-colors hover:border-[#0D9488] hover:bg-[#0D9488] hover:text-white"
                                >
                                  <span className="max-w-[185px] truncate">{res.label}</span>
                                  <ExternalLink className="h-3 w-3 shrink-0" />
                                </a>
                              ))}
                            </div>
                          </div>

                          <div className="mt-4 border-t border-[#EFF2EE] pl-8 pt-3">
                            <button
                              type="button"
                              onClick={() => toggleNoteEditor(skill.id)}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#55685B] hover:text-[#0C261D]"
                            >
                              <NotebookPen className="h-3.5 w-3.5 text-[#F59E0B]" />
                              {noteValue.trim() ? 'Notes (saved)' : 'Add note'}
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
                                placeholder="Key takeaways, links, or questions..."
                                className="mt-2 w-full resize-y rounded-xl border border-[#DDE3DC] bg-[#FAFAF7] px-3 py-2 text-xs leading-relaxed text-[#0C261D] placeholder:text-[#96A39A] focus:border-[#059669] focus:bg-white"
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

      {/* Portfolio Mini-Projects */}
      {activeRole.projects?.length > 0 && (
        <section className="space-y-3.5 pt-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0C261D] text-[#34D399]">
              <FolderGit2 className="h-4.5 w-4.5" />
            </div>
            <h2 className="text-lg font-bold text-[#0C261D]">
              Build-to-Learn Mini Projects
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {activeRole.projects.map((project, idx) => (
              <article
                key={project.title}
                className="editorial-card flex flex-col justify-between border-t-4 p-5"
                style={{
                  borderTopColor: idx === 0 ? '#F25C3B' : '#0D9488',
                }}
              >
                <div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      idx === 0
                        ? 'bg-[#FFF0EC] text-[#C93B1D]'
                        : 'bg-[#F0FDFA] text-[#0F766E]'
                    }`}
                  >
                    <Sparkles className="h-3 w-3" />
                    {project.difficulty}
                  </span>
                  <h3 className="mt-3 text-base font-bold text-[#0C261D]">
                    {project.title}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-[#526257]">
                    {project.description}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[#EFF2EE] pt-3">
                  {(project.skills || []).map((skillId) => {
                    const info = SKILL_LIBRARY[skillId];
                    if (!info) return null;
                    const isGap = hasData && missingSkillIds.has(skillId);
                    return (
                      <span
                        key={skillId}
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                          isGap
                            ? 'border-[#FBC9BE] bg-[#FFF0EC] text-[#C93B1D]'
                            : 'border-[#DCE5DC] bg-[#F4F7F4] text-[#3B5243]'
                        }`}
                      >
                        {info.name}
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
