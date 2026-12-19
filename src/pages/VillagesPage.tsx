import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, MapPin } from 'lucide-react';
import { VILLAGES } from '../data/villages.ts';
import { CLANS } from '../data/clans.ts';
import { CHARACTERS } from '../data/characters.ts';
import { FavoriteButton, MetadataLine } from '../components/shared/UI.tsx';
import { ClanEmblem } from '../components/shared/ChakraEmblem.tsx';

export function VillagesPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#F47721]">Geography & Nations</p>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-[#F4F4F6] mt-1">Hidden Villages</h1>
          <p className="text-sm text-[#989AA6] mt-1">
            Explore the Five Great Nations alongside historic buffer villages and ancestral lands.
          </p>
        </div>
        <Link
          to="/explore"
          className="inline-flex items-center justify-center gap-2 px-4 min-h-[44px] rounded-xl bg-[#171923] border border-[#252836] hover:border-[#F47721]/60 text-sm font-medium text-[#F4F4F6] whitespace-nowrap"
        >
          <MapPin className="w-4 h-4 text-[#F47721]" />
          Interactive Map
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {VILLAGES.map((village) => (
          <Link
            key={village.slug}
            to={`/villages/${village.slug}`}
            className="rounded-2xl bg-[#171923] border border-[#252836] hover:border-[#F47721]/60 p-5 flex flex-col justify-between gap-4 transition-colors"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <MetadataLine items={[village.country, village.isMajor ? 'Great Nation' : 'Secondary']} />
                <FavoriteButton
                  entityType="village"
                  entityId={village.slug}
                  title={village.name}
                  subtitle={village.country}
                  size="sm"
                />
              </div>
              <h2 className="font-display text-3xl font-bold text-[#F4F4F6] mt-1">{village.name}</h2>
              <p className="text-xs font-medium mt-0.5" style={{ color: village.accentColor }}>
                {village.englishName}
              </p>
              <p className="mt-3 text-sm text-[#989AA6] leading-relaxed line-clamp-3">{village.description}</p>
            </div>
            <div className="flex items-center justify-between text-xs pt-3 border-t border-[#252836]">
              <span className="text-[#989AA6]">{village.currentLeader}</span>
              <span className="inline-flex items-center gap-1 text-[#F47721] font-medium">
                Explore <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function VillageDetailPage() {
  const { slug } = useParams();
  const village = VILLAGES.find((v) => v.slug === slug);

  if (!village) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold">Village not found</h1>
        <Link to="/villages" className="text-sm text-[#F47721] hover:underline">Return to Villages</Link>
      </div>
    );
  }

  const villageClans = CLANS.filter((c) => c.villageSlug === village.slug || village.notableClans.includes(c.slug));
  const villageChars = CHARACTERS.filter((c) => c.villageSlug === village.slug);

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 py-8 space-y-8">
      <Link to="/villages" className="inline-flex items-center gap-1.5 text-sm text-[#989AA6] hover:text-[#F4F4F6]">
        <ArrowLeft className="w-4 h-4" />
        All Villages
      </Link>

      <div className="rounded-2xl bg-[#171923] border border-[#252836] p-6 md:p-8 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <MetadataLine items={[village.country, village.symbolTitle]} />
            <h1 className="font-display text-4xl md:text-6xl font-bold text-[#F4F4F6] mt-1">{village.name}</h1>
            <p className="text-sm font-medium mt-1" style={{ color: village.accentColor }}>
              {village.englishName}
            </p>
          </div>
          <FavoriteButton
            entityType="village"
            entityId={village.slug}
            title={village.name}
            subtitle={village.country}
          />
        </div>

        <p className="text-base text-[#D1D3DC] leading-relaxed">{village.description}</p>
        <p className="text-sm text-[#989AA6] leading-relaxed">{village.history}</p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#252836] text-sm">
          <div>
            <span className="text-xs text-[#989AA6] block">{village.leaderTitle}</span>
            <span className="font-semibold text-[#F4F4F6]">{village.currentLeader}</span>
          </div>
          <div>
            <span className="text-xs text-[#989AA6] block">Founded By</span>
            <span className="font-semibold text-[#F4F4F6]">{village.foundedBy}</span>
          </div>
          <div>
            <span className="text-xs text-[#989AA6] block">Climate</span>
            <span className="font-semibold text-[#F4F4F6]">{village.climate}</span>
          </div>
        </div>
      </div>

      {villageClans.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-3xl font-bold text-[#F4F4F6]">Associated Clans</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {villageClans.map((clan) => (
              <Link
                key={clan.slug}
                to={`/clans/${clan.slug}`}
                className="rounded-xl bg-[#171923] border border-[#252836] hover:border-[#F47721]/50 p-4 flex items-center gap-3"
              >
                <ClanEmblem type={clan.emblemType} color={clan.accentColor} className="w-9 h-9 shrink-0" />
                <div className="min-w-0">
                  <p className="font-display text-lg font-bold text-[#F4F4F6] truncate">
                    {clan.name.replace(' Clan', '')}
                  </p>
                  <p className="text-xs text-[#989AA6] truncate">{clan.motto}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {villageChars.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-3xl font-bold text-[#F4F4F6]">Notable Shinobi</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {villageChars.map((ch) => (
              <Link
                key={ch.slug}
                to={`/characters/${ch.slug}`}
                className="rounded-xl bg-[#171923] border border-[#252836] hover:border-[#F47721]/50 p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <h3 className="font-display text-xl font-bold text-[#F4F4F6]">{ch.name}</h3>
                  <MetadataLine items={[ch.rank, ch.clanName]} />
                </div>
                <ArrowRight className="w-4 h-4 text-[#989AA6]" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
