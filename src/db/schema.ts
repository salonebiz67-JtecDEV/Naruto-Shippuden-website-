import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export const clans = pgTable('clans', {
  slug: text('slug').primaryKey(),
  name: text('name').notNull(),
  villageSlug: text('village_slug').notNull(),
  villageName: text('village_name').notNull(),
  kekkeiGenkai: text('kekkei_genkai'),
  description: text('description').notNull(),
  history: text('history').notNull(),
  abilitiesJson: jsonb('abilities_json').$type<string[]>().notNull(),
  knownMembersJson: jsonb('known_members_json').$type<Array<{ name: string; slug?: string }>>().notNull(),
  accentColor: text('accent_color').notNull(),
  emblemType: text('emblem_type').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const profiles = pgTable('profiles', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  username: text('username').notNull().unique(),
  ninjaId: text('ninja_id').notNull().unique(),
  avatarUrl: text('avatar_url'),
  bio: text('bio').notNull().default('Shinobi explorer charting the Five Great Nations.'),
  selectedClanSlug: text('selected_clan_slug').references(() => clans.slug, { onDelete: 'set null' }),
  selectedVillageSlug: text('selected_village_slug').notNull().default('konohagakure'),
  rank: text('rank').notNull().default('Genin'),
  quizPoints: integer('quiz_points').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const clanMemberships = pgTable(
  'clan_memberships',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => profiles.id, { onDelete: 'cascade' })
      .notNull()
      .unique(),
    clanSlug: text('clan_slug')
      .references(() => clans.slug, { onDelete: 'restrict' })
      .notNull(),
    joinedAt: timestamp('joined_at').defaultNow().notNull(),
    changedCount: integer('changed_count').notNull().default(0),
    lastChangedAt: timestamp('last_changed_at').defaultNow().notNull(),
  },
  (table) => [index('clan_memberships_clan_slug_idx').on(table.clanSlug)],
);

export const favorites = pgTable(
  'favorites',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => profiles.id, { onDelete: 'cascade' })
      .notNull(),
    entityType: text('entity_type').notNull(),
    entityId: text('entity_id').notNull(),
    title: text('title').notNull(),
    subtitle: text('subtitle'),
    imageUrl: text('image_url'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('favorites_user_entity_uidx').on(table.userId, table.entityType, table.entityId)],
);

export const communityPosts = pgTable('community_posts', {
  id: serial('id').primaryKey(),
  authorId: integer('author_id')
    .references(() => profiles.id, { onDelete: 'cascade' })
    .notNull(),
  category: text('category').notNull().default('general'),
  scopeSlug: text('scope_slug'),
  title: text('title').notNull(),
  body: text('body').notNull(),
  likesCount: integer('likes_count').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const communityComments = pgTable('community_comments', {
  id: serial('id').primaryKey(),
  postId: integer('post_id')
    .references(() => communityPosts.id, { onDelete: 'cascade' })
    .notNull(),
  authorId: integer('author_id')
    .references(() => profiles.id, { onDelete: 'cascade' })
    .notNull(),
  body: text('body').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const postLikes = pgTable(
  'post_likes',
  {
    id: serial('id').primaryKey(),
    postId: integer('post_id')
      .references(() => communityPosts.id, { onDelete: 'cascade' })
      .notNull(),
    userId: integer('user_id')
      .references(() => profiles.id, { onDelete: 'cascade' })
      .notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('post_likes_post_user_uidx').on(table.postId, table.userId)],
);

export const postReports = pgTable('post_reports', {
  id: serial('id').primaryKey(),
  postId: integer('post_id')
    .references(() => communityPosts.id, { onDelete: 'cascade' })
    .notNull(),
  reporterId: integer('reporter_id')
    .references(() => profiles.id, { onDelete: 'cascade' })
    .notNull(),
  reason: text('reason').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export interface PollOptionRow {
  id: string;
  label: string;
  subtitle?: string;
}

export const polls = pgTable('polls', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  question: text('question').notNull(),
  category: text('category').notNull(),
  optionsJson: jsonb('options_json').$type<PollOptionRow[]>().notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const pollVotes = pgTable(
  'poll_votes',
  {
    id: serial('id').primaryKey(),
    pollId: integer('poll_id')
      .references(() => polls.id, { onDelete: 'cascade' })
      .notNull(),
    userId: integer('user_id')
      .references(() => profiles.id, { onDelete: 'cascade' })
      .notNull(),
    optionId: text('option_id').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('poll_votes_poll_user_uidx').on(table.pollId, table.userId)],
);

export const quizAttempts = pgTable('quiz_attempts', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => profiles.id, { onDelete: 'cascade' })
    .notNull(),
  mode: text('mode').notNull().default('practice'),
  difficulty: text('difficulty').notNull().default('mixed'),
  score: integer('score').notNull(),
  total: integer('total').notNull(),
  quizDate: text('quiz_date').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const notifications = pgTable('notifications', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => profiles.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  body: text('body').notNull(),
  read: boolean('read').notNull().default(false),
  href: text('href'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const userPreferences = pgTable('user_preferences', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => profiles.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  graphicsQuality: text('graphics_quality').notNull().default('auto'),
  reducedMotion: boolean('reduced_motion').notNull().default(false),
  backgroundAnimations: boolean('background_animations').notNull().default(true),
  notifyNews: boolean('notify_news').notNull().default(true),
  notifyCommunity: boolean('notify_community').notNull().default(true),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});
