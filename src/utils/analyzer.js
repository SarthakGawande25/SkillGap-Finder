import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  SKILL_CATEGORIES,
  SKILL_LIBRARY,
  SKILL_STUDY_HOURS,
  WEIGHT_VALUES,
  STATUS_MULTIPLIERS,
} from '../data/roles';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

/**
 * Escapes regex metacharacters while keeping matching accurate for tokens
 * that contain symbols such as C++, C#, Node.js, CI/CD, and ES6+.
 */
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildTokenRegex(term) {
  const escaped = escapeRegex(term.trim());
  return new RegExp(`(^|[^a-z0-9+#])(${escaped})(?=$|[^a-z0-9+#])`, 'gi');
}

function countMatches(text, terms) {
  let count = 0;
  const matchedTerms = [];

  for (const term of terms) {
    if (!term) continue;
    const regex = buildTokenRegex(term);
    const hits = text.match(regex);
    if (hits && hits.length > 0) {
      count += hits.length;
      if (!matchedTerms.includes(term)) {
        matchedTerms.push(term);
      }
    }
  }

  return { count, matchedTerms };
}

/**
 * Splits resume or JD text into readable, numbered lines for transparent
 * quote attribution — even when extracted from a dense PDF paragraph.
 */
function splitIntoEvidenceLines(rawText) {
  const cleaned = (rawText || '')
    .replace(/\u00a0/g, ' ')
    .replace(/[–—]/g, '-')
    .replace(/\r\n/g, '\n');

  const rawLines = cleaned
    .split(/\n|[•▪◦●►]+/)
    .map((line) => line.replace(/\s+/g, ' ').trim())
    .filter((line) => line.length >= 2);

  // If a PDF collapsed everything onto 1-2 giant lines, split on sentence boundaries
  const result = [];
  rawLines.forEach((line) => {
    if (line.length > 260) {
      const parts = line
        .split(/(?<=[.!?])\s+/)
        .map((p) => p.trim())
        .filter((p) => p.length >= 2);
      result.push(...parts);
    } else {
      result.push(line);
    }
  });

  return result.map((text, idx) => ({
    lineNumber: idx + 1,
    text,
    lower: text.toLowerCase(),
  }));
}

function findMatchingLines(lines, terms, maxLines = 2) {
  const hits = [];
  for (const line of lines) {
    const lineResult = countMatches(line.lower, terms);
    if (lineResult.count > 0) {
      hits.push({
        lineNumber: line.lineNumber,
        text: line.text.length > 165 ? `${line.text.slice(0, 162).trim()}…` : line.text,
        terms: lineResult.matchedTerms.slice(0, 3),
      });
      if (hits.length >= maxLines) break;
    }
  }
  return hits;
}

/**
 * Normalizes messy resume text (bullets, weird pdf line breaks, unicode dashes).
 */
export function normalizeText(rawText) {
  return (rawText || '')
    .replace(/\u00a0/g, ' ')
    .replace(/[•▪◦●►]/g, ' ')
    .replace(/[–—]/g, '-')
    .replace(/\r\n/g, '\n')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Extracts text from PDF (via pdfjs-dist), TXT, or Markdown files.
 * Throws a clear user-facing error if a PDF cannot be parsed (e.g. scanned image PDF).
 */
export async function extractTextFromFile(file) {
  const lowerName = (file?.name || '').toLowerCase();
  const isPdf = file.type === 'application/pdf' || lowerName.endsWith('.pdf');
  const isText =
    file.type.startsWith('text/') ||
    lowerName.endsWith('.txt') ||
    lowerName.endsWith('.md');

  if (isText) {
    const content = await file.text();
    if (!content.trim()) {
      throw new Error('The uploaded text file appears to be empty.');
    }
    return { text: content, method: 'text' };
  }

  if (isPdf) {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
      const pdf = await loadingTask.promise;
      const pages = [];

      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
        const page = await pdf.getPage(pageNum);
        const textContent = await page.getTextContent();
        // Preserve line breaks when PDF items jump vertically (y coordinate changes)
        let lastY = null;
        const lines = [];
        let current = [];
        for (const item of textContent.items) {
          if (!('str' in item)) continue;
          const y = item.transform ? Math.round(item.transform[5]) : null;
          if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
            if (current.length) lines.push(current.join(' ').trim());
            current = [];
          }
          if (item.str.trim()) current.push(item.str.trim());
          if (y !== null) lastY = y;
        }
        if (current.length) lines.push(current.join(' ').trim());
        pages.push(lines.filter(Boolean).join('\n'));
      }

      const fullText = pages.join('\n\n').trim();
      if (!fullText || fullText.length < 25) {
        throw new Error(
          'This PDF seems to be image-based or contains no selectable text. Please paste your resume text or upload a .txt file instead.'
        );
      }

      return { text: fullText, method: 'pdf', pages: pdf.numPages };
    } catch (err) {
      const fallbackMsg =
        err?.message?.includes('image-based')
          ? err.message
          : 'Could not extract text from this PDF. Try pasting your resume text or uploading a .txt file.';
      throw new Error(fallbackMsg);
    }
  }

  throw new Error('Unsupported file type. Please upload a .pdf or .txt resume, or paste text directly.');
}

