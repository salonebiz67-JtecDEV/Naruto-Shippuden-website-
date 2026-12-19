import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import {
  addFavorite,
  addPostComment,
  castPollVote,
  createCommunityPost,
  deleteCommunityPost,
  getAllClansWithCounts,
  getClanBySlugWithCount,
  getClanMemberCounts,
  getCommunityPosts,
  getFavoritesForUid,
  getLeaderboard,
  getNotificationsForUid,
  getOrCreateProfile,
  getPollsWithVotes,
  getPostComments,
  getPreferencesForUid,
  getQuizHistory,
  joinClan,
  leaveClan,
  markAllNotificationsRead,
  recordQuizAttempt,
  removeFavorite,
  reportPost,
  savePreferencesForUid,
  togglePostLike,
  updateProfile,
} from './src/db/queries.ts';
import { optionalAuth, requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import type { AnimeEntry, NewsArticle } from './src/types/index.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '256kb' }));

// --- Simple in-memory caches for free external APIs ---
interface CacheBucket<T> {
  data: T;
  fetchedAt: number;
}
let animeCache: CacheBucket<AnimeEntry[]> | null = null;
let newsCache: CacheBucket<{ articles: NewsArticle[]; fetchedAt: string; matchedNarutoCount: number }> | null = null;
const jikanCharCache = new Map<number, CacheBucket<Record<string, unknown>>>();

const CACHE_TTL_MS = 20 * 60 * 1000;

function stripHtmlTags(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function isSafeHttpUrl(raw: string | undefined | null): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

// --- Public health endpoint ---
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'shinobiverse-api' });
});

