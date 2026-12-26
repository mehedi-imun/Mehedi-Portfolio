"use client";

import { useEffect, useRef } from "react";

/*
 * A silent looping recording that plays only while on screen. Controls stay, so
 * it can be paused; with reduced motion it waits for the visitor to press play.
 */
export default function AutoVideo({
  src,
  poster,
  label,
}: {
  src: string;
  poster: string;
  label: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        // A browser may refuse autoplay; the poster and controls remain.
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.4 },
    );
    watcher.observe(video);
    return () => watcher.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      controls
      muted
      loop
      playsInline
      preload="none"
      poster={poster}
      aria-label={label}
      className="aspect-video w-full bg-muted"
    >
      <source src={src} type="video/webm" />
    </video>
  );
}
