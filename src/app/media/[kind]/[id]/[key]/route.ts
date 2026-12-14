import type { NextRequest } from "next/server";
import { fileKey, freshImageUrl } from "@/lib/notion";

/**
 * Serves a Notion image at a stable URL. Notion's own file links expire after
 * an hour, so each request asks Notion for a fresh link: one API call, so the
 * image optimizer never waits on a full content reload.
 *
 * The `key` segment is the Notion file's id, which changes when the image is
 * replaced. When it matches, the response can be cached for good; when the
 * page still points at an older key (until it revalidates), the new image is
 * served but only cached briefly.
 */
export async function GET(_req: NextRequest, ctx: RouteContext<"/media/[kind]/[id]/[key]">) {
  const { kind, id, key } = await ctx.params;
  if (!/^[0-9a-f-]{32,36}$/i.test(id)) return new Response("Not found", { status: 404 });

  const url = await freshImageUrl(kind, id).catch(() => undefined);
  if (!url) return new Response("Not found", { status: 404 });

  const upstream = await fetch(url);
  if (!upstream.ok || !upstream.body) return new Response("Image unavailable", { status: 502 });

  const current = fileKey(url) === key;
  return new Response(upstream.body, {
    headers: {
      "Content-Type": upstream.headers.get("content-type") ?? "application/octet-stream",
      "Cache-Control": current ? "public, max-age=31536000, immutable" : "public, max-age=300",
    },
  });
}
