import { useMemo, useState } from 'react';
import {
  BookOpen,
  ExternalLink,
  Search,
  Globe,
  GraduationCap,
} from 'lucide-react';
import { EDUCATIONAL_PLATFORMS, PLATFORM_CATEGORIES } from '../data/roles';
import campusBanner from '../assets/campus-courtyard.jpg';

export default function ResourcesView() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [query, setQuery] = useState('');

  const filteredPlatforms = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EDUCATIONAL_PLATFORMS.filter((site) => {
      const catMatch =
        selectedCategory === 'All' || site.category === selectedCategory;
      const textMatch =
        !q ||
        site.name.toLowerCase().includes(q) ||
        site.description.toLowerCase().includes(q) ||
        site.category.toLowerCase().includes(q) ||
        site.domain.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [selectedCategory, query]);

  return (
    <div className="view-enter mx-auto max-w-7xl space-y-6 px-4 py-7 sm:px-6 lg:px-8">
      {/* Editorial Academic Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-[#DAE4DA] shadow-xs">
        <img
          src={campusBanner}
          alt="Sunlit university courtyard library"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(100deg, rgba(248,250,248,0.96) 0%, rgba(248,250,248,0.88) 54%, rgba(234,242,236,0.58) 100%)',
          }}
        />
        <div className="relative px-6 py-9 sm:px-9 sm:py-11">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[#C8DACD] bg-white/90 px-3 py-1 text-xs font-medium text-[#355E42]">
            <GraduationCap className="h-3.5 w-3.5 text-[#4A7C59]" />
            Curated Open Learning Directory
          </div>
          <h1 className="mt-3 max-w-xl text-2xl font-semibold tracking-tight text-[#1A241D] sm:text-3xl">
            Trusted Educational Websites
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#45564A]">
            Explore established, publicly accessible universities, nonprofit learning
            platforms, open documentation hubs, and hands-on practice labs referenced
            throughout SkillGap Radar.
          </p>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="editorial-card flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:px-5">
        <div className="flex flex-wrap items-center gap-1.5">
          {PLATFORM_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                  active
                    ? 'bg-[#4A7C59] text-white shadow-xs'
                    : 'bg-[#F2F6F2] text-[#4E5F53] hover:bg-[#E4EDE5] hover:text-[#1A241D]'
                }`}
              >
                {category}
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
            className="h-9.5 w-full rounded-xl border border-[#DCE5DC] bg-white pl-9 pr-3 text-[13px] text-[#1A241D] placeholder:text-[#8E9C92] focus:border-[#4A7C59]"
          />
        </div>
      </section>

      {/* Platform Cards Grid */}
      {filteredPlatforms.length === 0 ? (
        <div className="editorial-card px-6 py-12 text-center">
          <BookOpen className="mx-auto h-8 w-8 text-[#7C9A84]" />
          <h2 className="mt-3 text-sm font-semibold text-[#1A241D]">
            No matching platforms found
          </h2>
          <p className="mt-1 text-xs text-[#66766B]">
            Try clearing your search term or switching back to All categories.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredPlatforms.map((site) => (
            <article
              key={site.id}
              className="editorial-card-interactive flex flex-col justify-between p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-full bg-[#EAF2EC] px-2.5 py-0.5 text-[11px] font-semibold text-[#315B3E]">
                    {site.category}
                  </span>
                  <span className="text-[11px] font-medium text-[#6C7D71]">
                    {site.access}
                  </span>
                </div>

                <h2 className="mt-3 text-base font-semibold text-[#1A241D]">
                  {site.name}
                </h2>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-[#4A7C59]">
                  <Globe className="h-3.5 w-3.5" />
                  {site.domain}
                </p>
                <p className="mt-2.5 text-[13px] leading-relaxed text-[#526257]">
                  {site.description}
                </p>
              </div>

              <div className="mt-4 border-t border-[#EFF3EF] pt-3">
                <a
                  href={site.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-[#D4E2D7] bg-[#F6FAF7] px-3.5 py-2 text-xs font-semibold text-[#2E573B] transition-colors hover:border-[#4A7C59] hover:bg-[#EAF2EC]"
                >
                  Visit {site.name}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
