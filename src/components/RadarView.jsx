import { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar as RechartsRadar,
  Tooltip,
} from 'recharts';
import {
  Sparkles,
  FileSearch,
  ArrowRight,
  Check,
  Clock,
  RotateCcw,
  ExternalLink,
  BookOpen,
  Star,
  Code2,
  Server,
  Layers,
  BarChart3,
  Cloud,
  Coffee,
  Cpu,
  ShieldCheck,
  Quote,
  AlertCircle,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Trash2,
} from 'lucide-react';
import { EDUCATIONAL_PLATFORMS } from '../data/roles';
import eduStudioHero from '../assets/edu-studio-hero.jpg';

const TRACK_STYLE = {
  'frontend-intern': { icon: Code2, accent: '#F25C3B', tint: '#FFF0EC' },
  'backend-intern': { icon: Server, accent: '#0D9488', tint: '#F0FDFA' },
  'fullstack-developer': { icon: Layers, accent: '#059669', tint: '#ECFDF5' },
  'data-science-intern': { icon: BarChart3, accent: '#D97706', tint: '#FFFBEB' },
  'cloud-devops-intern': { icon: Cloud, accent: '#0891B2', tint: '#ECFEFF' },
  'java-swe-intern': { icon: Coffee, accent: '#EA580C', tint: '#FFF7ED' },
  'cpp-systems-intern': { icon: Cpu, accent: '#0F766E', tint: '#F0FDFA' },
  'cybersecurity-intern': { icon: ShieldCheck, accent: '#E11D48', tint: '#FFF1F2' },
};

const CATEGORY_BADGES = {
  'Core Languages': 'bg-[#FFF0EC] text-[#C93B1D] border-[#FBC9BE]',
  'Frameworks & Tools': 'bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]',
  'CS Fundamentals': 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  'System/Workflow': 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
};

const PRIORITY_DOTS = {
  Critical: 'bg-[#F25C3B]',
  High: 'bg-[#F59E0B]',
  Medium: 'bg-[#059669]',
};

function RadarTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <div className="rounded-xl border border-[#DCE2DA] bg-white px-3.5 py-2.5 text-xs shadow-lg">
      <p className="font-bold text-[#0C261D]">{row.category}</p>
      <p className="mt-1 font-semibold text-[#059669] tabular-nums">
        {row.current}% ({row.earnedPoints}/{row.totalPoints} pts)
      </p>
      <p className="text-[11px] text-[#5B6B60] tabular-nums">
        {row.matched} matched · {row.partial} partial · {row.missing} missing
      </p>
    </div>
  );
}

