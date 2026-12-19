import { and, asc, count, desc, eq, sql } from 'drizzle-orm';
import crypto from 'node:crypto';
import { CLANS } from '../data/clans.ts';
import type { Clan } from '../types/index.ts';
import { db } from './index.ts';
import {
  clans,
  clanMemberships,
  communityComments,
  communityPosts,
  favorites,
  notifications,
  polls,
  pollVotes,
  postLikes,
  postReports,
  profiles,
  quizAttempts,
  userPreferences,
  type PollOptionRow,
} from './schema.ts';

function computeRank(quizPoints: number): string {
  if (quizPoints >= 200) return 'Kage';
  if (quizPoints >= 120) return 'Anbu Captain';
  if (quizPoints >= 65) return 'Jonin';
  if (quizPoints >= 25) return 'Chunin';
  return 'Genin';
}

function generateNinjaId(uid: string): string {
  const hash = crypto.createHash('sha256').update(uid).digest('hex').slice(0, 6).toUpperCase();
  return `SV-${hash}`;
}

function generateDefaultUsername(email: string, uid: string): string {
  const base = email.split('@')[0]?.replace(/[^a-zA-Z0-9_]/g, '').slice(0, 14) || 'Shinobi';
  const suffix = uid.slice(0, 4).toUpperCase();
  return `${base}_${suffix}`;
}

export const STARTER_POLLS: Array<{
  slug: string;
  question: string;
  category: string;
  options: PollOptionRow[];
}> = [
  {
    slug: 'favourite-shinobi',
    question: 'Who is your favourite shinobi of all time?',
    category: 'Character',
    options: [
      { id: 'naruto', label: 'Naruto Uzumaki', subtitle: 'Seventh Hokage' },
      { id: 'sasuke', label: 'Sasuke Uchiha', subtitle: 'Shadow Hokage' },
      { id: 'itachi', label: 'Itachi Uchiha', subtitle: 'Prodigy of the Leaf' },
      { id: 'kakashi', label: 'Kakashi Hatake', subtitle: 'Copy Ninja' },
      { id: 'minato', label: 'Minato Namikaze', subtitle: 'Yellow Flash' },
    ],
  },
  {
    slug: 'strongest-shinobi',
    question: 'Peak power: Who stands at the very summit?',
    category: 'Ranking',
    options: [
      { id: 'naruto-baryon', label: 'Naruto Uzumaki', subtitle: 'Six Paths & Sage Mastery' },
      { id: 'hashirama', label: 'Hashirama Senju', subtitle: 'God of Shinobi' },
      { id: 'madara', label: 'Madara Uchiha', subtitle: 'Ghost of the Uchiha' },
      { id: 'sasuke-rinne', label: 'Sasuke Uchiha', subtitle: 'Eternal Mangekyo & Rinnegan' },
    ],
  },
  {
    slug: 'favourite-clan',
    question: 'Which legendary clan commands the greatest legacy?',
    category: 'Clan',
    options: [
      { id: 'uchiha', label: 'Uchiha Clan', subtitle: 'Sharingan heritage' },
      { id: 'uzumaki', label: 'Uzumaki Clan', subtitle: 'Fuinjutsu & vitality' },
      { id: 'senju', label: 'Senju Clan', subtitle: 'Founders of Konoha' },
      { id: 'hyuga', label: 'Hyuga Clan', subtitle: 'Byakugan & Gentle Fist' },
      { id: 'nara', label: 'Nara Clan', subtitle: 'Strategic shadow arts' },
    ],
  },
  {
    slug: 'best-arc',
    question: 'Which Naruto story arc remains unmatched?',
    category: 'Story Arc',
    options: [
      { id: 'chunin-exams', label: 'Chunin Exams', subtitle: 'Original Series' },
      { id: 'pain-assault', label: "Pain's Assault", subtitle: 'Shippuden' },
      { id: 'sasuke-retrieval', label: 'Sasuke Retrieval', subtitle: 'Original Series' },
      { id: 'fourth-war', label: 'Fourth Shinobi World War', subtitle: 'Shippuden' },
    ],
  },
  {
    slug: 'favourite-jutsu',
    question: 'If you could master one signature technique?',
    category: 'Jutsu',
    options: [
      { id: 'flying-raijin', label: 'Flying Raijin', subtitle: 'Space-Time Ninjutsu' },
      { id: 'rasenshuriken', label: 'Wind Release: Rasenshuriken', subtitle: 'S-Rank Ninjutsu' },
      { id: 'chidori', label: 'Chidori / Raikiri', subtitle: 'Lightning Blade' },
      { id: 'shadow-clone', label: 'Multi Shadow Clone', subtitle: 'Forbidden Ninjutsu' },
    ],
  },
];

