import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Search, X } from 'lucide-react';
import { CHARACTERS } from '../data/characters.ts';
import { VILLAGES } from '../data/villages.ts';
import { FavoriteButton, MetadataLine, SafeImage } from '../components/shared/UI.tsx';
import type { ElementNature } from '../types/index.ts';

const NATURES: Array<'All' | ElementNature> = ['All', 'Fire', 'Wind', 'Lightning', 'Earth', 'Water', 'Wood', 'Space-Time'];

export function CharactersPage() {
  const [query, setQuery] = useState('');
  const [villageFilter, setVillageFilter] = useState('all');
  const [natureFilter, setNatureFilter] = useState<'All' | ElementNature>('All');
  const [sortBy, setSortBy] = useState<'featured' | 'name'>('featured');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = CHARACTERS.filter((c) => {
      if (villageFilter !== 'all' && c.villageSlug !== villageFilter) return false;
      if (natureFilter !== 'All' && !c.natures.includes(natureFilter)) return false;
      if (q) {
        return (
          c.name.toLowerCase().includes(q) ||
          c.villageName.toLowerCase().includes(q) ||
          (c.clanName && c.clanName.toLowerCase().includes(q)) ||
          c.aliases.some((a) => a.toLowerCase().includes(q))
        );
      }
      return true;
    });
    if (sortBy === 'name') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return [...list].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }, [query, villageFilter, natureFilter, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 space-y-6">
      <div>
        <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#F47721]">Encyclopedia</p>
        <h1 className="font-display text-4xl md:text-5xl font-bold text-[#F4F4F6] mt-1">
          Shinobi Database
        </h1>
        <p className="text-sm text-[#989AA6] mt-1">
          Search iconic characters, filter by village or chakra nature, and inspect live MyAnimeList enrichment inside each dossier.
        </p>
      </div>

      {/* Filter Toolbar */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-[#989AA6] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Naruto, Uchiha, Hokage, Sand..."
            className="w-full min-h-[46px] pl-10 pr-10 rounded-xl bg-[#111219] border border-[#252836] text-sm text-[#F4F4F6] placeholder-[#989AA6] focus:outline-none focus:border-[#F47721]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center text-[#989AA6]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          <select
            value={villageFilter}
            onChange={(e) => setVillageFilter(e.target.value)}
            aria-label="Filter by village"
            className="min-h-[42px] px-3 rounded-lg bg-[#171923] border border-[#252836] text-xs font-medium text-[#F4F4F6] focus:outline-none focus:border-[#F47721]"
          >
            <option value="all">All Villages</option>
            {VILLAGES.map((v) => (
              <option key={v.slug} value={v.slug}>{v.name}</option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'featured' | 'name')}
            aria-label="Sort characters"
            className="min-h-[42px] px-3 rounded-lg bg-[#171923] border border-[#252836] text-xs font-medium text-[#F4F4F6] focus:outline-none focus:border-[#F47721]"
          >
            <option value="featured">Featured First</option>
            <option value="name">Alphabetical (A–Z)</option>
          </select>
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {NATURES.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setNatureFilter(n)}
              className={`px-3.5 min-h-[38px] rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                natureFilter === n
                  ? 'bg-[#F47721] border-[#F47721] text-[#090A0E]'
                  : 'bg-[#171923] border-[#252836] text-[#989AA6] hover:text-[#F4F4F6]'
              }`}
            >
              {n === 'All' ? 'All Natures' : n}
            </button>
          ))}
        </div>
      </div>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-xl bg-[#111219] border border-[#252836] p-8 text-center">
          <p className="text-sm text-[#989AA6]">No shinobi matched your filters.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setVillageFilter('all');
              setNatureFilter('All');
            }}
            className="mt-3 px-4 min-h-[40px] rounded-lg bg-[#171923] border border-[#252836] text-xs font-medium text-[#F47721]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map((char) => (
            <Link
              key={char.slug}
              to={`/characters/${char.slug}`}
              className="group rounded-2xl bg-[#171923] border border-[#252836] hover:border-[#F47721]/60 overflow-hidden flex flex-col transition-colors"
            >
              <div className="relative aspect-[4/3] bg-[#111219] overflow-hidden">
                <SafeImage
                  src={char.artwork}
                  alt={char.name}
                  fallbackTitle={char.name}
                  accentColor={char.accentColor}
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-2.5 right-2.5 z-10">
                  <FavoriteButton
                    entityType="character"
                    entityId={char.slug}
                    title={char.name}
                    subtitle={char.villageName}
                    imageUrl={char.artwork}
                    size="sm"
                  />
                </div>
              </div>
              <div className="p-3.5 space-y-1 flex-1">
                <p className="text-[11px] font-medium text-[#F47721] truncate">{char.rank}</p>
                <h2 className="font-display text-2xl font-bold text-[#F4F4F6] leading-tight truncate">
                  {char.name}
                </h2>
                <MetadataLine items={[char.villageName, char.clanName]} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

