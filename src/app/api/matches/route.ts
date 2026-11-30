import { connection } from "next/server";
import { getMatches } from "@/lib/db";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * GET /api/matches
 * Only mutual likes. People who liked the user but were passed on are never
 * included here — not even as a count or an id.
 */
export async function GET() {
  await connection();
  return Response.json({ matches: getMatches() }, { headers: NO_STORE });
}