export async function getOrCreateProfile(uid: string, email: string, displayName?: string, photoUrl?: string) {
  try {
    const existing = await db.select().from(profiles).where(eq(profiles.uid, uid)).limit(1);
    if (existing[0]) {
      const membership = await db
        .select()
        .from(clanMemberships)
        .where(eq(clanMemberships.userId, existing[0].id))
        .limit(1);
      const authoritativeClanSlug = membership[0]?.clanSlug ?? null;
      return {
        profile:
          existing[0].selectedClanSlug !== authoritativeClanSlug
            ? { ...existing[0], selectedClanSlug: authoritativeClanSlug }
            : existing[0],
        membership: membership[0] ?? null,
      };
    }

    const baseName =
      (displayName?.replace(/[^a-zA-Z0-9_ ]/g, '').trim().slice(0, 18) || '') ||
      generateDefaultUsername(email || 'shinobi@example.com', uid);

    let username = baseName;
    const collision = await db.select({ id: profiles.id }).from(profiles).where(eq(profiles.username, username)).limit(1);
    if (collision.length > 0) {
      username = `${baseName.slice(0, 13)}_${uid.slice(0, 4).toUpperCase()}`;
    }

    const safeAvatar = photoUrl && photoUrl.startsWith('https://') ? photoUrl : null;

    const inserted = await db
      .insert(profiles)
      .values({
        uid,
        email: email || `${uid}@auth.local`,
        username,
        ninjaId: generateNinjaId(uid),
        avatarUrl: safeAvatar,
      })
      .onConflictDoUpdate({
        target: profiles.uid,
        set: { updatedAt: new Date() },
      })
      .returning();

    const created = inserted[0];
    await db
      .insert(notifications)
      .values({
        userId: created.id,
        title: 'Welcome to SHINOBIVERSE',
        body: 'Your Ninja ID has been registered. Choose a village and pledge allegiance to a clan to personalize your dossier.',
        href: '/clans',
      })
      .catch(() => {});

    return { profile: created, membership: null };
  } catch (error) {
    console.error('Database profile upsert failed:', error);
    throw new Error('Could not load your Ninja ID right now.', { cause: error });
  }
}

export async function updateProfile(
  uid: string,
  data: { username?: string; bio?: string; selectedVillageSlug?: string; avatarUrl?: string | null },
) {
  try {
    const existing = await db.select().from(profiles).where(eq(profiles.uid, uid)).limit(1);
    if (!existing[0]) {
      throw new Error('Profile not found.');
    }

    const updateValues: Partial<typeof profiles.$inferInsert> = {
      updatedAt: new Date(),
    };
    if (data.username !== undefined) updateValues.username = data.username;
    if (data.bio !== undefined) updateValues.bio = data.bio;
    if (data.selectedVillageSlug !== undefined) updateValues.selectedVillageSlug = data.selectedVillageSlug;
    if (data.avatarUrl !== undefined) updateValues.avatarUrl = data.avatarUrl;

    const updated = await db
      .update(profiles)
      .set(updateValues)
      .where(eq(profiles.id, existing[0].id))
      .returning();

    const membership = await db
      .select()
      .from(clanMemberships)
      .where(eq(clanMemberships.userId, existing[0].id))
      .limit(1);

    return { profile: updated[0], membership: membership[0] ?? null };
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error && (error as { code?: string }).code === '23505') {
      throw new Error('That shinobi username is already taken.');
    }
    console.error('Database profile update failed:', error);
    throw new Error('Could not update your profile right now.', { cause: error });
  }
}

let clansSeedPromise: Promise<void> | null = null;

function mapClanRow(
  row: typeof clans.$inferSelect,
  memberCount: number,
  viewerClanSlug: string | null,
): Clan {
  return {
    slug: row.slug,
    name: row.name,
    villageSlug: row.villageSlug,
    villageName: row.villageName,
    kekkeiGenkai: row.kekkeiGenkai ?? undefined,
    description: row.description,
    history: row.history,
    abilities: Array.isArray(row.abilitiesJson) ? row.abilitiesJson : [],
    knownMembers: Array.isArray(row.knownMembersJson) ? row.knownMembersJson : [],
    accentColor: row.accentColor,
    emblemType: row.emblemType as Clan['emblemType'],
    memberCount,
    isMember: viewerClanSlug === row.slug,
  };
}

