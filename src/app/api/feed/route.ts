import { connection } from "next/server";
import { getFeed } from "@/lib/db";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * GET /api/feed
 * Profiles the logged-in user has not swiped on yet.
 * The response contains no information about who has liked the user.
 */
export async function GET() {
  await connection();
  return Response.json({ profiles: getFeed() }, { headers: NO_STORE });
}
