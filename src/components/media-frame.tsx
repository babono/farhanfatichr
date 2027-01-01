import Image from "next/image";
import type { CSSProperties } from "react";
import type { Media } from "@/content/types";
import { InlineVideo } from "./inline-video";

/** Content column width in the 1440px design. */
const COLUMN = 1168;

/**
 * Responsive `sizes` hint for an image that is `designWidth` px wide in the
 * 1440px design and full width on phones.
 */
export function sizesFor(designWidth: number) {
  const vw = Math.round((designWidth / 1440) * 100);
  return `(max-width: 767px) 100vw, (max-width: 1440px) ${vw}vw, ${Math.round(designWidth)}px`;
}

/**
 * An image (or video, or YouTube/Vimeo player) in a rounded frame at its own aspect ratio. Crops, padding and
 * backgrounds from the design are part of the image itself, so the frame only
 * adds rounding and a light grey behind transparent images.
 */
export function MediaFrame({
  media,
  radius = 8,
  priority = false,
  sizes = sizesFor(COLUMN),
  background = "bg-stage",
  aspect,
  className = "",
}: {
  media: Media;
  /** Crop to this aspect ratio (e.g. "16 / 9") instead of the image's own. */
  aspect?: string;
  radius?: number;
  priority?: boolean;
  sizes?: string;
  background?: string;
  className?: string;
}) {
  return (
    <div
      className={`relative w-full overflow-hidden ${background} ${className}`}
      style={{ aspectRatio: aspect ?? `${media.width} / ${media.height}`, borderRadius: radius }}
    >
      {media.kind === "video" ? (
        <InlineVideo src={media.src} label={media.alt} />
      ) : media.kind === "embed" ? (
        <iframe
          src={media.src}
          title={media.alt}
          loading="lazy"
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 h-full w-full border-0"
        />
      ) : (
        <Image src={media.src} alt={media.alt} fill priority={priority} sizes={sizes} className="object-cover" />
      )}
    </div>
  );
}

export function Caption({ children }: { children: React.ReactNode }) {
  return <figcaption className="text-[12px] leading-[18px] font-semibold text-muted">{children}</figcaption>;
}

/** A row of images shown at the same height, sharing the content width. */
export function MediaRow({ items }: { items: Media[] }) {
  const totalRatio = items.reduce((sum, media) => sum + media.width / media.height, 0);
  return (
    <div className="flex w-full flex-col gap-5 md:flex-row md:items-start">
      {items.map((media) => {
        const ratio = media.width / media.height;
        return (
          <figure
            key={media.src}
            className="flex min-w-0 flex-col gap-[11px] md:[flex:var(--grow)_1_0%]"
            style={{ "--grow": ratio / totalRatio } as CSSProperties}
          >
            <MediaFrame media={media} sizes={sizesFor((COLUMN * ratio) / totalRatio)} />
            {media.caption ? <Caption>{media.caption}</Caption> : null}
          </figure>
        );
      })}
    </div>
  );
}
