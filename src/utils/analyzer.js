import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  SKILL_CATEGORIES,
  SKILL_LIBRARY,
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
        const pageText = textContent.items
          .map((item) => ('str' in item ? item.str : ''))
          .join(' ');
        pages.push(pageText);
      }

      const fullText = pages.join('\n\n').replace(/[ \t]+/g, ' ').trim();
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
 * Dynamically extracts a custom target role object from any pasted Job Description.
 */
export function buildCustomRoleFromJD(jdText, customTitle = 'Custom Target Role') {
  const normalized = normalizeText(jdText).toLowerCase();
  const detected = [];

  for (const skill of Object.values(SKILL_LIBRARY)) {
    const exactResult = countMatches(normalized, skill.aliases);
    if (exactResult.count > 0) {
      let weight = 'Medium';
      if (exactResult.count >= 3) {
        weight = 'Critical';
      } else if (exactResult.count === 2) {
        weight = 'High';
      } else {
        // Check proximity to requirement keywords
        const firstHit = exactResult.matchedTerms[0];
        const idx = normalized.indexOf(firstHit.toLowerCase());
        const snippet = normalized.slice(Math.max(0, idx - 60), idx + firstHit.length + 60);
        if (/(required|must have|strong|proficient|experience with|essential|core)/.test(snippet)) {
          weight = 'Critical';
        } else if (/(preferred|hands-on|solid|knowledge of|familiar)/.test(snippet)) {
          weight = 'High';
        }
      }

      detected.push({
        ...skill,
        weight,
        jdMentions: exactResult.count,
      });
    }
  }

  // Sort by importance so custom role cards are cleanly ordered
  const weightRank = { Critical: 0, High: 1, Medium: 2 };
  detected.sort((a, b) => weightRank[a.weight] - weightRank[b.weight] || b.jdMentions - a.jdMentions);

  // Pick 2 practical mini-projects tailored to the top skills found in the JD
  const topIds = detected.slice(0, 6).map((s) => s.id);
  const projectA = {
    title: `${customTitle} Core Portfolio Build`,
    difficulty: 'Intermediate',
    duration: '14–18 hrs',
    description: `Create a documented, deployed project directly showcasing ${detected
      .slice(0, 3)
      .map((s) => s.name)
      .join(', ')} with clean architecture and automated checks.`,
    skills: topIds.slice(0, 4),
  };
  const projectB = {
    title: 'Reliability & Case-Study Companion',
    difficulty: 'Starter+',
    duration: '10–14 hrs',
    description:
      'Add real tests, performance notes, and a short architecture write-up covering the secondary skills mentioned in your target job description.',
    skills: topIds.slice(2, 6).length > 0 ? topIds.slice(2, 6) : topIds,
  };

  return {
    id: 'custom-jd',
    title: customTitle.trim() || 'Custom Target Role',
    shortTitle: (customTitle.trim() || 'Custom JD').slice(0, 18),
    summary: `Dynamically extracted ${detected.length} technical skills from your pasted job description.`,
    level: 'Custom JD',
    avgPrepWeeks: detected.length >= 10 ? '5–8 weeks' : '2–5 weeks',
    isCustom: true,
    skills: detected,
    projects: [projectA, projectB],
  };
}

/**
 * Evaluates a resume string against a role definition using synonym normalization
 * and returns transparent match evidence per skill.
 */
export function analyzeResumeForRole(resumeText, role) {
  const normalized = normalizeText(resumeText).toLowerCase();
  const hasResume = normalized.length >= 20;

  const skillResults = (role?.skills || []).map((skill) => {
    if (!hasResume) {
      return {
        ...skill,
        detectedStatus: 'missing',
        evidence: 'No resume analyzed yet',
        mentions: 0,
      };
    }

    const exact = countMatches(normalized, skill.aliases || []);
    if (exact.count > 0) {
      return {
        ...skill,
        detectedStatus: 'matched',
        evidence: `Found "${exact.matchedTerms.slice(0, 2).join('", "')}" (${exact.count}×)`,
        mentions: exact.count,
      };
    }

    const partial = countMatches(normalized, skill.partialTerms || []);
    if (partial.count > 0) {
      return {
        ...skill,
        detectedStatus: 'partial',
        evidence: `Related context: "${partial.matchedTerms[0]}"`,
        mentions: partial.count,
      };
    }

    return {
      ...skill,
      detectedStatus: 'missing',
      evidence: 'Not detected in resume',
      mentions: 0,
    };
  });

  return skillResults;
}

/**
 * Combines base detected statuses with user overrides (Mark as Learned / In Progress / Missing)
 * and computes overall score, counts, and 4-category radar chart data.
 */
