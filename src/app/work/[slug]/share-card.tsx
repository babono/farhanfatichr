import { readFile } from "node:fs/promises";
import path from "node:path";
import { cacheLife } from "next/cache";
import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { getProject, getProjects } from "@/lib/content";
import { freshImageUrl, IMAGE_TIMEOUT, withRetry } from "@/lib/notion";

/*
 * Share card for a project page, in the style of the site-wide card
 * (src/app/opengraph-image.png): the project's cover in the portrait-style
 * card on the left, its title, summary and tags on the right.
 */

const colors = {
  ink: "#202020",
  muted: "#595959",
  chip: "#efefef",
  accent: "#ff573c",
  primary: "#6878da",
  highlight: "#fef47b",
};

// Literal paths so the font files are traced into the deployed function.
const fonts = Promise.all([
  readFile(path.join(process.cwd(), "src/assets/fonts/Inter-Regular.ttf")),
  readFile(path.join(process.cwd(), "src/assets/fonts/Inter-SemiBold.ttf")),
  readFile(path.join(process.cwd(), "src/assets/fonts/Inter-Bold.ttf")),
]);

export async function shareParams() {
  const projects = await getProjects();
  return projects.map((project) => ({ slug: project.slug }));
}

/** The cover as a JPEG data URL: the renderer can't read WebP or Notion's private links. */
async function coverDataUrl(src: string): Promise<string | undefined> {
  "use cache";
  cacheLife("hours");
  const [, , kind, id] = src.split("/"); // /media/<kind>/<id>/<key>
  const url = await freshImageUrl(kind, id);
  if (!url) return undefined;
  const image = await withRetry(async () => {
    const res = await fetch(url, { signal: AbortSignal.timeout(IMAGE_TIMEOUT * 2) });
    return res.ok ? Buffer.from(await res.arrayBuffer()) : undefined;
  });
  if (!image) return undefined;
  const jpeg = await sharp(image)
    .resize(992, 556, { fit: "cover" })
    .jpeg({ quality: 85 })
    .toBuffer();
  return `data:image/jpeg;base64,${jpeg.toString("base64")}`;
}

const label = { fontSize: 13, fontWeight: 600, letterSpacing: "0.05em", color: colors.muted } as const;
const pill = {
  display: "flex",
  borderRadius: 999,
  padding: "9px 18px",
  fontSize: 18,
  fontWeight: 600,
  color: colors.ink,
} as const;

export async function renderShareCard(params: Promise<{ slug: string }>) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) notFound();

  const [cover, [regular, semibold, bold]] = await Promise.all([coverDataUrl(project.cover.src), fonts]);

  // Size the title so its longest line fits the 496px column.
  const lines = project.displayTitle.toUpperCase().split("\n");
  const longest = Math.max(...lines.map((line) => line.length));
  const titleSize = Math.min(84, Math.floor(496 / (longest * 0.7)));

  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", background: "white" }}>
        <div style={{ display: "flex", flex: 1, alignItems: "center", padding: "0 64px", gap: 56 }}>
          {/* Cover card */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              width: 520,
              height: 366,
              padding: 12,
              borderRadius: 16,
              background: colors.chip,
            }}
          >
            <div style={{ ...label, display: "flex", height: 32, alignItems: "center", paddingLeft: 2 }}>
              {`SELECTED WORK / ${project.number}`}
            </div>
            {/* Same shape as the home page cards (500×280), so the cover isn't cropped. */}
            <div style={{ display: "flex", width: 496, height: 278, borderRadius: 10, overflow: "hidden" }}>
              {cover ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={cover} width={496} height={278} alt="" style={{ objectFit: "cover" }} />
              ) : null}
            </div>
            <div
              style={{
                ...label,
                display: "flex",
                height: 32,
                alignItems: "flex-end",
                justifyContent: "space-between",
                padding: "0 2px",
              }}
            >
              <span style={{ color: colors.ink }}>FARHAN FATICH RIDWAN</span>
              <span>{project.category.toUpperCase()}</span>
            </div>
          </div>

          {/* Text */}
          <div style={{ display: "flex", flexDirection: "column", width: 496, alignItems: "flex-start" }}>
            <div style={{ ...pill, background: colors.chip }}>{`Case study ${project.number}`}</div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                marginTop: 24,
                fontSize: titleSize,
                fontWeight: 700,
                lineHeight: 1.02,
                letterSpacing: "-0.03em",
              }}
            >
              {lines.map((line, i) => (
                <span key={i} style={{ color: i === 0 ? colors.accent : colors.ink }}>
                  {line}
                </span>
              ))}
            </div>
            <div style={{ display: "flex", marginTop: 22, fontSize: 22, lineHeight: 1.4, color: colors.muted }}>
              {project.summary}
            </div>
            <div style={{ display: "flex", gap: 12, marginTop: 26 }}>
              {project.tags.map((tag) => (
                <div key={tag} style={{ ...pill, background: colors.highlight }}>
                  {tag}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bar */}
        <div
          style={{
            display: "flex",
            height: 72,
            alignItems: "center",
            padding: "0 64px",
            background: colors.primary,
            color: "white",
            fontSize: 20,
            fontWeight: 600,
            letterSpacing: "0.03em",
          }}
        >
          LET’S MAKE SOMETHING!
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 600,
      fonts: [
        { name: "Inter", data: regular, weight: 400, style: "normal" },
        { name: "Inter", data: semibold, weight: 600, style: "normal" },
        { name: "Inter", data: bold, weight: 700, style: "normal" },
      ],
    },
  );
}