interface CharacterEnrichment {
  malId: number;
  nameKanji: string | null;
  favorites: number | null;
  imageUrl: string | null;
  url: string | null;
  source?: 'AniList' | 'Jikan';
}

export function CharacterDetailPage() {
  const { slug } = useParams();
  const char = CHARACTERS.find((c) => c.slug === slug);
  const [enrichment, setEnrichment] = useState<CharacterEnrichment | null>(null);
  const [enrichError, setEnrichError] = useState<string | null>(null);

  useEffect(() => {
    if (!char?.malId) return;
    let active = true;
    setEnrichment(null);
    setEnrichError(null);
    fetch(`/api/external/character/${char.malId}?name=${encodeURIComponent(char.name)}`)
      .then(async (r) => {
        if (!r.ok) {
          throw new Error('Live character stats are currently unavailable.');
        }
        return r.json();
      })
      .then((d: { data?: CharacterEnrichment }) => {
        if (active && d.data) setEnrichment(d.data);
      })
      .catch(() => {
        if (active) setEnrichError('Live character stats are temporarily unavailable.');
      });
    return () => {
      active = false;
    };
  }, [char?.malId, char?.name]);

  if (!char) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold">Character not found</h1>
        <Link to="/characters" className="text-sm text-[#F47721] hover:underline">Back to Shinobi Database</Link>
      </div>
    );
  }

  const displayImage = char.artwork || enrichment?.imageUrl || null;

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 py-8 space-y-6">
      <Link to="/characters" className="inline-flex items-center gap-1.5 text-sm text-[#989AA6] hover:text-[#F4F4F6]">
        <ArrowLeft className="w-4 h-4" />
        Shinobi Database
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        <div className="md:col-span-5 rounded-2xl overflow-hidden bg-[#171923] border border-[#252836] aspect-[3/4]">
          <SafeImage
            src={displayImage}
            alt={char.name}
            fallbackTitle={char.name}
            accentColor={char.accentColor}
            loading="eager"
            className="w-full h-full object-cover object-top"
          />
        </div>

        <div className="md:col-span-7 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <MetadataLine items={[char.rank, char.status, char.era]} />
              <h1 className="font-display text-4xl md:text-6xl font-bold text-[#F4F4F6] leading-tight mt-1">
                {char.name}
              </h1>
              {enrichment?.nameKanji && (
                <p className="text-sm text-[#989AA6] mt-0.5">{enrichment.nameKanji}</p>
              )}
              <p className="text-xs text-[#F47721] mt-1">{char.aliases.join(' · ')}</p>
            </div>
            <FavoriteButton
              entityType="character"
              entityId={char.slug}
              title={char.name}
              subtitle={char.villageName}
              imageUrl={displayImage || undefined}
            />
          </div>

          <p className="text-sm sm:text-base text-[#D1D3DC] leading-relaxed">{char.biography}</p>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm bg-[#171923] border border-[#252836] rounded-xl p-4">
            <div>
              <span className="text-xs text-[#989AA6] block">Village</span>
              <Link to={`/villages/${char.villageSlug}`} className="font-semibold text-[#F4F4F6] hover:text-[#F47721]">
                {char.villageName}
              </Link>
            </div>
            <div>
              <span className="text-xs text-[#989AA6] block">Clan</span>
              {char.clanSlug ? (
                <Link to={`/clans/${char.clanSlug}`} className="font-semibold text-[#F4F4F6] hover:text-[#F47721]">
                  {char.clanName}
                </Link>
              ) : (
                <span className="text-[#989AA6]">Unrecorded</span>
              )}
            </div>
            <div>
              <span className="text-xs text-[#989AA6] block">Full Name</span>
              <span className="font-semibold text-[#F4F4F6]">{char.fullName}</span>
            </div>
          </div>

          <div className="rounded-xl bg-[#171923] border border-[#252836] p-4 space-y-2">
            <h2 className="text-xs font-semibold text-[#989AA6]">Nature Transformations</h2>
            <p className="text-sm text-[#F4F4F6]">{char.natures.join(' · ')}</p>
          </div>

          <div className="rounded-xl bg-[#171923] border border-[#252836] p-4 space-y-2">
            <h2 className="text-xs font-semibold text-[#989AA6]">Signature Jutsu & Abilities</h2>
            <div className="flex flex-wrap gap-2">
              {[...char.signatureJutsu, ...char.abilities].map((item) => (
                <span key={item} className="text-xs px-2.5 py-1.5 rounded-lg bg-[#111219] border border-[#252836] text-[#F4F4F6]">
                  {item}
                </span>
              ))}
            </div>
          </div>

          {/* Live External Enrichment Strip */}
          <div className="rounded-xl bg-[#111219] border border-[#252836] p-4 flex items-center justify-between gap-4">
            <div className="text-xs">
              <p className="font-semibold text-[#F4F4F6]">
                {enrichment?.source === 'Jikan'
                  ? 'MyAnimeList Live Sync (Jikan)'
                  : enrichment?.source === 'AniList'
                    ? 'AniList Live Sync'
                    : 'Live Character Sync'}
              </p>
              {enrichment ? (
                <p className="text-[#989AA6] mt-0.5 tabular-nums">
                  {enrichment.favorites !== null
                    ? `${enrichment.favorites.toLocaleString()} fans favourited on ${enrichment.source === 'Jikan' ? 'MAL' : 'AniList'}`
                    : `Profile matched on ${enrichment.source === 'Jikan' ? 'MyAnimeList' : 'AniList'}`}
                </p>
              ) : (
                <p className="text-[#989AA6] mt-0.5">{enrichError || 'Fetching live record...'}</p>
              )}
            </div>
            {enrichment?.url && (
              <a
                href={enrichment.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F47721] hover:underline whitespace-nowrap shrink-0"
              >
                {enrichment.source === 'Jikan' ? 'MAL Entry' : 'AniList Entry'} <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Relationships & Appearances */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
        <div className="rounded-2xl bg-[#171923] border border-[#252836] p-5 space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#F4F4F6]">Relationships</h2>
          <div className="space-y-2">
            {char.relationships.map((rel) => (
              <div key={rel.name} className="flex items-center justify-between gap-3 py-2 border-b border-[#252836] last:border-0 text-sm">
                {rel.slug ? (
                  <Link to={`/characters/${rel.slug}`} className="font-medium text-[#F4F4F6] hover:text-[#F47721]">
                    {rel.name}
                  </Link>
                ) : (
                  <span className="font-medium text-[#F4F4F6]">{rel.name}</span>
                )}
                <span className="text-xs text-[#989AA6]">{rel.role}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-[#171923] border border-[#252836] p-5 space-y-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#F4F4F6]">Anime Appearances</h2>
            <p className="text-sm text-[#D1D3DC] mt-1">{char.animeAppearances.join(' · ')}</p>
          </div>
          <div>
            <h3 className="font-display text-xl font-bold text-[#F4F4F6]">Manga Appearances</h3>
            <p className="text-sm text-[#D1D3DC] mt-1">{char.mangaAppearances.join(' · ')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
