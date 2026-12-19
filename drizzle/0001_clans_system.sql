-- Migration 0001: Complete Clan System
-- Adds the normalized clans table, links clan_memberships.clan_slug and profiles.selected_clan_slug
-- via foreign keys, and indexes clan_slug for fast live member count aggregation.
-- Note: SHINOBIVERSE enforces one clan per user at the database level via UNIQUE (user_id)
-- on clan_memberships.

CREATE TABLE IF NOT EXISTS "clans" (
  "slug" text PRIMARY KEY NOT NULL,
  "name" text NOT NULL,
  "village_slug" text NOT NULL,
  "village_name" text NOT NULL,
  "kekkei_genkai" text,
  "description" text NOT NULL,
  "history" text NOT NULL,
  "abilities_json" jsonb NOT NULL,
  "known_members_json" jsonb NOT NULL,
  "accent_color" text NOT NULL,
  "emblem_type" text NOT NULL,
  "sort_order" integer DEFAULT 0 NOT NULL,
  "created_at" timestamp DEFAULT now() NOT NULL
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'clan_memberships_clan_slug_clans_slug_fk'
  ) THEN
    ALTER TABLE "clan_memberships"
      ADD CONSTRAINT "clan_memberships_clan_slug_clans_slug_fk"
      FOREIGN KEY ("clan_slug") REFERENCES "public"."clans"("slug")
      ON DELETE restrict ON UPDATE no action;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'profiles_selected_clan_slug_clans_slug_fk'
  ) THEN
    ALTER TABLE "profiles"
      ADD CONSTRAINT "profiles_selected_clan_slug_clans_slug_fk"
      FOREIGN KEY ("selected_clan_slug") REFERENCES "public"."clans"("slug")
      ON DELETE set null ON UPDATE no action;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS "clan_memberships_clan_slug_idx"
  ON "clan_memberships" ("clan_slug");
