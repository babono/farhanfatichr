# Farhan Fatich Ridwan — portfolio

Next.js 16 (App Router) + Tailwind CSS 4, built from the final frames in the Figma file.

## Run it

```bash
npm install
cp .env.example .env.local   # then paste the Notion token into it
npm run dev     # http://localhost:3000
npm run build   # production build
```

The same variables (`NOTION_TOKEN`, `NOTION_DATABASE_ID`, and optionally `REFRESH_SECRET`) must be set on the host (e.g. Vercel project settings) for deploys.

## Pages

| Route | Figma frame |
| --- | --- |
| `/` | Farhan Fatich Ridwan · Portfolio template |
| `/work` | All Work · Stacked project cards |
| `/about` | About Me · Farhan Fatich Ridwan |
| `/work/amerta-wangsa-naga-besukih` | Amerta Wangsa & Naga Besukih |
| `/work/warnet-war-on-the-bandwidth` | WarNet: War on The Bandwidth |
| `/work/karakter-kemandirian` | Karakter Kemanusiaan |

## Editing projects in Notion

Projects live in the **Farhan Fatich Ridwan Portfolio** database. Each row is one project; only rows with **Published** ticked appear, ordered by **Order**. The home page shows the first 5; All work shows them all. Changes show up on the site within an hour.

### Showing Notion changes straight away

Open `https://farhanfatichr.vercel.app/api/refresh?secret=<REFRESH_SECRET>` (bookmark it). It clears the cached Notion content, so the next page load shows the latest. It needs `REFRESH_SECRET` set in Vercel (Settings → Environment Variables, then redeploy once); use any long random string, e.g. from `openssl rand -hex 24`.

To make it automatic, add a database automation in Notion: trigger "Page added" / "Property edited", action **Send webhook**, URL as above. It also accepts the secret as an `x-refresh-secret` header instead of in the URL.

| Column | Used for |
| --- | --- |
| Name | Title on cards and the next-project banner |
| Slug | URL: `/work/<slug>` |
| Order | Position in the list; also gives the 01 / 02 / 03 numbers |
| Category | Label above the title |
| Display Title | Big title on the project page; press Shift+Enter for a line break |
| Title Size | Optional font size of the big title (px at 1440 wide, default 76) |
| Summary | Text on the home page card |
| Intro | Lead paragraph on the project page |
| Tags | Chips on the home page card |
| Facts | Facts box, one `Label: Value` per line |
| Cover | Image on the home page card |
| Published | Show the project on the site |

The page body is the case study:

- **Images before the first heading** are the large featured artwork. Put images side by side in columns to show them together.
- **Heading 3** is a section's small label (e.g. "Background"); the number is added automatically. **Heading 2** right after it is the section title.
- **Paragraphs** are the section text. Bold, italic and links carry over.
- **An image**, or **images side by side in columns**, form a row; images in a row are shown at the same height.
- **Text in one column next to an image in another** puts the image beside the text.
- **Image captions**: `Visible caption | alt text`, or `| alt text` for no visible caption. Alt text describes the image for screen readers.
- **Videos** work anywhere an image does: upload an MP4 (or MOV) into a video block, or paste a YouTube/Vimeo link. Uploaded videos play muted and looping while on screen, with controls to unmute. Captions work the same as for images. Keep uploads small (a few MB): they're streamed straight from Notion.

Images are shown as uploaded, so crop them before uploading. The images seeded from Figma already include their framing and grey backgrounds.

## Updating the sketchbook flipbook

The Visual Playground section on the home page shows a PDF as a page-turning book. To replace it, install Poppler once (`brew install poppler`), then run:

```bash
npm run flipbook -- ~/Downloads/new-sketchbook.pdf
```

This writes each page at two sizes (400px and 800px wide) to `public/images/playground/`, plus the page list with a tiny blurred preview of each page to `src/content/playground.json`; commit both. Visitors only download the book when they scroll near it, and then just a few pages ahead of where they are. The first and last pages become the book's hard covers, so an even page count reads best.

To replace the CV, overwrite `public/farhan-fatich-ridwan-cv.pdf`.

## Images

Images are resized by the site itself, not by Vercel's image optimizer (its free plan allows 5,000 resizes a month for the whole account). `src/lib/image-loader.ts` points `next/image` at:

- `/media/…?w=<width>` for Notion images: the route fetches the image from Notion and resizes it with sharp; the CDN caches each width.
- `/resized/images/…-<width>.webp` for pictures in `public/images`: made by `npm run images` (`scripts/resize-images.mjs`), which runs by itself before `dev` and `build`.

The allowed widths are in `src/lib/image-widths.json`.

## Where things live

- `src/lib/notion.ts`: reads the database and turns each page into a `Project`.
- `src/lib/content.ts`: the only place pages read project data from (`getProjects`, `getProject`, `getNextProject`), cached for an hour with `"use cache"` + `cacheLife("hours")`.
- `src/app/media/[kind]/[id]/[key]/route.ts`: serves Notion images. Notion's file links expire after an hour, so this asks Notion for a fresh link on each request; the `key` changes when an image is replaced, so responses are cached for good. Each request is a single Notion lookup, so it stays fast even on a cold server.
- `src/content/types.ts`: the content model.
- `src/content/site.ts`: page copy (home intro, capabilities, playground, About page experience, contact links).
- `src/components/flipbook.tsx`: the sketchbook flipbook (uses `page-flip`).
- `src/app/globals.css`: design tokens (colours, tracking), the `display-*` fluid type utility (`display-68` = 68px at 1440 wide, scaling down to half on small screens) and the sticker animation.
- `public/images/`: the portrait and the flipbook pages; `public/farhan-fatich-ridwan-cv.pdf` is the CV.
