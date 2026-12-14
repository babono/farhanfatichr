import type { NextRequest } from "next/server";
import { getProjects } from "@/lib/content";
import { freshImageUrl } from "@/lib/notion";

/**
 * Serves a Notion image at a stable URL. Notion's own file links expire after
 * an hour, so each request asks Notion for a fresh link. The `key` segment
 * changes whenever the image is replaced in Notion, so responses can be cached
 * for good.
 */
export async function GET(_req: NextRequest, ctx: RouteContext<"/media/[kind]/[id]/[key]">) {
  const { kind, id, key } = await ctx.params;

  // Only serve images that appear on the site.
  const src = `/media/${kind}/${id}/${key}`;
  const projects = await getProjects();
  const known = projects.some((project) =>
    [project.cover, ...project.featured.flat(), ...project.sections.flatMap((s) => [s.aside, ...s.rows.flat()])].some(
      (media) => media?.src === src,
    ),
  );
  if (!known) return new Response("Not found", { status: 404 });

  const url = await freshImageUrl(kind, id);
  if (!url) return new Response("Not found", { status: 404 });

  const upstream = await fetch(url);
  if (!upstream.ok || !upstream.body) return new Response("Image unavailable", { status: 502 });

  return new Response(upstream.body, {
    headers: {
      "Content-Type": upstream.headers.get("content-type") ?? "application/octet-stream",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
