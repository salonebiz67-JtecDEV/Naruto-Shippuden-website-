import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ArrowRight, Compass, Flame, MessageSquare, Newspaper, Shield, Sparkles, Trophy } from 'lucide-react';
import { HeroScene } from '../components/three/HeroScene.tsx';
import { CHARACTERS } from '../data/characters.ts';
import { VILLAGES } from '../data/villages.ts';
import { CLANS } from '../data/clans.ts';
import { JUTSU_LIST } from '../data/jutsu.ts';
import { ASSETS } from '../data/assets.ts';
import { useApp } from '../context/AppContext.tsx';
import { ClanEmblem, ShinobiLogoMark } from '../components/shared/ChakraEmblem.tsx';
import { FavoriteButton, MetadataLine, SafeImage } from '../components/shared/UI.tsx';
import type { AnimeEntry, CommunityPostDTO, NewsArticle } from '../types/index.ts';

export function HomePage() {
  const heroTextRef = useRef<HTMLDivElement | null>(null);
  const { clanCounts, preferences } = useApp();
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [animeItems, setAnimeItems] = useState<AnimeEntry[]>([]);
  const [posts, setPosts] = useState<CommunityPostDTO[]>([]);

  useEffect(() => {
    if (preferences.reducedMotion) return;
    if (!heroTextRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 20,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, heroTextRef);
    return () => ctx.revert();
  }, [preferences.reducedMotion]);

  useEffect(() => {
    let active = true;
    fetch('/api/external/news')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { articles?: NewsArticle[] } | null) => {
        if (active && d?.articles) setNews(d.articles.slice(0, 3));
      })
      .catch(() => {});

    fetch('/api/external/anime')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { items?: AnimeEntry[] } | null) => {
        if (active && d?.items) setAnimeItems(d.items.slice(0, 4));
      })
      .catch(() => {});

    fetch('/api/community/posts')
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { posts?: CommunityPostDTO[] } | null) => {
        if (active && d?.posts) setPosts(d.posts.slice(0, 3));
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const featuredShinobi = CHARACTERS.filter((c) => c.featured);
  const majorVillages = VILLAGES.filter((v) => v.isMajor);
  const topClans = CLANS.slice(0, 6);
  const legendaryJutsu = JUTSU_LIST.slice(0, 4);

  return (
    <div className="bg-[#090A0E]">
      {/* 1. Full-Screen Cinematic 3D Hero (Konohagakure) */}
      <section className="relative min-h-[78dvh] md:min-h-[82dvh] flex items-end overflow-hidden border-b border-[#252836]/80">
        <HeroScene />

        <div
          ref={heroTextRef}
          className="relative z-10 w-full max-w-7xl mx-auto px-4 md:px-6 pt-28 pb-12 md:pb-16"
        >
          <p className="hero-stagger text-xs font-medium tracking-[0.2em] uppercase text-[#F47721]">
            Konohagakure · Land of Fire
          </p>
          <h1 className="hero-stagger mt-2 font-display text-5xl sm:text-6xl md:text-7xl font-bold leading-[0.98] tracking-tight text-[#F4F4F6] max-w-3xl">
            Step Inside the Living Shinobi World
          </h1>
          <p className="hero-stagger mt-4 text-sm sm:text-base text-[#D1D3DC] max-w-xl leading-relaxed">
            Explore the Five Great Nations in an interactive archive, pledge your Ninja ID to a legendary clan, track anime and manga updates, and connect with fans worldwide.
          </p>
          <div className="hero-stagger mt-7 flex flex-col sm:flex-row gap-3 sm:items-center">
            <Link
              to="/explore"
              className="inline-flex items-center justify-center gap-2 px-6 min-h-[48px] rounded-xl bg-[#F47721] text-[#090A0E] font-semibold text-sm hover:bg-[#FF8A3D] transition-colors whitespace-nowrap"
            >
              <Compass className="w-4 h-4" />
              Explore the Universe
            </Link>
            <Link
              to="/characters"
              className="inline-flex items-center justify-center gap-2 px-6 min-h-[48px] rounded-xl bg-[#111219]/90 border border-[#252836] text-[#F4F4F6] font-semibold text-sm hover:border-[#F47721]/60 transition-colors whitespace-nowrap"
            >
              Discover Shinobi
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 md:px-6 space-y-14 py-12 md:py-16">
        {/* A. Featured Shinobi */}
        <section>
          <SectionHeader
            title="Featured Shinobi"
            subtitle="Legends who shaped the Five Great Nations"
            linkTo="/characters"
            linkLabel="All Shinobi"
          />
          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4 md:mx-0 md:px-0 md:grid md:grid-cols-3 lg:grid-cols-5">
            {featuredShinobi.map((char) => (
              <Link
                key={char.slug}
                to={`/characters/${char.slug}`}
                className="group relative shrink-0 w-[68vw] sm:w-[240px] md:w-auto aspect-[3/4] rounded-2xl overflow-hidden bg-[#171923] border border-[#252836] hover:border-[#F47721]/60 transition-colors"
              >
                <SafeImage
                  src={char.artwork}
                  alt={char.name}
                  fallbackTitle={char.name}
                  accentColor={char.accentColor}
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090A0E] via-[#090A0E]/35 to-transparent" />
                <div className="absolute top-3 right-3 z-10">
                  <FavoriteButton
                    entityType="character"
                    entityId={char.slug}
                    title={char.name}
                    subtitle={char.villageName}
                    imageUrl={char.artwork}
                    size="sm"
                  />
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <p className="text-xs text-[#F47721] font-medium">{char.rank}</p>
                  <h3 className="font-display text-2xl font-bold text-[#F4F4F6] leading-tight mt-0.5">
                    {char.name}
                  </h3>
                  <MetadataLine items={[char.villageName, char.clanName]} />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* B. Explore the Villages */}
        <section>
          <SectionHeader
            title="Explore the Villages"
            subtitle="Navigate the Five Great Shinobi Nations"
            linkTo="/explore"
            linkLabel="Open World Map"
          />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <Link
              to="/explore"
              className="lg:col-span-7 relative min-h-[240px] md:min-h-[300px] rounded-2xl overflow-hidden border border-[#252836] group"
            >
              <SafeImage
                src={ASSETS.worldMap}
                alt="Interactive Shinobi World Cartography"
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#090A0E]/90 via-[#090A0E]/25 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-5">
                <p className="text-xs font-medium text-[#F47721]">Interactive Atlas</p>
                <h3 className="font-display text-3xl font-bold text-[#F4F4F6] mt-0.5">
                  Tap Any Hidden Village
                </h3>
                <p className="text-xs sm:text-sm text-[#D1D3DC] mt-1 max-w-md">
                  Zoom and pan across the continent to uncover history, Kage leadership, clans, and notable shinobi.
                </p>
              </div>
            </Link>
            <div className="lg:col-span-5 grid grid-cols-1 gap-3">
              {majorVillages.map((v) => (
                <Link
                  key={v.slug}
                  to={`/villages/${v.slug}`}
                  className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#171923] border border-[#252836] hover:border-[#F47721]/50 transition-colors"
                >
                  <div className="min-w-0">
                    <h3 className="font-display text-xl font-semibold text-[#F4F4F6] truncate">
                      {v.name}
                    </h3>
                    <MetadataLine items={[v.country, v.leaderTitle]} />
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#989AA6] shrink-0" />
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* C. Popular Clans */}
        <section>
          <SectionHeader
            title="Popular Clans"
            subtitle="Pledge your Ninja ID to an ancestral lineage"
            linkTo="/clans"
            linkLabel="All Clans"
          />
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {topClans.map((clan) => (
              <Link
                key={clan.slug}
                to={`/clans/${clan.slug}`}
                className="rounded-xl bg-[#171923] border border-[#252836] hover:border-[#A91D2B]/60 p-4 flex flex-col items-center text-center transition-colors"
              >
                <ClanEmblem type={clan.emblemType} color={clan.accentColor} className="w-11 h-11 mb-3" />
                <h3 className="font-display text-lg font-bold text-[#F4F4F6] leading-tight">
                  {clan.name.replace(' Clan', '')}
                </h3>
                <p className="text-xs text-[#989AA6] mt-1 tabular-nums">
                  {clanCounts[clan.slug] ?? 0} members
                </p>
              </Link>
            ))}
          </div>
        </section>

        {/* D. Legendary Jutsu */}
        <section>
          <SectionHeader
            title="Legendary Jutsu"
            subtitle="Signature techniques across every chakra nature"
            linkTo="/jutsu"
            linkLabel="Encyclopedia"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {legendaryJutsu.map((j) => (
              <Link
                key={j.slug}
                to={`/jutsu/${j.slug}`}
                className="rounded-xl bg-[#171923] border border-[#252836] hover:border-[#F47721]/50 p-5 flex flex-col justify-between gap-4 transition-colors"
              >
                <div>
                  <MetadataLine items={[j.category, j.nature, j.rank === 'Unranked' ? null : `${j.rank}-Rank`]} />
                  <h3 className="font-display text-2xl font-bold text-[#F4F4F6] mt-2 leading-tight">
                    {j.name}
                  </h3>
                  <p className="text-xs text-[#989AA6] mt-2 line-clamp-2 leading-relaxed">
                    {j.description}
                  </p>
                </div>
                <div className="flex items-center justify-between text-xs font-medium text-[#F47721]">
                  <span>View Technique</span>
                  <Flame className="w-4 h-4" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* E. Live News & F. Anime Discoveries */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <section className="lg:col-span-6">
            <SectionHeader
              title="Naruto News"
              subtitle="Live third-party RSS headlines"
              linkTo="/news"
              linkLabel="All News"
            />
            {news.length > 0 ? (
              <div className="space-y-3">
                {news.map((item) => (
                  <a
                    key={item.id}
                    href={item.link}
                    target="_blank"
                    rel="noreferrer"
                    className="block rounded-xl bg-[#171923] border border-[#252836] hover:border-[#F47721]/50 p-4 transition-colors"
                  >
                    <MetadataLine items={[item.sourceName, item.category, new Date(item.publishedAt).toLocaleDateString()]} />
                    <h3 className="mt-1.5 text-sm font-semibold text-[#F4F4F6] line-clamp-2 leading-snug">
                      {item.headline}
                    </h3>
                  </a>
                ))}
              </div>
            ) : (
              <div className="rounded-xl bg-[#111219] border border-[#252836] p-6 text-center">
                <Newspaper className="w-6 h-6 text-[#989AA6] mx-auto mb-2" />
                <p className="text-sm text-[#989AA6]">Open the News Centre to fetch live anime & manga reporting.</p>
                <Link to="/news" className="inline-block mt-3 text-xs font-semibold text-[#F47721] hover:underline">
                  Open News Centre
                </Link>
              </div>
            )}
          </section>

          <section className="lg:col-span-6">
            <SectionHeader
              title="Anime & Manga"
              subtitle="Synced via AniList & Jikan"
              linkTo="/anime-manga"
              linkLabel="Full Catalogue"
            />
            {animeItems.length > 0 ? (
              <div className="grid grid-cols-2 gap-3">
                {animeItems.map((entry) => (
                  <Link
                    key={entry.id}
                    to="/anime-manga"
                    className="rounded-xl bg-[#171923] border border-[#252836] overflow-hidden hover:border-[#F47721]/50 transition-colors flex flex-col"
                  >
                    <div className="aspect-[16/10] bg-[#111219] overflow-hidden">
                      <SafeImage
                        src={entry.coverImage}
                        alt={entry.title}
                        fallbackTitle={entry.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-3">
                      <MetadataLine items={[entry.format, entry.year ? String(entry.year) : null]} />
                      <h3 className="text-sm font-semibold text-[#F4F4F6] line-clamp-1 mt-1">
                        {entry.title}
                      </h3>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="rounded-xl bg-[#111219] border border-[#252836] p-6 text-center">
                <p className="text-sm text-[#989AA6]">Browse Naruto, Shippuden, Boruto, movies, and manga metadata.</p>
                <Link to="/anime-manga" className="inline-block mt-3 text-xs font-semibold text-[#F47721] hover:underline">
                  Explore Anime & Manga
                </Link>
              </div>
            )}
          </section>
        </div>

        {/* G. Community Highlights + H. Daily Quiz CTA */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <section className="lg:col-span-7 flex flex-col">
            <SectionHeader
              title="Community Highlights"
              subtitle="Latest discussions from fans worldwide"
              linkTo="/community"
              linkLabel="Join Discussion"
            />
            {posts.length > 0 ? (
              <div className="space-y-3 flex-1">
                {posts.map((post) => (
                  <Link
                    key={post.id}
                    to="/community"
                    className="block rounded-xl bg-[#171923] border border-[#252836] hover:border-[#F47721]/50 p-4 transition-colors"
                  >
                    <MetadataLine items={[post.author.username, post.category, `${post.commentsCount} replies`]} />
                    <h3 className="mt-1.5 text-sm font-semibold text-[#F4F4F6] line-clamp-1">{post.title}</h3>
                    <p className="mt-1 text-xs text-[#989AA6] line-clamp-2">{post.body}</p>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="rounded-xl bg-[#111219] border border-[#252836] p-6 flex-1 flex flex-col items-center justify-center text-center">
                <MessageSquare className="w-6 h-6 text-[#F47721] mb-2" />
                <h3 className="font-display text-2xl font-bold text-[#F4F4F6]">Start the First Thread</h3>
                <p className="text-sm text-[#989AA6] mt-1 max-w-sm">
                  Share theories, debate iconic fights, or rally your clan in the worldwide community hub.
                </p>
                <Link
                  to="/community"
                  className="mt-4 inline-flex items-center px-5 min-h-[44px] rounded-xl bg-[#171923] border border-[#252836] hover:border-[#F47721] text-sm font-semibold text-[#F4F4F6]"
                >
                  Open Community
                </Link>
              </div>
            )}
          </section>

          <section className="lg:col-span-5 flex flex-col">
            <SectionHeader title="Daily Ninja Quiz" subtitle="Test your shinobi knowledge" />
            <div className="relative flex-1 rounded-2xl overflow-hidden border border-[#252836] bg-[#171923] p-6 flex flex-col justify-between min-h-[240px]">
              <img
                src={ASSETS.spotlightMinato}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover object-top opacity-25 pointer-events-none"
              />
              <div className="relative z-10">
                <Sparkles className="w-6 h-6 text-[#F47721] mb-3" />
                <h3 className="font-display text-3xl font-bold text-[#F4F4F6]">
                  Today’s Five-Question Trial
                </h3>
                <p className="mt-2 text-sm text-[#D1D3DC] leading-relaxed">
                  Complete the daily trial to earn Ninja ID points and advance from Genin toward Kage.
                </p>
              </div>
              <div className="relative z-10 mt-6 flex flex-wrap gap-3">
                <Link
                  to="/quizzes"
                  className="inline-flex items-center justify-center px-5 min-h-[46px] rounded-xl bg-[#F47721] text-[#090A0E] text-sm font-semibold hover:bg-[#FF8A3D] transition-colors"
                >
                  Start Daily Quiz
                </Link>
                <Link
                  to="/rankings"
                  className="inline-flex items-center justify-center gap-2 px-4 min-h-[46px] rounded-xl bg-[#111219]/90 border border-[#252836] text-sm font-semibold text-[#F4F4F6] hover:border-[#F47721]/60 transition-colors"
                >
                  <Trophy className="w-4 h-4 text-[#F47721]" />
                  Rankings
                </Link>
              </div>
            </div>
          </section>
        </div>

        {/* I. Popular Characters Quick Index */}
        <section>
          <SectionHeader
            title="Popular Characters"
            subtitle="Jump straight into detailed shinobi dossiers"
            linkTo="/characters"
            linkLabel="Browse All"
          />
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {CHARACTERS.slice(5, 11).map((c) => (
              <Link
                key={c.slug}
                to={`/characters/${c.slug}`}
                className="rounded-xl bg-[#171923] border border-[#252836] hover:border-[#F47721]/50 p-4 transition-colors"
              >
                <p className="text-[11px] font-medium text-[#989AA6] truncate">{c.villageName}</p>
                <h3 className="font-display text-xl font-bold text-[#F4F4F6] mt-0.5 truncate">
                  {c.name}
                </h3>
                <p className="text-xs text-[#F47721] mt-1 truncate">{c.rank}</p>
              </Link>
            ))}
          </div>
        </section>
      </div>

      {/* J. Footer */}
      <footer className="border-t border-[#252836] bg-[#111219] py-10 px-4 md:px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2.5">
              <ShinobiLogoMark className="w-6 h-6" />
              <span className="font-display text-xl font-bold tracking-[0.12em]">SHINOBIVERSE</span>
            </div>
            <p className="mt-3 text-xs text-[#989AA6] leading-relaxed max-w-sm">
              An unofficial fan-built cinematic encyclopedia and worldwide community. Naruto and related titles belong to Masashi Kishimoto, Shueisha, and their respective rights holders.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="space-y-2">
              <p className="font-semibold text-[#F4F4F6]">Explore</p>
              <Link to="/explore" className="block text-[#989AA6] hover:text-[#F4F4F6]">World Map</Link>
              <Link to="/characters" className="block text-[#989AA6] hover:text-[#F4F4F6]">Shinobi Database</Link>
              <Link to="/clans" className="block text-[#989AA6] hover:text-[#F4F4F6]">Clans</Link>
              <Link to="/jutsu" className="block text-[#989AA6] hover:text-[#F4F4F6]">Jutsu Encyclopedia</Link>
            </div>
            <div className="space-y-2">
              <p className="font-semibold text-[#F4F4F6]">Community</p>
              <Link to="/news" className="block text-[#989AA6] hover:text-[#F4F4F6]">News Centre</Link>
              <Link to="/community" className="block text-[#989AA6] hover:text-[#F4F4F6]">Discussions</Link>
              <Link to="/quizzes" className="block text-[#989AA6] hover:text-[#F4F4F6]">Daily Quiz</Link>
              <Link to="/settings" className="block text-[#989AA6] hover:text-[#F4F4F6]">Settings</Link>
            </div>
          </div>
          <div className="text-xs text-[#989AA6] space-y-2">
            <p className="font-semibold text-[#F4F4F6]">Data Sources</p>
            <p>Anime & manga records sourced via AniList GraphQL and Jikan (MyAnimeList API).</p>
            <p>News aggregated from Anime News Network and MyAnimeList public RSS feeds.</p>
            <div className="flex items-center gap-1.5 pt-1 text-[#F47721]">
              <Shield className="w-3.5 h-3.5" />
              <span>Official reading & streaming links provided only.</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function SectionHeader({
  title,
  subtitle,
  linkTo,
  linkLabel,
}: {
  title: string;
  subtitle: string;
  linkTo?: string;
  linkLabel?: string;
}) {
  return (
    <div className="flex items-end justify-between gap-4 mb-5">
      <div>
        <h2 className="font-display text-3xl font-bold text-[#F4F4F6] leading-none">{title}</h2>
        <p className="mt-1.5 text-xs sm:text-sm text-[#989AA6]">{subtitle}</p>
      </div>
      {linkTo && linkLabel && (
        <Link
          to={linkTo}
          className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-[#F47721] hover:text-[#FF8A3D] whitespace-nowrap shrink-0 min-h-[36px]"
        >
          <span>{linkLabel}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      )}
    </div>
  );
}