// --- External APIs (Proxied & Cached) ---
app.get('/api/external/anime', async (_req, res) => {
  if (animeCache && Date.now() - animeCache.fetchedAt < CACHE_TTL_MS) {
    res.json({ items: animeCache.data, cached: true, fetchedAt: new Date(animeCache.fetchedAt).toISOString() });
    return;
  }

  const query = `
    query {
      Page(page: 1, perPage: 16) {
        media(search: "Naruto", sort: POPULARITY_DESC) {
          id
          type
          format
          episodes
          chapters
          status
          seasonYear
          averageScore
          description(asHtml: false)
          siteUrl
          title { romaji english native }
          coverImage { large extraLarge }
        }
      }
      boruto: Page(page: 1, perPage: 4) {
        media(search: "Boruto", sort: POPULARITY_DESC) {
          id
          type
          format
          episodes
          chapters
          status
          seasonYear
          averageScore
          description(asHtml: false)
          siteUrl
          title { romaji english native }
          coverImage { large extraLarge }
        }
      }
    }
  `;

  try {
    const response = await fetch('https://graphql.anilist.co', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ query }),
      signal: AbortSignal.timeout(7000),
    });

    if (!response.ok) {
      throw new Error(`AniList returned ${response.status}`);
    }

    const json = (await response.json()) as {
      data?: {
        Page?: { media?: Array<Record<string, unknown>> };
        boruto?: { media?: Array<Record<string, unknown>> };
      };
    };

    const rawItems = [
      ...(json.data?.Page?.media ?? []),
      ...(json.data?.boruto?.media ?? []),
    ];

    const seen = new Set<number>();
    const items: AnimeEntry[] = [];
    for (const m of rawItems) {
      const id = Number(m.id);
      if (!Number.isFinite(id) || seen.has(id)) continue;
      seen.add(id);
      const titleObj = (m.title ?? {}) as { english?: string; romaji?: string; native?: string };
      const coverObj = (m.coverImage ?? {}) as { extraLarge?: string; large?: string };
      const typeStr = String(m.type ?? 'ANIME');
      const formatStr = String(m.format ?? typeStr);
      const rawDesc = typeof m.description === 'string' ? stripHtmlTags(m.description) : '';

      items.push({
        id,
        title: titleObj.english || titleObj.romaji || 'Untitled',
        nativeTitle: titleObj.native || undefined,
        format: formatStr === 'MANGA' ? 'MANGA' : formatStr.replace(/_/g, ' '),
        episodes: typeof m.episodes === 'number' ? m.episodes : null,
        chapters: typeof m.chapters === 'number' ? m.chapters : null,
        status: String(m.status ?? 'UNKNOWN').replace(/_/g, ' '),
        year: typeof m.seasonYear === 'number' ? m.seasonYear : null,
        score: typeof m.averageScore === 'number' ? m.averageScore : null,
        coverImage: isSafeHttpUrl(coverObj.extraLarge || coverObj.large),
        description: rawDesc || 'No synopsis returned by AniList for this entry.',
        sourceUrl: isSafeHttpUrl(String(m.siteUrl ?? '')) || 'https://anilist.co',
        sourceName: 'AniList',
        officialWatchUrl: typeStr === 'ANIME' ? 'https://www.crunchyroll.com' : undefined,
        officialReadUrl: typeStr === 'MANGA' ? 'https://www.viz.com/shonenjump' : undefined,
      });
    }

    animeCache = { data: items, fetchedAt: Date.now() };
    res.json({ items, cached: false, fetchedAt: new Date(animeCache.fetchedAt).toISOString() });
  } catch (error) {
    console.error('AniList proxy failed:', error);
    // Fallback to Jikan v4 if AniList is unavailable
    try {
      const jikanRes = await fetch('https://api.jikan.moe/v4/anime?q=naruto&limit=12&order_by=popularity', {
        signal: AbortSignal.timeout(7000),
      });
      if (!jikanRes.ok) throw new Error(`Jikan returned ${jikanRes.status}`);
      const jikanJson = (await jikanRes.json()) as { data?: Array<Record<string, unknown>> };
      const items: AnimeEntry[] = (jikanJson.data ?? []).map((item) => {
        const imgs = item.images as { jpg?: { large_image_url?: string; image_url?: string } } | undefined;
        return {
          id: Number(item.mal_id),
          title: String(item.title_english || item.title || 'Untitled'),
          nativeTitle: typeof item.title_japanese === 'string' ? item.title_japanese : undefined,
          format: String(item.type ?? 'TV'),
          episodes: typeof item.episodes === 'number' ? item.episodes : null,
          chapters: null,
          status: String(item.status ?? 'Unknown'),
          year: typeof item.year === 'number' ? item.year : null,
          score: typeof item.score === 'number' ? Math.round(item.score * 10) : null,
          coverImage: isSafeHttpUrl(imgs?.jpg?.large_image_url || imgs?.jpg?.image_url),
          description: typeof item.synopsis === 'string' ? stripHtmlTags(item.synopsis) : 'No synopsis available.',
          sourceUrl: isSafeHttpUrl(String(item.url ?? '')) || 'https://myanimelist.net',
          sourceName: 'Jikan',
          officialWatchUrl: 'https://www.crunchyroll.com',
        };
      });
      animeCache = { data: items, fetchedAt: Date.now() };
      res.json({ items, cached: false, fetchedAt: new Date(animeCache.fetchedAt).toISOString() });
    } catch (fallbackErr) {
      console.warn(
        'Jikan anime fallback unavailable:',
        fallbackErr instanceof Error ? fallbackErr.message : String(fallbackErr),
      );
      res.status(503).json({
        items: [],
        error: 'Live anime & manga catalog is temporarily unreachable. Please retry in a moment.',
      });
    }
  }
});

interface CharacterLookupTarget {
  name: string;
  anilistId?: number;
}

// Verified AniList IDs avoid fuzzy search mismatches (e.g. Nagato -> Nagatoro)
// and spelling differences (e.g. Hinata Hyuuga, Pain).
const MAL_ID_TO_CHARACTER: Record<number, CharacterLookupTarget> = {
  17: { name: 'Naruto Uzumaki', anilistId: 17 },
  13: { name: 'Sasuke Uchiha', anilistId: 13 },
  14: { name: 'Itachi Uchiha', anilistId: 14 },
  85: { name: 'Kakashi Hatake', anilistId: 85 },
  2535: { name: 'Minato Namikaze', anilistId: 2535 },
  145: { name: 'Sakura Haruno', anilistId: 145 },
  53901: { name: 'Madara Uchiha', anilistId: 53901 },
  3932: { name: 'Hashirama Senju', anilistId: 12464 },
  1555: { name: 'Hinata Hyuga', anilistId: 1555 },
  1662: { name: 'Gaara', anilistId: 1662 },
  2423: { name: 'Jiraiya', anilistId: 2423 },
  2767: { name: 'Tsunade', anilistId: 2767 },
  2455: { name: 'Orochimaru', anilistId: 2455 },
  3925: { name: 'Obito Uchiha' },
  3180: { name: 'Nagato', anilistId: 3180 },
  2007: { name: 'Shikamaru Nara', anilistId: 2007 },
  306: { name: 'Rock Lee', anilistId: 306 },
  307: { name: 'Might Guy', anilistId: 307 },
};

