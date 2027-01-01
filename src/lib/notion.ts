import "server-only";
import { open, readFile, rename, rm, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { imageSize } from "image-size";
import type { CaseStudySection, Media, Paragraph, Project } from "@/content/types";

/*
 * Reads the portfolio from the Notion database.
 *
 * One database row per project. Columns hold the card and intro fields; the
 * page body holds the case study:
 *   - images before the first heading are the featured artwork
 *   - Heading 3 is a section's eyebrow, Heading 2 starts the section
 *   - paragraphs are the section copy
 *   - an image, or images side by side in columns, form a row
 *   - text in one column next to an image in another puts the image beside the copy
 * Image captions are "Visible caption | alt text", or "| alt text" to hide the caption.
 *
 * Notion's file links expire after an hour, so images are served through
 * `/media/...` (see `src/app/media`), which asks Notion for a fresh link.
 */

const API = "https://api.notion.com/v1";

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

function credentials() {
  const token = process.env.NOTION_TOKEN;
  const databaseId = process.env.NOTION_DATABASE_ID;
  if (!token || !databaseId) {
    throw new Error("Set NOTION_TOKEN and NOTION_DATABASE_ID in .env.local (see README).");
  }
  return { token, databaseId };
}

/** Runs at most `max` tasks at once; the rest wait their turn. */
function limiter(max: number) {
  let active = 0;
  const queue: (() => void)[] = [];
  return async <T>(task: () => Promise<T>): Promise<T> => {
    if (active < max) active++;
    else await new Promise<void>((resolve) => queue.push(resolve));
    try {
      return await task();
    } finally {
      const next = queue.shift();
      if (next) next();
      else active--;
    }
  };
}

// Notion allows ~3 requests a second on average.
const notionSlot = limiter(3);
const imageSlot = limiter(8);
/** A stalled image request is abandoned (and retried) after this many ms. */
export const IMAGE_TIMEOUT = 10_000;

/** True for dropped connections and resets, which are worth retrying (HTTP errors are not). */
function isNetworkError(error: unknown) {
  const e = error as { code?: string; cause?: { code?: string } };
  if (error instanceof TypeError) return true; // undici's "fetch failed" / "terminated"
  if ((error as Error)?.name === "TimeoutError") return true; // AbortSignal.timeout
  return /^(ECONNRESET|ETIMEDOUT|EPIPE|UND_ERR)/.test(e?.cause?.code ?? e?.code ?? "");
}

/** Runs `fn` again, with backoff, when the network drops mid-request. */
export async function withRetry<T>(fn: () => Promise<T>, tries = 4): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fn();
    } catch (error) {
      if (attempt >= tries || !isNetworkError(error)) throw error;
      await new Promise((resolve) => setTimeout(resolve, 400 * 2 ** attempt));
    }
  }
}

export async function notion(path: string, body?: Json): Promise<Json> {
  const { token } = credentials();
  for (let attempt = 0; ; attempt++) {
    const res = await notionSlot(() =>
      withRetry(() => fetch(`${API}/${path}`, {
      method: body ? "POST" : "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Notion-Version": "2025-09-03",
        "Content-Type": "application/json",
      },
        body: body ? JSON.stringify(body) : undefined,
      })),
    );
    if (res.status === 429 && attempt < 8) {
      const wait = Number(res.headers.get("retry-after")) || attempt + 1;
      await new Promise((resolve) => setTimeout(resolve, wait * 1000));
      continue;
    }
    if (!res.ok) throw new Error(`Notion ${path}: ${res.status} ${await res.text()}`);
    return res.json();
  }
}

async function children(blockId: string): Promise<Json[]> {
  const blocks: Json[] = [];
  let cursor: string | undefined;
  do {
    const page = await notion(
      `blocks/${blockId}/children?page_size=100${cursor ? `&start_cursor=${cursor}` : ""}`,
    );
    blocks.push(...page.results);
    cursor = page.has_more ? page.next_cursor : undefined;
  } while (cursor);
  return blocks;
}

// ---------------------------------------------------------------------------
// Images

type NotionFile = { type: "file"; file: { url: string } } | { type: "external"; external: { url: string } };

/** The current (signed) URL of a Notion file object. */
export const fileUrl = (file: NotionFile) => (file.type === "file" ? file.file.url : file.external.url);

/**
 * A stable key for the file behind a URL. Notion stores uploads at
 * `/<workspace>/<file id>/<name>`; the file id changes when the image is replaced,
 * which busts caches, while the signature in the query string is ignored.
 */
