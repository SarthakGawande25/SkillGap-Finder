import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  Sparkles,
  GitCompare,
  Timer,
  ArrowRight,
  ExternalLink,
  Layers,
  BookOpen,
  Compass,
} from 'lucide-react';
import { JOB_ROLES, EDUCATIONAL_PLATFORMS } from '../data/roles';

export default function CommandPalette({
  open,
  onClose,
  onNavigate,
  onSelectRole,
  onOpenQuiz,
  onOpenCompare,
  onOpenTimer,
}) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const t = setTimeout(() => inputRef.current?.focus(), 20);
    return () => clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const items = useMemo(() => {
    const actions = [
      {
        id: 'act-quiz',
        group: 'Quick Actions',
        label: 'Start Quick Skill Check (Flashcards & Quiz)',
        keywords: 'flashcards quiz test study check',
        icon: Sparkles,
        accent: '#F25C3B',
        run: () => onOpenQuiz(),
      },
      {
        id: 'act-compare',
        group: 'Quick Actions',
        label: 'Compare Two Tracks Side-by-Side',
        keywords: 'compare diff roles overlap',
        icon: GitCompare,
        accent: '#0D9488',
        run: () => onOpenCompare(),
      },
      {
        id: 'act-timer',
        group: 'Quick Actions',
        label: 'Open Focus Study Timer (Pomodoro)',
        keywords: 'timer pomodoro focus clock sprint',
        icon: Timer,
        accent: '#F59E0B',
        run: () => onOpenTimer(),
      },
    ];

    const views = [
      { id: 'v-dash', group: 'Navigate', label: 'Explore Landing & Tracks', view: 'dashboard' },
      { id: 'v-analyze', group: 'Navigate', label: 'Analyze Resume / Custom JD', view: 'analyze' },
      { id: 'v-roadmap', group: 'Navigate', label: 'Learning Roadmap & Skill Path', view: 'roadmap' },
      { id: 'v-resources', group: 'Navigate', label: 'Free Educational Websites', view: 'resources' },
      { id: 'v-progress', group: 'Navigate', label: 'Progress & Export Report', view: 'progress' },
    ].map((v) => ({
      ...v,
      keywords: v.label.toLowerCase(),
      icon: Compass,
      accent: '#059669',
      run: () => onNavigate(v.view),
    }));

    const tracks = JOB_ROLES.map((r) => ({
      id: `track-${r.id}`,
      group: 'Career Tracks',
      label: r.title,
      keywords: `${r.title} ${r.summary}`.toLowerCase(),
      icon: Layers,
      accent: '#0C261D',
      run: () => {
        onSelectRole(r.id);
        onNavigate('dashboard');
      },
    }));

    const sites = EDUCATIONAL_PLATFORMS.map((s) => ({
      id: `site-${s.id}`,
      group: 'Educational Websites',
      label: `${s.name} (${s.domain})`,
      keywords: `${s.name} ${s.category} ${s.domain}`.toLowerCase(),
      icon: BookOpen,
      accent: '#0D9488',
      external: s.url,
    }));

    return [...actions, ...views, ...tracks, ...sites];
  }, [onNavigate, onOpenCompare, onOpenQuiz, onOpenTimer, onSelectRole]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items.slice(0, 12);
    return items.filter(
      (i) =>
        i.label.toLowerCase().includes(q) ||
        i.group.toLowerCase().includes(q) ||
        (i.keywords && i.keywords.includes(q))
    );
  }, [items, query]);

  const groups = useMemo(() => {
    const map = new Map();
    for (const item of filtered) {
      if (!map.has(item.group)) map.set(item.group, []);
      map.get(item.group).push(item);
    }
    return Array.from(map.entries());
  }, [filtered]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#0C261D]/60 px-4 pt-[12vh] backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border-2 border-[#0C261D]/20 bg-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-[#E5E8E3] px-4 py-3.5">
          <Search className="h-4.5 w-4.5 text-[#059669]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a track, tool, quiz, or learning site..."
            className="w-full bg-transparent text-sm font-medium text-[#0C261D] placeholder:text-[#8E9C92] focus:outline-none"
          />
          <kbd className="rounded-md border border-[#DCE2DA] bg-[#F4F6F3] px-2 py-0.5 text-[10px] font-bold text-[#5C6C62]">
            ESC
          </kbd>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2">
          {groups.length === 0 ? (
            <p className="px-4 py-8 text-center text-xs text-[#647569]">
              No matches for “{query}”.
            </p>
          ) : (
            groups.map(([groupName, groupItems]) => (
              <div key={groupName} className="mb-2 last:mb-0">
                <p className="px-3 py-1.5 text-[10.5px] font-extrabold uppercase tracking-wider text-[#7A8B7F]">
                  {groupName}
                </p>
                <ul className="space-y-0.5">
                  {groupItems.map((item) => {
                    const Icon = item.icon;
                    if (item.external) {
                      return (
                        <li key={item.id}>
                          <a
                            href={item.external}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={onClose}
                            className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#1A2D24] transition-colors hover:bg-[#F0FDFA]"
                          >
                            <span className="flex items-center gap-2.5">
                              <Icon className="h-4 w-4" style={{ color: item.accent }} />
                              {item.label}
                            </span>
                            <ExternalLink className="h-3.5 w-3.5 text-[#0D9488]" />
                          </a>
                        </li>
                      );
                    }
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            item.run();
                          }}
                          className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-[#1A2D24] transition-colors hover:bg-[#ECFDF5]"
                        >
                          <span className="flex items-center gap-2.5">
                            <Icon className="h-4 w-4" style={{ color: item.accent }} />
                            {item.label}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 text-[#9AA99F]" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
