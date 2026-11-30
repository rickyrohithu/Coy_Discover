import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import Database from "better-sqlite3";
import { afterAll, beforeEach, describe, expect, it } from "vitest";

/**
 * Each test run gets its own throwaway SQLite file. `db.ts` reads the path
 * from COY_DB_PATH at import time, so this must happen before the dynamic
 * import below.
 */
const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "coy-db-test-"));
const dbFile = path.join(tempDir, "coy.db");
process.env.COY_DB_PATH = dbFile;

const {
  getFeed,
  getMatches,
  matchCount,
  recordSwipe,
  remainingCount,
  resetDemo,
} = await import("./db");

const { POST: swipeRoute } = await import("@/app/api/swipe/route");

function swipeRequest(body: unknown): Request {
  return new Request("http://localhost/api/swipe", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

beforeEach(() => {
  resetDemo();
});

afterAll(() => {
  fs.rmSync(tempDir, { recursive: true, force: true });
});

describe("feed", () => {
  it("seeds at least 30 profiles with every required field", () => {
    const feed = getFeed();

    expect(feed.length).toBeGreaterThanOrEqual(30);

    for (const profile of feed) {
      expect(typeof profile.id).toBe("number");
      expect(profile.name.length).toBeGreaterThan(0);
      expect(profile.age).toBeGreaterThan(0);
      expect(profile.photo).toMatch(/^\/profiles\/\d+\.jpg$/);
      expect(profile.bio.length).toBeGreaterThan(0);
      expect(profile.city.length).toBeGreaterThan(0);
      expect(Array.isArray(profile.interests)).toBe(true);
      expect(profile.interests.length).toBeGreaterThan(0);
    }
  });

  it("never exposes the server-only likes-you flag", () => {
    const feed = getFeed();

    for (const profile of feed) {
      const keys = Object.keys(profile);
      expect(keys).not.toContain("likedUser");
      expect(keys).not.toContain("liked_user");
      expect(keys).not.toContain("likesUser");
    }

    expect(JSON.stringify(feed)).not.toMatch(/liked_user|likedUser/i);
  });

  it("removes swiped profiles and never returns them again", () => {
    recordSwipe(1, "pass");
    recordSwipe(3, "like");

    const ids = getFeed().map((profile) => profile.id);

    expect(ids).not.toContain(1);
    expect(ids).not.toContain(3);
    expect(ids).toHaveLength(30);
    expect(remainingCount()).toBe(30);
  });

  it("leaves the feed empty after every profile has been swiped", () => {
    for (const profile of getFeed()) {
      recordSwipe(profile.id, "pass");
    }

    expect(getFeed()).toEqual([]);
    expect(remainingCount()).toBe(0);
  });
});

describe("matching", () => {
  it("does not match on a one-sided like", () => {
    const result = recordSwipe(1, "like");

    expect(result).not.toBeNull();
    expect(result?.matched).toBe(false);
    expect(result?.match).toBeNull();
    expect(getMatches()).toEqual([]);
  });

  it("creates a match when both people liked each other", () => {
    // Profile 3 is seeded with likedUser: true.
    const result = recordSwipe(3, "like");

    expect(result?.matched).toBe(true);
    expect(result?.match?.id).toBe(3);
    expect(result?.match?.matchedAt).toBeTruthy();
    expect(getMatches().map((match) => match.id)).toEqual([3]);
    expect(matchCount()).toBe(1);
  });

  it("keeps a pre-seeded like secret when the user passes", () => {
    const result = recordSwipe(3, "pass");

    expect(result?.matched).toBe(false);
    expect(result?.match).toBeNull();
    expect(getMatches()).toEqual([]);

    const serialised = JSON.stringify(result);
    expect(serialised).not.toMatch(/liked_user|likedUser/i);
  });

  it("is idempotent: a duplicate like cannot create a second match", () => {
    const first = recordSwipe(3, "like");
    const second = recordSwipe(3, "like");

    expect(second?.matched).toBe(true);
    expect(second?.match?.matchedAt).toBe(first?.match?.matchedAt);
    expect(getMatches()).toHaveLength(1);
    expect(remainingCount()).toBe(31);
  });

  it("keeps the first swipe: a pass can never be retried as a like", () => {
    recordSwipe(5, "pass");
    const retry = recordSwipe(5, "like");

    expect(retry?.direction).toBe("pass");
    expect(retry?.matched).toBe(false);
    expect(getMatches()).toEqual([]);
  });

  it("exposes only public fields on a match", () => {
    const result = recordSwipe(3, "like");
    const keys = Object.keys(result?.match ?? {}).sort();

    expect(keys).toEqual([
      "age",
      "bio",
      "city",
      "college",
      "id",
      "interests",
      "matchedAt",
      "name",
      "photo",
    ]);
  });
});

describe("persistence", () => {
  it("writes swipes to SQLite", () => {
    recordSwipe(2, "like");

    const raw = new Database(dbFile, { readonly: true });
    const rows = raw
      .prepare("SELECT profile_id, direction FROM swipes ORDER BY profile_id")
      .all();
    raw.close();

    expect(rows).toEqual([{ profile_id: 2, direction: "like" }]);
  });

  it("reset clears every swipe and match", () => {
    recordSwipe(3, "like");
    expect(matchCount()).toBe(1);

    resetDemo();

    expect(getFeed()).toHaveLength(32);
    expect(getMatches()).toEqual([]);
    expect(matchCount()).toBe(0);
  });
});

describe("POST /api/swipe", () => {
  it("records a swipe and returns the match state", async () => {
    const response = await swipeRoute(swipeRequest({ profileId: 3, direction: "like" }));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.matched).toBe(true);
    expect(body.match.id).toBe(3);
    expect(body.remaining).toBe(31);
    expect(JSON.stringify(body)).not.toMatch(/liked_user|likedUser/i);
  });

  it("rejects an invalid direction", async () => {
    const response = await swipeRoute(
      swipeRequest({ profileId: 1, direction: "super-like" }),
    );

    expect(response.status).toBe(400);
  });

  it("rejects a malformed profile id", async () => {
    const response = await swipeRoute(swipeRequest({ profileId: "1", direction: "like" }));

    expect(response.status).toBe(400);
  });

  it("returns 404 for a profile that does not exist", async () => {
    const response = await swipeRoute(
      swipeRequest({ profileId: 9999, direction: "like" }),
    );

    expect(response.status).toBe(404);
  });

  it("returns 400 for invalid JSON", async () => {
    const response = await swipeRoute(
      new Request("http://localhost/api/swipe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{not json",
      }),
    );

    expect(response.status).toBe(400);
  });
});
