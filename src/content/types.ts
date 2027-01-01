/**
 * Content model for the portfolio, filled from the Notion database by
 * `src/lib/notion.ts`.
 *   - `Span` mirrors a Notion rich-text item (text + bold/italic + link).
 *   - `Paragraph` mirrors a Notion paragraph block; "\n" is a soft line break.
 */

export type Span = {
  text: string;
  bold?: boolean;
  italic?: boolean;
  href?: string;
};

export type Paragraph = Span[];

export type Media = {
  /**
   * What `src` points at: an image (default), a video file, or a player page
   * to show in an iframe (YouTube, Vimeo).
   */
  kind?: "video" | "embed";
  src: string;
  alt: string;
  /** Visible caption under the image. */
  caption?: string;
  /** Natural pixel size; drives aspect ratio and row proportions (16:9 for embeds). */
  width: number;
  height: number;
};

export type Fact = { label: string; value: string };

export type CaseStudySection = {
  eyebrow: string;
  title: string;
  body: Paragraph[];
  /** Image shown beside the body copy (e.g. a logo or a photo). */
  aside?: Media;
  /** Rows of images; images in a row are shown at the same height. */
  rows: Media[][];
};

export type Project = {
  slug: string;
  /** Two-digit index shown in labels, e.g. "01". */
  number: string;
  category: string;
  /** Single-line title used on cards and the "next project" banner. */
  title: string;
  /** Title on the project page; "\n" forces a line break. */
  displayTitle: string;
  /** Font size of `displayTitle` at 1440px wide. */
  displayTitleSize?: number;
  /** Short line used on the home page card. */
  summary: string;
  /** Lead paragraph on the project page. */
  intro: string;
  tags: string[];
  facts: Fact[];
  cover: Media;
  /** Large artwork under the intro: one full-width image, or several side by side. */
  featured: Media[][];
  sections: CaseStudySection[];
};