const CHAR_CACHE_TTL_MS = 6 * 60 * 60 * 1000;

async function fetchCharacterFromAniList(
  malId: number,
  target: CharacterLookupTarget,
): Promise<Record<string, unknown> | null> {
  const byId = Boolean(target.anilistId);
  const query = byId
    ? `
      query ($id: Int) {
        Character(id: $id) {
          id
          name { full native }
          favourites
          image { large medium }
          description
          siteUrl
        }
      }
    `
    : `
      query ($search: String) {
        Character(search: $search, sort: [FAVOURITES_DESC]) {
          id
          name { full native }
          favourites
          image { large medium }
          description
          siteUrl
        }
      }
    `;
  const response = await fetch('https://graphql.anilist.co', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      query,
      variables: byId ? { id: target.anilistId } : { search: target.name },
    }),
    signal: AbortSignal.timeout(6000),
  });
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error(`AniList returned ${response.status}`);
  }
  const json = (await response.json()) as {
    data?: {
      Character?: {
        id?: number;
        name?: { full?: string; native?: string };
        favourites?: number;
        image?: { large?: string; medium?: string };
        description?: string;
        siteUrl?: string;
      } | null;
    };
  };
  const raw = json.data?.Character;
  if (!raw) return null;

  // Guard search lookups so we never attach an unrelated character profile.
  if (!byId) {
    const returnedName = (raw.name?.full || '').toLowerCase();
    const expectedFirst = target.name.toLowerCase().split(' ')[0];
    if (!expectedFirst || !returnedName.includes(expectedFirst)) {
      return null;
    }
  }

  const cleanAbout =
    typeof raw.description === 'string'
      ? raw.description
          .replace(/~![\s\S]*?!~/g, '')
          .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
          .replace(/__([^_]+)__/g, '$1')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 1200)
      : null;

  return {
    malId,
    name: typeof raw.name?.full === 'string' ? raw.name.full : target.name,
    nameKanji: typeof raw.name?.native === 'string' ? raw.name.native : null,
    favorites: typeof raw.favourites === 'number' ? raw.favourites : null,
    imageUrl: isSafeHttpUrl(raw.image?.large || raw.image?.medium || null),
    about: cleanAbout,
    url: isSafeHttpUrl(typeof raw.siteUrl === 'string' ? raw.siteUrl : null),
    source: 'AniList',
  };
}

