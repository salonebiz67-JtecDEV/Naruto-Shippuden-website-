import { useEffect, useState } from 'react';
import { ExternalLink, RefreshCw } from 'lucide-react';
import { ASSETS } from '../data/assets.ts';
import { EmptyState, ErrorFallback, MetadataLine, SkeletonCard } from '../components/shared/UI.tsx';
import type { NewsArticle } from '../types/index.ts';

const CATEGORIES = ['All', 'Announcements', 'Anime', 'Manga', 'Events', 'General'] as const;

export function NewsPage() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [matchedNarutoCount, setMatchedNarutoCount] = useState(0);
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');

  const loadNews = async (force = false) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/external/news${force ? '?refresh=1' : ''}`);
      const data = (await res.json()) as {
        articles?: NewsArticle[];
        matchedNarutoCount?: number;
        fetchedAt?: string;
        error?: string;
      };
      if (!res.ok) {
        setError(data.error || 'Could not retrieve live RSS news feeds.');
      } else {
        setArticles(data.articles ?? []);
        setMatchedNarutoCount(data.matchedNarutoCount ?? 0);
        setFetchedAt(data.fetchedAt ?? null);
      }
    } catch {
      setError('Could not connect to news feed service.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadNews(false);
  }, []);

  const filtered = articles.filter((a) => category === 'All' || a.category === category);

  return (
    <div className="bg-[#090A0E]">
      {/* Minato-inspired Golden Light Header */}
      <div className="relative overflow-hidden border-b border-[#252836]">
        <img
          src={ASSETS.spotlightMinato}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover object-top opacity-25 pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#090A0E] via-[#090A0E]/82 to-[#090A0E]/55" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#F47721]">
              Live RSS Aggregator
            </p>
            <h1 className="mt-1 font-display text-4xl md:text-5xl font-bold text-[#F4F4F6]">
              Naruto News Centre
            </h1>
            <p className="mt-2 text-sm text-[#D1D3DC] max-w-xl">
              Fresh anime and manga reporting pulled directly from Anime News Network and MyAnimeList RSS feeds. All items below are clearly labeled as third-party reporting—never fabricated.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadNews(true)}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-5 min-h-[46px] rounded-xl bg-[#F47721] text-[#090A0E] font-semibold text-sm hover:bg-[#FF8A3D] transition-colors whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh Feeds
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 space-y-5">
        {fetchedAt && !loading && (
          <p className="text-xs text-[#989AA6]">
            Last updated {new Date(fetchedAt).toLocaleString()} · {matchedNarutoCount} Naruto/Shonen Jump match(es) in latest cycle
          </p>
        )}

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

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} height="h-36" />
            ))}
          </div>
        ) : error ? (
          <ErrorFallback message={error} onRetry={() => void loadNews(true)} />
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No articles in this category"
            description="Try switching back to All categories or refresh the RSS feeds for the latest updates."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map((item) => (
              <a
                key={item.id}
                href={item.link}
                target="_blank"
                rel="noreferrer"
                className="rounded-2xl bg-[#171923] border border-[#252836] hover:border-[#F47721]/60 p-5 flex flex-col justify-between gap-4 transition-colors"
              >
                <div>
                  <MetadataLine
                    items={[item.sourceType, item.sourceName, item.category, new Date(item.publishedAt).toLocaleDateString()]}
                  />
                  <h2 className="mt-2 font-display text-2xl font-bold text-[#F4F4F6] leading-tight">
                    {item.headline}
                  </h2>
                  <p className="mt-2 text-sm text-[#989AA6] line-clamp-3 leading-relaxed">
                    {item.description}
                  </p>
                </div>
                <div className="flex items-center justify-between text-xs text-[#F47721] font-medium pt-3 border-t border-[#252836]">
                  <span>Read Original Article</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