export function fileKey(url: string) {
  const { pathname, hostname } = new URL(url);
  const parts = pathname.split("/").filter(Boolean);
  if (hostname.endsWith("amazonaws.com") && parts.length >= 2) {
    return `${parts.at(-2)}-${parts.at(-1)}`.replace(/[^\w.-]/g, "");
  }
  // External image: hash the URL.
  let hash = 0;
  for (const char of url) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return `ext-${(hash >>> 0).toString(36)}`;
}

/** Reads width and height from the start of the image file. */
async function measure(url: string): Promise<{ width: number; height: number }> {
  for (const range of ["bytes=0-131071", undefined]) {
    const bytes = await imageSlot(() =>
      withRetry(async () => {
        const res = await fetch(url, {
          headers: range ? { Range: range } : {},
          // Reading the whole file (no range) takes longer than the first 128KB.
          signal: AbortSignal.timeout(range ? IMAGE_TIMEOUT : IMAGE_TIMEOUT * 3),
        });
        if (!res.ok) throw new Error(`Image ${res.status}: ${url.split("?")[0]}`);
        return new Uint8Array(await res.arrayBuffer());
      }),
    );
    try {
      const size = imageSize(bytes);
      const turned = (size.orientation ?? 1) >= 5;
      return turned ? { width: size.height, height: size.width } : size;
    } catch (error) {
      if (!range) throw error; // header wasn't in the first bytes: retry with the whole file
    }
  }
  throw new Error("unreachable");
}

function parseCaption(raw: string, fallbackAlt: string) {
  const [caption, alt] = splitOnce(raw, "|");
  return { caption: caption || undefined, alt: alt || caption || fallbackAlt };
}

async function toMedia(kind: "block" | "cover", id: string, file: NotionFile, rawCaption: string, fallbackAlt: string) {
  const url = fileUrl(file);
  const size = await measure(url);
  return {
    src: `/media/${kind}/${id}/${fileKey(url)}`,
    ...parseCaption(rawCaption, fallbackAlt),
    ...size,
  } satisfies Media;
}

/**
 * A video block: an uploaded (or linked) video file, served through
 * `/media/video/...` so its link never expires, or a YouTube/Vimeo player.
 */
async function toVideo(id: string, file: NotionFile, rawCaption: string, fallbackAlt: string): Promise<Media> {
  const url = fileUrl(file);
  const text = parseCaption(rawCaption, fallbackAlt);
  const embed = file.type === "external" ? embedUrl(url) : undefined;
  if (embed) return { kind: "embed", src: embed, ...text, width: 16, height: 9 };
  const size = await videoSize(url).catch((error) => {
    console.warn(`Couldn't read the size of video ${id}, using 16:9:`, error);
    return { width: 1920, height: 1080 };
  });
  return { kind: "video", src: `/media/video/${id}/${fileKey(url)}`, ...text, ...size };
}

/** The player URL for a YouTube or Vimeo link, or undefined for anything else. */
function embedUrl(url: string) {
  const { hostname, pathname, searchParams } = new URL(url);
  const host = hostname.replace(/^(www|m)\./, "");
  const youtube =
    host === "youtu.be"
      ? pathname.slice(1)
      : host === "youtube.com"
        ? (searchParams.get("v") ?? pathname.match(/^\/(?:embed|shorts|live)\/([\w-]+)/)?.[1])
        : undefined;
  if (youtube) return `https://www.youtube-nocookie.com/embed/${youtube}`;
  const vimeo = host === "vimeo.com" ? pathname.match(/^\/(\d+)/)?.[1] : undefined;
  if (vimeo) return `https://player.vimeo.com/video/${vimeo}`;
  return undefined;
}

/**
 * Width and height of an MP4/MOV video, from its video track header. Walks the
 * top-level boxes with range requests, so only the `moov` box is downloaded,
 * wherever it sits in the file.
 */
async function videoSize(url: string): Promise<{ width: number; height: number }> {
  const range = (from: number, to: number) =>
    imageSlot(() =>
      withRetry(async () => {
        const res = await fetch(url, { headers: { Range: `bytes=${from}-${to}` }, signal: AbortSignal.timeout(IMAGE_TIMEOUT * 3) });
        if (res.status !== 206) throw new Error(`Video ${res.status}: ranges not supported`);
        return Buffer.from(await res.arrayBuffer());
      }),
    );
  let offset = 0;
  for (let box = 0; box < 20; box++) {
    const head = await range(offset, offset + 15);
    if (head.length < 8) break;
    const type = head.toString("latin1", 4, 8);
    let size = head.readUInt32BE(0);
    if (size === 1) size = Number(head.readBigUInt64BE(8));
    if (type === "moov") {
      const size2d = trackSize(await range(offset + 8, offset + size - 1));
      if (size2d) return size2d;
      break;
    }
    if (size < 8) break; // size 0: the box runs to the end of the file, so no moov after it
    offset += size;
  }
  throw new Error("no video track found");
}

