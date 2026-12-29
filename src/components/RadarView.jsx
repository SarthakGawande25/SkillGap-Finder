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
  CheckCircle2,
  Clock,
  AlertCircle,
  ArrowRight,
  FileSearch,
  Database,
  RotateCcw,
  Check,
  Filter,
  SlidersHorizontal,
  BookOpen,
  ExternalLink,
  GraduationCap,
} from 'lucide-react';
import { SKILL_CATEGORIES, EDUCATIONAL_PLATFORMS } from '../data/roles';
import heroEduBg from '../assets/hero-edu-bg.jpg';

const PRIORITY_STYLES = {
  Critical: 'bg-[#FBECE9] text-[#A43E2D] border-[#F0CFC8]',
  High: 'bg-[#FBF4E6] text-[#956216] border-[#ECDCB8]',
  Medium: 'bg-[#EAF2EC] text-[#3C6A4A] border-[#CEDFD2]',
};

const STATUS_STYLES = {
  matched: {
    label: 'Matched',
    badge: 'bg-[#EAF2EC] text-[#2F5B3D] border-[#C7DCCD]',
    dot: 'bg-[#4A7C59]',
  },
  partial: {
    label: 'In Progress',
    badge: 'bg-[#FBF4E6] text-[#8F5E15] border-[#EBD8AF]',
    dot: 'bg-[#C48B28]',
  },
  missing: {
    label: 'To Learn',
    badge: 'bg-[#FBECE9] text-[#A43E2D] border-[#F0CFC8]',
    dot: 'bg-[#C05440]',
  },
};

function RadarTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  return (
    <div className="rounded-xl border border-[#DCE5DC] bg-white px-3.5 py-2.5 text-xs shadow-md">
      <p className="font-semibold text-[#1A241D]">{row.category}</p>
      <div className="mt-1.5 space-y-1 tabular-nums">
        <p className="flex items-center justify-between gap-4 text-[#355E42]">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#4A7C59]" />
            Your Level
          </span>
          <span className="font-semibold">{row.current}%</span>
        </p>
        <p className="flex items-center justify-between gap-4 text-[#6B7A6F]">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full border border-[#8BA090] bg-[#EDF2EE]" />
            Role Target
          </span>
          <span className="font-semibold">{row.required}%</span>
        </p>
      </div>
      <p className="mt-1.5 border-t border-[#EDF1ED] pt-1.5 text-[11px] text-[#708075] tabular-nums">
        {row.matched} matched · {row.partial} partial · {row.missing} to learn
      </p>
    </div>
  );
}

function getReadinessSummary(score, hasData) {
  if (!hasData) {
    return {
      label: 'Awaiting Data',
      note: 'Statistical records have been cleared and are ready for your new database or a fresh resume scan.',
    };
  }
  if (score >= 85) {
    return {
      label: 'Strong Match',
      note: 'You strongly align with this learning track. Focus on projects and mock interviews.',
    };
  }
  if (score >= 65) {
    return {
      label: 'Competitive Fit',
      note: 'Solid foundation. Review the remaining critical skills in your roadmap next.',
    };
  }
  if (score >= 40) {
    return {
      label: 'Building Foundations',
      note: 'Core concepts are visible. Follow Phase 1 of your learning roadmap to progress.',
    };
  }
  return {
    label: 'Getting Started',
    note: 'Start with Phase 1 critical skills using the free educational websites below.',
  };
}

