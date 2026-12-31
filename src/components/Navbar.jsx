import {
  Radar,
  LayoutDashboard,
  FileSearch,
  Map,
  BookOpen,
  TrendingUp,
  Sparkles,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Explore', icon: LayoutDashboard },
  { id: 'analyze', label: 'Analyze', icon: FileSearch },
  { id: 'roadmap', label: 'Roadmap', icon: Map },
  { id: 'resources', label: 'Resources', icon: BookOpen },
  { id: 'progress', label: 'Progress', icon: TrendingUp },
];

export default function Navbar({
  activeView,
  onNavigate,
  onOpenQuiz,
}) {
  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#E4E8E3] bg-white/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Bold Brand */}
        <button
          id="nav-brand-home"
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="flex shrink-0 items-center gap-2.5 text-left transition-opacity hover:opacity-85"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0C261D] text-[#34D399] shadow-sm">
            <Radar className="h-5 w-5" strokeWidth={2.2} />
          </div>
          <span className="text-[16px] font-bold tracking-tight text-[#0C261D]">
            SkillGap<span className="text-[#F25C3B]">.</span>
          </span>
        </button>

        {/* Clean Desktop Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 rounded-xl bg-[#F3F5F2] p-1 md:flex"
        >
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activeView === id;
            return (
              <button
                key={id}
                id={`nav-tab-${id}`}
                type="button"
                onClick={() => onNavigate(id)}
                className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-[13.5px] font-semibold transition-all ${
                  active
                    ? 'bg-[#0C261D] text-white shadow-xs'
                    : 'text-[#4B5B51] hover:bg-white/70 hover:text-[#0C261D]'
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${active ? 'text-[#34D399]' : 'text-[#6A7B70]'}`}
                  strokeWidth={2}
                />
                {label}
              </button>
            );
          })}
        </nav>

        {/* Single Pop CTA */}
        <button
          id="nav-quiz-cta"
          type="button"
          onClick={onOpenQuiz}
          className="btn-tactile inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#F25C3B] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#DC4828]"
        >
          <Sparkles className="h-3.5 w-3.5" />
          Skill Check
        </button>
      </div>

      {/* Mobile Nav */}
      <nav
        aria-label="Mobile navigation"
        className="flex items-center justify-around border-t border-[#EDF0EC] bg-white px-1 py-1.5 md:hidden"
      >
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeView === id;
          return (
            <button
              key={id}
              id={`nav-mobile-${id}`}
              type="button"
              onClick={() => onNavigate(id)}
              className={`flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1.5 text-[10.5px] font-semibold transition-colors ${
                active
                  ? 'bg-[#0C261D] text-white'
                  : 'text-[#5C6C62] hover:text-[#0C261D]'
              }`}
            >
              <Icon
                className={`h-4 w-4 ${active ? 'text-[#34D399]' : ''}`}
                strokeWidth={2}
              />
              {label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
