"use client";

import { Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/* Autoplay spends the visitor's data, so only a wide screen on a good
 * connection gets it. Everyone else sees the poster until they press play. */
function mayAutoplay() {
  const connection = (
    navigator as { connection?: { saveData?: boolean; effectiveType?: string } }
  ).connection;
  return (
    window.matchMedia("(min-width: 768px) and (prefers-reduced-motion: no-preference)").matches &&
    !connection?.saveData &&
    !/2g|3g/.test(connection?.effectiveType ?? "")
  );
}

/* A silent looping recording. Nothing downloads until it plays. */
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
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const video = ref.current;
    if (!video || !mayAutoplay()) return;
    const watcher = new IntersectionObserver(
      ([entry]) => {
        // A browser may refuse autoplay; the play button remains.
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.4 },
    );
    watcher.observe(video);
    return () => watcher.disconnect();
  }, []);

  return (
    <div className="relative">
      <video
        ref={ref}
        controls={started}
        muted
        loop
        playsInline
        preload="none"
        poster={poster}
        aria-label={label}
        onPlay={() => setStarted(true)}
        className="block aspect-video w-full bg-muted"
      >
        <source src={src} type="video/webm" />
      </video>
      {!started ? (
        <button
          type="button"
          aria-label="Play the recording"
          onClick={() => ref.current?.play().catch(() => {})}
          className="group absolute inset-0 flex items-center justify-center"
        >
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-background/80 text-foreground shadow-xl backdrop-blur transition-transform group-hover:scale-110">
            <Play aria-hidden className="ml-1 h-6 w-6 fill-current" />
          </span>
        </button>
      ) : null}
    </div>
  );
}