export async function ensureClansSeeded(): Promise<void> {
  if (!clansSeedPromise) {
    clansSeedPromise = (async () => {
      for (let i = 0; i < CLANS.length; i += 1) {
        const c = CLANS[i];
        await db
          .insert(clans)
          .values({
            slug: c.slug,
            name: c.name,
            villageSlug: c.villageSlug,
            villageName: c.villageName,
            kekkeiGenkai: c.kekkeiGenkai ?? null,
            description: c.description,
            history: c.history,
            abilitiesJson: c.abilities,
            knownMembersJson: c.knownMembers,
            accentColor: c.accentColor,
            emblemType: c.emblemType,
            sortOrder: i + 1,
          })
          .onConflictDoUpdate({
            target: clans.slug,
            set: {
              name: c.name,
              villageSlug: c.villageSlug,
              villageName: c.villageName,
              kekkeiGenkai: c.kekkeiGenkai ?? null,
              description: c.description,
              history: c.history,
              abilitiesJson: c.abilities,
              knownMembersJson: c.knownMembers,
              accentColor: c.accentColor,
              emblemType: c.emblemType,
              sortOrder: i + 1,
            },
          });
      }
    })().catch((err) => {
      clansSeedPromise = null;
      throw err;
    });
  }
  await clansSeedPromise;
}

async function getViewerMembershipByUid(uid?: string) {
  if (!uid) return null;
  const rows = await db
    .select({
      clanSlug: clanMemberships.clanSlug,
      joinedAt: clanMemberships.joinedAt,
      changedCount: clanMemberships.changedCount,
      lastChangedAt: clanMemberships.lastChangedAt,
    })
    .from(clanMemberships)
    .innerJoin(profiles, eq(clanMemberships.userId, profiles.id))
    .where(eq(profiles.uid, uid))
    .limit(1);
  return rows[0] ?? null;
}

export async function getClanMemberCounts(): Promise<Record<string, number>> {
  try {
    const rows = await db
      .select({
        clanSlug: clanMemberships.clanSlug,
        total: count(clanMemberships.id),
      })
      .from(clanMemberships)
      .groupBy(clanMemberships.clanSlug);

    const map: Record<string, number> = {};
    for (const row of rows) {
      map[row.clanSlug] = Number(row.total);
    }
    return map;
  } catch (error) {
    console.error('Failed to query clan member counts:', error);
    throw new Error('Could not fetch clan counts right now.', { cause: error });
  }
}

export async function getAllClansWithCounts(viewerUid?: string) {
  try {
    await ensureClansSeeded();
    const [clanRows, counts, viewerMembership] = await Promise.all([
      db.select().from(clans).orderBy(asc(clans.sortOrder), asc(clans.name)),
      getClanMemberCounts(),
      getViewerMembershipByUid(viewerUid),
    ]);
    const viewerSlug = viewerMembership?.clanSlug ?? null;
    return {
      clans: clanRows.map((row) => mapClanRow(row, counts[row.slug] ?? 0, viewerSlug)),
      counts,
      currentMembership: viewerMembership,
    };
  } catch (error) {
    console.error('Failed to load clans directory:', error);
    throw new Error('Could not load clans from the database right now.', { cause: error });
  }
}

export async function getClanBySlugWithCount(slug: string, viewerUid?: string) {
  try {
    await ensureClansSeeded();
    const [rows, countRows, viewerMembership] = await Promise.all([
      db.select().from(clans).where(eq(clans.slug, slug)).limit(1),
      db
        .select({ total: count(clanMemberships.id) })
        .from(clanMemberships)
        .where(eq(clanMemberships.clanSlug, slug)),
      getViewerMembershipByUid(viewerUid),
    ]);
    if (!rows[0]) {
      return null;
    }
    const viewerSlug = viewerMembership?.clanSlug ?? null;
    return {
      clan: mapClanRow(rows[0], Number(countRows[0]?.total ?? 0), viewerSlug),
      currentMembership: viewerMembership,
    };
  } catch (error) {
    console.error('Failed to load clan detail:', error);
    throw new Error('Could not load clan profile right now.', { cause: error });
  }
}

function getPgErrorCode(error: unknown): string | undefined {
  if (typeof error !== 'object' || error === null) return undefined;
  if ('code' in error && typeof (error as { code?: unknown }).code === 'string') {
    return (error as { code: string }).code;
  }
  if ('cause' in error) {
    return getPgErrorCode((error as { cause?: unknown }).cause);
  }
  return undefined;
}

