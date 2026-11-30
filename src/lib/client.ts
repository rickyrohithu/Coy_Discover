import type {
  FeedProfile,
  MatchProfile,
  SwipeDirection,
  SwipeResult,
} from "./types";

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    cache: "no-store",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return (await response.json()) as T;
}

export async function fetchFeed(): Promise<FeedProfile[]> {
  const data = await request<{ profiles: FeedProfile[] }>("/api/feed");
  return data.profiles;
}

export async function postSwipe(
  profileId: number,
  direction: SwipeDirection,
): Promise<SwipeResult> {
  return request<SwipeResult>("/api/swipe", {
    method: "POST",
    body: JSON.stringify({ profileId, direction }),
  });
}

export async function fetchMatches(): Promise<MatchProfile[]> {
  const data = await request<{ matches: MatchProfile[] }>("/api/matches");
  return data.matches;
}

export async function resetDemo(): Promise<void> {
  await request<{ ok: boolean }>("/api/reset", { method: "POST" });
}
