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
/** page-flip shows one page at a time when the book is narrower than two of these. */
const MIN_PAGE_WIDTH = 260;
/**
 * Pages loaded around the open one, so the next turns are ready before they
 * happen: two turns' worth, which is four pages on a spread and two on phones.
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
 * a two-page spread when there's room and a single page on phones.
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
  const [spread, setSpread] = useState(true); // two pages side by side vs one at a time

  const { width, height } = pages[0];
  const pageHeight = MAX_PAGE_HEIGHT;
  const pageWidth = Math.round((pageHeight * width) / height);
  // Phones get the full content width (24px gutters); otherwise one page of the spread.
  const sizes = `(max-width: ${MIN_PAGE_WIDTH * 2 + 47}px) calc(100vw - 48px), ${pageWidth}px`;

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
    let pagesPerTurn = host.clientWidth < MIN_PAGE_WIDTH * 2 ? 1 : 2;
    const load = (index: number) => {
      const ahead = TURNS_AHEAD * pagesPerTurn;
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
        minHeight: 198,
        maxHeight: pageHeight,
        showCover: true,
        usePortrait: true,
        mobileScrollSupport: true,
        maxShadowOpacity: 0.35,
        flippingTime: reduceMotion ? 1 : 800,
      });
      book.on("flip", (e) => {
        const index = Number(e.data);
        setCurrent(index);
        load(index);
      });
      book.on("changeOrientation", (e) => {
        pagesPerTurn = e.data === "landscape" ? 2 : 1;
        setSpread(e.data === "landscape");
      });
      book.loadFromHTML(root.querySelectorAll<HTMLElement>(":scope > div"));
      setSpread(book.getOrientation() === "landscape");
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
      : spread
        ? `Pages ${current + 1}–${current + 2} / ${pages.length}`
        : `Page ${current + 1} / ${pages.length}`;
  // A closed book fills only one half of the spread; slide it to the middle.
  const closed = spread && (atStart || atEnd);
  const shift = spread && atStart ? "-25%" : spread && atEnd ? "25%" : "0%";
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
            className="mx-auto block h-auto w-full min-[568px]:w-1/2"
            style={{
              maxWidth: pageWidth,
              background: `url("${cover.preview}") center / cover no-repeat`,
              boxShadow: SHADOW,
            }}
          />
        )}
        {ready && (
          // The book's shadow: half the width while closed on a spread, all of it when open.
          <div
            aria-hidden
            className="absolute inset-y-0 bg-white transition-[left,width] duration-700 ease-out motion-reduce:transition-none"
            style={{ left: closed ? "25%" : "0%", width: closed ? "50%" : "100%", boxShadow: SHADOW }}
          />
        )}
        <div
          ref={hostRef}
          className={`w-full transition-[opacity,translate] duration-700 ease-out motion-reduce:transition-none ${ready ? "relative opacity-100" : "absolute opacity-0"}`}
          style={{ translate: `${shift} 0` }}
        />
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
