#!/usr/bin/env node
/**
 * Turns the Visual Playground PDF into the page images the home page flipbook shows.
 *
 *   npm run flipbook -- ~/Downloads/sketchbook.pdf
 *
 * Needs `pdftoppm` (Poppler: `brew install poppler`). Writes each page as WebP
 * at two widths to public/images/playground/, and the page list (with a tiny
 * blurred preview of each page, inlined) to src/content/playground.json.
 * The first and last pages are shown as the book's hard covers.
 */
import { execFileSync } from "node:child_process";
import { mkdtemp, readdir, rm, writeFile, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import sharp from "sharp";

// Pages show at most ~380px wide: 400 covers phones and 1x screens, 800 covers 2x.
const WIDTHS = [400, 800];
const PREVIEW_WIDTH = 16;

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
    const source = path.join(tmp, file);
    const base = `page-${String(i + 1).padStart(2, "0")}`;
    const srcset = [];
    let size;
    for (const width of WIDTHS) {
      const name = `${base}-${width}.webp`;
      size = await sharp(source).resize({ width }).webp({ quality: 78 }).toFile(path.join(outDir, name));
      srcset.push({ src: `/images/playground/${name}`, width });
    }
    const preview = await sharp(source).resize({ width: PREVIEW_WIDTH }).webp({ quality: 50 }).toBuffer();
    pages.push({
      srcset,
      width: size.width,
      height: size.height,
      preview: `data:image/webp;base64,${preview.toString("base64")}`,
    });
  }

  await writeFile(path.join(root, "src/content/playground.json"), JSON.stringify(pages, null, 2) + "\n");
  console.log(`Wrote ${pages.length} pages to public/images/playground/`);
} finally {
  await rm(tmp, { recursive: true, force: true });
}