app.get('/api/external/character/:malId', async (req, res) => {
  const malId = Number(req.params.malId);
  if (!Number.isInteger(malId) || malId <= 0) {
    res.status(400).json({ error: 'Invalid character ID.' });
    return;
  }

  const cached = jikanCharCache.get(malId);
  if (cached && Date.now() - cached.fetchedAt < CHAR_CACHE_TTL_MS) {
    res.json({ data: cached.data, cached: true });
    return;
  }

  const rawQueryName = typeof req.query.name === 'string' ? req.query.name.trim().slice(0, 80) : '';
  const target: CharacterLookupTarget | null =
    MAL_ID_TO_CHARACTER[malId] ||
    (rawQueryName && /^[a-zA-Z0-9 .'-]+$/.test(rawQueryName) ? { name: rawQueryName } : null);

  // Primary: AniList GraphQL (fast and reliable in this hosting region)
  if (target) {
    try {
      const normalized = await fetchCharacterFromAniList(malId, target);
      if (normalized) {
        jikanCharCache.set(malId, { data: normalized, fetchedAt: Date.now() });
        res.json({ data: normalized, cached: false });
        return;
      }
    } catch (aniErr) {
      console.warn(
        'AniList character lookup unavailable, trying Jikan fallback:',
        aniErr instanceof Error ? aniErr.message : String(aniErr),
      );
    }
  }

  // Fallback: Jikan v4 (may time out if api.jikan.moe is unreachable from this region)
  try {
    const response = await fetch(`https://api.jikan.moe/v4/characters/${malId}/full`, {
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) {
      if (cached) {
        res.json({ data: cached.data, cached: true, stale: true });
        return;
      }
      res.status(response.status === 429 ? 429 : 502).json({
        error: response.status === 429 ? 'Rate limit reached. Please retry shortly.' : 'External character data unavailable.',
      });
      return;
    }
    const json = (await response.json()) as { data?: Record<string, unknown> };
    const raw = json.data;
    if (!raw) {
      if (cached) {
        res.json({ data: cached.data, cached: true, stale: true });
        return;
      }
      res.status(404).json({ error: 'Character entry unavailable.' });
      return;
    }
    const images = raw.images as { jpg?: { image_url?: string } } | undefined;
    const normalized = {
      malId,
      name: typeof raw.name === 'string' ? raw.name : null,
      nameKanji: typeof raw.name_kanji === 'string' ? raw.name_kanji : null,
      favorites: typeof raw.favorites === 'number' ? raw.favorites : null,
      imageUrl: isSafeHttpUrl(images?.jpg?.image_url),
      about: typeof raw.about === 'string' ? raw.about.slice(0, 1200) : null,
      url: isSafeHttpUrl(typeof raw.url === 'string' ? raw.url : null),
      source: 'Jikan',
    };
    jikanCharCache.set(malId, { data: normalized, fetchedAt: Date.now() });
    res.json({ data: normalized, cached: false });
  } catch (error) {
    console.warn(
      'Jikan character lookup unavailable:',
      error instanceof Error ? error.message : String(error),
    );
    if (cached) {
      res.json({ data: cached.data, cached: true, stale: true });
      return;
    }
    res.status(503).json({ error: 'Live character enrichment is temporarily unavailable.' });
  }
});

function parseRssItems(xml: string, sourceName: string): NewsArticle[] {
  const items: NewsArticle[] = [];
  const itemMatches = xml.match(/<item\b[\s\S]*?<\/item>/gi) ?? [];
  for (let i = 0; i < Math.min(itemMatches.length, 40); i++) {
    const block = itemMatches[i];
    const titleMatch = block.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const linkMatch = block.match(/<link[^>]*>([\s\S]*?)<\/link>/i);
    const descMatch = block.match(/<description[^>]*>([\s\S]*?)<\/description>/i);
    const pubDateMatch = block.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i);
    const mediaThumbMatch = block.match(/<media:thumbnail[^>]*url=["']([^"']+)["']/i);

    const headline = titleMatch ? stripHtmlTags(titleMatch[1]) : '';
    const link = linkMatch ? isSafeHttpUrl(stripHtmlTags(linkMatch[1])) : null;
    if (!headline || !link) continue;

    const description = descMatch ? stripHtmlTags(descMatch[1]).slice(0, 220) : '';
    const pubDateRaw = pubDateMatch ? stripHtmlTags(pubDateMatch[1]) : '';
    const parsedDate = pubDateRaw ? new Date(pubDateRaw) : null;
    const publishedAt = parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate.toISOString() : new Date().toISOString();

    const lower = `${headline} ${description}`.toLowerCase();
    let category: NewsArticle['category'] = 'General';
    if (lower.includes('manga') || lower.includes('chapter') || lower.includes('volume') || lower.includes('jump')) {
      category = 'Manga';
    } else if (lower.includes('event') || lower.includes('expo') || lower.includes('exhibition') || lower.includes('con')) {
      category = 'Events';
    } else if (lower.includes('announc') || lower.includes('official') || lower.includes('project')) {
      category = 'Announcements';
    } else if (lower.includes('anime') || lower.includes('episode') || lower.includes('stream') || lower.includes('film')) {
      category = 'Anime';
    }

    items.push({
      id: `${sourceName.toLowerCase().replace(/\s+/g, '-')}-${i}-${headline.slice(0, 20).replace(/[^a-z0-9]/gi, '')}`,
      headline,
      description: description || 'Open the source article for full reporting.',
      publishedAt,
      sourceName,
      sourceType: 'Third-Party Reporting',
      category,
      link,
      thumbnail: isSafeHttpUrl(mediaThumbMatch?.[1] ?? null),
    });
  }
  return items;
}

app.get('/api/external/news', async (req, res) => {
  const forceRefresh = req.query.refresh === '1';
  if (!forceRefresh && newsCache && Date.now() - newsCache.fetchedAt < CACHE_TTL_MS) {
    res.json({
      ...newsCache.data,
      cached: true,
    });
    return;
  }

  const feeds = [
    { name: 'Anime News Network', url: 'https://www.animenewsnetwork.com/all/rss.xml' },
    { name: 'MyAnimeList News', url: 'https://myanimelist.net/rss/news.xml' },
  ];

  const allArticles: NewsArticle[] = [];
  const results = await Promise.allSettled(
    feeds.map(async (feed) => {
      const r = await fetch(feed.url, {
        headers: { 'User-Agent': 'SHINOBIVERSE-NewsReader/1.0' },
        signal: AbortSignal.timeout(7000),
      });
      if (!r.ok) throw new Error(`${feed.name} returned ${r.status}`);
      const xml = await r.text();
      return parseRssItems(xml, feed.name);
    }),
  );

  for (const r of results) {
    if (r.status === 'fulfilled') {
      allArticles.push(...r.value);
    }
  }

  if (allArticles.length === 0) {
    if (newsCache) {
      res.json({ ...newsCache.data, cached: true, stale: true });
      return;
    }
    res.status(503).json({
      articles: [],
      matchedNarutoCount: 0,
      fetchedAt: new Date().toISOString(),
      error: 'Live RSS news feeds could not be reached right now. Tap refresh to try again.',
    });
    return;
  }

  // Sort newest first
  allArticles.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

  const narutoRegex = /\b(naruto|boruto|kishimoto|konoha|uchiha|uzumaki|kakashi|sasuke|shippuden|shonen jump|viz media)\b/i;
  const narutoMatches = allArticles.filter(
    (a) => narutoRegex.test(a.headline) || narutoRegex.test(a.description),
  );
  const nonMatches = allArticles.filter(
    (a) => !narutoRegex.test(a.headline) && !narutoRegex.test(a.description),
  );

  // Show Naruto/Shonen Jump hits first, followed transparently by latest third-party anime news
  const combined = [...narutoMatches, ...nonMatches].slice(0, 24);
  const payload = {
    articles: combined,
    matchedNarutoCount: narutoMatches.length,
    fetchedAt: new Date().toISOString(),
  };

  newsCache = { data: payload, fetchedAt: Date.now() };
  res.json({ ...payload, cached: false });
});

// --- Profile & Ninja ID ---
app.get('/api/profile/me', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const email = req.user!.email ?? '';
    const { profile, membership } = await getOrCreateProfile(
      uid,
      email,
      req.user!.name,
      req.user!.picture,
    );
    res.json({
      profile: {
        id: profile.id,
        username: profile.username,
        ninjaId: profile.ninjaId,
        avatarUrl: profile.avatarUrl,
        bio: profile.bio,
        selectedClanSlug: profile.selectedClanSlug,
        selectedVillageSlug: profile.selectedVillageSlug,
        rank: profile.rank,
        quizPoints: profile.quizPoints,
        createdAt: profile.createdAt.toISOString(),
        membership: membership
          ? {
              clanSlug: membership.clanSlug,
              joinedAt: membership.joinedAt.toISOString(),
              changedCount: membership.changedCount,
              lastChangedAt: membership.lastChangedAt.toISOString(),
            }
          : null,
      },
    });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load profile.' });
  }
});