export function computeReadinessMetrics(baseResults, overrides = {}) {
  const items = baseResults.map((skill) => {
    const status = overrides[skill.id] || skill.detectedStatus || 'missing';
    return {
      ...skill,
      status,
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
    const w = WEIGHT_VALUES[item.weight] || 1;
    const mult = STATUS_MULTIPLIERS[item.status] ?? 0;

    earnedWeight += w * mult;
    totalWeight += w;
    counts[item.status] = (counts[item.status] || 0) + 1;

    const bucket = categoryBuckets[item.category];
    if (bucket) {
      bucket.earned += w * mult;
      bucket.total += w;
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
    counts,
    totalSkills: items.length,
    radarData,
    remainingHours: items
      .filter((i) => i.status !== 'matched')
      .reduce((sum, i) => sum + (i.status === 'partial' ? Math.round(i.hours * 0.5) : i.hours), 0),
  };
}

/**
 * Generates a 3-phase actionable learning roadmap strictly from skills that were
 * initially missing/partial (keeping newly completed ones visible so users can check/uncheck).
 */
export function generateRoadmapPhases(baseResults, overrides = {}) {
  const gapSkills = baseResults
    .filter((skill) => skill.detectedStatus !== 'matched' || overrides[skill.id])
    .map((skill) => {
      const currentStatus = overrides[skill.id] || skill.detectedStatus;
      return {
        ...skill,
        status: currentStatus,
        effectiveHours: currentStatus === 'partial' ? Math.max(2, Math.round(skill.hours * 0.5)) : skill.hours,
      };
    });

  const sortSkills = (list) => {
    const statusOrder = { missing: 0, partial: 1, matched: 2 };
    return [...list].sort(
      (a, b) => statusOrder[a.status] - statusOrder[b.status] || b.hours - a.hours
    );
  };

  const phase1 = sortSkills(gapSkills.filter((s) => s.weight === 'Critical'));
  const phase2 = sortSkills(gapSkills.filter((s) => s.weight === 'High'));
  const phase3 = sortSkills(gapSkills.filter((s) => s.weight === 'Medium'));

  return [
    {
      id: 'phase-1',
      label: 'Phase 1',
      title: 'Critical Gaps',
      subtitle: 'Highest impact on interview screening and day-one readiness. Start here first.',
      accent: 'critical',
      skills: phase1,
    },
    {
      id: 'phase-2',
      label: 'Phase 2',
      title: 'High-Impact Skills',
      subtitle: 'Strongly expected capabilities that separate standout candidates from the pool.',
      accent: 'high',
      skills: phase2,
    },
    {
      id: 'phase-3',
      label: 'Phase 3',
      title: 'Polish & Projects',
      subtitle: 'Round out your profile and consolidate everything into portfolio-ready builds.',
      accent: 'medium',
      skills: phase3,
    },
  ];
}

/**
 * Generates a clean Markdown summary of the current SkillGap report and roadmap.
 */
export function generateMarkdownReport({ role, metrics, roadmapPhases, notes = {} }) {
  const now = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const lines = [
    `# SkillGap Radar Report — ${role.title}`,
    ``,
    `- **Generated:** ${now}`,
    `- **Readiness Score:** ${metrics.score}%`,
    `- **Skill Breakdown:** ${metrics.counts.matched} Matched · ${metrics.counts.partial} Partial · ${metrics.counts.missing} Missing (of ${metrics.totalSkills} total)`,
    `- **Estimated Learning Time Remaining:** ~${metrics.remainingHours} hours`,
    ``,
    `## Category Readiness`,
    ``,
    `| Category | Current | Target | Matched | Partial | Missing |`,
    `| :--- | ---: | ---: | ---: | ---: | ---: |`,
    ...metrics.radarData.map(
      (d) =>
        `| ${d.category} | ${d.current}% | ${d.required}% | ${d.matched} | ${d.partial} | ${d.missing} |`
    ),
    ``,
    `## Actionable Learning Roadmap`,
    ``,
  ];

  for (const phase of roadmapPhases) {
    lines.push(`### ${phase.label}: ${phase.title}`);
    if (phase.skills.length === 0) {
      lines.push(`_No remaining gaps in this phase._`, ``);
      continue;
    }
    for (const skill of phase.skills) {
      const check = skill.status === 'matched' ? 'x' : ' ';
      const statusLabel =
        skill.status === 'matched'
          ? 'Completed'
          : skill.status === 'partial'
            ? 'In Progress'
            : 'Missing';
      lines.push(
        `- [${check}] **${skill.name}** (${skill.weight} · ${statusLabel} · ~${skill.effectiveHours}h)`
      );
      if (skill.resources?.length) {
        const resLinks = skill.resources.map((r) => `[${r.label}](${r.url})`).join(' · ');
        lines.push(`  - Resources: ${resLinks}`);
      }
      if (notes[skill.id]?.trim()) {
        lines.push(`  - Notes: ${notes[skill.id].trim().replace(/\n+/g, ' ')}`);
      }
    }
    lines.push(``);
  }

  if (role.projects?.length) {
    lines.push(`## Recommended Portfolio Mini-Projects`, ``);
    role.projects.forEach((p, idx) => {
      lines.push(`### ${idx + 1}. ${p.title} (${p.difficulty} · ${p.duration})`);
      lines.push(p.description, ``);
    });
  }

  return lines.join('\n');
}
