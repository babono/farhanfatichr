"use client";

// Tells next/image where to find each size, so Vercel's image optimizer is never
// used: its free plan stops at 5,000 transformations a month for the whole account.
export default function imageLoader({ src, width }: { src: string; width: number }): string {
  // Notion images are resized by the /media route.
  if (src.startsWith("/media/")) return `${src}?w=${width}`;
  // Pictures in /public/images are resized by scripts/resize-images.mjs before each build.
  const picture = src.match(/^\/(images\/[\w/-]+)\.(?:webp|jpe?g|png)$/);
  return picture ? `/resized/${picture[1]}-${width}.webp` : src;
}
