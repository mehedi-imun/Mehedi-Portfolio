"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { createProgram, INTRO, samplePixels, STRIDE, TRAIL } from "./gl";

/* Canvas reaches past the photo by this share on each side, so pixels have
 * somewhere to fly. Must match the -inset-[20%] on the element. */
const BLEED = 0.2;

/*
 * The portrait as a cloud of its own pixels: it assembles on load, flows around
 * the pointer and ripples on tap. At rest the real <Image> is shown and drawing
 * stops. Without WebGL, JavaScript or motion it is simply the photo.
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
    if (!host || !image || !surface) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const gl = surface.getContext("webgl", { antialias: false });
    const program = gl && createProgram(gl);
    if (!gl || !program) return;

    gl.useProgram(program);
    const uniform = (name: string) => gl.getUniformLocation(program, name);
    const at = {
      canvas: uniform("uCanvas"),
      box: uniform("uBox"),
      offset: uniform("uOffset"),
      time: uniform("uTime"),
      dot: uniform("uDot"),
      trail: uniform("uTrail"),
      burst: uniform("uBurst"),
    };
    const vertices = gl.createBuffer();
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const trail = new Float32Array(TRAIL * 3);
    const burst = { x: 0, y: 0, start: -Infinity };
    let head = 0;
    let count = 0;
    let born = 0;
    let frame = 0;

    const reveal = (showPhoto: boolean) => {
      image.style.animation = "none"; // hand over from the no-script fallback
      image.style.opacity = showPhoto ? "1" : "0";
      surface.style.opacity = showPhoto ? "0" : "1";
    };

    const tick = (now: number) => {
      born ||= now;
      const time = (now - born) / 1000;
      const rippling = (now - burst.start) / 1000;
      let wake = 0;
      for (let i = 2; i < trail.length; i += 3) {
        trail[i] *= 0.94;
        wake = Math.max(wake, trail[i]);
      }

      gl.uniform1f(at.time, time);
      gl.uniform3fv(at.trail, trail);
      gl.uniform3f(at.burst, burst.x, burst.y, Math.min(rippling, 10));
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, count);

      if (time < INTRO || wake > 0.02 || rippling < 2.2) {
        frame = requestAnimationFrame(tick);
      } else {
        frame = 0;
        reveal(true);
      }
    };

    const play = () => {
      if (!count) return;
      reveal(false);
      frame ||= requestAnimationFrame(tick);
    };

    const build = () => {
      const width = host.clientWidth;
      const height = host.clientHeight;
      // Hidden (e.g. a route kept alive off screen): nothing to read.
      if (!width || !height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      surface.width = Math.round(width * (1 + BLEED * 2) * dpr);
      surface.height = Math.round(height * (1 + BLEED * 2) * dpr);
      gl.viewport(0, 0, surface.width, surface.height);

      const pixels = samplePixels(image, width, height, dpr);
      count = pixels.count;
      gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
      gl.bufferData(gl.ARRAY_BUFFER, pixels.buffer, gl.STATIC_DRAW);
      for (const [name, size, type, normalised, offset] of [
        ["aHome", 2, gl.FLOAT, false, 0],
        ["aSeed", 1, gl.FLOAT, false, 8],
        ["aColor", 4, gl.UNSIGNED_BYTE, true, 12],
      ] as const) {
        const location = gl.getAttribLocation(program, name);
        gl.enableVertexAttribArray(location);
        gl.vertexAttribPointer(location, size, type, normalised, STRIDE, offset);
      }
      gl.uniform2f(at.canvas, width * (1 + BLEED * 2), height * (1 + BLEED * 2));
      gl.uniform2f(at.box, width, height);
      gl.uniform2f(at.offset, width * BLEED, height * BLEED);
      gl.uniform1f(at.dot, pixels.spacing * dpr + 0.6);
      play();
    };

    const where = (event: PointerEvent) => {
      const rect = surface.getBoundingClientRect();
      return [event.clientX - rect.left, event.clientY - rect.top] as const;
    };
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !count) return;
      trail.set([...where(event), 1], head * 3);
      head = (head + 1) % TRAIL;
      play();
    };
    const tap = (event: PointerEvent) => {
      [burst.x, burst.y] = where(event);
      burst.start = performance.now();
      play();
    };

    if (image.complete && image.naturalWidth) build();
    else image.addEventListener("load", build, { once: true });

    let lastWidth = host.clientWidth;
    const resize = new ResizeObserver(() => {
      if (host.clientWidth === lastWidth || !count) return;
      lastWidth = host.clientWidth;
      born = -INTRO * 1000; // re-sample without replaying the entrance
      build();
    });
    resize.observe(host);

    const lost = () => {
      count = 0;
      reveal(true);
    };
    surface.addEventListener("webglcontextlost", lost);
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerdown", tap);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      image.removeEventListener("load", build);
      surface.removeEventListener("webglcontextlost", lost);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerdown", tap);
      gl.deleteBuffer(vertices);
      gl.deleteProgram(program);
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
        unoptimized
        sizes="(min-width: 1024px) 440px, 90vw"
        className="object-contain object-bottom transition-opacity duration-500 [mask-image:linear-gradient(to_bottom,black_82%,transparent)] motion-safe:[animation:portrait-fallback_0.4s_2.5s_both]"
      />
      <canvas
        ref={canvas}
        aria-hidden
        className="pointer-events-none absolute -inset-[20%] h-[140%] w-[140%] opacity-0 transition-opacity duration-500 [mask-image:linear-gradient(to_bottom,black_72.9%,transparent_85.7%)]"
      />
    </div>
  );
}
