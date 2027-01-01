import type { NextRequest } from "next/server";
import sharp from "sharp";
import { deviceSizes, imageSizes } from "@/lib/image-widths.json";
import { fileKey, freshImageUrl } from "@/lib/notion";

const WIDTHS = [...imageSizes, ...deviceSizes];

/**
 * Serves a Notion image (or, under /media/video/, a video) at a stable URL, resized to `?w=` (one of the widths in
 * image-widths.json, asked for by next/image through src/lib/image-loader.ts).
 * Without `w` the original is served. The CDN caches each width, so an image
 * is fetched and resized once per width, not on every visit.
 *
 * Notion's own file links expire after an hour, so each request asks Notion for
 * a fresh link: one API call, not a full content reload.
 *
 * The `key` segment is the Notion file's id, which changes when the image is
 * replaced. When it matches, the response can be cached for good; when the
 * page still points at an older key (until it revalidates), the new image is
 * served but only cached briefly.
 */
export async function GET(request: NextRequest, ctx: RouteContext<"/media/[kind]/[id]/[key]">) {
  const { kind, id, key } = await ctx.params;
  if (!/^[0-9a-f-]{32,36}$/i.test(id)) return new Response("Not found", { status: 404 });
  const w = request.nextUrl.searchParams.get("w");
  const width = w === null ? undefined : Number(w);
  if (width !== undefined && !WIDTHS.includes(width)) return new Response("Not found", { status: 404 });

  const url = await freshImageUrl(kind, id).catch(() => undefined);
  if (!url) return new Response("Not found", { status: 404 });

  // Videos go straight to Notion's file: it supports the range requests video
  // players need (Safari won't play without them), and nothing is resized.
  // The link is good for an hour, so the CDN keeps the redirect for half that.
  if (kind === "video") {
    return new Response(null, {
      status: 302,
      headers: { Location: url, "Cache-Control": "public, max-age=0, s-maxage=1800" },
    });
  }

  const upstream = await fetch(url).catch(() => fetch(url)); // one retry if the connection drops
  if (!upstream.ok || !upstream.body) return new Response("Image unavailable", { status: 502 });
  let body: BodyInit = upstream.body;
  let contentType = upstream.headers.get("content-type") ?? "application/octet-stream";

  // An SVG is sharp at any size, and a GIF may be animated: serve those as they are.
  if (width && !/svg|gif/.test(contentType)) {
    const original = Buffer.from(await upstream.arrayBuffer());
    try {
      const resized = await sharp(original).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
      body = new Uint8Array(resized);
      contentType = "image/webp";
    } catch (error) {
      console.error("Image could not be resized, serving the original:", error);
      body = new Uint8Array(original);
    }
  }

  const current = fileKey(url) === key;
  return new Response(body, {
    headers: {
      "Content-Type": contentType,
      "Cache-Control": current ? "public, max-age=31536000, immutable" : "public, max-age=300",
      "X-Content-Type-Options": "nosniff",
      // Keeps an uploaded SVG from running scripts if opened directly.
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    },
  });
}