/**
 * Dynamically extracts a custom target role object from any pasted Job Description,
 * capturing verbatim snippet lines and the reason for each priority rating.
 */
export function buildCustomRoleFromJD(jdText, customTitle = 'Custom Target Role') {
  const normalized = normalizeText(jdText).toLowerCase();
  const lines = splitIntoEvidenceLines(jdText);
  const detected = [];

  for (const skill of Object.values(SKILL_LIBRARY)) {
    const exactResult = countMatches(normalized, skill.aliases);
    if (exactResult.count > 0) {
      const jdMatches = findMatchingLines(lines, skill.aliases, 1);
      const jdSnippet = jdMatches[0]?.text || '';
      const snippetLower = jdSnippet.toLowerCase();

      let weight = 'Medium';
      let weightReason = 'Mentioned in posting';

      if (/(required|must have|must-have|strong|proficient|essential|core)/.test(snippetLower)) {
        weight = 'Critical';
        weightReason = 'Marked required / core in JD';
      } else if (exactResult.count >= 3) {
        weight = 'Critical';
        weightReason = `Repeated ${exactResult.count}× in JD`;
      } else if (/(preferred|nice to have|bonus|plus|hands-on|familiar)/.test(snippetLower)) {
        weight = 'Medium';
        weightReason = 'Listed as preferred / bonus';
      } else if (exactResult.count === 2 || /(experience|solid|working knowledge)/.test(snippetLower)) {
        weight = 'High';
        weightReason = exactResult.count === 2 ? 'Mentioned 2× in JD' : 'Highlighted experience';
      }

      detected.push({
        ...skill,
        weight,
        weightReason,
        jdMentions: exactResult.count,
        jdSnippet,
      });
    }
  }

  const weightRank = { Critical: 0, High: 1, Medium: 2 };
  detected.sort((a, b) => weightRank[a.weight] - weightRank[b.weight] || b.jdMentions - a.jdMentions);

  const topIds = detected.slice(0, 6).map((s) => s.id);
  const projectA = {
    title: `${customTitle} Core Portfolio Build`,
    difficulty: 'Intermediate',
    description: `Create a documented, deployed project directly showcasing ${detected
      .slice(0, 3)
      .map((s) => s.name)
      .join(', ')} with clean architecture and automated checks.`,
    skills: topIds.slice(0, 4),
  };
  const projectB = {
    title: 'Reliability & Case-Study Companion',
    difficulty: 'Starter+',
    description:
      'Add real tests, performance notes, and a short architecture write-up covering the secondary skills mentioned in your target job description.',
    skills: topIds.slice(2, 6).length > 0 ? topIds.slice(2, 6) : topIds,
  };

  return {
    id: 'custom-jd',
    title: customTitle.trim() || 'Custom Target Role',
    shortTitle: (customTitle.trim() || 'Custom JD').slice(0, 18),
    summary: `Extracted ${detected.length} skills directly from your pasted job posting.`,
    level: 'Custom JD',
    isCustom: true,
    skills: detected,
    projects: [projectA, projectB],
  };
}

