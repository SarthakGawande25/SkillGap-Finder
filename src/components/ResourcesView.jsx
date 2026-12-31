import { useMemo, useState } from 'react';
import {
  BookOpen,
  ExternalLink,
  Search,
  Globe,
  Star,
} from 'lucide-react';
import { EDUCATIONAL_PLATFORMS, PLATFORM_CATEGORIES } from '../data/roles';
import campusBanner from '../assets/campus-courtyard.jpg';

const CAT_ACCENTS = {
  'Computer Science': 'bg-[#FFF0EC] text-[#C93B1D] border-[#FBC9BE]',
  'Web Development': 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
  'Data & AI': 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A]',
  Cybersecurity: 'bg-[#FFF1F2] text-[#BE123C] border-[#FECDD3]',
  'Interactive Practice': 'bg-[#F0FDFA] text-[#0F766E] border-[#99F6E4]',
};

export default function ResourcesView({ bookmarks = [], onToggleBookmark }) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [query, setQuery] = useState('');

  const filteredPlatforms = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EDUCATIONAL_PLATFORMS.filter((site) => {
      const catMatch =
        selectedCategory === 'All'
          ? true
          : selectedCategory === 'Saved'
            ? bookmarks.includes(site.id)
            : site.category === selectedCategory;
      const textMatch =
        !q ||
        site.name.toLowerCase().includes(q) ||
        site.description.toLowerCase().includes(q) ||
        site.category.toLowerCase().includes(q) ||
        site.domain.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [selectedCategory, query, bookmarks]);

  const filterTabs = [...PLATFORM_CATEGORIES, `Saved`];

  return (
    <div className="view-enter mx-auto max-w-7xl space-y-6 px-4 py-7 sm:px-6 lg:px-8">
      {/* Bold Courtyard Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-[#0C261D] shadow-md">
        <img
          src={campusBanner}
          alt="Sunlit university courtyard library"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(96deg, rgba(12,38,29,0.92) 0%, rgba(12,38,29,0.72) 56%, rgba(12,38,29,0.28) 100%)',
          }}
        />
        <div className="relative px-6 py-10 sm:px-10 sm:py-12">
          <h1 className="max-w-xl text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
            Free Learning Platforms
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/85 sm:text-base">
            Explore open universities, official documentation, and interactive labs. Star
            any site to keep it on your study shelf.
          </p>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="editorial-card flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:px-5">
        <div className="flex flex-wrap items-center gap-1.5">
          {filterTabs.map((category) => {
            const active = selectedCategory === category;
            const isSavedTab = category === 'Saved';
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                  active
                    ? isSavedTab
                      ? 'bg-[#F59E0B] text-white shadow-xs'
                      : 'bg-[#0C261D] text-white shadow-xs'
                    : 'bg-[#F3F5F2] text-[#4A5A50] hover:bg-[#E5EBE4]'
                }`}
              >
                {isSavedTab && <Star className={`h-3 w-3 ${active ? 'fill-white' : ''}`} />}
                {isSavedTab ? `Saved (${bookmarks.length})` : category}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7A8B7F]" />
          <label htmlFor="resource-search" className="sr-only">
            Search educational websites
          </label>
          <input
            id="resource-search"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search platforms..."
            className="h-9.5 w-full rounded-xl border border-[#DCE2DA] bg-white pl-9 pr-3 text-[13px] text-[#0C261D] placeholder:text-[#8E9C92] focus:border-[#059669]"
          />
        </div>
      </section>

      {/* Grid */}
      {filteredPlatforms.length === 0 ? (
        <div className="editorial-card px-6 py-12 text-center">
          <BookOpen className="mx-auto h-8 w-8 text-[#059669]" />
          <h2 className="mt-3 text-sm font-bold text-[#0C261D]">
            {selectedCategory === 'Saved'
              ? 'No bookmarked sites yet'
              : 'No matching platforms found'}
          </h2>
          <p className="mt-1 text-xs text-[#607065]">
            {selectedCategory === 'Saved'
              ? 'Tap the star icon on any platform to save it here.'
              : 'Try clearing your search term or switching categories.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredPlatforms.map((site) => {
            const saved = bookmarks.includes(site.id);
            const badge =
              CAT_ACCENTS[site.category] ||
              'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]';
            return (
              <article
                key={site.id}
                className="editorial-card-interactive flex flex-col justify-between p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${badge}`}>
                      {site.category}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(site.id, site.name)}
                      aria-label={saved ? `Remove ${site.name} bookmark` : `Bookmark ${site.name}`}
                      className={`rounded-lg p-1.5 transition-colors ${
                        saved
                          ? 'bg-[#FFFBEB] text-[#F59E0B]'
                          : 'text-[#9BA9A0] hover:bg-[#F3F5F2] hover:text-[#F59E0B]'
                      }`}
                    >
                      <Star className={`h-4 w-4 ${saved ? 'fill-[#F59E0B]' : ''}`} />
                    </button>
                  </div>

                  <h2 className="mt-3 text-base font-bold text-[#0C261D]">
                    {site.name}
                  </h2>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs font-semibold text-[#0D9488]">
                    <Globe className="h-3.5 w-3.5" />
                    {site.domain}
                  </p>
                  <p className="mt-2.5 text-[13px] leading-relaxed text-[#526257]">
                    {site.description}
                  </p>
                </div>

                <div className="mt-4 border-t border-[#EFF2EE] pt-3">
                  <a
                    href={site.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-tactile inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0C261D] px-3.5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#059669]"
                  >
                    Visit {site.name}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
