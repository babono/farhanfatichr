"use client";

import { useEffect, useRef } from "react";

/**
 * A muted, looping video that plays only while on screen (like a GIF), with
 * controls so visitors can unmute or go full screen. Nothing loads until it
 * nears the viewport, and it stays paused for people who prefer less motion.
 */
export function InlineVideo({ src, label }: { src: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (!video.src) video.src = src;
          if (!still) video.play().catch(() => {}); // refused (e.g. low-power mode): controls remain
        } else if (!video.paused) {
          video.pause();
        }
      },
      { rootMargin: "200px 0px" },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [src]);

  return (
    <video
      ref={ref}
      aria-label={label}
      muted
      loop
      playsInline
      controls
      preload="metadata"
      className="absolute inset-0 h-full w-full object-cover"
    />
  );
}
