import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search, X } from 'lucide-react';
import { CHARACTERS } from '../data/characters.ts';
import { CLANS } from '../data/clans.ts';
import { VILLAGES } from '../data/villages.ts';
import { JUTSU_LIST } from '../data/jutsu.ts';
import { ORGANIZATIONS } from '../data/organizations.ts';
import { EmptyState, MetadataLine } from '../components/shared/UI.tsx';

const SUGGESTIONS = ['Naruto', 'Uchiha', 'Rasengan', 'Konohagakure', 'Akatsuki', 'Sharingan'];

export function SearchPage() {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();

  const results = useMemo(() => {
    if (!q) return null;
    return {
      characters: CHARACTERS.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.villageName.toLowerCase().includes(q) ||
          (c.clanName && c.clanName.toLowerCase().includes(q)) ||
          c.aliases.some((a) => a.toLowerCase().includes(q)),
      ),
      clans: CLANS.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q) ||
          (c.kekkeiGenkai && c.kekkeiGenkai.toLowerCase().includes(q)),
      ),
      villages: VILLAGES.filter(
        (v) =>
          v.name.toLowerCase().includes(q) ||
          v.englishName.toLowerCase().includes(q) ||
          v.country.toLowerCase().includes(q),
      ),
      jutsu: JUTSU_LIST.filter(
        (j) =>
          j.name.toLowerCase().includes(q) ||
          j.category.toLowerCase().includes(q) ||
          j.description.toLowerCase().includes(q),
      ),
      orgs: ORGANIZATIONS.filter(
        (o) => o.name.toLowerCase().includes(q) || o.description.toLowerCase().includes(q),
      ),
    };
  }, [q]);

  const totalCount = results
    ? results.characters.length + results.clans.length + results.villages.length + results.jutsu.length + results.orgs.length
    : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 py-8 space-y-6">
      <div>
        <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#F47721]">Global Index</p>
        <h1 className="font-display text-4xl font-bold text-[#F4F4F6] mt-1">Search SHINOBIVERSE</h1>
      </div>

      <div className="relative">
        <Search className="w-5 h-5 text-[#989AA6] absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="search"
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search characters, clans, villages, jutsu, organizations..."
          className="w-full min-h-[52px] pl-12 pr-12 rounded-2xl bg-[#171923] border border-[#252836] text-base text-[#F4F4F6] placeholder-[#989AA6] focus:outline-none focus:border-[#F47721]"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[40px] min-w-[40px] flex items-center justify-center text-[#989AA6]"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {!results ? (
        <div className="space-y-3">
          <p className="text-xs font-semibold text-[#989AA6]">Suggested Searches</p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setQuery(s)}
                className="px-3.5 min-h-[40px] rounded-xl bg-[#171923] border border-[#252836] hover:border-[#F47721]/60 text-sm text-[#F4F4F6]"
              >
                {s}
              </button>
            ))}
          </div>
          <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <Link to="/anime-manga" className="rounded-xl bg-[#111219] border border-[#252836] p-4 hover:border-[#F47721]/50">
              Browse Live Anime & Manga Catalogue
            </Link>
            <Link to="/news" className="rounded-xl bg-[#111219] border border-[#252836] p-4 hover:border-[#F47721]/50">
              Search Latest RSS News Headlines
            </Link>
          </div>
        </div>
      ) : totalCount === 0 ? (
        <EmptyState
          title="No matches found"
          description={`Nothing in the core archive matched "${query}". Try searching a character name, clan, village, or chakra nature.`}
        />
      ) : (
        <div className="space-y-6">
          <p className="text-xs text-[#989AA6] tabular-nums">{totalCount} result(s) across SHINOBIVERSE</p>

          {results.characters.length > 0 && (
            <ResultGroup
              title="Shinobi"
              items={results.characters.map((c) => ({
                to: `/characters/${c.slug}`,
                title: c.name,
                meta: [c.rank, c.villageName, c.clanName],
              }))}
            />
          )}
          {results.clans.length > 0 && (
            <ResultGroup
              title="Clans"
              items={results.clans.map((c) => ({
                to: `/clans/${c.slug}`,
                title: c.name,
                meta: [c.villageName, c.kekkeiGenkai],
              }))}
            />
          )}
          {results.villages.length > 0 && (
            <ResultGroup
              title="Villages"
              items={results.villages.map((v) => ({
                to: `/villages/${v.slug}`,
                title: v.name,
                meta: [v.country, v.englishName],
              }))}
            />
          )}
          {results.jutsu.length > 0 && (
            <ResultGroup
              title="Jutsu"
              items={results.jutsu.map((j) => ({
                to: `/jutsu/${j.slug}`,
                title: j.name,
                meta: [j.category, j.nature],
              }))}
            />
          )}
          {results.orgs.length > 0 && (
            <ResultGroup
              title="Organizations"
              items={results.orgs.map((o) => ({
                to: '/organizations',
                title: o.name,
                meta: [o.type, o.base],
              }))}
            />
          )}
        </div>
      )}
    </div>
  );
}

function ResultGroup({
  title,
  items,
}: {
  title: string;
  items: Array<{ to: string; title: string; meta: Array<string | null | undefined> }>;
}) {
  return (
    <section className="space-y-2.5">
      <h2 className="font-display text-2xl font-bold text-[#F4F4F6]">{title}</h2>
      <div className="space-y-2">
        {items.map((item) => (
          <Link
            key={`${item.to}-${item.title}`}
            to={item.to}
            className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#171923] border border-[#252836] hover:border-[#F47721]/60"
          >
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#F4F4F6] truncate">{item.title}</p>
              <MetadataLine items={item.meta} />
            </div>
            <ArrowRight className="w-4 h-4 text-[#989AA6] shrink-0" />
          </Link>
        ))}
      </div>
    </section>
  );
}