export async function joinClan(uid: string, email: string, clanSlug: string) {
  try {
    await ensureClansSeeded();
    const clanRow = await db.select().from(clans).where(eq(clans.slug, clanSlug)).limit(1);
    if (!clanRow[0]) {
      return { status: 'not_found' as const };
    }

    const { profile } = await getOrCreateProfile(uid, email);
    const existing = await db
      .select()
      .from(clanMemberships)
      .where(eq(clanMemberships.userId, profile.id))
      .limit(1);

    if (existing[0]) {
      if (existing[0].clanSlug === clanSlug) {
        return { status: 'already_member' as const, membership: existing[0] };
      }
      return {
        status: 'must_leave_first' as const,
        currentClanSlug: existing[0].clanSlug,
        membership: existing[0],
      };
    }

    const inserted = await db
      .insert(clanMemberships)
      .values({
        userId: profile.id,
        clanSlug,
        changedCount: 0,
        lastChangedAt: new Date(),
      })
      .returning();

    await db
      .update(profiles)
      .set({ selectedClanSlug: clanSlug, updatedAt: new Date() })
      .where(eq(profiles.id, profile.id));

    await db
      .insert(notifications)
      .values({
        userId: profile.id,
        title: 'Clan Membership Confirmed',
        body: `Welcome to the ${clanRow[0].name}. Your Ninja ID (${profile.ninjaId}) now displays this clan crest.`,
        href: `/clans/${clanSlug}`,
      })
      .catch(() => {});

    return { status: 'joined' as const, clanName: clanRow[0].name, membership: inserted[0] };
  } catch (error) {
    if (getPgErrorCode(error) === '23505') {
      const existingRows = await db
        .select()
        .from(clanMemberships)
        .innerJoin(profiles, eq(clanMemberships.userId, profiles.id))
        .where(eq(profiles.uid, uid))
        .limit(1);
      const current = existingRows[0]?.clan_memberships;
      if (current) {
        if (current.clanSlug === clanSlug) {
          return { status: 'already_member' as const, membership: current };
        }
        return {
          status: 'must_leave_first' as const,
          currentClanSlug: current.clanSlug,
          membership: current,
        };
      }
    }
    console.error('Clan join failed:', error);
    throw new Error('Could not join this clan right now.', { cause: error });
  }
}

export async function leaveClan(uid: string): Promise<{ left: boolean; previousClanSlug: string | null }> {
  try {
    const existing = await db.select().from(profiles).where(eq(profiles.uid, uid)).limit(1);
    if (!existing[0]) {
      return { left: false, previousClanSlug: null };
    }

    const deleted = await db
      .delete(clanMemberships)
      .where(eq(clanMemberships.userId, existing[0].id))
      .returning({ clanSlug: clanMemberships.clanSlug });

    await db
      .update(profiles)
      .set({ selectedClanSlug: null, updatedAt: new Date() })
      .where(eq(profiles.id, existing[0].id));

    const previousClanSlug = deleted[0]?.clanSlug ?? null;
    if (previousClanSlug) {
      const clanRow = await db.select({ name: clans.name }).from(clans).where(eq(clans.slug, previousClanSlug)).limit(1);
      await db
        .insert(notifications)
        .values({
          userId: existing[0].id,
          title: 'Left Clan',
          body: `You have left the ${clanRow[0]?.name ?? previousClanSlug}. Your Ninja ID is now unaligned.`,
          href: '/clans',
        })
        .catch(() => {});
    }

    return { left: Boolean(previousClanSlug), previousClanSlug };
  } catch (error) {
    console.error('Leave clan failed:', error);
    throw new Error('Could not leave your current clan.', { cause: error });
  }
}

export async function getFavoritesForUid(uid: string) {
  try {
    return await db
      .select({
        id: favorites.id,
        entityType: favorites.entityType,
        entityId: favorites.entityId,
        title: favorites.title,
        subtitle: favorites.subtitle,
        imageUrl: favorites.imageUrl,
        createdAt: favorites.createdAt,
      })
      .from(favorites)
      .innerJoin(profiles, eq(favorites.userId, profiles.id))
      .where(eq(profiles.uid, uid))
      .orderBy(desc(favorites.createdAt));
  } catch (error) {
    console.error('Failed to fetch favorites:', error);
    throw new Error('Could not load saved favourites.', { cause: error });
  }
}

export async function addFavorite(
  uid: string,
  email: string,
  item: { entityType: string; entityId: string; title: string; subtitle?: string | null; imageUrl?: string | null },
) {
  try {
    const { profile } = await getOrCreateProfile(uid, email);
    const inserted = await db
      .insert(favorites)
      .values({
        userId: profile.id,
        entityType: item.entityType,
        entityId: item.entityId,
        title: item.title,
        subtitle: item.subtitle ?? null,
        imageUrl: item.imageUrl ?? null,
      })
      .onConflictDoNothing()
      .returning();

    if (inserted[0]) return inserted[0];
    const existing = await db
      .select()
      .from(favorites)
      .where(
        and(
          eq(favorites.userId, profile.id),
          eq(favorites.entityType, item.entityType),
          eq(favorites.entityId, item.entityId),
        ),
      )
      .limit(1);
    return existing[0];
  } catch (error) {
    console.error('Failed to add favorite:', error);
    throw new Error('Could not save favourite item.', { cause: error });
  }
}

