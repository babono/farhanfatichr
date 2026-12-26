"use client";

import { useEffect, useRef, useState } from "react";

type Page = { src: string; width: number; height: number };

/** Largest page size on desktop; the book shrinks to fit narrower screens. */
const MAX_PAGE_HEIGHT = 540;

/**
 * A page-turning book of images. Drag a corner, click a page edge, swipe, or
 * use the buttons/arrow keys. The first and last pages are hard covers. Shows
 * a two-page spread when there's room and a single page on phones.
 */
export function Flipbook({ pages, title }: { pages: Page[]; title: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const bookRef = useRef<{ flipNext(): void; flipPrev(): void } | null>(null);
  const [current, setCurrent] = useState(0);
  const [spread, setSpread] = useState(true); // two pages side by side vs one at a time
  const [ready, setReady] = useState(false);

  const { width, height } = pages[0];
  const pageHeight = MAX_PAGE_HEIGHT;
  const pageWidth = Math.round((pageHeight * width) / height);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let book: import("page-flip").PageFlip | undefined;
    let cancelled = false;

    // page-flip removes its own root element on destroy, so it gets one React doesn't manage.
    const root = document.createElement("div");
    for (const [i, page] of pages.entries()) {
      const el = document.createElement("div");
      const cover = i === 0 || i === pages.length - 1;
      el.className = "bg-white";
      if (cover) el.dataset.density = "hard";
      const img = document.createElement("img");
      img.src = page.src;
      img.alt = i === 0 ? `${title}: cover` : `${title}: page ${i + 1}`;
      img.width = page.width;
      img.height = page.height;
      img.decoding = "async";
      img.draggable = false;
      if (i > 3) img.loading = "lazy";
      img.className = "block h-full w-full object-cover select-none";
      el.append(img);
      root.append(el);
    }
    host.append(root);

    import("page-flip").then(({ PageFlip }) => {
      if (cancelled) return;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      book = new PageFlip(root, {
        width: pageWidth,
        height: pageHeight,
        size: "stretch",
        // Below two of these side by side (phones), the book shows one page at a time.
        minWidth: 260,
        maxWidth: pageWidth,
        minHeight: 198,
        maxHeight: pageHeight,
        showCover: true,
        usePortrait: true,
        mobileScrollSupport: true,
        maxShadowOpacity: 0.35,
        flippingTime: reduceMotion ? 1 : 800,
      });
      book.on("flip", (e) => setCurrent(Number(e.data)));
      book.on("changeOrientation", (e) => setSpread(e.data === "landscape"));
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
  }, [pages, title, pageWidth, pageHeight]);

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
  const shift = spread && atStart ? "-25%" : spread && atEnd ? "25%" : "0%";

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <div
        role="region"
        aria-roledescription="flipbook"
        aria-label={title}
        tabIndex={0}
        onKeyDown={onKeyDown}
        className="w-full rounded-lg outline-offset-8 focus-visible:outline-2 focus-visible:outline-primary"
        style={{ maxWidth: pageWidth * 2 }}
      >
        {/* Reserve the book's height before the script loads so the page doesn't jump. */}
        <div
          ref={hostRef}
          className={`w-full transition-[opacity,translate] duration-700 ease-out motion-reduce:transition-none ${ready ? "opacity-100" : "opacity-0"}`}
          style={{
            translate: `${shift} 0`,
            minHeight: ready ? undefined : `min(${pageHeight}px, ${(height / width) * 100}vw)`,
          }}
        />
      </div>
      <div className="flex items-center gap-4 text-[13px] leading-[1.45] font-semibold text-muted">
        <button
          type="button"
          onClick={() => bookRef.current?.flipPrev()}
          disabled={atStart}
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
          disabled={atEnd}
          aria-label="Next page"
          className="rounded-md bg-chip px-3 py-1.5 text-ink transition-colors hover:bg-rule disabled:opacity-40"
        >
          →
        </button>
      </div>
    </div>
  );
}
