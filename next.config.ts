import type { NextConfig } from "next";
import { deviceSizes, imageSizes } from "./src/lib/image-widths.json";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Images are resized by the site itself (see src/lib/image-loader.ts), not by
  // Vercel's optimizer, which has a small monthly allowance per account.
  images: {
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    deviceSizes,
    imageSizes,
  },
  async headers() {
    return [
      {
        // Regenerated on every deploy under the same names, so cache for a day, not forever.
        source: "/resized/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
