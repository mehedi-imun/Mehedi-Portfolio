"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

/* Canvas reaches past the photo by this share on each side, so pixels have
 * somewhere to fly. Must match the -inset-[20%] on the element. */
const BLEED = 0.2;

interface Pixel {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  wait: number;
  color: string;
}

/*
 * The portrait as a field of pixels: it assembles on load, parts around the
 * pointer and bursts on tap. At rest the real <Image> is shown and the canvas
 * stops drawing, so it costs nothing and stays sharp. Without JavaScript, or
 * with reduced motion, it is simply the photo.
 */
export default function PixelPortrait({
  src,
  alt,
}: {
  src: string;
  alt: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = box.current;
    const image = photo.current;
    const surface = canvas.current;
    const context = surface?.getContext("2d");
    if (!host || !image || !surface || !context) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let pixels: Pixel[] = [];
    let size = 3;
    let frame = 0;
    let pointer: { x: number; y: number } | null = null;

    const reveal = (showPhoto: boolean) => {
      image.style.opacity = showPhoto ? "1" : "0";
      surface.style.opacity = showPhoto ? "0" : "1";
    };

    const draw = () => {
      context.clearRect(0, 0, surface.width, surface.height);
      for (const p of pixels) {
        context.fillStyle = p.color;
        context.fillRect(p.x, p.y, size, size);
      }
    };

    const tick = () => {
      let moving = false;
      for (const p of pixels) {
        if (p.wait > 0) {
          p.wait -= 1;
          moving = true;
          continue;
        }
        if (pointer) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const distance = Math.hypot(dx, dy) || 1;
          const reach = surface.width * 0.11;
          if (distance < reach) {
            const push = (1 - distance / reach) * 3.2;
            p.vx += (dx / distance) * push;
            p.vy += (dy / distance) * push;
          }
        }
        p.vx = (p.vx + (p.homeX - p.x) * 0.035) * 0.84;
        p.vy = (p.vy + (p.homeY - p.y) * 0.035) * 0.84;
        p.x += p.vx;
        p.y += p.vy;
        if (
          Math.abs(p.homeX - p.x) > 0.6 ||
          Math.abs(p.homeY - p.y) > 0.6
        ) {
          moving = true;
        }
      }
      draw();
      if (moving || pointer) {
        frame = requestAnimationFrame(tick);
      } else {
        frame = 0;
        reveal(true);
      }
    };

    const wake = () => {
      reveal(false);
      frame ||= requestAnimationFrame(tick);
    };

    /* Read the photo at display size and keep one record per opaque cell. */
    const sample = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      surface.width = Math.round(width * (1 + BLEED * 2));
      surface.height = Math.round(height * (1 + BLEED * 2));
      size = width < 300 ? 2 : 3;

      const copy = document.createElement("canvas");
      copy.width = width;
      copy.height = height;
      const reader = copy.getContext("2d", { willReadFrequently: true })!;
      // Same placement as object-contain object-bottom.
      const scale = Math.min(
        width / image.naturalWidth,
        height / image.naturalHeight,
      );
      const w = image.naturalWidth * scale;
      const h = image.naturalHeight * scale;
      reader.drawImage(image, (width - w) / 2, height - h, w, h);
      const { data } = reader.getImageData(0, 0, width, height);

      pixels = [];
      for (let y = 0; y < height; y += size) {
        for (let x = 0; x < width; x += size) {
          const i = (y * width + x) * 4;
          // Fade the hem the way the photo's CSS mask does.
          const hem = Math.min(1, (1 - y / height) / 0.18);
          const alpha = (data[i + 3] / 255) * hem;
          if (alpha < 0.1) continue;
          const homeX = x + width * BLEED;
          const homeY = y + height * BLEED;
          pixels.push({
            homeX,
            homeY,
            x: homeX,
            y: homeY,
            vx: 0,
            vy: 0,
            wait: 0,
            color: `rgba(${data[i]},${data[i + 1]},${data[i + 2]},${alpha.toFixed(2)})`,
          });
        }
      }
    };

    const assemble = () => {
      sample();
      for (const p of pixels) {
        p.x = Math.random() * surface.width;
        p.y = Math.random() * surface.height;
        // Feet first, head last.
        p.wait = Math.round((1 - p.homeY / surface.height) * 60 + Math.random() * 14);
      }
      draw();
      wake();
    };

    const at = (event: PointerEvent) => {
      const rect = surface.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !pixels.length) return;
      pointer = at(event);
      wake();
    };
    const leave = () => {
      pointer = null;
    };
    const burst = (event: PointerEvent) => {
      const from = at(event);
      for (const p of pixels) {
        const dx = p.x - from.x;
        const dy = p.y - from.y;
        const distance = Math.hypot(dx, dy) || 1;
        const force = 6 + Math.random() * 14;
        p.vx += (dx / distance) * force;
        p.vy += (dy / distance) * force;
      }
      wake();
    };

    if (image.complete && image.naturalWidth) assemble();
    else image.addEventListener("load", assemble, { once: true });

    let lastWidth = host.clientWidth;
    const resize = new ResizeObserver(() => {
      if (host.clientWidth === lastWidth || !pixels.length) return;
      lastWidth = host.clientWidth;
      sample();
      wake();
    });
    resize.observe(host);

    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    host.addEventListener("pointerdown", burst);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      image.removeEventListener("load", assemble);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("pointerdown", burst);
      reveal(true);
    };
  }, []);

  return (
    <div ref={box} className="absolute inset-0 touch-manipulation">
      <Image
        ref={photo}
        src={src}
        alt={alt}
        fill
        preload
        sizes="(min-width: 1024px) 440px, 90vw"
        className="object-contain object-bottom transition-opacity duration-300 [mask-image:linear-gradient(to_bottom,black_82%,transparent)]"
      />
      <canvas
        ref={canvas}
        aria-hidden
        className="pointer-events-none absolute -inset-[20%] h-[140%] w-[140%] opacity-0 transition-opacity duration-300"
      />
    </div>
  );
}
