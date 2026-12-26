"use client";

import { useEffect, useRef, useState } from "react";

type Page = {
  srcset: { src: string; width: number }[];
  width: number;
  height: number;
  /** Tiny blurred version, inlined, shown until the real image arrives. */
  preview: string;
};

/** Largest page size on desktop; the book shrinks to fit narrower screens. */
const MAX_PAGE_HEIGHT = 540;
/** Smallest page width; phones show the whole spread, scaled down. */
const MIN_PAGE_WIDTH = 120;
/**
 * Pages loaded around the open one, so the next turns are ready before they
 * happen: two turns' worth, which is four pages.
 */
const LOAD_BEHIND = 1;
const TURNS_AHEAD = 2;

/**
 * A box-shadow on its own layer under the book, not a CSS filter on the book:
 * Safari skips filters on anything holding page-flip's 3D-transformed pages.
 */
const SHADOW = "0 22px 28px rgb(32 32 32 / 0.18), 0 6px 8px rgb(32 32 32 / 0.12)";

function srcSet(page: Page) {
  return page.srcset.map((s) => `${s.src} ${s.width}w`).join(", ");
}

/**
 * A page-turning book of images. Drag a corner, click a page edge, swipe, or
 * use the buttons/arrow keys. The first and last pages are hard covers. Shows
 * a two-page spread on every screen, scaled down to fit phones.
 *
 * Loading: until the book nears the viewport, only its cover is shown (as a
 * lazy image). Then page-flip loads, and pages are fetched a few at a time
 * just ahead of the reader, each showing a blurred preview until it arrives.
 */