export default function RadarView({
  roles,
  activeRole,
  customRole,
  onSelectRole,
  metrics,
  hasData,
  hasResume,
  isSampleResume,
  bookmarks,
  onToggleBookmark,
  onNavigate,
  onOpenQuiz,
  onOpenConceptQuiz,
  onOpenCompare,
  onLoadSample,
  onClearResume,
  onSetSkillStatus,
  onResetOverrides,
}) {
  const [spot, setSpot] = useState({ x: 30, y: 40 });
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [showExplainDrawer, setShowExplainDrawer] = useState(false);

  const roleOptions = customRole ? [customRole, ...roles] : roles;
  const featuredSites = EDUCATIONAL_PLATFORMS.slice(0, 4);
  const hasAnyOverride = metrics.items.some((i) => i.isOverridden);

  const filteredSkills = useMemo(() => {
    return metrics.items.filter(
      (s) => priorityFilter === 'All' || s.weight === priorityFilter
    );
  }, [metrics.items, priorityFilter]);

  return (
    <div className="view-enter">
      {/* FULL-BLEED VIBRANT INTERACTIVE LANDING HERO */}
      <section
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          setSpot({
            x: ((e.clientX - rect.left) / rect.width) * 100,
            y: ((e.clientY - rect.top) / rect.height) * 100,
          });
        }}
        className="relative overflow-hidden border-b border-[#183B2E] bg-[#0C261D]"
      >
        <img
          src={eduStudioHero}
          alt="Students learning inside a bright emerald-and-oak university innovation studio"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(100deg, rgba(12,38,29,0.92) 0%, rgba(12,38,29,0.74) 48%, rgba(12,38,29,0.28) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            background: `radial-gradient(520px circle at ${spot.x}% ${spot.y}%, rgba(242,92,59,0.22), rgba(16,185,129,0.12) 45%, transparent 72%)`,
          }}
        />

        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="max-w-2xl">
            <h1 className="text-3xl font-extrabold leading-[1.08] tracking-tight text-white sm:text-5xl">
              Find what to learn next—
              <span className="text-[#FF8A65]">fast</span> &amp;{' '}
              <span className="text-[#34D399]">hands-on</span>.
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-white/85 sm:text-[17px]">
              Paste a real job posting or pick a track, see the exact resume lines behind
              every score, and close gaps with free resources and proof projects.
            </p>

            {/* Primary Pop CTAs — including instant "Use Sample Resume" */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                id="hero-use-sample"
                type="button"
                onClick={onLoadSample}
                className="btn-tactile inline-flex h-12 items-center gap-2 rounded-2xl bg-[#F25C3B] px-6 text-sm font-bold text-white shadow-lg shadow-[#F25C3B]/25 hover:bg-[#DC4828]"
              >
                <Sparkles className="h-4.5 w-4.5" />
                Use Sample Resume
              </button>

              <button
                id="hero-scan-resume"
                type="button"
                onClick={() => onNavigate('analyze')}
                className="btn-tactile inline-flex h-12 items-center gap-2 rounded-2xl bg-[#059669] px-5 text-sm font-bold text-white shadow-lg shadow-[#059669]/25 hover:bg-[#047857]"
              >
                <FileSearch className="h-4 w-4" />
                Paste JD / Upload Resume
              </button>

              <button
                id="hero-concept-quiz"
                type="button"
                onClick={onOpenConceptQuiz}
                className="btn-tactile inline-flex h-12 items-center gap-2 rounded-2xl border border-white/30 bg-white/12 px-5 text-sm font-semibold text-white backdrop-blur-md hover:bg-white/22"
              >
                Concept Quiz
              </button>

              <button
                id="hero-compare-tracks"
                type="button"
                onClick={onOpenCompare}
                className="btn-tactile inline-flex h-12 items-center gap-2 rounded-2xl border border-white/30 bg-white/12 px-5 text-sm font-semibold text-white backdrop-blur-md hover:bg-white/22"
              >
                Compare Tracks
              </button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-2">
              {roleOptions.slice(0, 6).map((role) => {
                const selected = activeRole.id === role.id;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => onSelectRole(role.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                      selected
                        ? 'bg-[#34D399] text-[#0C261D] shadow-sm'
                        : 'border border-white/25 bg-[#0C261D]/45 text-white/90 backdrop-blur-sm hover:border-[#FF8A65] hover:bg-white/18'
                    }`}
                  >
                    {role.shortTitle || role.title}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="mx-auto max-w-7xl space-y-10 px-4 py-9 sm:px-6 lg:px-8">
        {/* Sample Preview Banner (only when user clicked "Use Sample Resume") */}
        {isSampleResume && (
          <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border-2 border-[#FDE68A] bg-[#FFFBEB] px-5 py-3.5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5 text-xs font-semibold text-[#92400E]">
              <Sparkles className="h-4 w-4 shrink-0 text-[#F59E0B]" />
              <span>
                <strong>Sample preview active</strong> (Priya Nair&apos;s demo resume — not
                saved to your cloud history). Upload your own resume anytime!
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigate('analyze')}
                className="rounded-xl bg-[#0C261D] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#059669]"
              >
                Upload Mine
              </button>
              <button
                type="button"
                onClick={onClearResume}
                className="inline-flex items-center gap-1 rounded-xl border border-[#F59E0B]/40 bg-white px-3 py-1.5 text-xs font-bold text-[#92400E] hover:bg-[#FEF3C7]"
              >
                <Trash2 className="h-3 w-3" />
                Clear
              </button>
            </div>
          </div>
        )}

        {/* Live Radar & Transparent Score Explanation Panel */}
        {hasData && (
          <section className="editorial-card overflow-hidden p-6">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="flex flex-col justify-between lg:col-span-5">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-3 py-1 text-xs font-bold text-[#047857]">
                    <Check className="h-3.5 w-3.5" />
                    {isSampleResume ? 'Sample Breakdown' : 'Live Progress'} ·{' '}
                    {activeRole.shortTitle || activeRole.title}
                  </span>
                  <div className="mt-4 flex items-baseline gap-2.5">
                    <span className="text-5xl font-extrabold tracking-tight text-[#0C261D] tabular-nums">
                      {metrics.score}%
                    </span>
                    <span className="text-sm font-bold text-[#059669] tabular-nums">
                      {metrics.earnedWeight}/{metrics.totalWeight} weighted pts
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-[#54655B]">
                    {metrics.counts.matched} matched · {metrics.counts.partial} partial ·{' '}
                    {metrics.counts.missing} missing
                  </p>
                  <p className="mt-1.5 text-xs text-[#6A7B70]">
                    Scoring: Critical = 3 pts · High = 2 pts · Medium = 1 pt (Partial earns 50%).
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  <button
                    id="radar-explain-toggle"
                    type="button"
                    onClick={() => setShowExplainDrawer((v) => !v)}
                    className="btn-tactile inline-flex items-center gap-1.5 rounded-xl bg-[#0C261D] px-4 py-2 text-xs font-bold text-white hover:bg-[#059669]"
                  >
                    <HelpCircle className="h-3.5 w-3.5 text-[#34D399]" />
                    {showExplainDrawer ? 'Hide Score Evidence' : 'Explain This Score'}
                    {showExplainDrawer ? (
                      <ChevronUp className="h-3.5 w-3.5" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={onOpenQuiz}
                    className="btn-tactile inline-flex items-center gap-1.5 rounded-xl bg-[#F25C3B] px-4 py-2 text-xs font-bold text-white hover:bg-[#DC4828]"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Flashcards
                  </button>
                  {hasAnyOverride && (
                    <button
                      type="button"
                      onClick={onResetOverrides}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#DDE3DC] bg-white px-3 py-2 text-xs font-semibold text-[#55665C] hover:bg-[#F5F7F4]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Reset
                    </button>
                  )}
                </div>
              </div>

              <div className="h-[260px] w-full lg:col-span-7">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="52%" outerRadius="74%" data={metrics.radarData}>
                    <PolarGrid stroke="#DFE5DE" />
                    <PolarAngleAxis
                      dataKey="shortCategory"
                      tick={{ fill: '#1A2E25', fontSize: 12, fontWeight: 600 }}
                    />
                    <PolarRadiusAxis
                      angle={30}
                      domain={[0, 100]}
                      tickCount={5}
                      tick={{ fill: '#7B8A80', fontSize: 10 }}
                      axisLine={false}
                    />
                    <RechartsRadar
                      name="Target"
                      dataKey="required"
                      stroke="#F59E0B"
                      strokeWidth={1.5}
                      strokeDasharray="4 4"
                      fill="#FEF3C7"
                      fillOpacity={0.25}
                    />
                    <RechartsRadar
                      name="Current"
                      dataKey="current"
                      stroke="#059669"
                      strokeWidth={2.5}
                      fill="#10B981"
                      fillOpacity={0.35}
                      dot={{ r: 4, fill: '#059669', stroke: '#FFFFFF', strokeWidth: 2 }}
                    />
                    <Tooltip content={<RadarTooltip />} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Expandable "Explain This Score" Evidence Table */}
            {showExplainDrawer && (
              <div className="mt-6 border-t border-[#E5E8E3] pt-5">
                <h3 className="text-sm font-bold text-[#0C261D]">
                  Line-by-Line Score Evidence
                </h3>
                <p className="mt-0.5 text-xs text-[#5B6B60]">
                  Every rating below links directly to the resume line that earned credit — or shows the missing keywords.
                </p>

                <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2">
                  {metrics.items.map((skill) => {
                    const isMatched = skill.status === 'matched';
                    const isPartial = skill.status === 'partial';
                    return (
                      <div
                        key={skill.id}
                        className={`rounded-xl border p-3 text-xs ${
                          isMatched
                            ? 'border-[#A7F3D0] bg-[#F7FEF9]'
                            : isPartial
                              ? 'border-[#FDE68A] bg-[#FFFDF2]'
                              : 'border-[#FBC9BE] bg-[#FFF7F5]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-[#0C261D]">
                            {skill.name}{' '}
                            <span className="font-medium text-[#647569]">
                              ({skill.weight})
                            </span>
                          </span>
                          <span className="shrink-0 font-extrabold text-[#0C261D] tabular-nums">
                            +{skill.earnedPoints}/{skill.maxPoints} pts
                          </span>
                        </div>
                        {skill.isOverridden ? (
                          <p className="mt-1 text-[11px] font-semibold text-[#0D9488]">
                            Manually updated by you ({isMatched ? 'Learned' : isPartial ? 'Reviewing' : 'To Learn'}).
                          </p>
                        ) : skill.evidenceLines?.length > 0 ? (
                          <p className="mt-1.5 flex items-start gap-1.5 rounded-lg bg-white/90 px-2 py-1 text-[11px] text-[#3B4E42]">
                            <Quote className="mt-0.5 h-3 w-3 shrink-0 text-[#059669]" />
                            <span>
                              <strong>Line {skill.evidenceLines[0].lineNumber}:</strong>{' '}
                              “{skill.evidenceLines[0].text}”
                            </span>
                          </p>
                        ) : (
                          <p className="mt-1 flex items-start gap-1 text-[11px] text-[#9A2E17]">
                            <AlertCircle className="mt-0.5 h-3 w-3 shrink-0" />
                            {skill.missingHint || 'Not detected in resume.'}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Interactive Track Explorer Grid */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-[#0C261D]">
                Pick Your Learning Track
              </h2>
              <p className="mt-1 text-sm text-[#56665C]">
                Select a preset role or paste your own real job posting in Analyze.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('roadmap')}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#059669] hover:text-[#047857]"
            >
              Open full roadmap
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {roles.map((role) => {
              const meta = TRACK_STYLE[role.id] || {
                icon: Code2,
                accent: '#059669',
                tint: '#ECFDF5',
              };
              const Icon = meta.icon;
              const selected = activeRole.id === role.id;

              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => onSelectRole(role.id)}
                  style={{ borderColor: selected ? meta.accent : undefined }}
                  className={`group flex flex-col items-start rounded-2xl border-2 bg-white p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-md ${
                    selected ? 'shadow-md' : 'border-[#E5E8E3]'
                  }`}
                >
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-xl transition-transform group-hover:scale-105"
                    style={{
                      backgroundColor: selected ? meta.accent : meta.tint,
                      color: selected ? '#FFFFFF' : meta.accent,
                    }}
                  >
                    <Icon className="h-5 w-5" strokeWidth={2.1} />
                  </div>
                  <span className="mt-3 text-sm font-bold text-[#0C261D]">
                    {role.shortTitle || role.title}
                  </span>
                  <span className="mt-0.5 text-[11.5px] font-medium text-[#64756A] tabular-nums">
                    {role.skills.length} skills
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Interactive Skill Cards Grid with inline line evidence when resume exists */}
        <section>
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-[#0C261D]">
                {activeRole.title} Skills
              </h2>
              <p className="mt-1 text-sm text-[#56665C]">
                {hasResume
                  ? 'Each card cites the resume line that earned points or shows what is missing.'
                  : 'Tap to track what you know or jump straight to official guides.'}
              </p>
            </div>

            <div className="inline-flex rounded-xl border border-[#E2E7E0] bg-white p-1 self-start sm:self-auto">
              {['All', 'Critical', 'High', 'Medium'].map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setPriorityFilter(level)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                    priorityFilter === level
                      ? 'bg-[#0C261D] text-white'
                      : 'text-[#55665B] hover:bg-[#F3F5F2]'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-2 lg:grid-cols-3">
            {filteredSkills.map((skill) => {
              const catClass =
                CATEGORY_BADGES[skill.category] ||
                'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]';
              const isLearned = hasData && skill.status === 'matched';
              const isPartial = hasData && skill.status === 'partial';

              return (
                <article
                  key={skill.id}
                  className={`editorial-card-interactive flex flex-col justify-between p-4 ${
                    isLearned ? 'border-[#6EE7B7] bg-[#F7FEF9]' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${catClass}`}
                      >
                        {skill.category}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#4B5D52] tabular-nums">
                        <span
                          className={`h-2 w-2 rounded-full ${PRIORITY_DOTS[skill.weight]}`}
                        />
                        {hasData
                          ? `+${skill.earnedPoints}/${skill.maxPoints} pts`
                          : skill.weight}
                      </span>
                    </div>

                    <h3 className="mt-3 text-[15px] font-bold text-[#0C261D]">
                      {skill.name}
                    </h3>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-[#526258]">
                      {skill.description}
                    </p>

                    {/* Show actual resume line evidence or missing hint right on the card */}
                    {hasResume && !skill.isOverridden && (
                      <div
                        className={`mt-2.5 rounded-lg px-2.5 py-1.5 text-[11px] leading-snug ${
                          skill.evidenceLines?.length > 0
                            ? 'bg-[#ECFDF5]/80 text-[#065F46]'
                            : 'bg-[#FFF0EC] text-[#9A2E17]'
                        }`}
                      >
                        {skill.evidenceLines?.length > 0 ? (
                          <span>
                            <strong>L{skill.evidenceLines[0].lineNumber}:</strong> “
                            {skill.evidenceLines[0].text}”
                          </span>
                        ) : (
                          <span>{skill.missingHint}</span>
                        )}
                      </div>
                    )}

                    {skill.resources?.[0] && (
                      <a
                        href={skill.resources[0].url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2.5 inline-flex items-center gap-1 text-xs font-bold text-[#0D9488] hover:underline"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        {skill.resources[0].label}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>

                  <div className="mt-4 flex items-center gap-2 border-t border-[#EFF2EE] pt-3">
                    <button
                      type="button"
                      onClick={() =>
                        onSetSkillStatus(
                          skill.id,
                          isLearned ? 'missing' : 'matched'
                        )
                      }
                      className={`btn-tactile inline-flex flex-1 items-center justify-center gap-1 rounded-xl px-2.5 py-2 text-xs font-bold ${
                        isLearned
                          ? 'bg-[#059669] text-white'
                          : 'bg-[#ECFDF5] text-[#047857] hover:bg-[#059669] hover:text-white'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                      {isLearned ? 'Learned' : 'Mark Learned'}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onSetSkillStatus(
                          skill.id,
                          isPartial ? 'missing' : 'partial'
                        )
                      }
                      className={`btn-tactile inline-flex flex-1 items-center justify-center gap-1 rounded-xl px-2.5 py-2 text-xs font-bold ${
                        isPartial
                          ? 'bg-[#F59E0B] text-white'
                          : 'bg-[#FFFBEB] text-[#B45309] hover:bg-[#F59E0B] hover:text-white'
                      }`}
                    >
                      <Clock className="h-3.5 w-3.5" />
                      Reviewing
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Compact Top Educational Sites Strip with Live Bookmark Stars */}
        <section>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-[#0C261D]">
                Free Learning Platforms
              </h2>
              <p className="mt-1 text-sm text-[#56665C]">
                Star your favorites to build a quick study shelf.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('resources')}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#F25C3B] hover:text-[#DC4828]"
            >
              See all {EDUCATIONAL_PLATFORMS.length} platforms
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {featuredSites.map((site) => {
              const saved = bookmarks.includes(site.id);
              return (
                <div
                  key={site.id}
                  className="editorial-card-interactive flex flex-col justify-between p-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-bold text-[#0D9488]">
                        {site.domain}
                      </span>
                      <button
                        type="button"
                        onClick={() => onToggleBookmark(site.id, site.name)}
                        aria-label={saved ? `Remove ${site.name} bookmark` : `Bookmark ${site.name}`}
                        className={`rounded-lg p-1 transition-colors ${
                          saved
                            ? 'text-[#F59E0B] hover:bg-[#FFFBEB]'
                            : 'text-[#9BA9A0] hover:bg-[#F3F5F2] hover:text-[#F59E0B]'
                        }`}
                      >
                        <Star className={`h-4 w-4 ${saved ? 'fill-[#F59E0B]' : ''}`} />
                      </button>
                    </div>
                    <h3 className="mt-1.5 text-sm font-bold text-[#0C261D]">
                      {site.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#57675D]">
                      {site.description}
                    </p>
                  </div>

                  <a
                    href={site.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#059669] hover:underline"
                  >
                    Open site
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