export async function removeFavorite(uid: string, entityType: string, entityId: string) {
  try {
    const userRow = await db.select({ id: profiles.id }).from(profiles).where(eq(profiles.uid, uid)).limit(1);
    if (!userRow[0]) return false;

    await db
      .delete(favorites)
      .where(
        and(
          eq(favorites.userId, userRow[0].id),
          eq(favorites.entityType, entityType),
          eq(favorites.entityId, entityId),
        ),
      );
    return true;
  } catch (error) {
    console.error('Failed to remove favorite:', error);
    throw new Error('Could not remove favourite item.', { cause: error });
  }
}

export async function getCommunityPosts(opts: { category?: string; scopeSlug?: string; viewerUid?: string }) {
  try {
    let viewerProfileId: number | null = null;
    if (opts.viewerUid) {
      const viewer = await db.select({ id: profiles.id }).from(profiles).where(eq(profiles.uid, opts.viewerUid)).limit(1);
      viewerProfileId = viewer[0]?.id ?? null;
    }

    const conditions = [];
    if (opts.category && opts.category !== 'all') {
      conditions.push(eq(communityPosts.category, opts.category));
    }
    if (opts.scopeSlug) {
      conditions.push(eq(communityPosts.scopeSlug, opts.scopeSlug));
    }

    const rows = await db
      .select({
        id: communityPosts.id,
        category: communityPosts.category,
        scopeSlug: communityPosts.scopeSlug,
        title: communityPosts.title,
        body: communityPosts.body,
        likesCount: communityPosts.likesCount,
        createdAt: communityPosts.createdAt,
        authorId: profiles.id,
        authorUsername: profiles.username,
        authorNinjaId: profiles.ninjaId,
        authorAvatarUrl: profiles.avatarUrl,
        authorClanSlug: profiles.selectedClanSlug,
        authorVillageSlug: profiles.selectedVillageSlug,
        authorRank: profiles.rank,
      })
      .from(communityPosts)
      .innerJoin(profiles, eq(communityPosts.authorId, profiles.id))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(desc(communityPosts.createdAt))
      .limit(50);

    const commentCountsRaw = await db
      .select({
        postId: communityComments.postId,
        total: count(communityComments.id),
      })
      .from(communityComments)
      .groupBy(communityComments.postId);

    const commentCountMap = new Map<number, number>();
    for (const c of commentCountsRaw) {
      commentCountMap.set(c.postId, Number(c.total));
    }

    const likedSet = new Set<number>();
    if (viewerProfileId !== null) {
      const likes = await db
        .select({ postId: postLikes.postId })
        .from(postLikes)
        .where(eq(postLikes.userId, viewerProfileId));
      for (const l of likes) likedSet.add(l.postId);
    }

    return rows.map((row) => ({
      id: row.id,
      category: row.category,
      scopeSlug: row.scopeSlug,
      title: row.title,
      body: row.body,
      likesCount: row.likesCount,
      likedByMe: likedSet.has(row.id),
      isOwner: viewerProfileId !== null && row.authorId === viewerProfileId,
      commentsCount: commentCountMap.get(row.id) ?? 0,
      createdAt: row.createdAt.toISOString(),
      author: {
        id: row.authorId,
        username: row.authorUsername,
        ninjaId: row.authorNinjaId,
        avatarUrl: row.authorAvatarUrl,
        clanSlug: row.authorClanSlug,
        villageSlug: row.authorVillageSlug,
        rank: row.authorRank,
      },
    }));
  } catch (error) {
    console.error('Failed to fetch community posts:', error);
    throw new Error('Could not load community discussions.', { cause: error });
  }
}

export async function createCommunityPost(
  uid: string,
  email: string,
  input: { category: string; scopeSlug?: string | null; title: string; body: string },
) {
  try {
    const { profile } = await getOrCreateProfile(uid, email);
    const inserted = await db
      .insert(communityPosts)
      .values({
        authorId: profile.id,
        category: input.category,
        scopeSlug: input.scopeSlug ?? null,
        title: input.title,
        body: input.body,
      })
      .returning();
    return {
      ...inserted[0],
      likedByMe: false,
      isOwner: true,
      commentsCount: 0,
      createdAt: inserted[0].createdAt.toISOString(),
      author: {
        id: profile.id,
        username: profile.username,
        ninjaId: profile.ninjaId,
        avatarUrl: profile.avatarUrl,
        clanSlug: profile.selectedClanSlug,
        villageSlug: profile.selectedVillageSlug,
        rank: profile.rank,
      },
    };
  } catch (error) {
    console.error('Failed to create post:', error);
    throw new Error('Could not publish your discussion post.', { cause: error });
  }
}

