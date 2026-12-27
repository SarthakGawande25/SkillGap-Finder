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
  Sparkles,
  RotateCcw,
  Check,
  Filter,
  SlidersHorizontal,
  BookOpen,
} from 'lucide-react';
import { SKILL_CATEGORIES } from '../data/roles';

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
    label: 'Missing',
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
        {row.matched} matched · {row.partial} partial · {row.missing} missing
      </p>
    </div>
  );
}

function getReadinessSummary(score) {
  if (score >= 85) {
    return {
      label: 'Interview Ready',
      note: 'You strongly match this role. Focus on projects and mock interviews.',
    };
  }
  if (score >= 65) {
    return {
      label: 'Competitive Fit',
      note: 'Solid foundation. Closing 2–3 critical gaps will put you near the top.',
    };
  }
  if (score >= 40) {
    return {
      label: 'Building Momentum',
      note: 'Core fundamentals are visible. Follow Phase 1 of your roadmap next.',
    };
  }
  return {
    label: 'Early Exploration',
    note: 'Great starting point—tackle the critical skills first for fast gains.',
  };
}

export default function RadarView({
  roles,
  activeRole,
  customRole,
  onSelectRole,
  metrics,
  hasResume,
  onNavigate,
  onSetSkillStatus,
  onResetOverrides,
  onLoadSample,
}) {
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [statusScope, setStatusScope] = useState('gaps'); // 'gaps' | 'all'
  const [categoryFilter, setCategoryFilter] = useState('All');

  const readinessInfo = getReadinessSummary(metrics.score);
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

  // Radial progress SVG math
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (metrics.score / 100) * circumference;

  return (
    <div className="view-enter mx-auto max-w-7xl space-y-6 px-4 py-7 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#1A241D] sm:text-[28px]">
            SkillGap Dashboard
          </h1>
          <p className="mt-1 text-sm text-[#58695E]">
            Live readiness analysis for{' '}
            <span className="font-medium text-[#2E4836]">{activeRole.title}</span>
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
              className="h-9.5 rounded-xl border border-[#D8E1D8] bg-white px-3 pr-8 text-[13px] font-medium text-[#1A241D] shadow-xs transition-colors hover:border-[#BFCDBE]"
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
            className="inline-flex h-9.5 items-center gap-1.5 rounded-xl border border-[#D8E1D8] bg-white px-3.5 text-[13px] font-medium text-[#2D4033] transition-colors hover:border-[#BFCDBE] hover:bg-[#F3F7F4]"
          >
            <FileSearch className="h-4 w-4 text-[#4A7C59]" />
            {hasResume ? 'Update Resume' : 'Upload Resume'}
          </button>

          <button
            id="dashboard-roadmap-cta"
            type="button"
            onClick={() => onNavigate('roadmap')}
            className="inline-flex h-9.5 items-center gap-1.5 rounded-xl bg-[#4A7C59] px-4 text-[13px] font-medium text-white shadow-xs transition-colors hover:bg-[#3E694B]"
          >
            View Roadmap
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Empty resume onboarding banner */}
      {!hasResume && (
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#CFE0D4] bg-[#EAF2EC]/70 p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#4A7C59] shadow-xs">
              <Sparkles className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-[#1E3325]">
                No resume scanned yet
              </h2>
              <p className="mt-0.5 text-[13px] text-[#4B6152]">
                Upload a PDF or paste your resume to compute real skill gaps, or load the
                sample student resume to explore immediately.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              id="dashboard-load-sample"
              type="button"
              onClick={onLoadSample}
              className="rounded-xl bg-[#4A7C59] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[#3E694B]"
            >
              Load Sample Resume
            </button>
            <button
              type="button"
              onClick={() => onNavigate('analyze')}
              className="rounded-xl border border-[#C6D8CB] bg-white px-3.5 py-2 text-[13px] font-medium text-[#2F4B38] transition-colors hover:bg-[#F5F9F6]"
            >
              Upload PDF
            </button>
          </div>
        </div>
      )}

      {/* Top Grid: Hero Score + Radar Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Match Score Hero Card */}
        <section className="editorial-card flex flex-col justify-between p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#66786B]">
                Overall Readiness
              </span>
              <span className="rounded-full bg-[#EAF2EC] px-2.5 py-1 text-[11px] font-semibold text-[#366043]">
                {readinessInfo.label}
              </span>
            </div>

            <div className="mt-6 flex items-center gap-6">
              {/* Progress Ring */}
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
                    {metrics.score}%
                  </span>
                  <span className="text-[11px] font-medium text-[#6B7B70]">match</span>
                </div>
              </div>

              <div className="min-w-0">
                <h2 className="text-base font-semibold text-[#1A241D]">
                  {activeRole.title}
                </h2>
                <p className="mt-1 text-[13px] leading-relaxed text-[#5B6B60]">
                  {readinessInfo.note}
                </p>
                <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-[#445C4B] tabular-nums">
                  <BookOpen className="h-3.5 w-3.5 text-[#4A7C59]" />
                  {metrics.remainingHours > 0
                    ? `~${metrics.remainingHours} hrs to reach 100%`
                    : 'All required skills covered'}
                </p>
              </div>
            </div>
          </div>

          {/* 3-stat strip */}
          <div className="mt-7 grid grid-cols-3 gap-3 border-t border-[#EDF1ED] pt-5">
            <div className="rounded-xl bg-[#EAF2EC]/70 px-3 py-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#3B6247]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Matched
              </div>
              <p className="mt-1 text-xl font-semibold text-[#1E3B27] tabular-nums">
                {metrics.counts.matched}
              </p>
            </div>
            <div className="rounded-xl bg-[#FBF4E6]/80 px-3 py-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#8B5D16]">
                <Clock className="h-3.5 w-3.5" />
                Partial
              </div>
              <p className="mt-1 text-xl font-semibold text-[#5C3D0C] tabular-nums">
                {metrics.counts.partial}
              </p>
            </div>
            <div className="rounded-xl bg-[#FBECE9]/80 px-3 py-2.5">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#9B3D2C]">
                <AlertCircle className="h-3.5 w-3.5" />
                Missing
              </div>
              <p className="mt-1 text-xl font-semibold text-[#6E261A] tabular-nums">
                {metrics.counts.missing}
              </p>
            </div>
          </div>
        </section>

        {/* Interactive Radar Chart Card */}
        <section className="editorial-card flex flex-col p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-[#1A241D]">
                Competency Radar
              </h2>
              <p className="text-[13px] text-[#66766B]">
                Your current weighted coverage vs. role requirement by category
              </p>
            </div>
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
          </div>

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

            {/* Category breakdown bars */}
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
                      : 'Not required for this JD'}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Missing Skills Breakdown */}
      <section className="editorial-card p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-[#EDF1ED] pb-5 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="text-base font-semibold text-[#1A241D]">
                {statusScope === 'gaps' ? 'Missing & Partial Skills' : 'All Role Skills'}
              </h2>
              <span className="rounded-full bg-[#F2F6F2] px-2.5 py-0.5 text-xs font-medium text-[#536458] tabular-nums">
                {filteredSkills.length} shown
              </span>
              {hasAnyOverride && (
                <button
                  type="button"
                  onClick={onResetOverrides}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-[#6B7B70] transition-colors hover:bg-[#F2F6F2] hover:text-[#1A241D]"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset manual toggles
                </button>
              )}
            </div>
            <p className="mt-1 text-[13px] text-[#66766B]">
              Toggle skills as Learned or In Progress to recalculate your readiness score and radar live.
            </p>
          </div>

          {/* Filter controls */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-[#F2F6F2] p-0.5">
              {[
                { id: 'gaps', label: 'Gaps Only' },
                { id: 'all', label: `All (${metrics.totalSkills})` },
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

        {/* Skill cards grid */}
        {filteredSkills.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl bg-[#F8FAF8] px-6 py-12 text-center">
            <CheckCircle2 className="h-9 w-9 text-[#4A7C59]" />
            <h3 className="mt-3 text-sm font-semibold text-[#1A241D]">
              {statusScope === 'gaps' && priorityFilter === 'All' && categoryFilter === 'All'
                ? 'Every skill for this role is marked covered!'
                : 'No skills match the selected filters'}
            </h3>
            <p className="mt-1 max-w-sm text-[13px] text-[#66766B]">
              {statusScope === 'gaps'
                ? 'Switch to "All" to review matched skills or pick another priority filter.'
                : 'Try resetting your category or priority filter.'}
            </p>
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
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium ${statusMeta.badge}`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dot}`} />
                        {statusMeta.label}
                      </span>
                    </div>

                    <h3 className="mt-2.5 text-[14.5px] font-semibold text-[#1A241D]">
                      {skill.name}
                    </h3>
                    <p className="mt-0.5 text-[12px] text-[#708075]">
                      {skill.category} · <span className="tabular-nums">~{skill.hours}h</span>
                    </p>
                    <p className="mt-2 text-[12.5px] leading-relaxed text-[#526257]">
                      {skill.description}
                    </p>
                    <p className="mt-2 text-[11.5px] font-medium text-[#6C7C71]">
                      {skill.isOverridden ? 'Manually updated · ' : ''}
                      {skill.evidence}
                    </p>
                  </div>

                  {/* Quick-toggle actions */}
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
                        skill.status === 'matched'
                          ? 'bg-[#4A7C59] text-white hover:bg-[#3E694B]'
                          : 'border border-[#DCE5DC] bg-[#F8FAF8] text-[#2F4B38] hover:border-[#4A7C59] hover:bg-[#EAF2EC]'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                      {skill.status === 'matched' ? 'Learned' : 'Mark as Learned'}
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
                        skill.status === 'partial'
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
    </div>
  );
}
