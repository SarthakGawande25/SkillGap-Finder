import { useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  Download,
  Printer,
  Trash2,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  History,
  CheckCircle2,
  TrendingUp,
  Target,
  Activity,
  Database,
} from 'lucide-react';
import { generateMarkdownReport } from '../utils/analyzer';

function formatShortDate(iso) {
  try {
    return new Date(iso).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return '';
  }
}

function formatDateTime(iso) {
  try {
    return new Date(iso).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function TrendTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const pt = payload[0].payload;
  return (
    <div className="rounded-xl border border-[#DCE5DC] bg-white px-3.5 py-2.5 text-xs shadow-md">
      <p className="font-semibold text-[#1A241D]">{pt.label}</p>
      <p className="mt-0.5 text-[11px] text-[#708075]">{pt.timeLabel}</p>
      <p className="mt-1.5 font-semibold text-[#355E42] tabular-nums">
        Readiness: {pt.score}%
      </p>
      {pt.roleTitle && (
        <p className="mt-0.5 text-[11px] text-[#5D6E62]">{pt.roleTitle}</p>
      )}
    </div>
  );
}

export default function ProgressView({
  activeRole,
  metrics,
  hasData,
  roadmapPhases,
  notes,
  history,
  activityLog,
  onDeleteSnapshot,
  onActivateRoleFromHistory,
  onClearHistory,
}) {
  const trendData = useMemo(() => {
    const events = [
      ...history.map((snap) => ({
        id: snap.id,
        timestamp: snap.timestamp,
        score: snap.score,
        label: `Scan · ${snap.source || 'Analysis'}`,
        roleTitle: snap.roleTitle,
        dateShort: formatShortDate(snap.timestamp),
        timeLabel: formatDateTime(snap.timestamp),
      })),
      ...activityLog
        .filter((ev) => typeof ev.newScore === 'number')
        .map((ev) => ({
          id: ev.id,
          timestamp: ev.timestamp,
          score: ev.newScore,
          label: ev.message,
          roleTitle: ev.roleTitle,
          dateShort: formatShortDate(ev.timestamp),
          timeLabel: formatDateTime(ev.timestamp),
        })),
    ].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

    return events.map((ev, index) => ({
      ...ev,
      axisLabel: `${ev.dateShort} #${index + 1}`,
    }));
  }, [history, activityLog]);

  const sortedHistoryDesc = useMemo(
    () => [...history].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)),
    [history]
  );

  const historyWithDeltas = useMemo(() => {
    const asc = [...history].sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
    const deltaMap = {};
    asc.forEach((snap, idx) => {
      deltaMap[snap.id] = idx === 0 ? null : snap.score - asc[idx - 1].score;
    });
    return sortedHistoryDesc.map((snap) => ({
      ...snap,
      delta: deltaMap[snap.id],
    }));
  }, [history, sortedHistoryDesc]);

  const totalImprovement = useMemo(() => {
    if (trendData.length < 2) return null;
    return trendData[trendData.length - 1].score - trendData[0].score;
  }, [trendData]);

  const skillsCompletedCount = useMemo(
    () => activityLog.filter((a) => a.type === 'matched').length,
    [activityLog]
  );

  const handleDownloadMarkdown = () => {
    const md = generateMarkdownReport({
      role: activeRole,
      metrics,
      roadmapPhases,
      notes,
      hasResume: hasData,
    });
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const slug = (activeRole.shortTitle || activeRole.title)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const link = document.createElement('a');
    link.href = url;
    link.download = `skillgap-report-${slug || 'summary'}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="view-enter mx-auto max-w-7xl space-y-6 px-4 py-7 sm:px-6 lg:px-8">
      {/* Print-only executive header */}
      <div className="print-only mb-4 border-b border-[#D0D8D0] pb-4">
        <h1 className="text-2xl font-bold text-[#1A241D]">
          SkillGap Radar Report — {activeRole.title}
        </h1>
        <p className="mt-1 text-sm text-[#4E5E53]">
          {hasData
            ? `Readiness: ${metrics.score}% · ${metrics.counts.matched} Matched · ${metrics.counts.partial} Partial · ${metrics.counts.missing} To Learn`
            : 'No statistical records stored yet — awaiting database connection.'}
        </p>
      </div>

      {/* Screen Header */}
      <div className="no-print flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#1A241D] sm:text-[28px]">
            Progress &amp; History
          </h1>
          <p className="mt-1 text-sm text-[#58695E]">
            Empty database-ready tracking view. New scans and study milestones will appear here automatically.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            id="progress-print-btn"
            type="button"
            onClick={handlePrint}
            className="inline-flex h-9.5 items-center gap-1.5 rounded-xl border border-[#D8E1D8] bg-white px-3.5 text-[13px] font-medium text-[#2D4033] transition-colors hover:border-[#BFCDBE] hover:bg-[#F3F7F4]"
          >
            <Printer className="h-4 w-4 text-[#4A7C59]" />
            Print View
          </button>
          <button
            id="progress-export-md"
            type="button"
            onClick={handleDownloadMarkdown}
            className="inline-flex h-9.5 items-center gap-1.5 rounded-xl bg-[#4A7C59] px-4 text-[13px] font-medium text-white shadow-xs transition-colors hover:bg-[#3E694B]"
          >
            <Download className="h-4 w-4" />
            Export Markdown (.md)
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="editorial-card p-5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#647569]">
            <Target className="h-4 w-4 text-[#4A7C59]" />
            Current Readiness
          </div>
          <p className="mt-2 text-2xl font-bold text-[#1A241D] tabular-nums">
            {hasData ? `${metrics.score}%` : '—'}
          </p>
          <p className="mt-0.5 truncate text-[12px] text-[#708075]">
            {hasData ? activeRole.shortTitle || activeRole.title : 'No records yet'}
          </p>
        </div>

        <div className="editorial-card p-5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#647569]">
            <TrendingUp className="h-4 w-4 text-[#4A7C59]" />
            Net Change
          </div>
          <p
            className={`mt-2 text-2xl font-bold tabular-nums ${
              totalImprovement === null
                ? 'text-[#1A241D]'
                : totalImprovement > 0
                  ? 'text-[#356343]'
                  : totalImprovement < 0
                    ? 'text-[#A43E2D]'
                    : 'text-[#1A241D]'
            }`}
          >
            {totalImprovement === null
              ? '—'
              : totalImprovement > 0
                ? `+${totalImprovement}%`
                : `${totalImprovement}%`}
          </p>
          <p className="mt-0.5 text-[12px] text-[#708075]">
            {trendData.length === 0
              ? 'Awaiting snapshots'
              : `Across ${trendData.length} tracked points`}
          </p>
        </div>

        <div className="editorial-card p-5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#647569]">
            <History className="h-4 w-4 text-[#4A7C59]" />
            Saved Scans
          </div>
          <p className="mt-2 text-2xl font-bold text-[#1A241D] tabular-nums">
            {history.length}
          </p>
          <p className="mt-0.5 text-[12px] text-[#708075]">Ready for database sync</p>
        </div>

        <div className="editorial-card p-5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#647569]">
            <CheckCircle2 className="h-4 w-4 text-[#4A7C59]" />
            Skills Marked Learned
          </div>
          <p className="mt-2 text-2xl font-bold text-[#1A241D] tabular-nums">
            {skillsCompletedCount}
          </p>
          <p className="mt-0.5 text-[12px] text-[#708075]">
            {activityLog.length} total updates
          </p>
        </div>
      </div>

      {/* Trend Chart */}
      <section className="editorial-card p-6">
        <div>
          <h2 className="text-base font-semibold text-[#1A241D]">
            Readiness Trend Over Time
          </h2>
          <p className="text-[13px] text-[#66766B]">
            Populates automatically from your connected database records or saved scans
          </p>
        </div>

        {trendData.length === 0 ? (
          <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-[#D3DFD4] bg-[#F8FAF8]/85 px-6 py-12 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EAF2EC] text-[#4A7C59]">
              <Database className="h-5 w-5" />
            </div>
            <h3 className="mt-3 text-sm font-semibold text-[#1A241D]">
              No trend data available yet
            </h3>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-[#627367]">
              All sample statistical data has been cleared. Connect your new database in{' '}
              <code className="rounded bg-white px-1.5 py-0.5 text-[11px] text-[#355E42]">
                src/utils/storageAdapter.js
              </code>{' '}
              or save a resume scan to begin plotting progress.
            </p>
          </div>
        ) : (
          <div className="mt-4 h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="sageTrendFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6B9E78" stopOpacity={0.34} />
                    <stop offset="95%" stopColor="#6B9E78" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EEE8" vertical={false} />
                <XAxis
                  dataKey="dateShort"
                  tick={{ fill: '#647569', fontSize: 12 }}
                  axisLine={{ stroke: '#E2E8E2' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tickFormatter={(v) => `${v}%`}
                  tick={{ fill: '#647569', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<TrendTooltip />} />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="#4A7C59"
                  strokeWidth={2.4}
                  fillOpacity={1}
                  fill="url(#sageTrendFill)"
                  dot={{ r: 4, fill: '#4A7C59', stroke: '#FFFFFF', strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: '#355E42', stroke: '#FFFFFF', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* Bottom grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="editorial-card overflow-hidden p-6 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
            <div>
              <h2 className="text-base font-semibold text-[#1A241D]">Scan History</h2>
              <p className="text-[13px] text-[#66766B]">
                Saved analysis snapshots stored through your persistence adapter
              </p>
            </div>
            {history.length > 0 && (
              <button
                type="button"
                onClick={onClearHistory}
                className="no-print text-xs font-medium text-[#7B8B80] hover:text-[#A43E2D]"
              >
                Clear history
              </button>
            )}
          </div>

          {historyWithDeltas.length === 0 ? (
            <div className="rounded-xl bg-[#F8FAF8] px-6 py-10 text-center text-xs text-[#66766B]">
              No scan records stored yet. Run an analysis or connect your database to populate this table.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] border-collapse text-left text-[13px]">
                <thead>
                  <tr className="border-y border-[#EDF1ED] bg-[#F8FAF8] text-[11.5px] font-semibold uppercase tracking-wide text-[#69796E]">
                    <th className="py-2.5 pl-3 pr-2">Date</th>
                    <th className="px-2 py-2.5">Target Track</th>
                    <th className="px-2 py-2.5">Source</th>
                    <th className="px-2 py-2.5 text-right">Score</th>
                    <th className="px-2 py-2.5 text-right">Delta</th>
                    <th className="px-2 py-2.5 text-right">Breakdown</th>
                    <th className="no-print py-2.5 pl-2 pr-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F4F1]">
                  {historyWithDeltas.map((snap) => (
                    <tr key={snap.id} className="transition-colors hover:bg-[#FAFDFB]">
                      <td className="whitespace-nowrap py-3 pl-3 pr-2 text-xs text-[#607065] tabular-nums">
                        {formatDateTime(snap.timestamp)}
                      </td>
                      <td className="px-2 py-3 font-medium text-[#1A241D]">
                        {snap.roleTitle}
                      </td>
                      <td className="px-2 py-3">
                        <span className="rounded-full bg-[#F2F6F2] px-2 py-0.5 text-[11px] font-medium text-[#526557]">
                          {snap.source || 'Paste'}
                        </span>
                      </td>
                      <td className="px-2 py-3 text-right font-semibold text-[#2E573B] tabular-nums">
                        {snap.score}%
                      </td>
                      <td className="px-2 py-3 text-right tabular-nums">
                        {snap.delta === null ? (
                          <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#79897E]">
                            <Minus className="h-3 w-3" />
                            Baseline
                          </span>
                        ) : snap.delta > 0 ? (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-[#EAF2EC] px-2 py-0.5 text-[11px] font-semibold text-[#2E623E]">
                            <ArrowUpRight className="h-3 w-3" />+{snap.delta}%
                          </span>
                        ) : snap.delta < 0 ? (
                          <span className="inline-flex items-center gap-0.5 rounded-full bg-[#FBECE9] px-2 py-0.5 text-[11px] font-semibold text-[#A43E2D]">
                            <ArrowDownRight className="h-3 w-3" />
                            {snap.delta}%
                          </span>
                        ) : (
                          <span className="text-[11px] font-medium text-[#79897E]">0%</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-2 py-3 text-right text-xs text-[#647569] tabular-nums">
                        <span className="text-[#356343]">{snap.counts?.matched ?? 0}M</span> ·{' '}
                        <span className="text-[#956216]">{snap.counts?.partial ?? 0}P</span> ·{' '}
                        <span className="text-[#A43E2D]">{snap.counts?.missing ?? 0}G</span>
                      </td>
                      <td className="no-print whitespace-nowrap py-3 pl-2 pr-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onActivateRoleFromHistory(snap)}
                            className="rounded-lg border border-[#DCE5DC] bg-white px-2.5 py-1 text-[11px] font-medium text-[#2E573B] hover:border-[#4A7C59] hover:bg-[#EAF2EC]"
                          >
                            Load Track
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteSnapshot(snap.id)}
                            aria-label={`Delete scan for ${snap.roleTitle}`}
                            className="rounded-lg p-1.5 text-[#86968B] hover:bg-[#FBECE9] hover:text-[#A43E2D]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="editorial-card p-6 lg:col-span-4">
          <div className="flex items-center gap-2 pb-4">
            <Activity className="h-4 w-4 text-[#4A7C59]" />
            <h2 className="text-base font-semibold text-[#1A241D]">
              Recent Activity
            </h2>
          </div>

          {activityLog.length === 0 ? (
            <p className="rounded-xl bg-[#F8FAF8] p-4 text-center text-xs leading-relaxed text-[#6B7B70]">
              No activity recorded yet. Milestones appear when you check off skills or sync
              records from your database.
            </p>
          ) : (
            <ul className="max-h-[340px] space-y-3 overflow-y-auto pr-1">
              {[...activityLog]
                .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
                .slice(0, 20)
                .map((ev) => (
                  <li
                    key={ev.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-[#EEF2EE] bg-[#FAFDFB] px-3 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-medium text-[#1F2D23]">
                        {ev.message}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#708075]">
                        {formatDateTime(ev.timestamp)}
                      </p>
                    </div>
                    {typeof ev.newScore === 'number' && (
                      <span className="shrink-0 rounded-full bg-[#EAF2EC] px-2 py-0.5 text-[11px] font-semibold text-[#2E573B] tabular-nums">
                        {ev.newScore}%
                      </span>
                    )}
                  </li>
                ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