export async function deleteCommunityPost(uid: string, postId: number) {
  try {
    const userRow = await db.select({ id: profiles.id }).from(profiles).where(eq(profiles.uid, uid)).limit(1);
    if (!userRow[0]) return 'not_found' as const;

    const post = await db.select().from(communityPosts).where(eq(communityPosts.id, postId)).limit(1);
    if (!post[0]) return 'not_found' as const;
    if (post[0].authorId !== userRow[0].id) return 'forbidden' as const;

    await db.delete(communityPosts).where(eq(communityPosts.id, postId));
    return 'deleted' as const;
  } catch (error) {
    console.error('Failed to delete post:', error);
    throw new Error('Could not delete post.', { cause: error });
  }
}

export async function togglePostLike(uid: string, email: string, postId: number) {
  try {
    const { profile } = await getOrCreateProfile(uid, email);
    const existing = await db
      .select()
      .from(postLikes)
      .where(and(eq(postLikes.postId, postId), eq(postLikes.userId, profile.id)))
      .limit(1);

    let liked = false;
    if (existing[0]) {
      await db.delete(postLikes).where(eq(postLikes.id, existing[0].id));
      await db
        .update(communityPosts)
        .set({ likesCount: sql`GREATEST(${communityPosts.likesCount} - 1, 0)` })
        .where(eq(communityPosts.id, postId));
      liked = false;
    } else {
      await db.insert(postLikes).values({ postId, userId: profile.id });
      await db
        .update(communityPosts)
        .set({ likesCount: sql`${communityPosts.likesCount} + 1` })
        .where(eq(communityPosts.id, postId));
      liked = true;
    }

    const updated = await db
      .select({ likesCount: communityPosts.likesCount })
      .from(communityPosts)
      .where(eq(communityPosts.id, postId))
      .limit(1);
    return { liked, likesCount: updated[0]?.likesCount ?? 0 };
  } catch (error) {
    console.error('Failed to toggle like:', error);
    throw new Error('Could not update reaction.', { cause: error });
  }
}

export async function getPostComments(postId: number) {
  try {
    const rows = await db
      .select({
        id: communityComments.id,
        postId: communityComments.postId,
        body: communityComments.body,
        createdAt: communityComments.createdAt,
        authorId: profiles.id,
        authorUsername: profiles.username,
        authorNinjaId: profiles.ninjaId,
        authorAvatarUrl: profiles.avatarUrl,
        authorClanSlug: profiles.selectedClanSlug,
        authorVillageSlug: profiles.selectedVillageSlug,
        authorRank: profiles.rank,
      })
      .from(communityComments)
      .innerJoin(profiles, eq(communityComments.authorId, profiles.id))
      .where(eq(communityComments.postId, postId))
      .orderBy(communityComments.createdAt);

    return rows.map((row) => ({
      id: row.id,
      postId: row.postId,
      body: row.body,
      createdAt: row.createdAt.toISOString(),
      author: {
        id: row.authorId,
        username: row.authorUsername,
        ninjaId: row.authorNinjaId,
        avatarUrl: row.authorAvatarUrl,
        clanSlug: row.authorClanSlug,
        villageSlug: row.authorVillageSlug,
        rank: row.authorRank,
      },
    }));
  } catch (error) {
    console.error('Failed to load comments:', error);
    throw new Error('Could not load comments.', { cause: error });
  }
}

export async function addPostComment(uid: string, email: string, postId: number, body: string) {
  try {
    const { profile } = await getOrCreateProfile(uid, email);
    const inserted = await db
      .insert(communityComments)
      .values({ postId, authorId: profile.id, body })
      .returning();

    return {
      id: inserted[0].id,
      postId: inserted[0].postId,
      body: inserted[0].body,
      createdAt: inserted[0].createdAt.toISOString(),
      author: {
        id: profile.id,
        username: profile.username,
        ninjaId: profile.ninjaId,
        avatarUrl: profile.avatarUrl,
        clanSlug: profile.selectedClanSlug,
        villageSlug: profile.selectedVillageSlug,
        rank: profile.rank,
      },
    };
  } catch (error) {
    console.error('Failed to create comment:', error);
    throw new Error('Could not post your comment.', { cause: error });
  }
}

export async function reportPost(uid: string, email: string, postId: number, reason: string) {
  try {
    const { profile } = await getOrCreateProfile(uid, email);
    await db.insert(postReports).values({ postId, reporterId: profile.id, reason });
    return true;
  } catch (error) {
    console.error('Failed to report post:', error);
    throw new Error('Could not submit report.', { cause: error });
  }
}

export async function ensureStarterPolls() {
  try {
    for (const p of STARTER_POLLS) {
      await db
        .insert(polls)
        .values({
          slug: p.slug,
          question: p.question,
          category: p.category,
          optionsJson: p.options,
        })
        .onConflictDoNothing();
    }
  } catch (error) {
    console.error('Failed to seed starter polls:', error);
  }
}

