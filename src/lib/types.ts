export type SwipeDirection = "like" | "pass";

/**
 * Everything the client is allowed to know about a profile.
 * Note: there is deliberately no `likedUser` field here. Who has liked the
 * logged-in user is server-only data and is never serialised to the client.
 */
export interface FeedProfile {
  id: number;
  name: string;
  age: number;
  photo: string;
  bio: string;
  city: string;
  college: string | null;
  interests: string[];
}

export interface MatchProfile extends FeedProfile {
  matchedAt: string;
}

export interface SwipeResult {
  matched: boolean;
  match: MatchProfile | null;
  remaining: number;
  direction: SwipeDirection;
}

export interface SeedProfile extends Omit<FeedProfile, "photo"> {
  /** Server-only. True when this mock profile already liked the logged-in user. */
  likedUser: boolean;
}