const updateProfileSchema = z.object({
  username: z.string().trim().min(3).max(24).regex(/^[a-zA-Z0-9_ ]+$/).optional(),
  bio: z.string().trim().max(240).optional(),
  selectedVillageSlug: z.string().trim().min(2).max(40).optional(),
  avatarUrl: z
    .string()
    .trim()
    .max(500)
    .refine((val) => val === '' || val.startsWith('https://') || val.startsWith('/src/assets/'), {
      message: 'Avatar URL must use https://',
    })
    .nullable()
    .optional(),
});

app.put('/api/profile/me', requireAuth, async (req: AuthRequest, res) => {
  const parsed = updateProfileSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please check your profile fields (username 3-24 chars, bio under 240 chars).' });
    return;
  }
  try {
    const uid = req.user!.uid;
    const email = req.user!.email ?? '';
    await getOrCreateProfile(uid, email, req.user!.name, req.user!.picture);
    const { profile, membership } = await updateProfile(uid, {
      ...parsed.data,
      avatarUrl: parsed.data.avatarUrl === '' ? null : parsed.data.avatarUrl,
    });
    res.json({
      profile: {
        id: profile.id,
        username: profile.username,
        ninjaId: profile.ninjaId,
        avatarUrl: profile.avatarUrl,
        bio: profile.bio,
        selectedClanSlug: profile.selectedClanSlug,
        selectedVillageSlug: profile.selectedVillageSlug,
        rank: profile.rank,
        quizPoints: profile.quizPoints,
        createdAt: profile.createdAt.toISOString(),
        membership: membership
          ? {
              clanSlug: membership.clanSlug,
              joinedAt: membership.joinedAt.toISOString(),
              changedCount: membership.changedCount,
              lastChangedAt: membership.lastChangedAt.toISOString(),
            }
          : null,
      },
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Failed to update profile.';
    res.status(msg.includes('taken') ? 409 : 500).json({ error: msg });
  }
});

// --- Clans ---
app.get('/api/clans', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const result = await getAllClansWithCounts(req.user?.uid);
    res.json({
      clans: result.clans,
      counts: result.counts,
      currentMembership: result.currentMembership
        ? {
            clanSlug: result.currentMembership.clanSlug,
            joinedAt: result.currentMembership.joinedAt.toISOString(),
            changedCount: result.currentMembership.changedCount,
            lastChangedAt: result.currentMembership.lastChangedAt.toISOString(),
          }
        : null,
    });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load clans.' });
  }
});