export default function RadarView({
  roles,
  activeRole,
  customRole,
  onSelectRole,
  metrics,
  hasData,
  onNavigate,
  onSetSkillStatus,
  onResetOverrides,
}) {
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [statusScope, setStatusScope] = useState('all'); // default 'all' so syllabus skills stay visible cleanly
  const [categoryFilter, setCategoryFilter] = useState('All');

  const readinessInfo = getReadinessSummary(metrics.score, hasData);
  const hasAnyOverride = metrics.items.some((i) => i.isOverridden);

  const filteredSkills = useMemo(() => {
    return metrics.items.filter((skill) => {
      if (statusScope === 'gaps' && skill.status === 'matched') return false;
      if (priorityFilter !== 'All' && skill.weight !== priorityFilter) return false;
      if (categoryFilter !== 'All' && skill.category !== categoryFilter) return false;
      return true;
    });
  }, [metrics.items, priorityFilter, statusScope, categoryFilter]);

  const roleOptions = customRole ? [customRole, ...roles] : roles;
  const featuredPlatforms = EDUCATIONAL_PLATFORMS.slice(0, 6);

  // Radial progress SVG math
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = hasData
    ? circumference - (metrics.score / 100) * circumference
    : circumference;

  return (
    <div className="view-enter mx-auto max-w-7xl space-y-6 px-4 py-7 sm:px-6 lg:px-8">
      {/* Sunlit Educational Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-[#D8E3D9] shadow-xs">
        <img
          src={heroEduBg}
          alt="Quiet sunlit library study desk with open books and eucalyptus plant"
          className="absolute inset-0 h-full w-full object-cover object-right"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(96deg, rgba(248,250,248,0.96) 0%, rgba(248,250,248,0.9) 48%, rgba(234,242,236,0.45) 100%)',
          }}
        />
        <div className="relative flex flex-col justify-between gap-6 px-6 py-8 sm:px-9 sm:py-10 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#C6DACB] bg-white/90 px-3 py-1 text-xs font-medium text-[#315B3E]">
              <GraduationCap className="h-3.5 w-3.5 text-[#4A7C59]" />
              SkillGap Radar · Student Learning Platform
            </div>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[#1A241D] sm:text-[32px]">
              Map Your Skills to Open Learning Paths
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#45564A]">
              Explore structured competency checklists for{' '}
              <span className="font-medium text-[#223B2B]">{activeRole.title}</span>,
              connect your database or scan a resume when ready, and study directly from
              verified free educational websites.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <label htmlFor="dashboard-role-select" className="sr-only">
                Select target role
              </label>
              <select
                id="dashboard-role-select"
                value={activeRole.id}
                onChange={(e) => onSelectRole(e.target.value)}
                className="h-10 rounded-xl border border-[#CEDBCE] bg-white/95 px-3 pr-8 text-[13px] font-medium text-[#1A241D] shadow-xs transition-colors hover:border-[#4A7C59]"
              >
                {roleOptions.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.isCustom ? `Custom: ${r.title}` : r.title}
                  </option>
                ))}
              </select>
            </div>

            <button
              id="dashboard-analyze-cta"
              type="button"
              onClick={() => onNavigate('analyze')}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#4A7C59] px-4 text-[13px] font-medium text-white shadow-xs transition-colors hover:bg-[#3E694B]"
            >
              <FileSearch className="h-4 w-4" />
              {hasData ? 'Update Resume' : 'Scan Resume'}
            </button>

            <button
              id="dashboard-resources-cta"
              type="button"
              onClick={() => onNavigate('resources')}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[#CAD8CC] bg-white/95 px-4 text-[13px] font-medium text-[#2A4231] transition-colors hover:border-[#4A7C59] hover:bg-[#EAF2EC]"
            >
              <BookOpen className="h-4 w-4 text-[#4A7C59]" />
              Browse Platforms
            </button>
          </div>
        </div>
      </section>

      {/* Clean Database-Ready Notice when no records are loaded */}
      {!hasData && (
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#CFE0D4] bg-white/92 p-5 shadow-xs backdrop-blur-sm sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EAF2EC] text-[#4A7C59]">
              <Database className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[#1E3325]">
                Database-ready clean state
              </h2>
              <p className="mt-0.5 text-[13px] text-[#506356]">
                All pre-seeded statistical data has been removed. Scores, counts, and trend
                charts stay empty until you attach your database or analyze a real resume.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('analyze')}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#C6D8CB] bg-[#EAF2EC] px-4 py-2 text-[13px] font-medium text-[#2B5337] transition-colors hover:bg-[#DCE9DF]"
          >
            Open Analyzer
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Top Grid: Readiness Card + Radar Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Readiness Card */}
        <section className="editorial-card flex flex-col justify-between p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#66786B]">
                Readiness Overview
              </span>
              <span className="rounded-full bg-[#EAF2EC] px-2.5 py-1 text-[11px] font-semibold text-[#366043]">
                {readinessInfo.label}
              </span>
            </div>

            <div className="mt-6 flex items-center gap-6">
              <div className="relative flex h-34 w-34 shrink-0 items-center justify-center">
                <svg className="h-full w-full -rotate-90" viewBox="0 0 132 132" aria-hidden="true">
                  <circle
                    cx="66"
                    cy="66"
                    r={radius}
                    fill="none"
                    stroke="#EAF0EA"
                    strokeWidth="10"
                  />
                  <circle
                    cx="66"
                    cy="66"
                    r={radius}
                    fill="none"
                    stroke="#4A7C59"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-500 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold tracking-tight text-[#1A241D] tabular-nums">
                    {hasData ? `${metrics.score}%` : '—'}
                  </span>
                  <span className="text-[11px] font-medium text-[#6B7B70]">
                    {hasData ? 'match' : 'no data'}
                  </span>
                </div>
              </div>

              <div className="min-w-0">
                <h2 className="text-base font-semibold text-[#1A241D]">
                  {activeRole.title}
                </h2>
                <p className="mt-1 text-[13px] leading-relaxed text-[#5B6B60]">
                  {readinessInfo.note}
                </p>
                <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-[#445C4B]">
                  <BookOpen className="h-3.5 w-3.5 text-[#4A7C59]" />
                  {activeRole.skills.length} curriculum topics listed
                </p>
              </div>
            </div>
          </div>

          <div className="mt-7 grid grid-cols-3 gap-3 border-t border-[#EDF1ED] pt-5">
            <div className="rounded-xl bg-[#EAF2EC]/70 px-3 py-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#3B6247]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Matched
              </div>
              <p className="mt-1 text-xl font-semibold text-[#1E3B27] tabular-nums">
                {hasData ? metrics.counts.matched : '—'}
              </p>
            </div>
            <div className="rounded-xl bg-[#FBF4E6]/80 px-3 py-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#8B5D16]">
                <Clock className="h-3.5 w-3.5" />
                Partial
              </div>
              <p className="mt-1 text-xl font-semibold text-[#5C3D0C] tabular-nums">
                {hasData ? metrics.counts.partial : '—'}
              </p>
            </div>
            <div className="rounded-xl bg-[#FBECE9]/80 px-3 py-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#9B3D2C]">
                <AlertCircle className="h-3.5 w-3.5" />
                To Learn
              </div>
              <p className="mt-1 text-xl font-semibold text-[#6E261A] tabular-nums">
                {hasData ? metrics.counts.missing : '—'}
              </p>
            </div>
          </div>
        </section>

        {/* Competency Radar Chart Card */}
        <section className="editorial-card flex flex-col p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-[#1A241D]">
                Competency Radar
              </h2>
              <p className="text-[13px] text-[#66766B]">
                Live category coverage rendered once data is scanned or synced from your database
              </p>
            </div>
            {hasData && (
              <div className="flex items-center gap-4 text-xs font-medium text-[#526257]">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#4A7C59]" />
                  Your Level
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full border border-dashed border-[#7F9485] bg-[#EAF2EC]" />
                  Role Target
                </span>
              </div>
            )}
          </div>

          {!hasData ? (
            <div className="mt-4 flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[#D3DFD4] bg-[#F8FAF8]/80 px-6 py-12 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF2EC] text-[#4A7C59]">
                <Database className="h-6 w-6" />
              </div>
              <h3 className="mt-3 text-sm font-semibold text-[#1A241D]">
                No statistical metrics stored yet
              </h3>
              <p className="mt-1 max-w-md text-[13px] leading-relaxed text-[#5F7064]">
                This radar chart will populate dynamically across Core Languages, Frameworks,
                CS Fundamentals, and System/Workflow once you connect a database or upload a resume.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('analyze')}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#4A7C59] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#3E694B]"
              >
                Scan a Resume
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <div className="mt-2 grid flex-1 grid-cols-1 items-center gap-4 md:grid-cols-12">
              <div className="h-[268px] w-full md:col-span-7">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart
                    cx="50%"
                    cy="52%"
                    outerRadius="72%"
                    data={metrics.radarData}
                  >
                    <PolarGrid stroke="#DFE7DF" />
                    <PolarAngleAxis
                      dataKey="shortCategory"
                      tick={{ fill: '#45564A', fontSize: 12, fontWeight: 500 }}
                    />
                    <PolarRadiusAxis
                      angle={30}
                      domain={[0, 100]}
                      tickCount={5}
                      tick={{ fill: '#87968B', fontSize: 10 }}
                      axisLine={false}
                    />
                    <RechartsRadar
                      name="Role Requirement"
                      dataKey="required"
                      stroke="#8CA091"
                      strokeWidth={1.5}
                      strokeDasharray="4 4"
                      fill="#DCE7DF"
                      fillOpacity={0.28}
                    />
                    <RechartsRadar
                      name="Your Current Level"
                      dataKey="current"
                      stroke="#4A7C59"
                      strokeWidth={2.2}
                      fill="#6B9E78"
                      fillOpacity={0.38}
                      dot={{ r: 3.5, fill: '#4A7C59', stroke: '#FFFFFF', strokeWidth: 1.5 }}
                      activeDot={{ r: 5, fill: '#366043', stroke: '#FFFFFF', strokeWidth: 2 }}
                    />
                    <Tooltip content={<RadarTooltip />} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-3.5 md:col-span-5">
                {metrics.radarData.map((row) => (
                  <div key={row.category} className="space-y-1.5">
                    <div className="flex items-center justify-between text-[13px]">
                      <span className="font-medium text-[#2A392F]">{row.category}</span>
                      <span className="font-semibold text-[#3C694A] tabular-nums">
                        {row.hasSkills ? `${row.current}%` : '—'}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#EDF2ED]">
                      <div
                        className="h-full rounded-full bg-[#4A7C59] transition-all duration-500 ease-out"
                        style={{ width: `${row.current}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-[#738378] tabular-nums">
                      {row.hasSkills
                        ? `${row.matched}/${row.totalSkills} matched${row.partial > 0 ? ` · ${row.partial} partial` : ''}`
                        : 'Not required for this role'}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Role Curriculum & Skill Checklist */}
      <section className="editorial-card p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-[#EDF1ED] pb-5 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-base font-semibold text-[#1A241D]">
                {statusScope === 'gaps' ? 'Skills To Learn' : 'Role Skill Curriculum'}
              </h2>
              <span className="rounded-full bg-[#F2F6F2] px-2.5 py-0.5 text-xs font-medium text-[#536458] tabular-nums">
                {filteredSkills.length} listed
              </span>
              {hasAnyOverride && (
                <button
                  type="button"
                  onClick={onResetOverrides}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-[#6B7B70] transition-colors hover:bg-[#F2F6F2] hover:text-[#1A241D]"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset toggles
                </button>
              )}
            </div>
            <p className="mt-1 text-[13px] text-[#66766B]">
              Core competencies for {activeRole.title}. Mark topics as Learned or In Progress to track your study checklist.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-[#F2F6F2] p-0.5">
              {[
                { id: 'all', label: `All (${metrics.totalSkills})` },
                { id: 'gaps', label: 'Unfinished Only' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setStatusScope(opt.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                    statusScope === opt.id
                      ? 'bg-white text-[#1A241D] shadow-xs'
                      : 'text-[#5A6A5F] hover:text-[#1A241D]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 rounded-xl border border-[#E2E8E2] bg-white px-1 py-0.5">
              <Filter className="ml-1.5 h-3.5 w-3.5 text-[#7A8B7F]" />
              {['All', 'Critical', 'High', 'Medium'].map((level) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => setPriorityFilter(level)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                    priorityFilter === level
                      ? 'bg-[#EAF2EC] text-[#2E573B]'
                      : 'text-[#607065] hover:bg-[#F6F8F6]'
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>

            <div className="relative flex items-center">
              <SlidersHorizontal className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[#7A8B7F]" />
              <label htmlFor="category-filter" className="sr-only">
                Filter by category
              </label>
              <select
                id="category-filter"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="h-8.5 rounded-xl border border-[#E2E8E2] bg-white pl-8 pr-3 text-xs font-medium text-[#3A4A3F] hover:border-[#C8D4C9]"
              >
                <option value="All">All Categories</option>
                {SKILL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {filteredSkills.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl bg-[#F8FAF8] px-6 py-12 text-center">
            <CheckCircle2 className="h-9 w-9 text-[#4A7C59]" />
            <h3 className="mt-3 text-sm font-semibold text-[#1A241D]">
              No skills match the current filter
            </h3>
            <button
              type="button"
              onClick={() => {
                setPriorityFilter('All');
                setCategoryFilter('All');
                setStatusScope('all');
              }}
              className="mt-4 rounded-xl border border-[#D4DFD5] bg-white px-3.5 py-1.5 text-xs font-medium text-[#2E4836] hover:bg-[#EAF2EC]/50"
            >
              Show All Skills
            </button>
          </div>
        ) : (
          <div className="mt-5 grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
            {filteredSkills.map((skill) => {
              const statusMeta = STATUS_STYLES[skill.status];
              return (
                <article
                  key={skill.id}
                  className="editorial-card-interactive flex flex-col justify-between p-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span
                        className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                          PRIORITY_STYLES[skill.weight]
                        }`}
                      >
                        {skill.weight}
                      </span>
                      {hasData && (
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium ${statusMeta.badge}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dot}`} />
                          {statusMeta.label}
                        </span>
                      )}
                    </div>

                    <h3 className="mt-2.5 text-[14.5px] font-semibold text-[#1A241D]">
                      {skill.name}
                    </h3>
                    <p className="mt-0.5 text-[12px] text-[#708075]">{skill.category}</p>
                    <p className="mt-2 text-[12.5px] leading-relaxed text-[#526257]">
                      {skill.description}
                    </p>
                    {skill.resources?.[0] && (
                      <a
                        href={skill.resources[0].url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2.5 inline-flex items-center gap-1 text-xs font-medium text-[#3C6A4A] hover:underline"
                      >
                        <BookOpen className="h-3.5 w-3.5" />
                        {skill.resources[0].label}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>

                  <div className="mt-4 flex items-center gap-1.5 border-t border-[#F0F4F0] pt-3">
                    <button
                      type="button"
                      onClick={() =>
                        onSetSkillStatus(
                          skill.id,
                          skill.status === 'matched' ? 'missing' : 'matched'
                        )
                      }
                      className={`inline-flex flex-1 items-center justify-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        skill.status === 'matched' && hasData
                          ? 'bg-[#4A7C59] text-white hover:bg-[#3E694B]'
                          : 'border border-[#DCE5DC] bg-[#F8FAF8] text-[#2F4B38] hover:border-[#4A7C59] hover:bg-[#EAF2EC]'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                      {skill.status === 'matched' && hasData ? 'Learned' : 'Mark Learned'}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onSetSkillStatus(
                          skill.id,
                          skill.status === 'partial' ? 'missing' : 'partial'
                        )
                      }
                      className={`inline-flex flex-1 items-center justify-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        skill.status === 'partial' && hasData
                          ? 'bg-[#C48B28] text-white hover:bg-[#AD7920]'
                          : 'border border-[#DCE5DC] bg-[#F8FAF8] text-[#6B501D] hover:border-[#C48B28] hover:bg-[#FBF4E6]'
                      }`}
                    >
                      <Clock className="h-3.5 w-3.5" />
                      In Progress
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* Featured Real Educational Websites Strip */}
      <section className="editorial-card p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-[#1A241D]">
              Recommended Educational Websites
            </h2>
            <p className="text-[13px] text-[#66766B]">
              Learn directly from open universities, nonprofit curricula, and official documentation
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('resources')}
            className="inline-flex items-center gap-1.5 self-start rounded-xl border border-[#CEDBCE] bg-[#F4F8F5] px-3.5 py-2 text-xs font-semibold text-[#2E573B] transition-colors hover:border-[#4A7C59] hover:bg-[#EAF2EC] sm:self-auto"
          >
            View All {EDUCATIONAL_PLATFORMS.length} Platforms
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {featuredPlatforms.map((site) => (
            <a
              key={site.id}
              href={site.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex flex-col justify-between rounded-xl border border-[#E2E8E2] bg-[#FBFDFB] p-4 transition-all hover:border-[#4A7C59] hover:bg-[#EAF2EC]/55"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#1A241D] group-hover:text-[#2B5337]">
                    {site.name}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-[#6F8E78]" />
                </div>
                <p className="mt-0.5 text-[11px] font-medium text-[#4A7C59]">
                  {site.domain} · {site.access}
                </p>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#58695E]">
                  {site.description}
                </p>
              </div>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
