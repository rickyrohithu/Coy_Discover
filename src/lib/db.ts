 import Database from "better-sqlite3";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { SEED_PROFILES, SEED_VERSION } from "./seed-data";
import type {
  FeedProfile,
  MatchProfile,
  SeedProfile,
  SwipeDirection,
  SwipeResult,
} from "./types";

/**
 * Single-user demo database. Matches are derived from mutual likes, so swipes
 * are the only state we need to persist. `liked_user` is server-only and is
 * never included in any query that returns data to the browser.
 */
type ProfileRow = {
  id: number;
  name: string;
  age: number;
  photo: string;
  bio: string;
  city: string;
  college: string | null;
  interests: string;
};

type SwipeRow = {
  direction: SwipeDirection;
  created_at: string;
};

const DB_PATH =
  process.env.COY_DB_PATH ??
  (process.env.VERCEL
    ? path.join(os.tmpdir(), "coy.db")
    : path.join(process.cwd(), "data", "coy.db"));
const DB_DIR = path.dirname(DB_PATH);

/** Columns that are safe to expose. Never add `liked_user` here. */
const PUBLIC_COLUMNS = "id, name, age, photo, bio, city, college, interests";

const globalForDb = globalThis as unknown as { coyDb?: Database.Database };
let dbInstance: Database.Database | null = null;

function toProfile(row: ProfileRow): FeedProfile {
  let interests: string[] = [];
  try {
    const parsed = JSON.parse(row.interests);
    if (Array.isArray(parsed)) interests = parsed.filter((i) => typeof i === "string");
  } catch {
    interests = [];
  }

  return {
    id: row.id,
    name: row.name,
    age: row.age,
    photo: row.photo,
    bio: row.bio,
    city: row.city,
    college: row.college,
    interests,
  };
}

function seed(db: Database.Database) {
  const current = db
    .prepare("SELECT value FROM meta WHERE key = 'seed_version'")
    .get() as { value: string } | undefined;

  if (current?.value === SEED_VERSION) return;

  const insertProfile = db.prepare(`
    INSERT INTO profiles
      (id, name, age, photo, bio, city, college, interests, liked_user, seeded_at)
    VALUES
      (@id, @name, @age, @photo, @bio, @city, @college, @interests, @likedUser, @seededAt)
  `);

  const run = db.transaction(() => {
    // Seed changes invalidate demo progress: clear swipes so the new data is
    // actually visible. Local demo only — there is no real user data here.
    db.prepare("DELETE FROM swipes").run();
    db.prepare("DELETE FROM profiles").run();

    const seededAt = new Date().toISOString();
    for (const profile of SEED_PROFILES as SeedProfile[]) {
      insertProfile.run({
        ...profile,
        photo: `/profiles/${profile.id}.jpg`,
        interests: JSON.stringify(profile.interests),
        likedUser: profile.likedUser ? 1 : 0,
        seededAt,
      });
    }

    db.prepare(
      `INSERT INTO meta (key, value) VALUES ('seed_version', ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    ).run(SEED_VERSION);
  });

  run();
}

function createDb(): Database.Database {
  fs.mkdirSync(DB_DIR, { recursive: true });

  const db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  db.exec(`
    CREATE TABLE IF NOT EXISTS meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS profiles (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      age INTEGER NOT NULL,
      photo TEXT NOT NULL,
      bio TEXT NOT NULL,
      city TEXT NOT NULL,
      college TEXT,
      interests TEXT NOT NULL,
      liked_user INTEGER NOT NULL DEFAULT 0 CHECK (liked_user IN (0, 1)),
      seeded_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS swipes (
      profile_id INTEGER PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
      direction TEXT NOT NULL CHECK (direction IN ('like', 'pass')),
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_swipes_direction ON swipes(direction);
  `);

  seed(db);
  return db;
}

function getDb(): Database.Database {
  if (dbInstance) return dbInstance;
  if (process.env.NODE_ENV === "development" && globalForDb.coyDb) {
    dbInstance = globalForDb.coyDb;
    return dbInstance;
  }

  const db = createDb();
  dbInstance = db;
  if (process.env.NODE_ENV === "development") globalForDb.coyDb = db;
  return db;
}

export function getFeed(): FeedProfile[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT ${PUBLIC_COLUMNS}
       FROM profiles
       WHERE id NOT IN (SELECT profile_id FROM swipes)
       ORDER BY id`,
    )
    .all() as ProfileRow[];

  return rows.map(toProfile);
}

export function remainingCount(): number {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT COUNT(*) AS n
       FROM profiles
       WHERE id NOT IN (SELECT profile_id FROM swipes)`,
    )
    .get() as { n: number };
  return row.n;
}

export function profileExists(profileId: number): boolean {
  const db = getDb();
  const row = db.prepare("SELECT 1 AS ok FROM profiles WHERE id = ?").get(profileId);
  return Boolean(row);
}

export function recordSwipe(profileId: number, direction: SwipeDirection): SwipeResult | null {
  const db = getDb();

  const profile = db
    .prepare(`SELECT ${PUBLIC_COLUMNS}, liked_user FROM profiles WHERE id = ?`)
    .get(profileId) as (ProfileRow & { liked_user: number }) | undefined;

  if (!profile) return null;

  // The primary key on swipes makes this idempotent: a retry or double tap
  // can never create two swipes or two matches.
  db.prepare(
    `INSERT INTO swipes (profile_id, direction, created_at)
     VALUES (?, ?, ?)
     ON CONFLICT(profile_id) DO NOTHING`,
  ).run(profileId, direction, new Date().toISOString());

  const stored = db
    .prepare("SELECT direction, created_at FROM swipes WHERE profile_id = ?")
    .get(profileId) as SwipeRow;

  // A match is only ever the logical AND of both likes. There is no way to
  // learn from this response that someone liked you if you passed on them.
  const matched = stored.direction === "like" && profile.liked_user === 1;

  const match: MatchProfile | null = matched
    ? { ...toProfile(profile), matchedAt: stored.created_at }
    : null;

  return {
    matched,
    match,
    remaining: remainingCount(),
    direction: stored.direction,
  };
}

export function getMatches(): MatchProfile[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT ${PUBLIC_COLUMNS.split(", ")
        .map((column) => `p.${column}`)
        .join(", ")}, s.created_at AS matched_at
       FROM swipes s
       JOIN profiles p ON p.id = s.profile_id
       WHERE s.direction = 'like' AND p.liked_user = 1
       ORDER BY s.created_at DESC, p.id ASC`,
    )
    .all() as (ProfileRow & { matched_at: string })[];

  return rows.map((row) => ({
    ...toProfile(row),
    matchedAt: row.matched_at,
  }));
}

export function matchCount(): number {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT COUNT(*) AS n
       FROM swipes s
       JOIN profiles p ON p.id = s.profile_id
       WHERE s.direction = 'like' AND p.liked_user = 1`,
    )
    .get() as { n: number };
  return row.n;
}

/** Demo-only helper: clears swipes so the deck can be shown again. */
export function resetDemo(): number {
  const db = getDb();
  db.prepare("DELETE FROM swipes").run();
  return remainingCount();
}