export async function getPollsWithVotes(viewerUid?: string) {
  try {
    await ensureStarterPolls();
    const allPolls = await db.select().from(polls).orderBy(polls.id);
    const votesRaw = await db
      .select({
        pollId: pollVotes.pollId,
        optionId: pollVotes.optionId,
        total: count(pollVotes.id),
      })
      .from(pollVotes)
      .groupBy(pollVotes.pollId, pollVotes.optionId);

    const voteCounts = new Map<string, number>();
    for (const v of votesRaw) {
      voteCounts.set(`${v.pollId}:${v.optionId}`, Number(v.total));
    }

    const userVotesMap = new Map<number, string>();
    if (viewerUid) {
      const userRow = await db.select({ id: profiles.id }).from(profiles).where(eq(profiles.uid, viewerUid)).limit(1);
      if (userRow[0]) {
        const myVotes = await db
          .select({ pollId: pollVotes.pollId, optionId: pollVotes.optionId })
          .from(pollVotes)
          .where(eq(pollVotes.userId, userRow[0].id));
        for (const mv of myVotes) userVotesMap.set(mv.pollId, mv.optionId);
      }
    }

    return allPolls.map((poll) => {
      const optionsWithCounts = poll.optionsJson.map((opt) => ({
        ...opt,
        votes: voteCounts.get(`${poll.id}:${opt.id}`) ?? 0,
      }));
      const totalVotes = optionsWithCounts.reduce((sum, o) => sum + o.votes, 0);
      return {
        id: poll.id,
        slug: poll.slug,
        question: poll.question,
        category: poll.category,
        totalVotes,
        userVoteOptionId: userVotesMap.get(poll.id) ?? null,
        options: optionsWithCounts.map((o) => ({
          ...o,
          percentage: totalVotes > 0 ? Math.round((o.votes / totalVotes) * 100) : 0,
        })),
      };
    });
  } catch (error) {
    console.error('Failed to load polls:', error);
    throw new Error('Could not load community polls.', { cause: error });
  }
}

export async function castPollVote(uid: string, email: string, slug: string, optionId: string) {
  try {
    await ensureStarterPolls();
    const { profile } = await getOrCreateProfile(uid, email);
    const pollRows = await db.select().from(polls).where(eq(polls.slug, slug)).limit(1);
    const poll = pollRows[0];
    if (!poll) return { status: 'not_found' as const };

    const validOption = poll.optionsJson.some((o) => o.id === optionId);
    if (!validOption) return { status: 'invalid_option' as const };

    const existing = await db
      .select()
      .from(pollVotes)
      .where(and(eq(pollVotes.pollId, poll.id), eq(pollVotes.userId, profile.id)))
      .limit(1);

    if (existing[0]) {
      return { status: 'already_voted' as const };
    }

    await db.insert(pollVotes).values({
      pollId: poll.id,
      userId: profile.id,
      optionId,
    });

    const refreshed = await getPollsWithVotes(uid);
    return { status: 'voted' as const, polls: refreshed };
  } catch (error) {
    console.error('Failed to record poll vote:', error);
    throw new Error('Could not submit your vote.', { cause: error });
  }
}

export async function recordQuizAttempt(
  uid: string,
  email: string,
  input: { mode: string; difficulty: string; score: number; total: number; quizDate: string },
) {
  try {
    const { profile } = await getOrCreateProfile(uid, email);
    const inserted = await db
      .insert(quizAttempts)
      .values({
        userId: profile.id,
        mode: input.mode,
        difficulty: input.difficulty,
        score: input.score,
        total: input.total,
        quizDate: input.quizDate,
      })
      .returning();

    const earnedPoints = input.score * (input.mode === 'daily' ? 5 : 2);
    const newPoints = profile.quizPoints + earnedPoints;
    const newRank = computeRank(newPoints);
    await db
      .update(profiles)
      .set({ quizPoints: newPoints, rank: newRank, updatedAt: new Date() })
      .where(eq(profiles.id, profile.id));

    return {
      attempt: inserted[0],
      earnedPoints,
      totalPoints: newPoints,
      rank: newRank,
    };
  } catch (error) {
    console.error('Failed to record quiz attempt:', error);
    throw new Error('Could not save your quiz score.', { cause: error });
  }
}