app.get('/api/clans/counts', async (_req, res) => {
  try {
    const counts = await getClanMemberCounts();
    res.json({ counts });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load clan counts.' });
  }
});

app.get('/api/clans/:slug', optionalAuth, async (req: AuthRequest, res) => {
  const slug = String(req.params.slug || '').trim().toLowerCase();
  if (!/^[a-z0-9-]+$/.test(slug)) {
    res.status(400).json({ error: 'Invalid clan identifier.' });
    return;
  }
  try {
    const result = await getClanBySlugWithCount(slug, req.user?.uid);
    if (!result) {
      res.status(404).json({ error: 'Clan not found.' });
      return;
    }
    res.json({
      clan: result.clan,
      currentMembership: result.currentMembership
        ? {
            clanSlug: result.currentMembership.clanSlug,
            joinedAt: result.currentMembership.joinedAt.toISOString(),
            changedCount: result.currentMembership.changedCount,
            lastChangedAt: result.currentMembership.lastChangedAt.toISOString(),
          }
        : null,
    });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load clan profile.' });
  }
});

app.post('/api/clans/:slug/join', requireAuth, async (req: AuthRequest, res) => {
  const slug = String(req.params.slug || '').trim().toLowerCase();
  if (!/^[a-z0-9-]+$/.test(slug)) {
    res.status(400).json({ error: 'Invalid clan selected.' });
    return;
  }
  try {
    const result = await joinClan(req.user!.uid, req.user!.email ?? '', slug);
    const counts = await getClanMemberCounts();
    if (result.status === 'not_found') {
      res.status(404).json({ error: 'Clan not found.', counts });
      return;
    }
    if (result.status === 'already_member') {
      res.status(409).json({
        code: 'ALREADY_MEMBER',
        error: 'You are already a member of this clan.',
        membership: {
          clanSlug: result.membership.clanSlug,
          joinedAt: result.membership.joinedAt.toISOString(),
          changedCount: result.membership.changedCount,
          lastChangedAt: result.membership.lastChangedAt.toISOString(),
        },
        counts,
      });
      return;
    }
    if (result.status === 'must_leave_first') {
      res.status(409).json({
        code: 'MUST_LEAVE_FIRST',
        error: `You currently belong to the ${result.currentClanSlug.toUpperCase()} clan. Leave your current clan before joining another.`,
        currentClanSlug: result.currentClanSlug,
        membership: {
          clanSlug: result.membership.clanSlug,
          joinedAt: result.membership.joinedAt.toISOString(),
          changedCount: result.membership.changedCount,
          lastChangedAt: result.membership.lastChangedAt.toISOString(),
        },
        counts,
      });
      return;
    }
    res.json({
      status: result.status,
      clanName: result.clanName,
      membership: {
        clanSlug: result.membership.clanSlug,
        joinedAt: result.membership.joinedAt.toISOString(),
        changedCount: result.membership.changedCount,
        lastChangedAt: result.membership.lastChangedAt.toISOString(),
      },
      counts,
    });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Could not join clan.' });
  }
});

app.delete('/api/clans/membership', requireAuth, async (req: AuthRequest, res) => {
  try {
    const result = await leaveClan(req.user!.uid);
    const counts = await getClanMemberCounts();
    res.json({ ok: true, left: result.left, previousClanSlug: result.previousClanSlug, counts });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Could not leave clan.' });
  }
});

// --- Favourites ---
app.get('/api/favorites', requireAuth, async (req: AuthRequest, res) => {
  try {
    const items = await getFavoritesForUid(req.user!.uid);
    res.json({
      items: items.map((i) => ({ ...i, createdAt: i.createdAt.toISOString() })),
    });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load favourites.' });
  }
});

