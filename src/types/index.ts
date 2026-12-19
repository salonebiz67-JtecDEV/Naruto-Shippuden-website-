export type GraphicsQuality = 'auto' | 'high' | 'medium' | 'low';

export type ElementNature =
  | 'Fire'
  | 'Wind'
  | 'Lightning'
  | 'Earth'
  | 'Water'
  | 'Yin'
  | 'Yang'
  | 'Wood'
  | 'Ice'
  | 'Lava'
  | 'Magnet'
  | 'Storm'
  | 'Dust'
  | 'Space-Time'
  | 'Chakra';

export interface ShinobiCharacter {
  slug: string;
  name: string;
  fullName: string;
  aliases: string[];
  villageSlug: string;
  villageName: string;
  clanSlug?: string;
  clanName?: string;
  rank: string;
  status: string;
  natures: ElementNature[];
  abilities: string[];
  signatureJutsu: string[];
  biography: string;
  relationships: Array<{ name: string; role: string; slug?: string }>;
  animeAppearances: string[];
  mangaAppearances: string[];
  accentColor: string;
  artwork?: string;
  malId?: number;
  featured?: boolean;
  era: 'Classic' | 'Shippuden' | 'Boruto' | 'Legend';
}

export interface Village {
  slug: string;
  name: string;
  englishName: string;
  country: string;
  symbolTitle: string;
  leaderTitle: string;
  currentLeader: string;
  foundedBy: string;
  climate: string;
  description: string;
  history: string;
  notableClans: string[];
  notableShinobi: string[];
  mapPosition: { x: number; y: number }; // Percentage coordinates on world map
  accentColor: string;
  isMajor: boolean;
}

export interface Clan {
  slug: string;
  name: string;
  villageSlug: string;
  villageName: string;
  motto?: string;
  kekkeiGenkai?: string;
  description: string;
  history: string;
  abilities: string[];
  knownMembers: Array<{ name: string; slug?: string }>;
  accentColor: string;
  emblemType: 'fan' | 'spiral' | 'eye' | 'leaf' | 'shadow' | 'butterfly' | 'lotus' | 'beetle' | 'fang' | 'bolt' | 'flame' | 'sand' | 'otsutsuki';
  memberCount?: number;
  isMember?: boolean;
}

export interface Organization {
  slug: string;
  name: string;
  type: 'Rogue' | 'Military' | 'Squad' | 'Legendary';
  leader: string;
  base: string;
  description: string;
  history: string;
  members: Array<{ name: string; slug?: string }>;
  accentColor: string;
}

export type JutsuCategory =
  | 'Ninjutsu'
  | 'Genjutsu'
  | 'Taijutsu'
  | 'Dojutsu'
  | 'Senjutsu'
  | 'Kekkei Genkai'
  | 'Forbidden'
  | 'Fuinjutsu'
  | 'Space-Time';

export interface Jutsu {
  slug: string;
  name: string;
  japaneseName?: string;
  category: JutsuCategory;
  rank: 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'Unranked';
  nature?: ElementNature;
  description: string;
  handSeals?: string;
  knownUsers: Array<{ name: string; slug?: string }>;
  relatedCharacters: string[];
  accentColor: string;
  featured?: boolean;
}

export interface QuizQuestion {
  id: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  category: string;
}

export interface UserProfile {
  id: number;
  username: string;
  ninjaId: string;
  avatarUrl: string | null;
  bio: string;
  selectedClanSlug: string | null;
  selectedVillageSlug: string;
  rank: string;
  quizPoints: number;
  createdAt: string;
  membership?: {
    clanSlug: string;
    joinedAt: string;
    changedCount: number;
    lastChangedAt: string;
  } | null;
}

export interface FavoriteItem {
  id: number;
  entityType: 'character' | 'clan' | 'village' | 'jutsu' | 'anime';
  entityId: string;
  title: string;
  subtitle: string | null;
  imageUrl: string | null;
  createdAt: string;
}

export interface CommunityCommentDTO {
  id: number;
  postId: number;
  body: string;
  createdAt: string;
  author: {
    id: number;
    username: string;
    ninjaId: string;
    avatarUrl: string | null;
    clanSlug: string | null;
    villageSlug: string;
    rank: string;
  };
}

export interface CommunityPostDTO {
  id: number;
  category: string;
  scopeSlug: string | null;
  title: string;
  body: string;
  likesCount: number;
  likedByMe: boolean;
  isOwner: boolean;
  commentsCount: number;
  createdAt: string;
  author: {
    id: number;
    username: string;
    ninjaId: string;
    avatarUrl: string | null;
    clanSlug: string | null;
    villageSlug: string;
    rank: string;
  };
}

export interface PollOptionDTO {
  id: string;
  label: string;
  subtitle?: string;
  votes: number;
  percentage: number;
}

export interface PollDTO {
  id: number;
  slug: string;
  question: string;
  category: string;
  totalVotes: number;
  userVoteOptionId: string | null;
  options: PollOptionDTO[];
}

export interface AnimeEntry {
  id: number;
  title: string;
  nativeTitle?: string;
  format: string;
  episodes: number | null;
  chapters: number | null;
  status: string;
  year: number | null;
  score: number | null;
  coverImage: string | null;
  description: string;
  sourceUrl: string;
  sourceName: 'AniList' | 'Jikan';
  officialReadUrl?: string;
  officialWatchUrl?: string;
}

export interface NewsArticle {
  id: string;
  headline: string;
  description: string;
  publishedAt: string;
  sourceName: string;
  sourceType: 'Official' | 'Third-Party Reporting';
  category: 'Announcements' | 'Anime' | 'Manga' | 'Events' | 'General';
  link: string;
  thumbnail: string | null;
}
