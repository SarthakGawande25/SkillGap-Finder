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
  List,
  GitBranch,
  Check,
  Clock,
} from 'lucide-react';
import { SKILL_LIBRARY } from '../data/roles';
import campusBanner from '../assets/campus-courtyard.jpg';

const PHASE_ACCENTS = {
  critical: {
    pill: 'bg-[#FFF0EC] text-[#C93B1D] border-[#FBC9BE]',
    dot: 'bg-[#F25C3B]',
    nodeBorder: '#F25C3B',
    nodeBg: '#FFF5F2',
  },
  high: {
    pill: 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
    dot: 'bg-[#F59E0B]',
    nodeBorder: '#F59E0B',
    nodeBg: '#FFFDF2',
  },
  medium: {
    pill: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
    dot: 'bg-[#059669]',
    nodeBorder: '#0D9488',
    nodeBg: '#F0FDFA',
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
  const [viewMode, setViewMode] = useState('map'); // 'map' | 'list'
  const [openNotes, setOpenNotes] = useState({});
  const [selectedNodeId, setSelectedNodeId] = useState(null);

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

  const selectedNode = useMemo(
    () => allRoadmapSkills.find((s) => s.id === selectedNodeId) || null,
    [allRoadmapSkills, selectedNodeId]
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
              Interactive skill map &amp; three-phase study guide with official docs and
              hands-on mini projects.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenQuiz}
            className="btn-tactile inline-flex shrink-0 items-center gap-2 self-start rounded-2xl bg-[#F25C3B] px-5 py-3 text-xs font-bold text-white shadow-lg hover:bg-[#DC4828] sm:self-auto"
          >
            <Sparkles className="h-4 w-4" />
            Flashcards &amp; Quiz
          </button>
        </div>
      </section>

      {/* Toolbar: Progress + View Toggle + Status Filter */}
      <section className="editorial-card flex flex-col justify-between gap-4 p-5 lg:flex-row lg:items-center">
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

        <div className="flex flex-wrap items-center gap-2">
          {/* Map vs List toggle */}
          <div className="inline-flex rounded-xl bg-[#F3F5F2] p-1">
            <button
              id="roadmap-view-map"
              type="button"
              onClick={() => setViewMode('map')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                viewMode === 'map'
                  ? 'bg-[#059669] text-white shadow-xs'
                  : 'text-[#526357] hover:text-[#0C261D]'
              }`}
            >
              <GitBranch className="h-3.5 w-3.5" />
              Skill Map
            </button>
            <button
              id="roadmap-view-list"
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                viewMode === 'list'
                  ? 'bg-[#0C261D] text-white shadow-xs'
                  : 'text-[#526357] hover:text-[#0C261D]'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              Cards
            </button>
          </div>

          {viewMode === 'list' && (
            <div className="inline-flex rounded-xl bg-[#F3F5F2] p-1">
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
          )}
        </div>
      </section>

      {/* INTERACTIVE VISUAL SKILL PATH (roadmap.sh inspired) */}
      {viewMode === 'map' && totalCount > 0 && (
        <section className="editorial-card overflow-hidden p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-6">
            <div>
              <h2 className="text-lg font-bold text-[#0C261D]">
                Interactive Skill Path
              </h2>
              <p className="text-xs text-[#5A6C60]">
                Click any node to inspect study links and toggle mastery right on the map.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold text-[#526357]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#059669]" /> Learned
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]" /> Reviewing
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#F25C3B]" /> Priority
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Connected Vertical Node Tree */}
            <div className="relative space-y-6 lg:col-span-8">
              {roadmapPhases.map((phase, pIdx) => {
                if (phase.skills.length === 0) return null;
                const accent = PHASE_ACCENTS[phase.accent] || PHASE_ACCENTS.medium;
                return (
                  <div key={phase.id} className="relative">
                    {/* Phase Header Node with Time Estimate */}
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border-2 px-3.5 text-xs font-extrabold ${accent.pill}`}
                      >
                        <span className={`h-2 w-2 rounded-full ${accent.dot}`} />
                        {phase.label}: {phase.title}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#DCE2DA] bg-white px-2.5 py-1 text-[11px] font-bold text-[#3C4F43] tabular-nums">
                        <Clock className="h-3 w-3 text-[#059669]" />
                        {phase.timeEstimate}
                      </span>
                      <span className="hidden h-0.5 flex-1 bg-[#E5E8E3] sm:block" />
                    </div>

                    {/* Connected Branch Nodes */}
                    <div className="relative ml-4 mt-3 grid grid-cols-1 gap-2.5 border-l-2 border-dashed border-[#CBD4CC] pl-5 sm:grid-cols-2">
                      {phase.skills.map((skill) => {
                        const isDone = hasData && skill.status === 'matched';
                        const isPartial = hasData && skill.status === 'partial';
                        const isSelected = selectedNodeId === skill.id;

                        return (
                          <button
                            key={skill.id}
                            type="button"
                            onClick={() => setSelectedNodeId(skill.id)}
                            className={`btn-tactile relative flex items-center justify-between gap-2 rounded-2xl border-2 px-4 py-3 text-left transition-all ${
                              isSelected
                                ? 'border-[#0C261D] bg-[#0C261D] text-white shadow-lg'
                                : isDone
                                  ? 'border-[#059669] bg-[#ECFDF5] text-[#065F46]'
                                  : isPartial
                                    ? 'border-[#F59E0B] bg-[#FFFBEB] text-[#92400E]'
                                    : 'border-[#E2E7E0] bg-white text-[#0C261D] hover:border-[#059669]'
                            }`}
                          >
                            {/* Horizontal branch connector dot */}
                            <span
                              aria-hidden="true"
                              className="absolute -left-[25px] top-1/2 h-2 w-2 -translate-y-1/2 rounded-full border-2 border-white"
                              style={{
                                backgroundColor: isDone
                                  ? '#059669'
                                  : isPartial
                                    ? '#F59E0B'
                                    : accent.nodeBorder,
                              }}
                            />
                            <div className="min-w-0">
                              <span className="block truncate text-[13px] font-bold">
                                {skill.name}
                              </span>
                              <span
                                className={`block text-[10.5px] font-semibold ${
                                  isSelected ? 'text-white/70' : 'text-[#6A7B70]'
                                }`}
                              >
                                {skill.category}
                              </span>
                            </div>
                            <span className="shrink-0">
                              {isDone ? (
                                <Check className={`h-4 w-4 ${isSelected ? 'text-[#34D399]' : 'text-[#059669]'}`} />
                              ) : isPartial ? (
                                <Clock className={`h-4 w-4 ${isSelected ? 'text-[#FCD34D]' : 'text-[#F59E0B]'}`} />
                              ) : (
                                <span
                                  className="block h-2.5 w-2.5 rounded-full"
                                  style={{ backgroundColor: isSelected ? '#FF8A65' : accent.nodeBorder }}
                                />
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {phase.proofProject && (
                      <div className="ml-4 mt-2.5 border-l-2 border-dashed border-[#CBD4CC] pl-5">
                        <button
                          type="button"
                          onClick={() => {
                            const key = `${activeRole.id}:${phase.proofProject.id}`;
                            onUpdateNote(key, notes[key] === 'done' ? '' : 'done');
                          }}
                          className={`flex w-full items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs transition-colors ${
                            notes[`${activeRole.id}:${phase.proofProject.id}`] === 'done'
                              ? 'border-[#6EE7B7] bg-[#ECFDF5] text-[#065F46]'
                              : 'border-[#99F6E4] bg-[#F0FDFA]/80 text-[#0F766E] hover:border-[#0D9488]'
                          }`}
                        >
                          {notes[`${activeRole.id}:${phase.proofProject.id}`] === 'done' ? (
                            <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" />
                          ) : (
                            <Square className="mt-0.5 h-4 w-4 shrink-0" />
                          )}
                          <span>
                            <strong className="font-extrabold">Proof Project:</strong>{' '}
                            {phase.proofProject.title}
                          </span>
                        </button>
                      </div>
                    )}

                    {pIdx < roadmapPhases.length - 1 && (
                      <div className="ml-4 h-5 border-l-2 border-dashed border-[#CBD4CC]" />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Selected Node Inspector Panel */}
            <aside className="lg:col-span-4">
              <div className="sticky top-22 rounded-2xl border-2 border-[#E2E7E0] bg-[#FAFAF7] p-5">
                {selectedNode ? (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-[#0C261D] px-2.5 py-0.5 text-[10.5px] font-bold text-[#34D399]">
                        {selectedNode.category}
                      </span>
                      <span className="text-[11px] font-bold text-[#526357]">
                        {selectedNode.weight}
                      </span>
                    </div>
                    <h3 className="mt-3 text-lg font-extrabold text-[#0C261D]">
                      {selectedNode.name}
                    </h3>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-[#526257]">
                      {selectedNode.description}
                    </p>

                    <button
                      type="button"
                      onClick={() =>
                        onToggleSkillComplete(
                          selectedNode.id,
                          hasData && selectedNode.status === 'matched'
                        )
                      }
                      className={`btn-tactile mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold ${
                        hasData && selectedNode.status === 'matched'
                          ? 'bg-[#059669] text-white'
                          : 'bg-[#F25C3B] text-white hover:bg-[#DC4828]'
                      }`}
                    >
                      <Check className="h-4 w-4" />
                      {hasData && selectedNode.status === 'matched'
                        ? 'Marked Learned'
                        : 'Mark as Learned'}
                    </button>

                    <div className="mt-4 space-y-2 border-t border-[#E4E8E3] pt-4">
                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#647569]">
                        Study Resources
                      </p>
                      {(selectedNode.resources || []).map((res) => (
                        <a
                          key={res.url}
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between rounded-xl border border-[#DCE5E3] bg-white px-3 py-2 text-xs font-bold text-[#0F766E] hover:border-[#0D9488] hover:bg-[#F0FDFA]"
                        >
                          <span className="truncate">{res.label}</span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                        </a>
                      ))}
                    </div>

                    <div className="mt-4 border-t border-[#E4E8E3] pt-4">
                      <label
                        htmlFor="map-node-note"
                        className="mb-1.5 flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#647569]"
                      >
                        <NotebookPen className="h-3.5 w-3.5 text-[#F59E0B]" />
                        Study Note
                      </label>
                      <textarea
                        id="map-node-note"
                        rows={3}
                        value={notes[selectedNode.id] || ''}
                        onChange={(e) => onUpdateNote(selectedNode.id, e.target.value)}
                        placeholder="Jot down takeaways or links..."
                        className="w-full resize-y rounded-xl border border-[#DCE2DA] bg-white px-3 py-2 text-xs text-[#0C261D] placeholder:text-[#8F9D93] focus:border-[#059669]"
                      />
                    </div>
                  </>
                ) : (
                  <div className="py-10 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ECFDF5] text-[#059669]">
                      <GitBranch className="h-6 w-6" />
                    </div>
                    <h3 className="mt-3 text-sm font-bold text-[#0C261D]">
                      Tap any skill node
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#607065]">
                      Inspect free study links, save personal notes, and toggle completion right here.
                    </p>
                  </div>
                )}
              </div>
            </aside>
          </div>
        </section>
      )}

      {/* Classic Cards List View */}
      {viewMode === 'list' && totalCount > 0 && (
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
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-[11px] font-bold ${accent.pill}`}
                    >
                      <span className={`h-2 w-2 rounded-full ${accent.dot}`} />
                      {phase.label}
                    </span>
                    <h2 className="text-lg font-bold text-[#0C261D]">{phase.title}</h2>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE2DA] bg-white px-3 py-1 text-xs font-bold text-[#3C4F43] tabular-nums">
                    <Clock className="h-3.5 w-3.5 text-[#059669]" />
                    {phase.timeEstimate} self-paced
                  </span>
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
                                  <p className="mt-0.5 text-xs font-medium text-[#6B7C70] tabular-nums">
                                    {skill.category} ·{' '}
                                    {isDone
                                      ? 'Completed'
                                      : skill.status === 'partial'
                                        ? `~${skill.estHours} hrs left (partial)`
                                        : `~${skill.estHours} hrs est.`}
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

                {phase.proofProject && (
                  <div className="rounded-2xl border-2 border-[#DCE5E3] bg-[#F0FDFA]/70 p-4">
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                      <button
                        type="button"
                        onClick={() => {
                          const key = `${activeRole.id}:${phase.proofProject.id}`;
                          onUpdateNote(key, notes[key] === 'done' ? '' : 'done');
                        }}
                        className="flex items-start gap-2.5 text-left"
                        aria-pressed={notes[`${activeRole.id}:${phase.proofProject.id}`] === 'done'}
                      >
                        <span className="mt-0.5 shrink-0 text-[#0D9488]">
                          {notes[`${activeRole.id}:${phase.proofProject.id}`] === 'done' ? (
                            <CheckSquare className="h-5 w-5 text-[#059669]" strokeWidth={2.2} />
                          ) : (
                            <Square className="h-5 w-5" strokeWidth={2} />
                          )}
                        </span>
                        <div>
                          <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#0F766E]">
                            {phase.label} Proof Project
                          </p>
                          <h3 className="text-sm font-bold text-[#0C261D]">
                            {phase.proofProject.title}
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-[#425A55]">
                            {phase.proofProject.deliverable}
                          </p>
                        </div>
                      </button>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${
                          notes[`${activeRole.id}:${phase.proofProject.id}`] === 'done'
                            ? 'bg-[#059669] text-white'
                            : 'bg-white text-[#0F766E]'
                        }`}
                      >
                        {notes[`${activeRole.id}:${phase.proofProject.id}`] === 'done'
                          ? 'Completed'
                          : 'To Build'}
                      </span>
                    </div>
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