/** Finds the first track header with a picture size inside a `moov` box's contents. */
function trackSize(moov: Buffer): { width: number; height: number } | undefined {
  const boxes = function* (buf: Buffer, start: number, end: number): Generator<[string, number, number]> {
    for (let at = start; at + 8 <= end; ) {
      const size = buf.readUInt32BE(at);
      if (size < 8 || at + size > end) return;
      yield [buf.toString("latin1", at + 4, at + 8), at + 8, at + size];
      at += size;
    }
  };
  for (const [type, start, end] of boxes(moov, 0, moov.length)) {
    if (type !== "trak") continue;
    for (const [inner, from] of boxes(moov, start, end)) {
      if (inner !== "tkhd") continue;
      const version = moov[from];
      const matrix = from + (version === 1 ? 52 : 40);
      const width = moov.readUInt32BE(matrix + 36) / 65536;
      const height = moov.readUInt32BE(matrix + 40) / 65536;
      if (!width || !height) continue; // an audio track
      const turned = moov.readInt32BE(matrix + 4) !== 0; // rotated 90° (portrait phone video)
      return turned ? { width: height, height: width } : { width, height };
    }
  }
  return undefined;
}

/** Splits at the first `separator`; both halves trimmed, the second empty if absent. */
function splitOnce(value: string, separator: string): [string, string] {
  const at = value.indexOf(separator);
  if (at === -1) return [value.trim(), ""];
  return [value.slice(0, at).trim(), value.slice(at + separator.length).trim()];
}

// ---------------------------------------------------------------------------
// Rich text

const plain = (items: Json[] = []) => items.map((item) => item.plain_text).join("");

const toParagraph = (items: Json[]): Paragraph =>
  items.map((item) => ({
    text: item.plain_text,
    bold: item.annotations?.bold || undefined,
    italic: item.annotations?.italic || undefined,
    href: item.href ?? undefined,
  }));

// ---------------------------------------------------------------------------
// Page body

type DraftSection = Omit<CaseStudySection, "aside" | "rows"> & {
  aside?: Promise<Media>;
  rows: Promise<Media>[][];
};

const allRows = <T>(rows: Promise<T>[][]) => Promise.all(rows.map((row) => Promise.all(row)));

async function parseBody(pageId: string, title: string) {
  const blocks = await children(pageId);

  // Fetch the contents of every column up front, in parallel.
  const columnsOf = new Map<string, Json[][]>();
  await Promise.all(
    blocks
      .filter((block) => block.type === "column_list")
      .map(async (block) => {
        const columns = await children(block.id);
        columnsOf.set(block.id, await Promise.all(columns.map((column) => children(column.id))));
      }),
  );

  // Walk the blocks, starting every image measurement as we go.
  const featured: Promise<Media>[][] = [];
  const sections: DraftSection[] = [];
  let section: DraftSection | undefined;
  let eyebrow = "";

  const image = (block: Json) =>
    block.type === "video"
      ? toVideo(block.id, block.video, plain(block.video.caption), section?.title ?? title)
      : toMedia("block", block.id, block.image, plain(block.image.caption), section?.title ?? title);
  const addRow = (row: Promise<Media>[]) => {
    if (row.length) (section ? section.rows : featured).push(row);
  };
  const isMedia = (block: Json) => block.type === "image" || block.type === "video";
  const isImageColumn = (column: Json[]) => column.length > 0 && column.every(isMedia);

  for (const block of blocks) {
    switch (block.type) {
      case "heading_3":
        eyebrow = plain(block.heading_3.rich_text);
        break;
      case "heading_1":
      case "heading_2": {
        const number = String(sections.length + 1).padStart(2, "0");
        section = {
          eyebrow: eyebrow ? `${number} / ${eyebrow}` : number,
          title: plain(block[block.type].rich_text),
          body: [],
          rows: [],
        };
        sections.push(section);
        eyebrow = "";
        break;
      }
      case "paragraph":
        if (section && block.paragraph.rich_text.length) section.body.push(toParagraph(block.paragraph.rich_text));
        break;
      case "image":
      case "video":
        addRow([image(block)]);
        break;
      case "column_list": {
        const columns = columnsOf.get(block.id) ?? [];
        if (columns.every(isImageColumn)) {
          addRow(columns.flat().map(image));
        } else if (section) {
          // Copy beside an image.
          for (const b of columns.flat()) {
            if (b.type === "paragraph" && b.paragraph.rich_text.length) {
              section.body.push(toParagraph(b.paragraph.rich_text));
            } else if (isMedia(b) && !section.aside) {
              section.aside = image(b);
            }
          }
        }
        break;
      }
    }
  }

  // Wait for every image at once (all handlers attached before any can fail).
  const [featuredMedia, sectionMedia] = await Promise.all([
    allRows(featured),
    Promise.all(
      sections.map((draft) =>
        Promise.all([draft.aside, allRows(draft.rows)]).then(([aside, rows]) => ({ ...draft, aside, rows })),
      ),
    ),
  ]);
  return { featured: featuredMedia, sections: sectionMedia };
}

