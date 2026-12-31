import { useEffect, useState } from 'react';
import { Timer, Play, Pause, RotateCcw, X } from 'lucide-react';

const PRESETS = [
  { label: 'Focus', minutes: 25, color: '#059669' },
  { label: 'Sprint', minutes: 15, color: '#F25C3B' },
  { label: 'Break', minutes: 5, color: '#0D9488' },
];

export default function FocusTimer({ open, onClose, onComplete }) {
  const [presetIdx, setPresetIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(PRESETS[0].minutes * 60);
  const [running, setRunning] = useState(false);

  const preset = PRESETS[presetIdx];
  const totalSeconds = preset.minutes * 60;
  const pct = ((totalSeconds - secondsLeft) / totalSeconds) * 100;

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          onComplete?.(`${preset.label} session complete!`);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, preset.label, onComplete]);

  if (!open) return null;

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (pct / 100) * circumference;

  const switchPreset = (idx) => {
    setRunning(false);
    setPresetIdx(idx);
    setSecondsLeft(PRESETS[idx].minutes * 60);
  };

  return (
    <aside
      aria-label="Study focus timer"
      className="no-print fixed bottom-5 right-5 z-40 w-68 overflow-hidden rounded-2xl border-2 border-[#0C261D] bg-white shadow-2xl"
    >
      <div className="flex items-center justify-between bg-[#0C261D] px-3.5 py-2.5 text-white">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold">
          <Timer className="h-3.5 w-3.5 text-[#34D399]" />
          Study Timer
        </span>
        <button
          type="button"
          onClick={() => {
            setRunning(false);
            onClose();
          }}
          aria-label="Close study timer"
          className="rounded-md p-0.5 text-white/70 hover:bg-white/10 hover:text-white"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="p-4">
        <div className="flex gap-1.5">
          {PRESETS.map((p, idx) => (
            <button
              key={p.label}
              type="button"
              onClick={() => switchPreset(idx)}
              className={`flex-1 rounded-lg py-1 text-[11px] font-bold transition-colors ${
                presetIdx === idx
                  ? 'text-white'
                  : 'bg-[#F2F5F2] text-[#4C5C52] hover:bg-[#E4EAE4]'
              }`}
              style={presetIdx === idx ? { backgroundColor: p.color } : undefined}
            >
              {p.label} {p.minutes}m
            </button>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-center gap-4">
          <div className="relative flex h-20 w-20 items-center justify-center">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke="#EDF1EC"
                strokeWidth="7"
              />
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke={preset.color}
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-300"
              />
            </svg>
            <span className="absolute text-base font-extrabold text-[#0C261D] tabular-nums">
              {mins}:{secs}
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <button
              id="timer-toggle-btn"
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="btn-tactile inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white"
              style={{ backgroundColor: preset.color }}
            >
              {running ? (
                <>
                  <Pause className="h-3.5 w-3.5" /> Pause
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" /> Start
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setSecondsLeft(totalSeconds);
              }}
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#DCE2DA] bg-white px-3 py-1.5 text-[11px] font-bold text-[#4B5D52] hover:bg-[#F4F6F3]"
            >
              <RotateCcw className="h-3 w-3" /> Reset
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