/**
 * Evaluates a resume against a role definition using synonym normalization
 * and returns exact verbatim resume line quotes for transparent score explanations.
 */
export function analyzeResumeForRole(resumeText, role) {
  const normalized = normalizeText(resumeText).toLowerCase();
  const lines = splitIntoEvidenceLines(resumeText);
  const hasResume = normalized.length >= 20;

  return (role?.skills || []).map((skill) => {
    const sampleKeywords = (skill.aliases || []).slice(0, 4);

    if (!hasResume) {
      return {
        ...skill,
        detectedStatus: 'missing',
        evidence: 'No resume analyzed yet',
        evidenceLines: [],
        matchedTerms: [],
        missingHint: `Look for terms like: ${sampleKeywords.join(', ')}`,
        mentions: 0,
      };
    }

    const exact = countMatches(normalized, skill.aliases || []);
    if (exact.count > 0) {
      const evidenceLines = findMatchingLines(lines, skill.aliases || [], 2);
      return {
        ...skill,
        detectedStatus: 'matched',
        evidence: `Found "${exact.matchedTerms.slice(0, 2).join('", "')}" (${exact.count}×)`,
        evidenceLines,
        matchedTerms: exact.matchedTerms,
        missingHint: '',
        mentions: exact.count,
      };
    }

    const partial = countMatches(normalized, skill.partialTerms || []);
    if (partial.count > 0) {
      const evidenceLines = findMatchingLines(lines, skill.partialTerms || [], 2);
      return {
        ...skill,
        detectedStatus: 'partial',
        evidence: `Adjacent match: "${partial.matchedTerms[0]}"`,
        evidenceLines,
        matchedTerms: partial.matchedTerms,
        missingHint: `To earn full credit, explicitly show: ${sampleKeywords.slice(0, 3).join(', ')}`,
        mentions: partial.count,
      };
    }

    return {
      ...skill,
      detectedStatus: 'missing',
      evidence: 'Not found in resume',
      evidenceLines: [],
      matchedTerms: [],
      missingHint: `Missing from resume. Expected keywords: ${sampleKeywords.slice(0, 3).join(', ')}`,
      mentions: 0,
    };
  });
}

/**
 * Combines base detected statuses with user overrides (Mark as Learned / In Progress / Missing)
 * and computes overall weighted score, per-skill earned points, counts, and 4-category radar data.
 */
export function computeReadinessMetrics(baseResults, overrides = {}) {
  const items = baseResults.map((skill) => {
    const status = overrides[skill.id] || skill.detectedStatus || 'missing';
    const maxPoints = WEIGHT_VALUES[skill.weight] || 1;
    const earnedPoints = maxPoints * (STATUS_MULTIPLIERS[status] ?? 0);
    return {
      ...skill,
      status,
      maxPoints,
      earnedPoints,
      isOverridden: Boolean(overrides[skill.id]),
    };
  });

  let earnedWeight = 0;
  let totalWeight = 0;
  const counts = { matched: 0, partial: 0, missing: 0 };

  const categoryBuckets = SKILL_CATEGORIES.reduce((acc, cat) => {
    acc[cat] = { earned: 0, total: 0, matched: 0, partial: 0, missing: 0, skillCount: 0 };
    return acc;
  }, {});

  for (const item of items) {
    earnedWeight += item.earnedPoints;
    totalWeight += item.maxPoints;
    counts[item.status] = (counts[item.status] || 0) + 1;

    const bucket = categoryBuckets[item.category];
    if (bucket) {
      bucket.earned += item.earnedPoints;
      bucket.total += item.maxPoints;
      bucket[item.status] += 1;
      bucket.skillCount += 1;
    }
  }

  const score = totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0;

  const radarData = SKILL_CATEGORIES.map((category) => {
    const bucket = categoryBuckets[category];
    const current = bucket.total > 0 ? Math.round((bucket.earned / bucket.total) * 100) : 0;
    return {
      category,
      shortCategory:
        category === 'Core Languages'
          ? 'Core Languages'
          : category === 'Frameworks & Tools'
            ? 'Frameworks'
            : category === 'CS Fundamentals'
              ? 'CS Basics'
              : 'Workflow',
      current,
      required: bucket.total > 0 ? 100 : 0,
      earnedPoints: bucket.earned,
      totalPoints: bucket.total,
      hasSkills: bucket.total > 0,
      matched: bucket.matched,
      partial: bucket.partial,
      missing: bucket.missing,
      totalSkills: bucket.skillCount,
    };
  });

  const weightRank = { Critical: 0, High: 1, Medium: 2 };
  const statusRank = { missing: 0, partial: 1, matched: 2 };
  const sortedItems = [...items].sort(
    (a, b) =>
      weightRank[a.weight] - weightRank[b.weight] ||
      statusRank[a.status] - statusRank[b.status] ||
      a.name.localeCompare(b.name)
  );

  return {
    items: sortedItems,
    score,
    earnedWeight,
    totalWeight,
    counts,
    totalSkills: items.length,
    radarData,
  };
}

