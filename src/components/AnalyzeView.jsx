import { useMemo, useRef, useState } from 'react';
import {
  UploadCloud,
  FileText,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Clock,
  AlertCircle,
  ArrowRight,
  Trash2,
  Briefcase,
  ClipboardList,
  Loader2,
} from 'lucide-react';
import {
  extractTextFromFile,
  analyzeResumeForRole,
  computeReadinessMetrics,
  buildCustomRoleFromJD,
} from '../utils/analyzer';

export default function AnalyzeView({
  roles,
  activeRole,
  customRole,
  resumeText,
  resumeMeta,
  jdText,
  jdTitle,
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

  const candidateRole = useMemo(() => {
    if (mode === 'custom') {
      if (jdText.trim().length >= 25) {
        return buildCustomRoleFromJD(jdText, jdTitle || 'Custom Target Role');
      }
      return customRole || {
        id: 'custom-jd',
        title: jdTitle || 'Custom Target Role',
        summary: 'Paste a job description below to extract required skills dynamically.',
        isCustom: true,
        skills: [],
        projects: [],
      };
    }
    return roles.find((r) => r.id === selectedRoleId) || roles[0];
  }, [mode, jdText, jdTitle, customRole, roles, selectedRoleId]);

  const previewMetrics = useMemo(() => {
    const base = analyzeResumeForRole(resumeText, candidateRole);
    return computeReadinessMetrics(base, {});
  }, [resumeText, candidateRole]);

  const wordCount = useMemo(() => {
    const trimmed = resumeText.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }, [resumeText]);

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
        updatedAt: new Date().toISOString(),
      });
      setParseNotice(
        result.method === 'pdf'
          ? `Extracted text from ${file.name} (${result.pages} ${result.pages === 1 ? 'page' : 'pages'}).`
          : `Loaded ${file.name} successfully.`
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

  const handleSaveScan = () => {
    setParseError('');
    if (resumeText.trim().length < 25) {
      setParseError('Please upload a resume, paste your text, or click "Load Sample Resume" first.');
      return;
    }
    if (mode === 'custom' && candidateRole.skills.length === 0) {
      setParseError(
        'No technical skills were recognized in the custom job description yet. Try pasting a more detailed JD.'
      );
      return;
    }
    onRunAnalysis({
      role: candidateRole,
      text: resumeText,
      sourceLabel: resumeMeta?.source || 'Direct Paste',
      fileName: resumeMeta?.fileName || null,
    });
  };

  const matchedSkills = previewMetrics.items.filter((i) => i.status === 'matched');
  const partialSkills = previewMetrics.items.filter((i) => i.status === 'partial');
  const missingSkills = previewMetrics.items.filter((i) => i.status === 'missing');

  return (
    <div className="view-enter mx-auto max-w-7xl space-y-6 px-4 py-7 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#1A241D] sm:text-[28px]">
            Analyze Resume
          </h1>
          <p className="mt-1 text-sm text-[#58695E]">
            Everything runs 100% in your browser — your resume never leaves this device.
          </p>
        </div>

        <button
          id="analyze-load-sample"
          type="button"
          onClick={() => {
            setParseError('');
            setParseNotice('Loaded sample CS student resume (Aarav Sharma).');
            onLoadSample({ stayOnPage: true });
          }}
          className="inline-flex h-9.5 items-center gap-1.5 self-start rounded-xl border border-[#C6D8CB] bg-[#EAF2EC] px-4 text-[13px] font-semibold text-[#2E573B] transition-colors hover:bg-[#DCEAE0] sm:self-auto"
        >
          <Sparkles className="h-4 w-4 text-[#4A7C59]" />
          Load Sample Resume
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left column: Input & Role Selector */}
        <div className="space-y-6 lg:col-span-7">
          {/* Resume Upload Card */}
          <section className="editorial-card p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[#1A241D]">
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
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-[#7B8B80] hover:bg-[#F5F7F5] hover:text-[#A43E2D]"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear
                </button>
              )}
            </div>

            {/* Drag and Drop Zone */}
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
                  ? 'border-[#4A7C59] bg-[#EAF2EC]/70'
                  : 'border-[#D1DDD2] bg-[#F8FAF8] hover:border-[#6B9E78] hover:bg-[#F2F7F3]'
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
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#4A7C59] shadow-xs">
                {isParsing ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <UploadCloud className="h-5 w-5" />
                )}
              </div>
              <p className="mt-3 text-sm font-medium text-[#1A241D]">
                {isParsing
                  ? 'Extracting text from resume...'
                  : 'Drop your PDF or .txt resume here, or click to browse'}
              </p>
              <p className="mt-1 text-xs text-[#708075]">
                Parsed locally via PDF.js · Supports selectable PDFs, .txt, and .md
              </p>
            </div>

            {parseNotice && (
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-[#C8DEC9] bg-[#EAF2EC] px-3.5 py-2.5 text-xs font-medium text-[#2C5638]">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#4A7C59]" />
                {parseNotice}
              </div>
            )}

            {parseError && (
              <div
                role="alert"
                className="mt-3 flex items-start gap-2 rounded-xl border border-[#F0CFC8] bg-[#FBECE9] px-3.5 py-2.5 text-xs font-medium text-[#9A3A2A]"
              >
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{parseError}</span>
              </div>
            )}

            {/* Direct Paste Textarea */}
            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="resume-textarea"
                  className="flex items-center gap-1.5 text-xs font-medium text-[#4A5B50]"
                >
                  <FileText className="h-3.5 w-3.5 text-[#4A7C59]" />
                  Or paste resume text directly
                </label>
                <span className="text-[11px] text-[#7A8A7F] tabular-nums">
                  {wordCount} words{resumeMeta?.fileName ? ` · ${resumeMeta.fileName}` : ''}
                </span>
              </div>
              <textarea
                id="resume-textarea"
                rows={9}
                value={resumeText}
                onChange={(e) => {
                  setParseError('');
                  onResumeChange(e.target.value, {
                    fileName: null,
                    source: 'Direct Paste',
                    updatedAt: new Date().toISOString(),
                  });
                }}
                placeholder="Paste your skills, coursework, experience, and project bullet points here..."
                className="w-full resize-y rounded-xl border border-[#D8E1D8] bg-white px-3.5 py-3 text-[13px] leading-relaxed text-[#1A241D] placeholder:text-[#96A39A] focus:border-[#4A7C59]"
              />
            </div>
          </section>

          {/* Target Role or Custom JD Card */}
          <section className="editorial-card p-6">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <h2 className="text-base font-semibold text-[#1A241D]">
                2. Choose Target Role
              </h2>
              <div className="inline-flex rounded-xl bg-[#F2F6F2] p-1">
                <button
                  id="mode-preset-roles"
                  type="button"
                  onClick={() => setMode('preset')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                    mode === 'preset'
                      ? 'bg-white text-[#1A241D] shadow-xs'
                      : 'text-[#5A6A5F] hover:text-[#1A241D]'
                  }`}
                >
                  <Briefcase className="h-3.5 w-3.5 text-[#4A7C59]" />
                  8 Built-In Roles
                </button>
                <button
                  id="mode-custom-jd"
                  type="button"
                  onClick={() => setMode('custom')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                    mode === 'custom'
                      ? 'bg-white text-[#1A241D] shadow-xs'
                      : 'text-[#5A6A5F] hover:text-[#1A241D]'
                  }`}
                >
                  <ClipboardList className="h-3.5 w-3.5 text-[#4A7C59]" />
                  Custom JD
                </button>
              </div>
            </div>

            {mode === 'preset' ? (
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {roles.map((role) => {
                  const selected = selectedRoleId === role.id;
                  return (
                    <button
                      key={role.id}
                      type="button"
                      onClick={() => setSelectedRoleId(role.id)}
                      className={`flex flex-col rounded-xl border p-3.5 text-left transition-all ${
                        selected
                          ? 'border-[#4A7C59] bg-[#EAF2EC]/70 shadow-xs'
                          : 'border-[#E2E8E2] bg-white hover:border-[#C2D2C4] hover:bg-[#F9FBF9]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[13.5px] font-semibold text-[#1A241D]">
                          {role.title}
                        </span>
                        <span
                          className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${
                            selected ? 'bg-[#4A7C59]' : 'bg-[#D7E0D8]'
                          }`}
                        />
                      </div>
                      <span className="mt-1 line-clamp-2 text-[12px] leading-snug text-[#5D6E62]">
                        {role.summary}
                      </span>
                      <span className="mt-2 text-[11px] font-medium text-[#6C7E71] tabular-nums">
                        {role.skills.length} skills · {role.avgPrepWeeks}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                <div>
                  <label
                    htmlFor="custom-jd-title"
                    className="mb-1 block text-xs font-medium text-[#4A5B50]"
                  >
                    Role Title
                  </label>
                  <input
                    id="custom-jd-title"
                    type="text"
                    value={jdTitle}
                    onChange={(e) => onJdChange(jdText, e.target.value)}
                    placeholder="e.g., Platform Engineering Intern @ Acme"
                    className="h-10 w-full rounded-xl border border-[#D8E1D8] bg-white px-3 text-[13px] text-[#1A241D] placeholder:text-[#96A39A]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="custom-jd-textarea"
                    className="mb-1 block text-xs font-medium text-[#4A5B50]"
                  >
                    Paste Job Description
                  </label>
                  <textarea
                    id="custom-jd-textarea"
                    rows={7}
                    value={jdText}
                    onChange={(e) => onJdChange(e.target.value, jdTitle)}
                    placeholder="Paste requirements like: Proficient in Python, SQL, Docker, Kubernetes, PostgreSQL, REST APIs, Git, CI/CD, and experience with AWS or Linux..."
                    className="w-full resize-y rounded-xl border border-[#D8E1D8] bg-white px-3.5 py-3 text-[13px] leading-relaxed text-[#1A241D] placeholder:text-[#96A39A]"
                  />
                </div>
                <p className="text-xs text-[#68786D] tabular-nums">
                  Detected{' '}
                  <span className="font-semibold text-[#335B40]">
                    {candidateRole.skills.length}
                  </span>{' '}
                  technical skills automatically from your description.
                </p>
              </div>
            )}
          </section>
        </div>

        {/* Right column: Live Extraction Preview */}
        <aside className="lg:col-span-5">
          <div className="editorial-card sticky top-22 p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#66786B]">
                  Live Extraction Preview
                </span>
                <h2 className="mt-0.5 text-base font-semibold text-[#1A241D]">
                  {candidateRole.title}
                </h2>
              </div>
              <div className="rounded-xl bg-[#EAF2EC] px-3 py-1.5 text-right">
                <span className="block text-xl font-bold leading-none text-[#2F5B3D] tabular-nums">
                  {previewMetrics.score}%
                </span>
                <span className="mt-0.5 block text-[10px] font-medium text-[#4D7258]">
                  est. fit
                </span>
              </div>
            </div>

            {/* Summary counts */}
            <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-xl border border-[#D4E4D8] bg-[#EAF2EC]/60 py-2.5">
                <div className="text-lg font-semibold text-[#2E573B] tabular-nums">
                  {matchedSkills.length}
                </div>
                <div className="text-[11px] font-medium text-[#4C7057]">Matched</div>
              </div>
              <div className="rounded-xl border border-[#EFE0BF] bg-[#FBF4E6]/70 py-2.5">
                <div className="text-lg font-semibold text-[#8A5B14] tabular-nums">
                  {partialSkills.length}
                </div>
                <div className="text-[11px] font-medium text-[#9A6E26]">Partial</div>
              </div>
              <div className="rounded-xl border border-[#F0CFC8] bg-[#FBECE9]/70 py-2.5">
                <div className="text-lg font-semibold text-[#9D3B2A] tabular-nums">
                  {missingSkills.length}
                </div>
                <div className="text-[11px] font-medium text-[#A95344]">Missing</div>
              </div>
            </div>

            {/* Extracted chips */}
            <div className="mt-5 max-h-[380px] space-y-4 overflow-y-auto pr-1">
              {candidateRole.skills.length === 0 ? (
                <p className="rounded-xl bg-[#F8FAF8] p-4 text-center text-xs text-[#6B7B70]">
                  Paste a job description containing technical skills to preview matches.
                </p>
              ) : (
                <>
                  <div>
                    <h3 className="flex items-center gap-1.5 text-xs font-semibold text-[#2E573B]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Matched Skills ({matchedSkills.length})
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {matchedSkills.length === 0 ? (
                        <span className="text-xs text-[#7D8D82]">None detected yet</span>
                      ) : (
                        matchedSkills.map((s) => (
                          <span
                            key={s.id}
                            className="rounded-full border border-[#CBE0D1] bg-[#EAF2EC] px-2.5 py-1 text-[11.5px] font-medium text-[#2A5337]"
                          >
                            {s.name}
                          </span>
                        ))
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="flex items-center gap-1.5 text-xs font-semibold text-[#8A5B14]">
                      <Clock className="h-3.5 w-3.5" />
                      Partial / Adjacent ({partialSkills.length})
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {partialSkills.length === 0 ? (
                        <span className="text-xs text-[#7D8D82]">None detected</span>
                      ) : (
                        partialSkills.map((s) => (
                          <span
                            key={s.id}
                            className="rounded-full border border-[#ECDCB8] bg-[#FBF4E6] px-2.5 py-1 text-[11.5px] font-medium text-[#7C5214]"
                          >
                            {s.name}
                          </span>
                        ))
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="flex items-center gap-1.5 text-xs font-semibold text-[#9D3B2A]">
                      <AlertCircle className="h-3.5 w-3.5" />
                      Missing Gaps ({missingSkills.length})
                    </h3>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {missingSkills.length === 0 ? (
                        <span className="text-xs text-[#3C694A]">Zero gaps detected!</span>
                      ) : (
                        missingSkills.map((s) => (
                          <span
                            key={s.id}
                            className="rounded-full border border-[#F0CFC8] bg-[#FBECE9] px-2.5 py-1 text-[11.5px] font-medium text-[#923727]"
                          >
                            {s.name}
                          </span>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            <button
              id="analyze-save-scan"
              type="button"
              onClick={handleSaveScan}
              className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#4A7C59] px-5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#3E694B]"
            >
              Save Scan &amp; View Radar
              <ArrowRight className="h-4 w-4" />
            </button>
            <p className="mt-2 text-center text-[11px] text-[#7A8A7F]">
              Saves a timestamped snapshot to your Progress history in localStorage.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