const favoriteSchema = z.object({
  entityType: z.enum(['character', 'clan', 'village', 'jutsu', 'anime']),
  entityId: z.string().trim().min(1).max(80),
  title: z.string().trim().min(1).max(120),
  subtitle: z.string().trim().max(120).nullable().optional(),
  imageUrl: z.string().trim().max(500).nullable().optional(),
});

app.post('/api/favorites', requireAuth, async (req: AuthRequest, res) => {
  const parsed = favoriteSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid favourite payload.' });
    return;
  }
  try {
    const item = await addFavorite(req.user!.uid, req.user!.email ?? '', parsed.data);
    res.status(201).json({ item: { ...item, createdAt: item.createdAt.toISOString() } });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Could not save favourite.' });
  }
});

app.delete('/api/favorites/:entityType/:entityId', requireAuth, async (req: AuthRequest, res) => {
  try {
    await removeFavorite(req.user!.uid, String(req.params.entityType), String(req.params.entityId));
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Could not remove favourite.' });
  }
});

// --- Community ---
app.get('/api/community/posts', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const category = typeof req.query.category === 'string' ? req.query.category : 'all';
    const scopeSlug = typeof req.query.scope === 'string' ? req.query.scope : undefined;
    const posts = await getCommunityPosts({
      category,
      scopeSlug,
      viewerUid: req.user?.uid,
    });
    res.json({ posts });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to fetch discussions.' });
  }
});

const postSchema = z.object({
  category: z.enum(['general', 'clan', 'village', 'theory']),
  scopeSlug: z.string().trim().max(40).nullable().optional(),
  title: z.string().trim().min(4).max(120),
  body: z.string().trim().min(8).max(2000),
});

app.post('/api/community/posts', requireAuth, async (req: AuthRequest, res) => {
  const parsed = postSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please provide a title (4–120 chars) and message (8–2000 chars).' });
    return;
  }
  try {
    const post = await createCommunityPost(req.user!.uid, req.user!.email ?? '', parsed.data);
    res.status(201).json({ post });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to create post.' });
  }
});

app.delete('/api/community/posts/:id', requireAuth, async (req: AuthRequest, res) => {
  const postId = Number(req.params.id);
  if (!Number.isInteger(postId) || postId <= 0) {
    res.status(400).json({ error: 'Invalid post ID.' });
    return;
  }
  try {
    const result = await deleteCommunityPost(req.user!.uid, postId);
    if (result === 'forbidden') {
      res.status(403).json({ error: 'You can only delete your own posts.' });
      return;
    }
    if (result === 'not_found') {
      res.status(404).json({ error: 'Post not found.' });
      return;
    }
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to delete post.' });
  }
});

app.post('/api/community/posts/:id/like', requireAuth, async (req: AuthRequest, res) => {
  const postId = Number(req.params.id);
  if (!Number.isInteger(postId) || postId <= 0) {
    res.status(400).json({ error: 'Invalid post ID.' });
    return;
  }
  try {
    const result = await togglePostLike(req.user!.uid, req.user!.email ?? '', postId);
    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to update like.' });
  }
});

app.get('/api/community/posts/:id/comments', async (req, res) => {
  const postId = Number(req.params.id);
  if (!Number.isInteger(postId) || postId <= 0) {
    res.status(400).json({ error: 'Invalid post ID.' });
    return;
  }
  try {
    const comments = await getPostComments(postId);
    res.json({ comments });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load comments.' });
  }
});

const commentSchema = z.object({ body: z.string().trim().min(2).max(800) });

app.post('/api/community/posts/:id/comments', requireAuth, async (req: AuthRequest, res) => {
  const postId = Number(req.params.id);
  const parsed = commentSchema.safeParse(req.body);
  if (!Number.isInteger(postId) || postId <= 0 || !parsed.success) {
    res.status(400).json({ error: 'Comment must be between 2 and 800 characters.' });
    return;
  }
  try {
    const comment = await addPostComment(req.user!.uid, req.user!.email ?? '', postId, parsed.data.body);
    res.status(201).json({ comment });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to add comment.' });
  }
});

const reportSchema = z.object({ reason: z.string().trim().min(4).max(300) });

app.post('/api/community/posts/:id/report', requireAuth, async (req: AuthRequest, res) => {
  const postId = Number(req.params.id);
  const parsed = reportSchema.safeParse(req.body);
  if (!Number.isInteger(postId) || postId <= 0 || !parsed.success) {
    res.status(400).json({ error: 'Please provide a brief reason for reporting.' });
    return;
  }
  try {
    await reportPost(req.user!.uid, req.user!.email ?? '', postId, parsed.data.reason);
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to submit report.' });
  }
});

