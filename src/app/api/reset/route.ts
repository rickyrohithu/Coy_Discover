import { resetDemo } from "@/lib/db";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * POST /api/reset
 * Demo-only: clears every swipe (and therefore every match) so the deck can
 * be demonstrated again. This app has a single mock user and no real data.
 */
export async function POST() {
  const remaining = resetDemo();
  return Response.json({ ok: true, remaining }, { headers: NO_STORE });
}
