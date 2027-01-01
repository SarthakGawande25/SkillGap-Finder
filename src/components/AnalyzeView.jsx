import { useMemo, useRef, useState } from 'react';
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Clock,
  AlertCircle,
  ArrowRight,
  Trash2,
  Briefcase,
  ClipboardList,
  Loader2,
  ShieldCheck,
  Sparkles,
  Quote,
} from 'lucide-react';
import {
  extractTextFromFile,
  analyzeResumeForRole,
  computeReadinessMetrics,
  buildCustomRoleFromJD,
} from '../utils/analyzer';
import { SAMPLE_RESUME, SAMPLE_JD_TITLE, SAMPLE_JD_TEXT } from '../data/roles';

export default function AnalyzeView({
  roles,
  activeRole,
  customRole,
  resumeText,
  resumeMeta,
  jdText,
  jdTitle,
  isSignedIn,
  onResumeChange,
  onJdChange,
  onRunAnalysis,
  onLoadSample,
}) {
  const fileInputRef = useRef(null);
  const [mode, setMode] = useState(activeRole.isCustom ? 'custom' : 'preset');
  const [selectedRoleId, setSelectedRoleId] = useState(
    activeRole.isCustom ? roles[0].id : activeRole.id
  );
  const [isDragging, setIsDragging] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [parseError, setParseError] = useState('');
  const [parseNotice, setParseNotice] = useState('');
  const [showJdEvidence, setShowJdEvidence] = useState(true);

  const candidateRole = useMemo(() => {
    if (mode === 'custom') {
      if (jdText.trim().length >= 25) {
        return buildCustomRoleFromJD(jdText, jdTitle || 'Custom Target Role');
      }
      return customRole || {
        id: 'custom-jd',
        title: jdTitle || 'Custom Target Role',
        summary: 'Paste a real job posting below to extract required & preferred skills.',
        isCustom: true,
        skills: [],
        projects: [],
      };
    }
    return roles.find((r) => r.id === selectedRoleId) || roles[0];
  }, [mode, jdText, jdTitle, customRole, roles, selectedRoleId]);

  const hasInputResume = resumeText.trim().length >= 20;

  const previewMetrics = useMemo(() => {
    const base = analyzeResumeForRole(resumeText, candidateRole);
    return computeReadinessMetrics(base, {});
  }, [resumeText, candidateRole]);

  const handleFileProcess = async (file) => {
    if (!file) return;
    setParseError('');
    setParseNotice('');
    setIsParsing(true);
    try {
      const result = await extractTextFromFile(file);
      onResumeChange(result.text, {
        fileName: file.name,
        source: result.method === 'pdf' ? 'PDF Upload' : 'Text Upload',
        pages: result.pages || null,
        isSample: false,
        updatedAt: new Date().toISOString(),
      });
      setParseNotice(
        result.method === 'pdf'
          ? `Extracted text from ${file.name} (${result.pages} ${result.pages === 1 ? 'page' : 'pages'}) locally in your browser.`
          : `Loaded ${file.name} locally in your browser.`
      );
    } catch (err) {
      setParseError(err.message || 'Could not read that file. Please paste your resume text.');
    } finally {
      setIsParsing(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFileProcess(file);
  };

  const handleUseSampleResume = () => {
    setParseError('');
    setParseNotice('Loaded sample resume (Priya Nair) so you can preview scores and evidence right away.');
    if (onLoadSample) {
      onLoadSample({ stayOnPage: true });
    } else {
      onResumeChange(SAMPLE_RESUME, {
        fileName: 'Sample_Resume_Priya.txt',
        source: 'Sample Resume',
        isSample: true,
        updatedAt: new Date().toISOString(),
      });
    }
  };

  const handleUseSampleJD = () => {
    setMode('custom');
    onJdChange(SAMPLE_JD_TEXT, SAMPLE_JD_TITLE);
    setParseNotice('Loaded a sample Junior Full-Stack job posting. Edit or replace it with any real posting.');
  };

  const handleSaveScan = () => {
    setParseError('');
    if (resumeText.trim().length < 25) {
      setParseError('Please upload a PDF/TXT resume, paste text, or click "Use Sample Resume" first.');
      return;
    }
    if (mode === 'custom' && candidateRole.skills.length === 0) {
      setParseError(
        'No technical skills were recognized in the pasted job description yet. Try including languages, frameworks, or tools.'
      );
      return;
    }
    onRunAnalysis({
      role: candidateRole,
      text: resumeText,
      sourceLabel: resumeMeta?.source || 'Direct Paste',
      fileName: resumeMeta?.fileName || null,
      isSample: Boolean(resumeMeta?.isSample),
    });
  };

  const matchedSkills = previewMetrics.items.filter((i) => i.status === 'matched');
  const partialSkills = previewMetrics.items.filter((i) => i.status === 'partial');
  const missingSkills = previewMetrics.items.filter((i) => i.status === 'missing');

  return (
    <div className="view-enter mx-auto max-w-7xl space-y-6 px-4 py-7 sm:px-6 lg:px-8">
      {/* Header with quick sample buttons */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0C261D] sm:text-3xl">
            Analyze Resume &amp; Job Posting
          </h1>
          <p className="mt-1 text-sm text-[#58695E]">
            Upload your resume and match it against a real job description or any preset track.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            id="analyze-use-sample-resume"
            type="button"
            onClick={handleUseSampleResume}
            className="btn-tactile inline-flex h-9.5 items-center gap-1.5 rounded-xl border border-[#FBC9BE] bg-[#FFF0EC] px-3.5 text-xs font-bold text-[#C93B1D] hover:bg-[#F25C3B] hover:border-[#F25C3B] hover:text-white"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Use Sample Resume
          </button>
          <button
            id="analyze-use-sample-jd"
            type="button"
            onClick={handleUseSampleJD}
            className="btn-tactile inline-flex h-9.5 items-center gap-1.5 rounded-xl border border-[#99F6E4] bg-[#F0FDFA] px-3.5 text-xs font-bold text-[#0F766E] hover:bg-[#0D9488] hover:border-[#0D9488] hover:text-white"
          >
            <ClipboardList className="h-3.5 w-3.5" />
            Try Sample JD
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left column */}
        <div className="space-y-6 lg:col-span-7">
          {/* Step 1: Resume Upload + Privacy Note */}
          <section className="editorial-card p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#0C261D]">
                1. Upload or Paste Resume
              </h2>
              {resumeText.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    onResumeChange('', null);
                    setParseNotice('');
                    setParseError('');
                  }}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-[#7B8B80] hover:bg-[#FFF0EC] hover:text-[#C93B1D]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear
                </button>
              )}
            </div>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className={`mt-4 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-7 text-center transition-all ${
                isDragging
                  ? 'border-[#059669] bg-[#ECFDF5]'
                  : 'border-[#CDD8CF] bg-[#FAFAF7] hover:border-[#059669] hover:bg-[#ECFDF5]/45'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.txt,.md,application/pdf,text/plain"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileProcess(file);
                  e.target.value = '';
                }}
              />
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#059669] shadow-xs">
                {isParsing ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <UploadCloud className="h-5 w-5" />
                )}
              </div>
              <p className="mt-3 text-sm font-bold text-[#0C261D]">
                {isParsing
                  ? 'Extracting text from resume...'
                  : 'Drop your PDF or .txt resume here, or click to browse'}
              </p>
              <p className="mt-1 text-xs text-[#607065]">
                Selectable PDFs, .txt, and .md · Line breaks preserved for score explanations
              </p>
            </div>

            {/* Clear Privacy & Storage Notice directly beneath the upload zone */}
            <div
              id="resume-privacy-note"
              className="mt-3 flex items-start gap-2.5 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5]/80 px-3.5 py-2.5 text-xs leading-relaxed text-[#065F46]"
            >
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#059669]" />
              <p>
                <strong className="font-bold">Privacy note:</strong> Your resume is parsed
                100% locally in your browser via PDF.js and is{' '}
                <strong className="font-bold">never sent to third-party AI APIs, recruiters, or ad services</strong>.
                {isSignedIn
                  ? ' Because you are signed in, clicking Save syncs it privately to your own Google-protected Firestore workspace.'
                  : ' Without signing in, data stays strictly in this browser (localStorage) and can be cleared anytime.'}
              </p>
            </div>

            {parseNotice && (
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-[#CBE0D1] bg-[#F4FBF6] px-3.5 py-2 text-xs font-semibold text-[#065F46]">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#059669]" />
                {parseNotice}
              </div>
            )}

            {parseError && (
              <div
                role="alert"
                className="mt-3 flex items-start gap-2 rounded-xl border border-[#FBC9BE] bg-[#FFF0EC] px-3.5 py-2.5 text-xs font-semibold text-[#B9381C]"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{parseError}</span>
              </div>
            )}

            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="resume-textarea"
                  className="flex items-center gap-1.5 text-xs font-bold text-[#3C4F43]"
                >
                  <FileText className="h-3.5 w-3.5 text-[#059669]" />
                  Or paste resume text directly
                </label>
                {resumeMeta?.fileName && (
                  <span className="text-[11px] font-semibold text-[#0D9488]">
                    {resumeMeta.fileName}
                  </span>
                )}
              </div>
              <textarea
                id="resume-textarea"
                rows={8}
                value={resumeText}
                onChange={(e) => {
                  setParseError('');
                  onResumeChange(e.target.value, {
                    fileName: null,
                    source: 'Direct Paste',
                    isSample: false,
                    updatedAt: new Date().toISOString(),
                  });
                }}
                placeholder="Paste your skills, coursework, experience, and project bullets here..."
                className="w-full resize-y rounded-xl border border-[#D8E1D8] bg-white px-3.5 py-3 text-[13px] leading-relaxed text-[#0C261D] placeholder:text-[#96A39A] focus:border-[#059669]"
              />
            </div>
          </section>

          {/* Step 2: Job Description Input OR Preset Track */}
          <section className="editorial-card p-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <h2 className="text-base font-bold text-[#0C261D]">
                2. Target Job Posting or Track
              </h2>
              <div className="inline-flex rounded-xl bg-[#F3F5F2] p-1">
                <button
                  id="mode-custom-jd"
                  type="button"
                  onClick={() => setMode('custom')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                    mode === 'custom'
                      ? 'bg-[#0D9488] text-white shadow-xs'
                      : 'text-[#526357] hover:text-[#0C261D]'
                  }`}
                >
                  <ClipboardList className="h-3.5 w-3.5" />
                  Paste Job Posting
                </button>
                <button
                  id="mode-preset-roles"
                  type="button"
                  onClick={() => setMode('preset')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-all ${
                    mode === 'preset'
                      ? 'bg-[#0C261D] text-white shadow-xs'
                      : 'text-[#526357] hover:text-[#0C261D]'
                  }`}
                >
                  <Briefcase className="h-3.5 w-3.5" />
                  8 Preset Tracks
                </button>
              </div>
            </div>

            {mode === 'custom' ? (
              <div className="mt-4 space-y-3">
                <div>
                  <label
                    htmlFor="custom-jd-title"
                    className="mb-1 block text-xs font-bold text-[#3C4F43]"
                  >
                    Role Title (from the posting)
                  </label>
                  <input
                    id="custom-jd-title"
                    type="text"
                    value={jdTitle}
                    onChange={(e) => onJdChange(jdText, e.target.value)}
                    placeholder="e.g., Junior Frontend Engineer @ Acme"
                    className="h-10 w-full rounded-xl border border-[#D8E1D8] bg-white px-3 text-[13px] text-[#0C261D] placeholder:text-[#96A39A] focus:border-[#0D9488]"
                  />
                </div>
                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label
                      htmlFor="custom-jd-textarea"
                      className="text-xs font-bold text-[#3C4F43]"
                    >
                      Paste Full Job Description
                    </label>
                    <button
                      type="button"
                      onClick={handleUseSampleJD}
                      className="text-[11px] font-bold text-[#0D9488] hover:underline"
                    >
                      Insert sample posting
                    </button>
                  </div>
                  <textarea
                    id="custom-jd-textarea"
                    rows={7}
                    value={jdText}
                    onChange={(e) => onJdChange(e.target.value, jdTitle)}
                    placeholder="Paste the real job posting requirements (required vs. preferred skills) so the gap analysis matches the role you're applying for..."
                    className="w-full resize-y rounded-xl border border-[#D8E1D8] bg-white px-3.5 py-3 text-[13px] leading-relaxed text-[#0C261D] placeholder:text-[#96A39A] focus:border-[#0D9488]"
                  />
                </div>

                {/* Extracted JD skills preview with reason badges */}
                {candidateRole.skills.length > 0 && (
                  <div className="rounded-xl border border-[#99F6E4] bg-[#F0FDFA]/70 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#0F766E]">
                        Extracted {candidateRole.skills.length} skills from this posting
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowJdEvidence((v) => !v)}
                        className="text-[11px] font-bold text-[#0F766E] hover:underline"
                      >
                        {showJdEvidence ? 'Hide snippets' : 'Show snippets'}
                      </button>
                    </div>
                    <div className="mt-2.5 space-y-1.5">
                      {candidateRole.skills.slice(0, showJdEvidence ? 8 : 0).map((s) => (
                        <div
                          key={s.id}
                          className="rounded-lg bg-white/90 px-2.5 py-1.5 text-[11.5px]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-[#0C261D]">{s.name}</span>
                            <span className="rounded-full bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-bold text-[#047857]">
                              {s.weight} · {s.weightReason}
                            </span>
                          </div>
                          {s.jdSnippet && (
                            <p className="mt-0.5 truncate text-[11px] italic text-[#526357]">
                              “{s.jdSnippet}”
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {roles.map((role) => {
                  const selected = selectedRoleId === role.id;
                  return (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => setSelectedRoleId(role.id)}
                      className={`flex flex-col rounded-xl border-2 p-3.5 text-left transition-all ${
                        selected
                          ? 'border-[#059669] bg-[#ECFDF5]/70 shadow-xs'
                          : 'border-[#E2E8E2] bg-white hover:border-[#059669]/60 hover:bg-[#F9FBF9]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[13.5px] font-bold text-[#0C261D]">
                          {role.title}
                        </span>
                        <span
                          className={`mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                            selected ? 'bg-[#059669]' : 'bg-[#D7E0D8]'
                          }`}
                        />
                      </div>
                      <span className="mt-1 line-clamp-2 text-[12px] leading-snug text-[#5D6E62]">
                        {role.summary}
                      </span>
                      <span className="mt-2 text-[11px] font-bold text-[#0D9488]">
                        {role.skills.length} skills
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right column: Live Extraction Preview with Transparent Line Evidence */}
        <aside className="lg:col-span-5">
          <div className="editorial-card sticky top-22 p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0D9488]">
                  Score Preview &amp; Evidence
                </span>
                <h2 className="mt-0.5 text-base font-bold text-[#0C261D]">
                  {candidateRole.title}
                </h2>
              </div>
              <div className="rounded-xl bg-[#ECFDF5] px-3 py-1.5 text-right">
                <span className="block text-xl font-extrabold leading-none text-[#047857] tabular-nums">
                  {hasInputResume ? `${previewMetrics.score}%` : '—'}
                </span>
                <span className="mt-0.5 block text-[10px] font-bold text-[#065F46] tabular-nums">
                  {hasInputResume
                    ? `${previewMetrics.earnedWeight}/${previewMetrics.totalWeight} pts`
                    : 'pending'}
                </span>
              </div>
            </div>

            {!hasInputResume ? (
              <div className="mt-5 rounded-xl border border-dashed border-[#D3DFD4] bg-[#FAFAF7] px-5 py-8 text-center">
                <FileText className="mx-auto h-7 w-7 text-[#059669]" />
                <p className="mt-2.5 text-sm font-bold text-[#0C261D]">
                  See how every point is earned
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#607065]">
                  Upload a resume or load the sample to see exact resume lines quoted behind
                  every matched, partial, and missing skill.
                </p>
                <button
                  type="button"
                  onClick={handleUseSampleResume}
                  className="btn-tactile mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#F25C3B] px-4 py-2 text-xs font-bold text-white hover:bg-[#DC4828]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Use Sample Resume
                </button>
              </div>
            ) : (
              <>
                <p className="mt-2.5 rounded-lg bg-[#F4F6F3] px-3 py-1.5 text-[11px] font-medium text-[#4A5B50]">
                  Formula: <strong>Matched</strong> = 100% × weight · <strong>Partial</strong> = 50% × weight · <strong>Missing</strong> = 0 (Critical 3 pts, High 2 pts, Medium 1 pt).
                </p>

                <div className="mt-3.5 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] py-2">
                    <div className="text-lg font-extrabold text-[#047857] tabular-nums">
                      {matchedSkills.length}
                    </div>
                    <div className="text-[11px] font-bold text-[#065F46]">Matched</div>
                  </div>
                  <div className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] py-2">
                    <div className="text-lg font-extrabold text-[#B45309] tabular-nums">
                      {partialSkills.length}
                    </div>
                    <div className="text-[11px] font-bold text-[#92400E]">Partial</div>
                  </div>
                  <div className="rounded-xl border border-[#FBC9BE] bg-[#FFF0EC] py-2">
                    <div className="text-lg font-extrabold text-[#C93B1D] tabular-nums">
                      {missingSkills.length}
                    </div>
                    <div className="text-[11px] font-bold text-[#9A2E17]">Missing</div>
                  </div>
                </div>

                {/* Line-by-line transparent evidence list */}
                <div className="mt-4 max-h-[380px] space-y-2.5 overflow-y-auto pr-1">
                  {previewMetrics.items.map((skill) => {
                    const isMatched = skill.status === 'matched';
                    const isPartial = skill.status === 'partial';
                    return (
                      <div
                        key={skill.id}
                        className={`rounded-xl border px-3 py-2.5 text-xs ${
                          isMatched
                            ? 'border-[#A7F3D0] bg-[#F7FEF9]'
                            : isPartial
                              ? 'border-[#FDE68A] bg-[#FFFDF2]'
                              : 'border-[#FBC9BE] bg-[#FFF7F5]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 font-bold text-[#0C261D]">
                            {isMatched ? (
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#059669]" />
                            ) : isPartial ? (
                              <Clock className="h-3.5 w-3.5 shrink-0 text-[#F59E0B]" />
                            ) : (
                              <AlertCircle className="h-3.5 w-3.5 shrink-0 text-[#F25C3B]" />
                            )}
                            {skill.name}
                          </span>
                          <span className="shrink-0 font-bold text-[#47594D] tabular-nums">
                            +{skill.earnedPoints}/{skill.maxPoints} pts
                          </span>
                        </div>

                        {skill.evidenceLines?.length > 0 ? (
                          <div className="mt-1.5 flex items-start gap-1.5 rounded-lg bg-white/85 px-2 py-1.5 text-[11px] text-[#3B4E42]">
                            <Quote className="mt-0.5 h-3 w-3 shrink-0 text-[#059669]" />
                            <span className="leading-snug">
                              <strong>L{skill.evidenceLines[0].lineNumber}:</strong>{' '}
                              “{skill.evidenceLines[0].text}”
                            </span>
                          </div>
                        ) : (
                          <p className="mt-1 text-[11px] text-[#8F3A26]">
                            {skill.missingHint}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            <button
              id="analyze-save-scan"
              type="button"
              onClick={handleSaveScan}
              className="btn-tactile mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#F25C3B] px-5 text-sm font-bold text-white shadow-sm hover:bg-[#DC4828]"
            >
              {resumeMeta?.isSample ? 'Open Sample Breakdown' : 'Apply & View Radar'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
