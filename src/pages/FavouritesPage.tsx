import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext.tsx';
import { EmptyState, MetadataLine, SafeImage } from '../components/shared/UI.tsx';
import type { FavoriteItem } from '../types/index.ts';

function entityRoute(item: FavoriteItem): string {
  switch (item.entityType) {
    case 'character': return `/characters/${item.entityId}`;
    case 'clan': return `/clans/${item.entityId}`;
    case 'village': return `/villages/${item.entityId}`;
    case 'jutsu': return `/jutsu/${item.entityId}`;
    default: return '/anime-manga';
  }
}

export function FavouritesPage() {
  const { user, favorites, openAuthModal, toggleFavorite } = useApp();
  const [filter, setFilter] = useState<'all' | FavoriteItem['entityType']>('all');

  if (!user) {
    return (
      <div className="max-w-lg mx-auto px-4 py-14">
        <EmptyState
          title="Sign in to view Favourites"
          description="Save your favourite characters, clans, villages, jutsu, and anime releases across devices."
          action={
            <button
              type="button"
              onClick={() => openAuthModal('Sign in to access your saved favourites.')}
              className="px-6 min-h-[46px] rounded-xl bg-[#F47721] text-[#090A0E] font-semibold text-sm"
            >
              Sign In with Google
            </button>
          }
        />
      </div>
    );
  }

  const filtered = filter === 'all' ? favorites : favorites.filter((f) => f.entityType === filter);

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 py-8 space-y-6">
      <div>
        <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#A91D2B]">Personal Collection</p>
        <h1 className="font-display text-4xl md:text-5xl font-bold text-[#F4F4F6] mt-1">Favourites</h1>
      </div>

      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {(['all', 'character', 'clan', 'village', 'jutsu', 'anime'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setFilter(t)}
            className={`px-3.5 min-h-[38px] rounded-lg border text-xs font-medium capitalize whitespace-nowrap ${
              filter === t
                ? 'bg-[#F47721] border-[#F47721] text-[#090A0E]'
                : 'bg-[#171923] border-[#252836] text-[#989AA6] hover:text-[#F4F4F6]'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No saved favourites yet"
          description="Tap the heart icon on any shinobi, clan, village, jutsu, or anime entry to add it here."
          action={
            <Link to="/characters" className="inline-flex items-center px-5 min-h-[44px] rounded-xl bg-[#F47721] text-[#090A0E] text-sm font-semibold">
              Explore Shinobi
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => (
            <div key={item.id} className="rounded-2xl bg-[#171923] border border-[#252836] overflow-hidden flex items-center gap-3 p-3">
              <Link to={entityRoute(item)} className="w-16 h-16 rounded-xl overflow-hidden bg-[#111219] shrink-0">
                <SafeImage
                  src={item.imageUrl}
                  alt={item.title}
                  fallbackTitle={item.title}
                  className="w-full h-full object-cover"
                />
              </Link>
              <Link to={entityRoute(item)} className="flex-1 min-w-0">
                <MetadataLine items={[item.entityType, item.subtitle]} />
                <p className="font-display text-xl font-bold text-[#F4F4F6] truncate">{item.title}</p>
              </Link>
              <button
                type="button"
                onClick={() => void toggleFavorite({ entityType: item.entityType, entityId: item.entityId, title: item.title })}
                aria-label={`Remove ${item.title}`}
                className="min-h-[40px] min-w-[40px] flex items-center justify-center text-[#989AA6] hover:text-[#A91D2B]"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
