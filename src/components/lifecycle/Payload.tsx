"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { STAGES } from "@/lib/lifecycle";
import { glyphFor, type Glyph } from "./glyphs";
import { BRAND, COOL, LAST, NODES, live, seeded } from "./world";

/*
 * The product itself, as particles: one cloud that takes the shape of each
 * stage in turn. All eight shapes are uploaded once and the morph runs in the
 * vertex shader, so scrolling costs one uniform and one draw call.
 */
const vertexShader = /* glsl */ `
  attribute vec4 s0, s1, s2, s3, s4, s5, s6, s7;
  attribute float seed;
  uniform float uProgress;
  uniform float uTime;
  uniform float uScale;
  uniform float uSpeed;
  uniform float uSize;
  uniform float uGain;
  uniform vec3 uNodes[8];
  varying float vAccent;
  varying float vAlpha;

  vec4 shape(float i) {
    if (i < 0.5) return s0;
    if (i < 1.5) return s1;
    if (i < 2.5) return s2;
    if (i < 3.5) return s3;
    if (i < 4.5) return s4;
    if (i < 5.5) return s5;
    if (i < 6.5) return s6;
    return s7;
  }

  /* Each stage moves the way it works. Mirrors StageNode. */
  vec3 place(float i) {
    vec3 p = shape(i).xyz;
    float a = sin(uTime * 0.5 + i) * 0.28;
    p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz;
    if (i > 6.5) {
      float z = -uTime * 0.5;
      p.xy = mat2(cos(z), sin(z), -sin(z), cos(z)) * p.xy;
    }
    if (i > 4.5 && i < 5.5) p.y += sin(uTime * 1.4) * 0.18 + 0.2;
    return p * 1.1 + uNodes[int(i + 0.5)];
  }

  /* A divergence-free field (ABC flow): particles stream in ribbons and never
   * bunch up, at a fraction of the cost of real curl noise. */
  vec3 flow(vec3 p, float t) {
    return vec3(
      sin(p.z + t) + cos(p.y - t * 0.7),
      sin(p.x + t * 0.8) + cos(p.z + t),
      sin(p.y - t) + cos(p.x + t * 0.6)
    );
  }

  void main() {
    float from = floor(min(uProgress, 6.999));
    float t = clamp(uProgress - from, 0.0, 1.0);
    // Particles leave at different moments, so the shape comes apart in a wave.
    float f = smoothstep(seed * 0.35, 0.65 + seed * 0.35, t);
    float flight = sin(f * 3.14159265);

    vec3 p = mix(place(from), place(from + 1.0), f);
    // Mid-flight, and while scrolling fast, the shape dissolves into the stream.
    float stir = flight + uSpeed * 0.35;
    vec3 drift = flow(p * 0.9 + seed * 0.6, uTime * 0.7);
    drift += flow(drift * 1.7 + p, uTime * 1.1) * 0.45;
    p += drift * stir * (0.25 + seed * 0.45);
    p += vec3(sin(uTime + seed * 90.0), cos(uTime * 1.3 + seed * 70.0), 0.0) * 0.018;

    vAccent = mix(shape(from).w, shape(from + 1.0).w, f);
    float twinkle = 0.7 + 0.3 * sin(uTime * 3.0 + seed * 120.0);
    vAlpha = twinkle * 0.62 * smoothstep(0.02, 0.62, uProgress);
    // The glow swells while the shape is changing.
    vAlpha *= uGain * (uSize > 1.0 ? 1.0 + flight * 1.6 + uSpeed : 1.0);

    vec4 view = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * view;
    gl_PointSize = uSize * uScale * (0.6 + seed * 0.8 + flight * 0.5 + uSpeed * 0.3) / -view.z;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uCool;
  uniform vec3 uBrand;
  varying float vAccent;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float disc = smoothstep(0.5, 0.05, d);
    if (disc < 0.01) discard;
    gl_FragColor = vec4(mix(uCool, uBrand, vAccent), disc * vAlpha);
  }
`;

/* Spreads `count` points evenly by length along a glyph's line segments. */
function sample(glyph: Glyph, count: number, random: () => number) {
  const lines: { from: number[]; to: number[]; accent: number; end: number }[] = [];
  let total = 0;
  for (const [points, accent] of [[glyph.base, 0], [glyph.accent, 1]] as const) {
    for (let i = 0; i < points.length; i += 6) {
      const from = points.slice(i, i + 3);
      const to = points.slice(i + 3, i + 6);
      total += Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
      lines.push({ from, to, accent, end: total });
    }
  }

  const out = new Float32Array(count * 4);
  for (let n = 0; n < count; n++) {
    const at = random() * total;
    const line = lines.find((candidate) => candidate.end >= at) ?? lines[0];
    const t = random();
    for (let axis = 0; axis < 3; axis++) {
      out[n * 4 + axis] =
        line.from[axis] +
        (line.to[axis] - line.from[axis]) * t +
        (random() - 0.5) * 0.045;
    }
    out[n * 4 + 3] = line.accent;
  }
  return out;
}

/* Size and strength of each pass: the particles, then their halo. The halo is
 * the same buffer drawn large and faint, which buys a bloom without paying for
 * a post-processing pass. */
const PASSES = { core: { size: 1, gain: 1 }, halo: { size: 5, gain: 0.055 } };

export default function Payload({
  count,
  halo,
}: {
  count: number;
  halo: boolean;
}) {
  const height = useThree((state) => state.size.height);
  const dpr = useThree((state) => state.viewport.dpr);
  // A phone has fewer particles on a smaller screen, so each one is drawn larger.
  const grain = useThree((state) => state.size.width) < 768 ? 0.052 : 0.033;

  const geometry = useMemo(() => {
    const random = seeded(7919);
    const built = new THREE.BufferGeometry();
    built.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    built.setAttribute(
      "seed",
      new THREE.BufferAttribute(Float32Array.from({ length: count }, random), 1),
    );
    STAGES.forEach(({ stage }, i) => {
      built.setAttribute(
        `s${i}`,
        new THREE.BufferAttribute(sample(glyphFor(stage), count, random), 4),
      );
    });
    return built;
  }, [count]);

  const materials = useMemo(
    () =>
      [PASSES.core, PASSES.halo].map(
        (pass) =>
          new THREE.ShaderMaterial({
            vertexShader,
            fragmentShader,
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            uniforms: {
              uProgress: { value: 0 },
              uTime: { value: 0 },
              uScale: { value: 30 },
              uSpeed: { value: 0 },
              uSize: { value: pass.size },
              uGain: { value: pass.gain },
              uNodes: { value: NODES },
              uCool: { value: new THREE.Color(COOL) },
              uBrand: { value: new THREE.Color(BRAND) },
            },
          }),
      ),
    [],
  );

  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(
    () => () => materials.forEach((material) => material.dispose()),
    [materials],
  );

  const group = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    group.current?.children.forEach((child) => {
      const { uniforms } = (child as THREE.Points).material as THREE.ShaderMaterial;
      uniforms.uProgress.value = THREE.MathUtils.clamp(live.progress, 0, LAST);
      uniforms.uSpeed.value = live.speed;
      uniforms.uTime.value = clock.elapsedTime;
      // Point size follows the drawing buffer, so it looks the same everywhere.
      uniforms.uScale.value = height * dpr * grain;
    });
  });

  return (
    <group ref={group}>
      {materials.map((material, pass) => (
        <points
          key={pass}
          geometry={geometry}
          material={material}
          visible={pass === 0 || halo}
          frustumCulled={false}
        />
      ))}
    </group>
  );
}