export function Flipbook({ pages, title }: { pages: Page[]; title: string }) {
  const regionRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const bookRef = useRef<{ flipNext(): void; flipPrev(): void } | null>(null);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [current, setCurrent] = useState(0);
  const [turning, setTurning] = useState(false); // a page is mid-turn (dragged or animating)

  const { width, height } = pages[0];
  const pageHeight = MAX_PAGE_HEIGHT;
  const pageWidth = Math.round((pageHeight * width) / height);
  // A page is half the book: half the content width (24px gutters) until the book hits full size.
  const sizes = `(max-width: ${pageWidth * 2 + 47}px) calc(50vw - 24px), ${pageWidth}px`;

  // Start loading when the book is within about a screen of the viewport.
  useEffect(() => {
    const region = regionRef.current;
    if (!region) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "100% 0px" },
    );
    observer.observe(region);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    if (!near || !host) return;
    let book: import("page-flip").PageFlip | undefined;
    let cancelled = false;

    // page-flip removes its own root element on destroy, so it gets one React doesn't manage.
    const root = document.createElement("div");
    const images = pages.map((page, i) => {
      const el = document.createElement("div");
      if (i === 0 || i === pages.length - 1) el.dataset.density = "hard";
      const img = document.createElement("img");
      // On the image, not the page: page-flip rewrites each page's inline style.
      img.style.background = `#fff url("${page.preview}") center / cover no-repeat`;
      img.alt = i === 0 ? `${title}: cover` : `${title}: page ${i + 1}`;
      img.width = page.width;
      img.height = page.height;
      img.decoding = "async";
      img.draggable = false;
      img.className = "block h-full w-full object-cover select-none";
      el.append(img);
      root.append(el);
      return img;
    });
    host.append(root);

    // Give pages near `index` their real image; the rest keep their preview for now.
    const load = (index: number) => {
      const ahead = TURNS_AHEAD * 2;
      for (let i = Math.max(0, index - LOAD_BEHIND); i <= Math.min(pages.length - 1, index + ahead); i++) {
        const img = images[i];
        if (img.srcset) continue;
        img.sizes = sizes;
        img.srcset = srcSet(pages[i]);
        img.src = pages[i].srcset[0].src;
      }
    };
    load(0);

    import("page-flip").then(({ PageFlip }) => {
      if (cancelled) return;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      book = new PageFlip(root, {
        width: pageWidth,
        height: pageHeight,
        size: "stretch",
        minWidth: MIN_PAGE_WIDTH,
        maxWidth: pageWidth,
        minHeight: Math.round((MIN_PAGE_WIDTH * pageHeight) / pageWidth),
        maxHeight: pageHeight,
        showCover: true,
        usePortrait: false,
        mobileScrollSupport: true,
        maxShadowOpacity: 0.35,
        flippingTime: reduceMotion ? 1 : 800,
      });
      book.on("flip", (e) => {
        const index = Number(e.data);
        setCurrent(index);
        load(index);
      });
      book.on("changeState", (e) => setTurning(e.data === "flipping" || e.data === "user_fold"));
      book.loadFromHTML(root.querySelectorAll<HTMLElement>(":scope > div"));
      bookRef.current = book;
      setReady(true);
    });

    return () => {
      cancelled = true;
      bookRef.current = null;
      if (book) book.destroy();
      else root.remove();
    };
  }, [near, pages, title, pageWidth, pageHeight, sizes]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowRight") bookRef.current?.flipNext();
    if (event.key === "ArrowLeft") bookRef.current?.flipPrev();
  };

  const last = pages.length - 1;
  const atStart = current === 0;
  const atEnd = current >= last;
  const status = atStart
    ? "Cover"
    : atEnd
      ? "Back cover"
      : `Pages ${current + 1}–${current + 2} / ${pages.length}`;
  // A closed book fills only one half of the spread; slide it to the middle.
  const closed = atStart || atEnd;
  const shift = atStart ? "-25%" : atEnd ? "25%" : "0%";
  // Spreads next to a cover, where the next turn may open or close the book.
  const edgeSpread = current <= 2 || current >= last - 2;
  const cover = pages[0];

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div
        ref={regionRef}
        role="region"
        aria-roledescription="flipbook"
        aria-label={title}
        tabIndex={0}
        onKeyDown={onKeyDown}
        className="relative w-full rounded-lg outline-offset-8 focus-visible:outline-2 focus-visible:outline-primary"
        style={{ maxWidth: pageWidth * 2 }}
      >
        {!ready && (
          // Stand-in until the book is running: the closed cover, same size and place.
          // eslint-disable-next-line @next/next/no-img-element -- needs the same srcset as the book's pages
          <img
            src={cover.srcset[0].src}
            srcSet={srcSet(cover)}
            sizes={sizes}
            alt={`${title}: cover`}
            width={cover.width}
            height={cover.height}
            loading="lazy"
            decoding="async"
            className="mx-auto block h-auto w-1/2"
            style={{
              maxWidth: pageWidth,
              background: `url("${cover.preview}") center / cover no-repeat`,
              boxShadow: SHADOW,
            }}
          />
        )}
        <div
          className={`w-full transition-[opacity,translate] duration-700 ease-out motion-reduce:transition-none ${ready ? "relative opacity-100" : "absolute opacity-0"}`}
          style={{ translate: `${shift} 0` }}
        >
          {ready && (
            // The book's shadow, moving with it. Closed, the book is one half of the
            // spread, so the shadow is too. It hides while the book is opening or
            // closing, so it never outlines a half where the page has just left.
            <div
              aria-hidden
              className="absolute inset-y-0 transition-opacity duration-200 motion-reduce:transition-none"
              style={{
                left: atStart ? "50%" : "0%",
                width: closed ? "50%" : "100%",
                opacity: turning && edgeSpread ? 0 : 1,
                boxShadow: SHADOW,
              }}
            />
          )}
          <div ref={hostRef} className="relative" />
        </div>
      </div>
      <div className="flex items-center gap-4 text-[13px] leading-[1.45] font-semibold text-muted">
        <button
          type="button"
          onClick={() => bookRef.current?.flipPrev()}
          disabled={!ready || atStart}
          aria-label="Previous page"
          className="rounded-md bg-chip px-3 py-1.5 text-ink transition-colors hover:bg-rule disabled:opacity-40"
        >
          ←
        </button>
        <p aria-live="polite" className="min-w-[124px] text-center tracking-label uppercase">
          {status}
        </p>
        <button
          type="button"
          onClick={() => bookRef.current?.flipNext()}
          disabled={!ready || atEnd}
          aria-label="Next page"
          className="rounded-md bg-chip px-3 py-1.5 text-ink transition-colors hover:bg-rule disabled:opacity-40"
        >
          →
        </button>
      </div>
    </div>
  );
}
