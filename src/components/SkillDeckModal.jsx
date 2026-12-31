import { useEffect, useState } from 'react';
import {
  X,
  RotateCw,
  Check,
  Clock,
  Sparkles,
  ExternalLink,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Trophy,
  Flame,
  Zap,
  Layers,
} from 'lucide-react';
import { CONCEPT_QUESTIONS } from '../data/quizQuestions';

const CATEGORY_COLORS = {
  'Core Languages': 'bg-[#FFF0EC] text-[#D14122] border-[#FBC9BE]',
  'Frameworks & Tools': 'bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]',
  'CS Fundamentals': 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  'System/Workflow': 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
};

const BURST_DOTS = [
  { tx: '-54px', ty: '-38px', color: '#F25C3B' },
  { tx: '58px', ty: '-34px', color: '#F59E0B' },
  { tx: '-32px', ty: '-58px', color: '#10B981' },
  { tx: '30px', ty: '-56px', color: '#0D9488' },
  { tx: '-64px', ty: '8px', color: '#F59E0B' },
  { tx: '66px', ty: '12px', color: '#F25C3B' },
  { tx: '-18px', ty: '48px', color: '#10B981' },
  { tx: '22px', ty: '50px', color: '#0D9488' },
];

export default function SkillDeckModal({
  open,
  initialMode = 'flashcards',
  onClose,
  role,
  skills,
  onRateSkill,
  onGoToRoadmap,
}) {
  const [mode, setMode] = useState(initialMode); // 'flashcards' | 'quiz'
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [sessionRatings, setSessionRatings] = useState({});
  const [burstKey, setBurstKey] = useState(0);
  const [done, setDone] = useState(false);

  // Concept MCQ Quiz state (session-only, starts at 0)
  const [qIndex, setQIndex] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState(null);
  const [qCorrect, setQCorrect] = useState(0);
  const [qStreak, setQStreak] = useState(0);
  const [qDone, setQDone] = useState(false);

  useEffect(() => {
    if (!open || mode !== 'flashcards') return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (done) return;
      if (e.key === ' ' || e.key === 'Enter') {
        if (document.activeElement?.tagName !== 'A') {
          e.preventDefault();
          setFlipped((f) => !f);
        }
      } else if (e.key === '1') {
        handleRate('missing');
      } else if (e.key === '2') {
        handleRate('partial');
      } else if (e.key === '3') {
        handleRate('matched');
      } else if (e.key === 'ArrowRight' && index < skills.length - 1) {
        setFlipped(false);
        setIndex((i) => i + 1);
      } else if (e.key === 'ArrowLeft' && index > 0) {
        setFlipped(false);
        setIndex((i) => i - 1);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  if (!open || !skills?.length) return null;

  const currentSkill = skills[index] || skills[0];
  const progressPct = Math.round(((index + (done ? 1 : 0)) / skills.length) * 100);
  const catStyle =
    CATEGORY_COLORS[currentSkill.category] ||
    'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]';

  function handleRate(status) {
    setSessionRatings((prev) => ({ ...prev, [currentSkill.id]: status }));
    onRateSkill(currentSkill.id, status);
    if (status === 'matched') setBurstKey((k) => k + 1);
    setTimeout(() => {
      if (index < skills.length - 1) {
        setFlipped(false);
        setIndex((i) => i + 1);
      } else {
        setDone(true);
      }
    }, status === 'matched' ? 240 : 110);
  }

  const handleRestartCards = () => {
    setIndex(0);
    setFlipped(false);
    setDone(false);
    setSessionRatings({});
  };

  const counts = Object.values(sessionRatings).reduce(
    (acc, st) => {
      acc[st] = (acc[st] || 0) + 1;
      return acc;
    },
    { matched: 0, partial: 0, missing: 0 }
  );

  // Concept MCQ quiz handlers
  const activeQuestions = CONCEPT_QUESTIONS;
  const currentQ = activeQuestions[qIndex] || activeQuestions[0];
  const qProgressPct = Math.round(((qIndex + (qDone ? 1 : 0)) / activeQuestions.length) * 100);

  const handleSelectOption = (optIdx) => {
    if (selectedOpt !== null) return;
    setSelectedOpt(optIdx);
    if (optIdx === currentQ.answerIndex) {
      setQCorrect((c) => c + 1);
      setQStreak((s) => s + 1);
      setBurstKey((k) => k + 1);
    } else {
      setQStreak(0);
    }
  };

  const handleNextQuestion = () => {
    if (qIndex < activeQuestions.length - 1) {
      setQIndex((i) => i + 1);
      setSelectedOpt(null);
    } else {
      setQDone(true);
    }
  };

  const handleRestartQuiz = () => {
    setQIndex(0);
    setSelectedOpt(null);
    setQCorrect(0);
    setQStreak(0);
    setQDone(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Interactive Skill Check for ${role.title}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0C261D]/65 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-xl overflow-hidden rounded-3xl border border-white/20 bg-[#FAFAF7] shadow-2xl">
        {/* Top bar with Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E8E3] bg-white px-5 py-3.5">
          <div className="inline-flex rounded-xl bg-[#F3F5F2] p-1">
            <button
              type="button"
              onClick={() => setMode('flashcards')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                mode === 'flashcards'
                  ? 'bg-[#0C261D] text-white shadow-xs'
                  : 'text-[#526357] hover:text-[#0C261D]'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              Flashcards
            </button>
            <button
              id="modal-tab-quiz"
              type="button"
              onClick={() => setMode('quiz')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                mode === 'quiz'
                  ? 'bg-[#F25C3B] text-white shadow-xs'
                  : 'text-[#526357] hover:text-[#0C261D]'
              }`}
            >
              <Zap className="h-3.5 w-3.5" />
              Concept Quiz
            </button>
          </div>

          <button
            id="quiz-close-btn"
            type="button"
            onClick={onClose}
            aria-label="Close quick skill check"
            className="flex h-8 w-8 items-center justify-center rounded-full text-[#5A6A5F] transition-colors hover:bg-[#F0F2EE] hover:text-[#0C261D]"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Dynamic progress bar */}
        <div className="h-1.5 w-full bg-[#E8ECE7]">
          <div
            className="h-full bg-gradient-to-r from-[#059669] via-[#10B981] to-[#F59E0B] transition-all duration-300"
            style={{
              width: `${
                mode === 'flashcards'
                  ? done ? 100 : progressPct
                  : qDone ? 100 : qProgressPct
              }%`,
            }}
          />
        </div>

        <div className="relative p-5 sm:p-6">
          {/* Confetti micro-burst */}
          {burstKey > 0 && (
            <div
              key={burstKey}
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 z-20"
            >
              {BURST_DOTS.map((dot, i) => (
                <span
                  key={i}
                  className="confetti-dot absolute h-2.5 w-2.5 rounded-full"
                  style={{
                    backgroundColor: dot.color,
                    '--tx': dot.tx,
                    '--ty': dot.ty,
                  }}
                />
              ))}
            </div>
          )}

          {mode === 'flashcards' ? (
            done ? (
              <div className="py-6 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FFFBEB] text-[#F59E0B] shadow-sm">
                  <Trophy className="h-8 w-8" />
                </div>
                <h2 className="mt-4 text-2xl font-bold tracking-tight text-[#0C261D]">
                  Deck Complete!
                </h2>
                <p className="mt-1.5 text-sm text-[#4B5E53]">
                  Your ratings are synced live to your Explore radar and Roadmap.
                </p>

                <div className="mt-6 grid grid-cols-3 gap-3">
                  <div className="rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] p-3.5">
                    <div className="text-2xl font-bold text-[#047857] tabular-nums">{counts.matched}</div>
                    <div className="text-xs font-semibold text-[#065F46]">Know it</div>
                  </div>
                  <div className="rounded-2xl border border-[#FDE68A] bg-[#FFFBEB] p-3.5">
                    <div className="text-2xl font-bold text-[#B45309] tabular-nums">{counts.partial}</div>
                    <div className="text-xs font-semibold text-[#92400E]">Reviewing</div>
                  </div>
                  <div className="rounded-2xl border border-[#FBC9BE] bg-[#FFF0EC] p-3.5">
                    <div className="text-2xl font-bold text-[#DC4828] tabular-nums">{counts.missing}</div>
                    <div className="text-xs font-semibold text-[#B9381C]">New to me</div>
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                  <button
                    type="button"
                    onClick={handleRestartCards}
                    className="btn-tactile flex-1 rounded-xl border border-[#DCE2DA] bg-white px-4 py-3 text-sm font-semibold text-[#1A2D24] hover:border-[#059669]"
                  >
                    Practice Again
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onGoToRoadmap();
                    }}
                    className="btn-tactile inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#059669] px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#047857]"
                  >
                    Open My Roadmap
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="mb-3 flex items-center justify-between text-xs font-semibold text-[#5A6C60] tabular-nums">
                  <span>
                    Card {index + 1} of {skills.length} · {role.shortTitle || role.title}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => {
                        setFlipped(false);
                        setIndex((i) => Math.max(0, i - 1));
                      }}
                      className="rounded-lg p-1 hover:bg-[#EAEFE9] disabled:opacity-35"
                      aria-label="Previous card"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={index === skills.length - 1}
                      onClick={() => {
                        setFlipped(false);
                        setIndex((i) => Math.min(skills.length - 1, i + 1));
                      }}
                      className="rounded-lg p-1 hover:bg-[#EAEFE9] disabled:opacity-35"
                      aria-label="Next card"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div
                  className="flashcard-scene cursor-pointer select-none"
                  onClick={() => setFlipped((f) => !f)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setFlipped((f) => !f);
                    }
                  }}
                >
                  <div className={`flashcard-inner ${flipped ? 'is-flipped' : ''}`}>
                    <div className="flashcard-face flex flex-col justify-between rounded-2xl border-2 border-[#E2E7E0] bg-white p-6 shadow-md">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`rounded-full border px-3 py-1 text-[11px] font-bold ${catStyle}`}>
                          {currentSkill.category}
                        </span>
                        <span className="rounded-full bg-[#F4F6F3] px-2.5 py-0.5 text-[11px] font-bold text-[#425549]">
                          {currentSkill.weight}
                        </span>
                      </div>

                      <div className="my-auto py-4 text-center">
                        <h3 className="text-2xl font-bold tracking-tight text-[#0C261D] sm:text-[28px]">
                          {currentSkill.name}
                        </h3>
                        <p className="mt-2.5 text-sm text-[#617367]">
                          How confident are you with this concept?
                        </p>
                      </div>

                      <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#059669]">
                        <RotateCw className="h-3.5 w-3.5" />
                        Tap or press Space to reveal overview
                      </div>
                    </div>

                    <div className="flashcard-face flashcard-back flex flex-col justify-between rounded-2xl border-2 border-[#059669] bg-[#0C261D] p-6 text-white shadow-md">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#6EE7B7]">
                          What to know
                        </span>
                        <span className="text-xs font-medium text-white/70">
                          {currentSkill.weight} Priority
                        </span>
                      </div>

                      <div className="my-auto py-4">
                        <h3 className="text-lg font-bold text-white">{currentSkill.name}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-white/85">
                          {currentSkill.description}
                        </p>
                        {currentSkill.resources?.[0] && (
                          <a
                            href={currentSkill.resources[0].url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-white/12 px-3.5 py-2 text-xs font-semibold text-[#A7F3D0] transition-colors hover:bg-white/20"
                          >
                            Study on {currentSkill.resources[0].label}
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        )}
                      </div>

                      <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-white/65">
                        <RotateCw className="h-3.5 w-3.5" />
                        Tap to flip back
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-3 gap-2.5">
                  <button
                    id="quiz-rate-new"
                    type="button"
                    onClick={() => handleRate('missing')}
                    className="btn-tactile flex flex-col items-center justify-center gap-1 rounded-2xl border-2 border-[#FBC9BE] bg-[#FFF0EC] px-3 py-3 text-xs font-bold text-[#C93B1D] hover:bg-[#F25C3B] hover:border-[#F25C3B] hover:text-white"
                  >
                    <X className="h-4 w-4" />
                    New to me
                    <span className="text-[10px] font-medium opacity-70">Key 1</span>
                  </button>
                  <button
                    id="quiz-rate-review"
                    type="button"
                    onClick={() => handleRate('partial')}
                    className="btn-tactile flex flex-col items-center justify-center gap-1 rounded-2xl border-2 border-[#FDE68A] bg-[#FFFBEB] px-3 py-3 text-xs font-bold text-[#B45309] hover:bg-[#F59E0B] hover:border-[#F59E0B] hover:text-white"
                  >
                    <Clock className="h-4 w-4" />
                    Reviewing
                    <span className="text-[10px] font-medium opacity-70">Key 2</span>
                  </button>
                  <button
                    id="quiz-rate-know"
                    type="button"
                    onClick={() => handleRate('matched')}
                    className="btn-tactile flex flex-col items-center justify-center gap-1 rounded-2xl border-2 border-[#A7F3D0] bg-[#ECFDF5] px-3 py-3 text-xs font-bold text-[#047857] hover:bg-[#059669] hover:border-[#059669] hover:text-white"
                  >
                    <Check className="h-4 w-4" />
                    Know it!
                    <span className="text-[10px] font-medium opacity-70">Key 3</span>
                  </button>
                </div>
              </>
            )
          ) : qDone ? (
            <div className="py-6 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#ECFDF5] text-[#059669] shadow-sm">
                <Sparkles className="h-8 w-8" />
              </div>
              <h2 className="mt-4 text-2xl font-bold text-[#0C261D]">
                You scored {qCorrect} / {activeQuestions.length}
              </h2>
              <p className="mt-1.5 text-sm text-[#4B5E53]">
                {qCorrect === activeQuestions.length
                  ? 'Flawless run — sharp CS instincts!'
                  : 'Every explanation helps reinforce the fundamentals.'}
              </p>
              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  onClick={handleRestartQuiz}
                  className="btn-tactile flex-1 rounded-xl border border-[#DCE2DA] bg-white px-4 py-3 text-sm font-semibold text-[#1A2D24] hover:border-[#059669]"
                >
                  Retry Quiz
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onGoToRoadmap();
                  }}
                  className="btn-tactile inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#F25C3B] px-4 py-3 text-sm font-bold text-white hover:bg-[#DC4828]"
                >
                  Review Roadmap
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <div>
              <div className="mb-3 flex items-center justify-between text-xs font-bold tabular-nums">
                <span className="text-[#56665C]">
                  Question {qIndex + 1} of {activeQuestions.length}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#FFFBEB] px-2.5 py-0.5 text-[#B45309]">
                  <Flame className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                  Streak: {qStreak}
                </span>
              </div>

              <div className="rounded-2xl border-2 border-[#E2E7E0] bg-white p-5">
                <span
                  className={`inline-block rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${
                    CATEGORY_COLORS[currentQ.category] ||
                    'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]'
                  }`}
                >
                  {currentQ.category}
                </span>
                <h3 className="mt-3 text-base font-bold leading-snug text-[#0C261D] sm:text-lg">
                  {currentQ.prompt}
                </h3>

                <div className="mt-4 space-y-2">
                  {currentQ.options.map((opt, i) => {
                    const answered = selectedOpt !== null;
                    const isCorrect = i === currentQ.answerIndex;
                    const isPicked = i === selectedOpt;
                    let cls =
                      'border-[#E2E7E0] bg-[#FAFAF7] text-[#1C2D24] hover:border-[#059669] hover:bg-[#ECFDF5]/60';
                    if (answered && isCorrect) {
                      cls = 'border-[#059669] bg-[#ECFDF5] text-[#065F46] font-bold';
                    } else if (answered && isPicked && !isCorrect) {
                      cls = 'border-[#F25C3B] bg-[#FFF0EC] text-[#B9381C] font-bold';
                    } else if (answered) {
                      cls = 'border-[#EBEEEA] bg-white text-[#7A8A80] opacity-75';
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={answered}
                        onClick={() => handleSelectOption(i)}
                        className={`flex w-full items-center justify-between gap-3 rounded-xl border-2 px-3.5 py-2.5 text-left text-[13px] font-medium transition-all ${cls}`}
                      >
                        <span>{opt}</span>
                        {answered && isCorrect && (
                          <Check className="h-4 w-4 shrink-0 text-[#059669]" />
                        )}
                        {answered && isPicked && !isCorrect && (
                          <X className="h-4 w-4 shrink-0 text-[#F25C3B]" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {selectedOpt !== null && (
                  <div className="mt-4 rounded-xl bg-[#0C261D] p-3.5 text-xs leading-relaxed text-white/90">
                    <span className="font-bold text-[#34D399]">
                      {selectedOpt === currentQ.answerIndex ? 'Spot on! ' : 'Quick takeaway: '}
                    </span>
                    {currentQ.explanation}
                  </div>
                )}
              </div>

              {selectedOpt !== null && (
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="btn-tactile mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#059669] py-3 text-sm font-bold text-white hover:bg-[#047857]"
                >
                  {qIndex < activeQuestions.length - 1 ? 'Next Question' : 'See My Score'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
