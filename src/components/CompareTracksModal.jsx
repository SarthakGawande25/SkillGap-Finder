import { useMemo, useState } from 'react';
import { X, GitCompare, ArrowRight, Check } from 'lucide-react';

export default function CompareTracksModal({
  open,
  onClose,
  roles,
  initialLeftId,
  onSelectTrack,
}) {
  const [leftId, setLeftId] = useState(initialLeftId || roles[0]?.id);
  const [rightId, setRightId] = useState(
    roles.find((r) => r.id !== (initialLeftId || roles[0]?.id))?.id || roles[1]?.id
  );

  const leftRole = roles.find((r) => r.id === leftId) || roles[0];
  const rightRole = roles.find((r) => r.id === rightId) || roles[1];

  const comparison = useMemo(() => {
    const leftMap = new Map(leftRole.skills.map((s) => [s.id, s]));
    const rightMap = new Map(rightRole.skills.map((s) => [s.id, s]));

    const shared = [];
    const onlyLeft = [];
    const onlyRight = [];

    for (const [id, skill] of leftMap.entries()) {
      if (rightMap.has(id)) {
        shared.push({
          ...skill,
          rightWeight: rightMap.get(id).weight,
        });
      } else {
        onlyLeft.push(skill);
      }
    }
    for (const [id, skill] of rightMap.entries()) {
      if (!leftMap.has(id)) {
        onlyRight.push(skill);
      }
    }

    const totalUnique = shared.length + onlyLeft.length + onlyRight.length;
    const overlapPct = totalUnique > 0 ? Math.round((shared.length / totalUnique) * 100) : 0;

    return { shared, onlyLeft, onlyRight, overlapPct };
  }, [leftRole, rightRole]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Compare two career tracks"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C261D]/65 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-[#FAFAF7] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E5E8E3] bg-white px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0D9488] text-white">
              <GitCompare className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0C261D]">
                Compare Two Tracks
              </h2>
              <p className="text-xs text-[#5B6B60]">
                Spot shared core skills and what makes each role distinct.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close track comparison"
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#5B6B60] hover:bg-[#F0F2EE] hover:text-[#0C261D]"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Selectors + Overlap Strip */}
        <div className="grid grid-cols-1 items-center gap-3 border-b border-[#E5E8E3] bg-white px-6 py-4 sm:grid-cols-12">
          <div className="sm:col-span-5">
            <label htmlFor="compare-left" className="sr-only">
              First track
            </label>
            <select
              id="compare-left"
              value={leftId}
              onChange={(e) => setLeftId(e.target.value)}
              className="h-10 w-full rounded-xl border-2 border-[#FBC9BE] bg-[#FFF0EC] px-3 text-sm font-bold text-[#B9381C] focus:border-[#F25C3B]"
            >
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title}
                </option>
              ))}
            </select>
          </div>

          <div className="text-center sm:col-span-2">
            <span className="inline-flex flex-col items-center rounded-2xl bg-[#ECFDF5] px-3 py-1.5 text-[#047857]">
              <span className="text-lg font-extrabold leading-none tabular-nums">
                {comparison.overlapPct}%
              </span>
              <span className="mt-0.5 text-[10px] font-bold uppercase tracking-wide">
                Overlap
              </span>
            </span>
          </div>

          <div className="sm:col-span-5">
            <label htmlFor="compare-right" className="sr-only">
              Second track
            </label>
            <select
              id="compare-right"
              value={rightId}
              onChange={(e) => setRightId(e.target.value)}
              className="h-10 w-full rounded-xl border-2 border-[#FDE68A] bg-[#FFFBEB] px-3 text-sm font-bold text-[#B45309] focus:border-[#F59E0B]"
            >
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 3-Column Visual Comparison */}
        <div className="grid flex-1 grid-cols-1 gap-4 overflow-y-auto p-6 md:grid-cols-3">
          {/* Only Left */}
          <div className="rounded-2xl border-2 border-[#FBC9BE] bg-white p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#C93B1D]">
                Only {leftRole.shortTitle || leftRole.title}
              </h3>
              <span className="rounded-full bg-[#FFF0EC] px-2 py-0.5 text-[11px] font-bold text-[#C93B1D] tabular-nums">
                {comparison.onlyLeft.length}
              </span>
            </div>
            <ul className="mt-3 space-y-2">
              {comparison.onlyLeft.length === 0 ? (
                <li className="text-xs text-[#6E7F74]">No unique skills.</li>
              ) : (
                comparison.onlyLeft.map((s) => (
                  <li
                    key={s.id}
                    className="rounded-xl bg-[#FFF7F5] px-3 py-2 text-xs font-semibold text-[#6F2A1A]"
                  >
                    {s.name}
                  </li>
                ))
              )}
            </ul>
            <button
              type="button"
              onClick={() => {
                onSelectTrack(leftRole.id);
                onClose();
              }}
              className="btn-tactile mt-4 inline-flex w-full items-center justify-center gap-1 rounded-xl bg-[#F25C3B] px-3 py-2 text-xs font-bold text-white hover:bg-[#DC4828]"
            >
              Switch to {leftRole.shortTitle}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Shared Core */}
          <div className="rounded-2xl border-2 border-[#6EE7B7] bg-[#F7FEF9] p-4">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-1 text-xs font-extrabold uppercase tracking-wider text-[#047857]">
                <Check className="h-3.5 w-3.5" />
                Shared Core
              </h3>
              <span className="rounded-full bg-[#D1FAE5] px-2 py-0.5 text-[11px] font-bold text-[#047857] tabular-nums">
                {comparison.shared.length}
              </span>
            </div>
            <ul className="mt-3 space-y-2">
              {comparison.shared.length === 0 ? (
                <li className="text-xs text-[#546B5C]">No overlapping skills.</li>
              ) : (
                comparison.shared.map((s) => (
                  <li
                    key={s.id}
                    className="rounded-xl border border-[#A7F3D0] bg-white px-3 py-2 text-xs font-bold text-[#065F46]"
                  >
                    {s.name}
                  </li>
                ))
              )}
            </ul>
          </div>

          {/* Only Right */}
          <div className="rounded-2xl border-2 border-[#FDE68A] bg-white p-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#B45309]">
                Only {rightRole.shortTitle || rightRole.title}
              </h3>
              <span className="rounded-full bg-[#FFFBEB] px-2 py-0.5 text-[11px] font-bold text-[#B45309] tabular-nums">
                {comparison.onlyRight.length}
              </span>
            </div>
            <ul className="mt-3 space-y-2">
              {comparison.onlyRight.length === 0 ? (
                <li className="text-xs text-[#6E7F74]">No unique skills.</li>
              ) : (
                comparison.onlyRight.map((s) => (
                  <li
                    key={s.id}
                    className="rounded-xl bg-[#FFFDF5] px-3 py-2 text-xs font-semibold text-[#78350F]"
                  >
                    {s.name}
                  </li>
                ))
              )}
            </ul>
            <button
              type="button"
              onClick={() => {
                onSelectTrack(rightRole.id);
                onClose();
              }}
              className="btn-tactile mt-4 inline-flex w-full items-center justify-center gap-1 rounded-xl bg-[#F59E0B] px-3 py-2 text-xs font-bold text-white hover:bg-[#D97706]"
            >
              Switch to {rightRole.shortTitle}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
