import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Flame, Search } from 'lucide-react';
import { JUTSU_LIST } from '../data/jutsu.ts';
import { ASSETS } from '../data/assets.ts';
import { FavoriteButton, MetadataLine } from '../components/shared/UI.tsx';
import type { JutsuCategory } from '../types/index.ts';

const CATEGORIES: Array<'All' | JutsuCategory> = [
  'All',
  'Ninjutsu',
  'Genjutsu',
  'Taijutsu',
  'Dojutsu',
  'Senjutsu',
  'Kekkei Genkai',
  'Forbidden',
  'Fuinjutsu',
  'Space-Time',
];

export function JutsuPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | JutsuCategory>('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return JUTSU_LIST.filter((j) => {
      if (category !== 'All' && j.category !== category) return false;
      if (!q) return true;
      return (
        j.name.toLowerCase().includes(q) ||
        j.description.toLowerCase().includes(q) ||
        (j.nature && j.nature.toLowerCase().includes(q)) ||
        j.knownUsers.some((u) => u.name.toLowerCase().includes(q))
      );
    });
  }, [query, category]);

  return (
    <div className="bg-[#090A0E]">
      {/* Kakashi Lightning Header */}
      <div className="relative overflow-hidden border-b border-[#252836]">
        <img
          src={ASSETS.spotlightSasuke}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-top opacity-22 pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#090A0E] via-[#090A0E]/82 to-[#090A0E]/55" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-10">
          <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#F47721]">
            Technique Archive
          </p>
          <h1 className="mt-1 font-display text-4xl md:text-5xl font-bold text-[#F4F4F6]">
            Jutsu Encyclopedia
          </h1>
          <p className="mt-2 text-sm text-[#D1D3DC] max-w-xl">
            Browse Ninjutsu, Genjutsu, Taijutsu, Dojutsu, Senjutsu, and forbidden sealing arts by category or chakra nature.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 space-y-5">
        <div className="relative">
          <Search className="w-4 h-4 text-[#989AA6] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Rasengan, Chidori, Wind, Sharingan..."
            className="w-full min-h-[46px] pl-10 pr-4 rounded-xl bg-[#111219] border border-[#252836] text-sm text-[#F4F4F6] placeholder-[#989AA6] focus:outline-none focus:border-[#F47721]"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 min-h-[38px] rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                category === cat
                  ? 'bg-[#F47721] border-[#F47721] text-[#090A0E]'
                  : 'bg-[#171923] border-[#252836] text-[#989AA6] hover:text-[#F4F4F6]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((j) => (
            <Link
              key={j.slug}
              to={`/jutsu/${j.slug}`}
              className="rounded-2xl bg-[#171923] border border-[#252836] hover:border-[#F47721]/60 p-5 flex flex-col justify-between gap-4 transition-colors"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <MetadataLine items={[j.category, j.nature, j.rank === 'Unranked' ? null : `${j.rank}-Rank`]} />
                  <FavoriteButton entityType="jutsu" entityId={j.slug} title={j.name} subtitle={j.category} size="sm" />
                </div>
                <h2 className="font-display text-2xl font-bold text-[#F4F4F6] mt-1">{j.name}</h2>
                {j.japaneseName && <p className="text-xs text-[#989AA6]">{j.japaneseName}</p>}
                <p className="text-sm text-[#D1D3DC] mt-2 line-clamp-3 leading-relaxed">{j.description}</p>
              </div>
              <div className="flex items-center justify-between text-xs pt-3 border-t border-[#252836]">
                <span className="text-[#989AA6] truncate">
                  {j.knownUsers.map((u) => u.name).slice(0, 2).join(', ')}
                </span>
                <Flame className="w-4 h-4 shrink-0" style={{ color: j.accentColor }} />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export function JutsuDetailPage() {
  const { slug } = useParams();
  const jutsu = JUTSU_LIST.find((j) => j.slug === slug);

  if (!jutsu) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold">Technique not found</h1>
        <Link to="/jutsu" className="text-sm text-[#F47721] hover:underline">Back to Jutsu Encyclopedia</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 py-8 space-y-6">
      <Link to="/jutsu" className="inline-flex items-center gap-1.5 text-sm text-[#989AA6] hover:text-[#F4F4F6]">
        <ArrowLeft className="w-4 h-4" />
        Jutsu Encyclopedia
      </Link>

      <div className="rounded-2xl bg-[#171923] border border-[#252836] p-6 md:p-8 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <MetadataLine items={[jutsu.category, jutsu.nature, jutsu.rank === 'Unranked' ? null : `${jutsu.rank}-Rank`]} />
            <h1 className="font-display text-4xl md:text-5xl font-bold text-[#F4F4F6] mt-1">{jutsu.name}</h1>
            {jutsu.japaneseName && <p className="text-sm text-[#989AA6] mt-0.5">{jutsu.japaneseName}</p>}
          </div>
          <FavoriteButton entityType="jutsu" entityId={jutsu.slug} title={jutsu.name} subtitle={jutsu.category} />
        </div>

        <p className="text-base text-[#D1D3DC] leading-relaxed">{jutsu.description}</p>

        {jutsu.handSeals && (
          <div className="rounded-xl bg-[#111219] border border-[#252836] p-4">
            <p className="text-xs font-semibold text-[#989AA6]">Hand Seals</p>
            <p className="text-sm text-[#F4F4F6] mt-1">{jutsu.handSeals}</p>
          </div>
        )}

        <div className="pt-2">
          <h2 className="font-display text-2xl font-bold text-[#F4F4F6] mb-3">Known Users</h2>
          <div className="flex flex-wrap gap-2">
            {jutsu.knownUsers.map((u) =>
              u.slug ? (
                <Link
                  key={u.name}
                  to={`/characters/${u.slug}`}
                  className="px-3.5 py-2 rounded-xl bg-[#111219] border border-[#252836] hover:border-[#F47721]/60 text-sm text-[#F4F4F6]"
                >
                  {u.name}
                </Link>
              ) : (
                <span
                  key={u.name}
                  className="px-3.5 py-2 rounded-xl bg-[#111219] border border-[#252836] text-sm text-[#989AA6]"
                >
                  {u.name}
                </span>
              ),
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
