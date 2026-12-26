import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";
import { PROJECTS_TAG } from "@/lib/content";

/**
 * Clears the cached Notion content, so the next page load fetches the latest.
 *
 * Open /api/refresh?secret=<REFRESH_SECRET> in a browser after editing Notion,
 * or point a Notion automation's "Send webhook" action at the same URL (POST).
 * The secret can also be sent as an `x-refresh-secret` header.
 */
async function refresh(request: NextRequest) {
  const expected = process.env.REFRESH_SECRET;
  if (!expected) {
    return Response.json({ refreshed: false, error: "REFRESH_SECRET is not set on the server." }, { status: 503 });
  }
  const given = request.nextUrl.searchParams.get("secret") ?? request.headers.get("x-refresh-secret") ?? "";
  if (!matches(given, expected)) {
    return Response.json({ refreshed: false, error: "Wrong or missing secret." }, { status: 401 });
  }
  // Expire now, rather than serving the old copy once more while it refreshes.
  revalidateTag(PROJECTS_TAG, { expire: 0 });
  return Response.json({ refreshed: true, message: "Done. The site shows the latest from Notion on the next page load." });
}

function matches(given: string, expected: string) {
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export const GET = refresh;
export const POST = refresh;