// ---------------------------------------------------------------------------
// Database

async function dataSourceId() {
  const { databaseId } = credentials();
  const database = await notion(`databases/${databaseId}`);
  return database.data_sources[0].id as string;
}

const text = (prop: Json | undefined) => plain(prop?.rich_text ?? prop?.title);

async function toProject(page: Json, index: number): Promise<Project> {
  const p = page.properties;
  const title = text(p.Name);
  const cover = p.Cover?.files?.[0];
  if (!cover) throw new Error(`Project "${title}" has no Cover image in Notion.`);

  const [coverMedia, body] = await Promise.all([
    toMedia("cover", page.id, cover, `| ${title}`, title),
    parseBody(page.id, title),
  ]);

  return {
    slug: slugify(text(p.Slug) || title),
    number: String(index + 1).padStart(2, "0"),
    category: p.Category?.select?.name ?? "",
    title,
    displayTitle: text(p["Display Title"]) || title,
    displayTitleSize: p["Title Size"]?.number ?? undefined,
    summary: text(p.Summary),
    intro: text(p.Intro),
    tags: (p.Tags?.multi_select ?? []).map((tag: Json) => tag.name),
    facts: text(p.Facts)
      .split("\n")
      .map((line) => splitOnce(line, ":"))
      .filter(([label, value]) => label && value)
      .map(([label, value]) => ({ label, value })),
    cover: coverMedia,
    ...body,
  };
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_-]+/g, "-");

/** Published projects, in the order of the Order column. */
export async function fetchProjects(): Promise<Project[]> {
  // `next build` renders pages in several worker processes at once; without
  // sharing, each would load everything from Notion and trip its rate limit.
  if (process.env.NEXT_PHASE === "phase-production-build") return shared(loadProjects);
  return loadProjects();
}

async function loadProjects(): Promise<Project[]> {
  const result = await notion(`data_sources/${await dataSourceId()}/query`, {
    filter: { property: "Published", checkbox: { equals: true } },
    sorts: [{ property: "Order", direction: "ascending" }],
  });
  return Promise.all(result.results.map(toProject));
}

/** A fresh, signed URL for a file the site serves at `/media/<kind>/<id>/...`. */
export async function freshImageUrl(kind: string, id: string): Promise<string | undefined> {
  if (kind === "block" || kind === "video") {
    const block = await notion(`blocks/${id}`);
    const type = kind === "block" ? "image" : "video";
    return block.type === type ? fileUrl(block[type]) : undefined;
  }
  if (kind === "cover") {
    const page = await notion(`pages/${id}`);
    const file = page.properties?.Cover?.files?.[0];
    return file ? fileUrl(file) : undefined;
  }
  return undefined;
}

/**
 * During a build, lets one worker load from Notion and the rest read its
 * result from `.next/cache`. Workers of the same build share a parent process,
 * so its pid scopes the snapshot to this build.
 */
async function shared<T>(load: () => Promise<T>): Promise<T> {
  const dir = path.join(process.cwd(), ".next", "cache");
  const file = path.join(dir, `notion-${process.ppid}.json`);
  const lock = `${file}.lock`;
  await mkdir(dir, { recursive: true });

  const deadline = Date.now() + 10 * 60_000;
  while (Date.now() < deadline) {
    try {
      return JSON.parse(await readFile(file, "utf8"));
    } catch {
      // Not written yet.
    }
    const handle = await open(lock, "wx").catch(() => undefined);
    if (!handle) {
      // Another worker is loading; wait for it.
      await new Promise((resolve) => setTimeout(resolve, 500));
      continue;
    }
    try {
      const data = await load();
      await writeFile(`${file}.tmp`, JSON.stringify(data));
      await rename(`${file}.tmp`, file);
      return data;
    } finally {
      await handle.close();
      await rm(lock, { force: true });
    }
  }
  throw new Error("Timed out waiting for another build worker to load Notion content.");
}
