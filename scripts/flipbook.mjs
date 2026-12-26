#!/usr/bin/env node
/**
 * Turns the Visual Playground PDF into the page images the home page flipbook shows.
 *
 *   npm run flipbook -- ~/Downloads/sketchbook.pdf
 *
 * Needs `pdftoppm` (Poppler: `brew install poppler`). Writes one WebP per page
 * to public/images/playground/ and the page list to src/content/playground.json.
 * The first and last pages are shown as the book's hard covers.
 */
import { execFileSync } from "node:child_process";
import { mkdtemp, readdir, rm, writeFile, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";

const WIDTH = 900; // px; pages show at most ~420px wide, so this stays sharp on 2x screens

const pdf = process.argv[2];
if (!pdf) {
  console.error("Usage: npm run flipbook -- <path to PDF>");
  process.exit(1);
}

const root = path.resolve(import.meta.dirname, "..");
const outDir = path.join(root, "public/images/playground");
const tmp = await mkdtemp(path.join(tmpdir(), "flipbook-"));

try {
  execFileSync("pdftoppm", ["-r", "150", "-png", path.resolve(pdf), path.join(tmp, "page")]);
  const rendered = (await readdir(tmp)).filter((f) => f.endsWith(".png")).sort();
  if (rendered.length % 2) console.warn(`Note: ${rendered.length} pages; books read best with an even count.`);

  await rm(outDir, { recursive: true, force: true });
  await mkdir(outDir, { recursive: true });

  const pages = [];
  for (const [i, file] of rendered.entries()) {
    const name = `page-${String(i + 1).padStart(2, "0")}.webp`;
    const info = await sharp(path.join(tmp, file))
      .resize({ width: WIDTH, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(path.join(outDir, name));
    pages.push({ src: `/images/playground/${name}`, width: info.width, height: info.height });
  }

  await writeFile(path.join(root, "src/content/playground.json"), JSON.stringify(pages, null, 2) + "\n");
  console.log(`Wrote ${pages.length} pages to public/images/playground/`);
} finally {
  await rm(tmp, { recursive: true, force: true });
}