function formatHourRange(hours) {
  if (hours <= 0) return 'Done';
  const low = Math.max(2, Math.round(hours * 0.8));
  const high = Math.max(low + 2, Math.round(hours * 1.15));
  if (high >= 40) {
    const weeksLow = Math.max(1, Math.floor(low / 10));
    const weeksHigh = Math.max(weeksLow + 1, Math.ceil(high / 10));
    return `~${weeksLow}–${weeksHigh} weeks (${low}–${high} hrs)`;
  }
  return `~${low}–${high} hrs`;
}

function buildPhaseProofProject(phaseLabel, skills, roleTitle) {
  const focus = skills.slice(0, 3);
  if (focus.length === 0) return null;
  const focusNames = focus.map((s) => s.name);

  if (phaseLabel === 'Phase 1') {
    return {
      id: 'proof-phase-1',
      title: `Core Foundations Mini-Build (${roleTitle})`,
      deliverable: `Build a small, working GitHub project demonstrating ${focusNames.join(', ')} with a concise README explaining what problem it solves and how to run it locally.`,
      checklist: focus.map((s) => `Apply ${s.name} in working code or documented lab notes`),
    };
  }
  if (phaseLabel === 'Phase 2') {
    return {
      id: 'proof-phase-2',
      title: `Applied Feature & Testing Upgrade`,
      deliverable: `Extend your Phase 1 project (or create a focused prototype) to integrate ${focusNames.join(', ')} plus verifiable test results or screenshots.`,
      checklist: focus.map((s) => `Verify ${s.name} works end-to-end with evidence in your repo`),
    };
  }
  return {
    id: 'proof-phase-3',
    title: `Polish, Deploy & Write Case Study`,
    deliverable: `Round out your portfolio with ${focusNames.join(', ')}, deploy a live demo or recorded walkthrough, and publish a 1-page architecture summary.`,
    checklist: focus.map((s) => `Document how you used ${s.name} and key trade-offs`),
  };
}

/**
 * Generates a 3-phase actionable learning roadmap with self-paced time estimates,
 * free resources, and a dedicated proof-of-skill mini-project per phase.
 */
