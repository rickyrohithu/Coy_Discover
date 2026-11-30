import { profileExists, recordSwipe } from "@/lib/db";
import type { SwipeDirection } from "@/lib/types";

const NO_STORE = { "Cache-Control": "no-store" };

type SwipeBody = {
  profileId?: unknown;
  direction?: unknown;
};

/**
 * POST /api/swipe
 * Body: { profileId: number, direction: "like" | "pass" }
 * Returns { matched, match, remaining, direction }.
 *
 * A match is only reported when the like is mutual.
 */
export async function POST(request: Request) {
  let body: SwipeBody;

  try {
    body = (await request.json()) as SwipeBody;
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400, headers: NO_STORE });
  }

  const { profileId, direction } = body;

  if (typeof profileId !== "number" || !Number.isInteger(profileId)) {
    return Response.json(
      { error: "`profileId` must be an integer." },
      { status: 400, headers: NO_STORE },
    );
  }

  if (direction !== "like" && direction !== "pass") {
    return Response.json(
      { error: '`direction` must be "like" or "pass".' },
      { status: 400, headers: NO_STORE },
    );
  }

  if (!profileExists(profileId)) {
    return Response.json({ error: "Profile not found." }, { status: 404, headers: NO_STORE });
  }

  const result = recordSwipe(profileId, direction as SwipeDirection);

  if (!result) {
    return Response.json({ error: "Profile not found." }, { status: 404, headers: NO_STORE });
  }

  return Response.json(result, { headers: NO_STORE });
}