export async function getQuizHistory(uid: string) {
  try {
    return await db
      .select({
        id: quizAttempts.id,
        mode: quizAttempts.mode,
        difficulty: quizAttempts.difficulty,
        score: quizAttempts.score,
        total: quizAttempts.total,
        quizDate: quizAttempts.quizDate,
        createdAt: quizAttempts.createdAt,
      })
      .from(quizAttempts)
      .innerJoin(profiles, eq(quizAttempts.userId, profiles.id))
      .where(eq(profiles.uid, uid))
      .orderBy(desc(quizAttempts.createdAt))
      .limit(20);
  } catch (error) {
    console.error('Failed to fetch quiz history:', error);
    throw new Error('Could not load quiz history.', { cause: error });
  }
}

export async function getNotificationsForUid(uid: string) {
  try {
    return await db
      .select({
        id: notifications.id,
        title: notifications.title,
        body: notifications.body,
        read: notifications.read,
        href: notifications.href,
        createdAt: notifications.createdAt,
      })
      .from(notifications)
      .innerJoin(profiles, eq(notifications.userId, profiles.id))
      .where(eq(profiles.uid, uid))
      .orderBy(desc(notifications.createdAt))
      .limit(30);
  } catch (error) {
    console.error('Failed to fetch notifications:', error);
    throw new Error('Could not load notifications.', { cause: error });
  }
}

export async function markAllNotificationsRead(uid: string) {
  try {
    const userRow = await db.select({ id: profiles.id }).from(profiles).where(eq(profiles.uid, uid)).limit(1);
    if (!userRow[0]) return;
    await db.update(notifications).set({ read: true }).where(eq(notifications.userId, userRow[0].id));
  } catch (error) {
    console.error('Failed to mark notifications read:', error);
    throw new Error('Could not update notifications.', { cause: error });
  }
}

export async function getPreferencesForUid(uid: string, email: string) {
  try {
    const { profile } = await getOrCreateProfile(uid, email);
    const rows = await db
      .select()
      .from(userPreferences)
      .where(eq(userPreferences.userId, profile.id))
      .limit(1);

    if (rows[0]) return rows[0];
    const inserted = await db
      .insert(userPreferences)
      .values({ userId: profile.id })
      .onConflictDoNothing()
      .returning();
    if (inserted[0]) return inserted[0];
    return {
      userId: profile.id,
      graphicsQuality: 'auto',
      reducedMotion: false,
      backgroundAnimations: true,
      notifyNews: true,
      notifyCommunity: true,
    };
  } catch (error) {
    console.error('Failed to load preferences:', error);
    throw new Error('Could not load preferences.', { cause: error });
  }
}

export async function savePreferencesForUid(
  uid: string,
  email: string,
  data: {
    graphicsQuality?: string;
    reducedMotion?: boolean;
    backgroundAnimations?: boolean;
    notifyNews?: boolean;
    notifyCommunity?: boolean;
  },
) {
  try {
    const { profile } = await getOrCreateProfile(uid, email);
    const existing = await db
      .select()
      .from(userPreferences)
      .where(eq(userPreferences.userId, profile.id))
      .limit(1);

    if (!existing[0]) {
      const inserted = await db
        .insert(userPreferences)
        .values({
          userId: profile.id,
          graphicsQuality: data.graphicsQuality ?? 'auto',
          reducedMotion: data.reducedMotion ?? false,
          backgroundAnimations: data.backgroundAnimations ?? true,
          notifyNews: data.notifyNews ?? true,
          notifyCommunity: data.notifyCommunity ?? true,
          updatedAt: new Date(),
        })
        .returning();
      return inserted[0];
    }

    const updated = await db
      .update(userPreferences)
      .set({
        graphicsQuality: data.graphicsQuality ?? existing[0].graphicsQuality,
        reducedMotion: data.reducedMotion ?? existing[0].reducedMotion,
        backgroundAnimations: data.backgroundAnimations ?? existing[0].backgroundAnimations,
        notifyNews: data.notifyNews ?? existing[0].notifyNews,
        notifyCommunity: data.notifyCommunity ?? existing[0].notifyCommunity,
        updatedAt: new Date(),
      })
      .where(eq(userPreferences.userId, profile.id))
      .returning();
    return updated[0];
  } catch (error) {
    console.error('Failed to update preferences:', error);
    throw new Error('Could not save preferences.', { cause: error });
  }
}

export async function getLeaderboard() {
  try {
    return await db
      .select({
        id: profiles.id,
        username: profiles.username,
        ninjaId: profiles.ninjaId,
        rank: profiles.rank,
        quizPoints: profiles.quizPoints,
        selectedClanSlug: profiles.selectedClanSlug,
        selectedVillageSlug: profiles.selectedVillageSlug,
        avatarUrl: profiles.avatarUrl,
      })
      .from(profiles)
      .orderBy(desc(profiles.quizPoints), desc(profiles.createdAt))
      .limit(20);
  } catch (error) {
    console.error('Failed to fetch leaderboard:', error);
    throw new Error('Could not fetch shinobi rankings.', { cause: error });
  }
}