export function generateRoadmapPhases(baseResults, overrides = {}, roleTitle = 'Target Role') {
  const gapSkills = baseResults
    .filter((skill) => skill.detectedStatus !== 'matched' || overrides[skill.id])
    .map((skill) => {
      const currentStatus = overrides[skill.id] || skill.detectedStatus;
      const baseHours = SKILL_STUDY_HOURS[skill.id] || 10;
      const estHours =
        currentStatus === 'matched'
          ? 0
          : currentStatus === 'partial'
            ? Math.max(3, Math.round(baseHours * 0.5))
            : baseHours;
      return {
        ...skill,
        status: currentStatus,
        baseHours,
        estHours,
      };
    });

  const sortSkills = (list) => {
    const statusOrder = { missing: 0, partial: 1, matched: 2 };
    return [...list].sort(
      (a, b) => statusOrder[a.status] - statusOrder[b.status] || a.name.localeCompare(b.name)
    );
  };

  const buildPhase = (id, label, title, subtitle, accent, rawList) => {
    const skills = sortSkills(rawList);
    const remainingHours = skills.reduce((sum, s) => sum + s.estHours, 0);
    return {
      id,
      label,
      title,
      subtitle,
      accent,
      skills,
      remainingHours,
      timeEstimate: formatHourRange(remainingHours),
      proofProject: buildPhaseProofProject(label, skills, roleTitle),
    };
  };

  return [
    buildPhase(
      'phase-1',
      'Phase 1',
      'Critical Gaps',
      'Highest weight toward your score and core screening requirements.',
      'critical',
      gapSkills.filter((s) => s.weight === 'Critical')
    ),
    buildPhase(
      'phase-2',
      'Phase 2',
      'High-Impact Skills',
      'Applied engineering depth that turns a passable profile into a strong match.',
      'high',
      gapSkills.filter((s) => s.weight === 'High')
    ),
    buildPhase(
      'phase-3',
      'Phase 3',
      'Polish & Projects',
      'Secondary tools and workflow polish to round out your portfolio.',
      'medium',
      gapSkills.filter((s) => s.weight === 'Medium')
    ),
  ];
}

/**
 * Generates a clean Markdown summary of the current SkillGap report and roadmap.
 */
export function generateMarkdownReport({ role, metrics, roadmapPhases, notes = {}, hasResume = false }) {
  const now = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const lines = [
    `# SkillGap Radar Report — ${role.title}`,
    ``,
    `- **Generated:** ${now}`,
    `- **Status:** ${hasResume ? `${metrics.score}% match (${metrics.earnedWeight}/${metrics.totalWeight} weighted points)` : 'No resume / skill ratings saved yet'}`,
    ...(hasResume
      ? [
          `- **Skill Breakdown:** ${metrics.counts.matched} Matched · ${metrics.counts.partial} Partial · ${metrics.counts.missing} To Learn (of ${metrics.totalSkills} total)`,
        ]
      : []),
    ``,
  ];

  if (hasResume) {
    lines.push(
      `## Category Readiness`,
      ``,
      `| Category | Current | Points | Matched | Partial | Missing |`,
      `| :--- | ---: | ---: | ---: | ---: | ---: |`,
      ...metrics.radarData.map(
        (d) =>
          `| ${d.category} | ${d.current}% | ${d.earnedPoints}/${d.totalPoints} | ${d.matched} | ${d.partial} | ${d.missing} |`
      ),
      ``
    );
  }

  lines.push(`## Actionable Learning Roadmap`, ``);

  for (const phase of roadmapPhases) {
    lines.push(`### ${phase.label}: ${phase.title} (${phase.timeEstimate})`);
    if (phase.skills.length === 0) {
      lines.push(`_No remaining skills in this phase._`, ``);
      continue;
    }
    for (const skill of phase.skills) {
      const check = skill.status === 'matched' ? 'x' : ' ';
      const statusLabel =
        skill.status === 'matched'
          ? 'Completed'
          : skill.status === 'partial'
            ? 'In Progress'
            : 'To Learn';
      lines.push(`- [${check}] **${skill.name}** (${skill.weight} · ${statusLabel} · ~${skill.baseHours}h)`);
      if (skill.evidenceLines?.length) {
        lines.push(`  - Resume evidence (L${skill.evidenceLines[0].lineNumber}): "${skill.evidenceLines[0].text}"`);
      } else if (skill.missingHint) {
        lines.push(`  - ${skill.missingHint}`);
      }
      if (skill.resources?.length) {
        const resLinks = skill.resources.map((r) => `[${r.label}](${r.url})`).join(' · ');
        lines.push(`  - Resources: ${resLinks}`);
      }
      if (notes[skill.id]?.trim()) {
        lines.push(`  - Notes: ${notes[skill.id].trim().replace(/\n+/g, ' ')}`);
      }
    }
    if (phase.proofProject) {
      lines.push(``, `**Proof Project:** ${phase.proofProject.title} — ${phase.proofProject.deliverable}`);
    }
    lines.push(``);
  }

  return lines.join('\n');
}
