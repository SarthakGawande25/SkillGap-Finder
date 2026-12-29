import {
  Radar,
  LayoutDashboard,
  FileSearch,
  Map,
  BookOpen,
  TrendingUp,
  Target,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'analyze', label: 'Analyze', icon: FileSearch },
  { id: 'roadmap', label: 'Roadmap', icon: Map },
  { id: 'resources', label: 'Resources', icon: BookOpen },
  { id: 'progress', label: 'Progress', icon: TrendingUp },
];

export default function Navbar({
  activeView,
  onNavigate,
  activeRole,
  readinessScore,
  hasResume,
}) {
  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#E2E8E2]/90 bg-white/88 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          id="nav-brand-home"
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="flex shrink-0 items-center gap-2.5 text-left transition-opacity hover:opacity-85"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#4A7C59] text-white shadow-sm">
            <Radar className="h-5 w-5" strokeWidth={2} />
          </div>
          <div className="leading-tight">
            <span className="block text-[15px] font-semibold tracking-tight text-[#1A241D]">
              SkillGap Radar
            </span>
            <span className="hidden text-[11px] font-medium text-[#708075] sm:block">
              Learning &amp; Career Hub
            </span>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 rounded-xl bg-[#F2F6F2]/90 p-1 md:flex"
        >
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeView === id;
            return (
              <button
                key={id}
                id={`nav-tab-${id}`}
                type="button"
                onClick={() => onNavigate(id)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13.5px] font-medium transition-all ${
                  active
                    ? 'bg-white text-[#1A241D] shadow-xs'
                    : 'text-[#56665B] hover:text-[#1A241D]'
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${active ? 'text-[#4A7C59]' : 'text-[#748479]'}`}
                  strokeWidth={1.9}
                />
                {label}
              </button>
            );
          })}
        </nav>

        {/* Active Role & Status Pill */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            id="nav-role-pill"
            type="button"
            onClick={() => onNavigate('analyze')}
            title={`Active target role: ${activeRole.title}`}
            className="hidden items-center gap-1.5 rounded-full border border-[#E2E8E2] bg-[#F8FAF8] px-3 py-1.5 text-xs font-medium text-[#3F4F44] transition-colors hover:border-[#C8D6CA] hover:bg-[#EAF2EC]/60 lg:flex"
          >
            <Target className="h-3.5 w-3.5 text-[#4A7C59]" />
            <span className="max-w-[155px] truncate">{activeRole.shortTitle || activeRole.title}</span>
          </button>

          <button
            id="nav-readiness-pill"
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-1.5 rounded-full border border-[#CFE0D4] bg-[#EAF2EC] px-3 py-1.5 text-xs font-semibold text-[#335B40] transition-colors hover:bg-[#DFECE3]"
          >
            <span className={`h-2 w-2 rounded-full ${hasResume ? 'bg-[#4A7C59]' : 'bg-[#8DA895]'}`} />
            <span className="tabular-nums">
              {hasResume ? `${readinessScore}% Ready` : 'DB Ready'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      <nav
        aria-label="Mobile navigation"
        className="flex items-center justify-around border-t border-[#EDF1ED] bg-white/95 px-1 py-1.5 md:hidden"
      >
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeView === id;
          return (
            <button
              key={id}
              id={`nav-mobile-${id}`}
              type="button"
              onClick={() => onNavigate(id)}
              className={`flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1.5 text-[10.5px] font-medium transition-colors ${
                active
                  ? 'bg-[#EAF2EC] text-[#355E42]'
                  : 'text-[#627267] hover:text-[#1A241D]'
              }`}
            >
              <Icon className="h-4 w-4" strokeWidth={1.9} />
              {label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
