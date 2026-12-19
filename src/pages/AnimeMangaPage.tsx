import { useEffect, useState } from 'react';
import { ExternalLink, RefreshCw } from 'lucide-react';
import { ErrorFallback, FavoriteButton, MetadataLine, SafeImage, SkeletonCard } from '../components/shared/UI.tsx';
import type { AnimeEntry } from '../types/index.ts';

export function AnimeMangaPage() {
  const [items, setItems] = useState<AnimeEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'ALL' | 'TV' | 'MOVIE' | 'MANGA'>('ALL');

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/external/anime');
      const data = (await res.json()) as { items?: AnimeEntry[]; error?: string };
      if (!res.ok) {
        setError(data.error || 'Could not load anime & manga catalogue.');
      } else {
        setItems(data.items ?? []);
      }
    } catch {
      setError('Network error reaching the anime & manga catalogue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const filtered = items.filter((item) => {
    if (filter === 'ALL') return true;
    return item.format.toUpperCase().includes(filter);
  });

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#F47721]">
            Live AniList & Jikan Directory
          </p>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-[#F4F4F6] mt-1">
            Anime & Manga Centre
          </h1>
          <p className="text-sm text-[#989AA6] mt-1 max-w-xl">
            Official series metadata for Naruto, Shippuden, Boruto, movies, and manga. No unauthorized episodes or scans—only verified links to official platforms.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadData()}
          className="inline-flex items-center justify-center gap-2 px-4 min-h-[44px] rounded-xl bg-[#171923] border border-[#252836] hover:border-[#F47721]/60 text-sm font-medium text-[#F4F4F6] whitespace-nowrap"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {(['ALL', 'TV', 'MOVIE', 'MANGA'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`px-4 min-h-[40px] rounded-lg border text-xs font-semibold whitespace-nowrap transition-colors ${
              filter === tab
                ? 'bg-[#F47721] border-[#F47721] text-[#090A0E]'
                : 'bg-[#171923] border-[#252836] text-[#989AA6] hover:text-[#F4F4F6]'
            }`}
          >
            {tab === 'ALL' ? 'All Releases' : tab === 'TV' ? 'Series' : tab === 'MOVIE' ? 'Movies' : 'Manga'}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} height="h-72" />
          ))}
        </div>
      ) : error ? (
        <ErrorFallback message={error} onRetry={() => void loadData()} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((entry) => (
            <div
              key={entry.id}
              className="rounded-2xl bg-[#171923] border border-[#252836] overflow-hidden flex flex-col"
            >
              <div className="relative aspect-[16/10] bg-[#111219] overflow-hidden">
                <SafeImage
                  src={entry.coverImage}
                  alt={entry.title}
                  fallbackTitle={entry.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 right-3">
                  <FavoriteButton
                    entityType="anime"
                    entityId={String(entry.id)}
                    title={entry.title}
                    subtitle={entry.format}
                    imageUrl={entry.coverImage || undefined}
                    size="sm"
                  />
                </div>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <MetadataLine
                    items={[
                      entry.format,
                      entry.year ? String(entry.year) : null,
                      entry.episodes ? `${entry.episodes} ep` : entry.chapters ? `${entry.chapters} ch` : null,
                      entry.score ? `${entry.score}%` : null,
                    ]}
                  />
                  <h2 className="font-display text-2xl font-bold text-[#F4F4F6] mt-1 leading-tight line-clamp-2">
                    {entry.title}
                  </h2>
                  <p className="text-xs text-[#989AA6] mt-2 line-clamp-3 leading-relaxed">
                    {entry.description}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 pt-3 border-t border-[#252836]">
                  <a
                    href={entry.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#F47721] hover:underline"
                  >
                    {entry.sourceName} Details <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  {entry.officialWatchUrl && (
                    <a
                      href={entry.officialWatchUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#989AA6] hover:text-[#F4F4F6] ml-auto"
                    >
                      Official Stream <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                  {entry.officialReadUrl && (
                    <a
                      href={entry.officialReadUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#989AA6] hover:text-[#F4F4F6] ml-auto"
                    >
                      Official Manga <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