// --- Polls & Rankings ---
app.get('/api/polls', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const items = await getPollsWithVotes(req.user?.uid);
    res.json({ polls: items });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load polls.' });
  }
});

const voteSchema = z.object({ optionId: z.string().trim().min(1).max(60) });

app.post('/api/polls/:slug/vote', requireAuth, async (req: AuthRequest, res) => {
  const parsed = voteSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Please select a valid option.' });
    return;
  }
  try {
    const result = await castPollVote(req.user!.uid, req.user!.email ?? '', String(req.params.slug), parsed.data.optionId);
    if (result.status === 'not_found') {
      res.status(404).json({ error: 'Poll not found.' });
      return;
    }
    if (result.status === 'invalid_option') {
      res.status(400).json({ error: 'Invalid poll option.' });
      return;
    }
    if (result.status === 'already_voted') {
      res.status(409).json({ error: 'You have already voted in this poll.' });
      return;
    }
    res.json({ polls: result.polls });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to submit vote.' });
  }
});

app.get('/api/rankings', optionalAuth, async (req: AuthRequest, res) => {
  try {
    const [pollsData, clanCounts, leaderboard] = await Promise.all([
      getPollsWithVotes(req.user?.uid),
      getClanMemberCounts(),
      getLeaderboard(),
    ]);
    res.json({ polls: pollsData, clanCounts, leaderboard });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load rankings.' });
  }
});

// --- Quizzes ---
app.get('/api/quizzes/history', requireAuth, async (req: AuthRequest, res) => {
  try {
    const history = await getQuizHistory(req.user!.uid);
    res.json({
      history: history.map((h) => ({ ...h, createdAt: h.createdAt.toISOString() })),
    });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load quiz history.' });
  }
});

const quizAttemptSchema = z.object({
  mode: z.enum(['daily', 'practice']),
  difficulty: z.enum(['Easy', 'Medium', 'Hard', 'Mixed']),
  score: z.number().int().min(0).max(50),
  total: z.number().int().min(1).max(50),
  quizDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/),
});

app.post('/api/quizzes/attempts', requireAuth, async (req: AuthRequest, res) => {
  const parsed = quizAttemptSchema.safeParse(req.body);
  if (!parsed.success || parsed.data.score > parsed.data.total) {
    res.status(400).json({ error: 'Invalid quiz score payload.' });
    return;
  }
  try {
    const saved = await recordQuizAttempt(req.user!.uid, req.user!.email ?? '', parsed.data);
    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to save quiz attempt.' });
  }
});

// --- Notifications ---
app.get('/api/notifications', requireAuth, async (req: AuthRequest, res) => {
  try {
    const items = await getNotificationsForUid(req.user!.uid);
    res.json({ items: items.map((n) => ({ ...n, createdAt: n.createdAt.toISOString() })) });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load notifications.' });
  }
});

app.post('/api/notifications/read-all', requireAuth, async (req: AuthRequest, res) => {
  try {
    await markAllNotificationsRead(req.user!.uid);
    res.json({ ok: true });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to update notifications.' });
  }
});

// --- Preferences ---
app.get('/api/preferences', requireAuth, async (req: AuthRequest, res) => {
  try {
    const prefs = await getPreferencesForUid(req.user!.uid, req.user!.email ?? '');
    res.json({ preferences: prefs });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to load preferences.' });
  }
});

const prefSchema = z.object({
  graphicsQuality: z.enum(['auto', 'high', 'medium', 'low']).optional(),
  reducedMotion: z.boolean().optional(),
  backgroundAnimations: z.boolean().optional(),
  notifyNews: z.boolean().optional(),
  notifyCommunity: z.boolean().optional(),
});

app.put('/api/preferences', requireAuth, async (req: AuthRequest, res) => {
  const parsed = prefSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Invalid preferences payload.' });
    return;
  }
  try {
    const prefs = await savePreferencesForUid(req.user!.uid, req.user!.email ?? '', parsed.data);
    res.json({ preferences: prefs });
  } catch (error) {
    res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to save preferences.' });
  }
});

// --- Vite Dev / Production Static Serving ---
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  const port = Number(process.env.PORT || 3000);

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found.' });
        return;
      }
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output missing. Run npm run build.');
      }
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`SHINOBIVERSE server running at http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start SHINOBIVERSE server:', err);
  process.exit(1);
});
