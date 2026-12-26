/*
 * The GPU half of the pixel portrait: one point per source pixel, with every
 * position worked out in the vertex shader from a few uniforms, so a hundred
 * thousand of them cost the CPU nothing.
 */
export const TRAIL = 20;
/** Seconds until the last pixel has landed. */
export const INTRO = 3.1;

const VERTEX = `
attribute vec2 aHome;
attribute vec4 aColor;
attribute float aSeed;

uniform vec2 uCanvas;
uniform vec2 uBox;
uniform vec2 uOffset;
uniform float uTime;
uniform float uDot;
uniform vec3 uTrail[${TRAIL}];
uniform vec3 uBurst;

varying vec4 vColor;
varying float vFlight;

void main() {
  float other = fract(aSeed * 113.17);
  vec2 home = aHome + uOffset;

  // Assembly: feet first, spiralling in and settling gently.
  float delay = (1.0 - aHome.y / uBox.y) * 0.9 + aSeed * 0.55;
  float t = clamp((uTime - delay) / 1.6, 0.0, 1.0);
  float e = 1.0 - pow(1.0 - t, 4.0);
  float loose = 1.0 - e;

  vec2 centre = uCanvas * 0.5;
  float angle = aSeed * 6.2831;
  vec2 start = vec2(cos(angle), sin(angle)) * uCanvas.x * (0.18 + other * 0.34);
  vec2 rel = mix(start, home - centre, e);
  float turn = loose * (2.4 + other);
  rel = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * rel;
  vec2 position = centre + rel;
  position += vec2(
    sin(aHome.y * 0.035 + uTime * 2.6 + angle),
    cos(aHome.x * 0.035 + uTime * 2.2 + angle)
  ) * 34.0 * loose * t;

  // The pointer leaves a fading wake that pixels flow around.
  vec2 push = vec2(0.0);
  for (int i = 0; i < ${TRAIL}; i++) {
    vec2 d = position - uTrail[i].xy;
    float reach = uBox.x * 0.085;
    float f = uTrail[i].z * exp(-dot(d, d) / (reach * reach));
    vec2 away = d / (length(d) + 0.001);
    push += (away + vec2(-away.y, away.x) * (other - 0.5) * 1.6) * f * (5.0 + 16.0 * aSeed);
  }

  // Tap: a ripple that travels outwards from the finger.
  vec2 b = position - uBurst.xy;
  float local = uBurst.z - length(b) * 0.0016;
  if (local > 0.0) {
    float wave = local * exp(-local * 4.2);
    push += b / (length(b) + 0.001) * wave * (140.0 + 260.0 * other);
  }
  position += push;

  float glow = clamp(loose * 1.3 + length(push) / 190.0, 0.0, 1.0);
  vec3 ember = mix(vec3(1.0, 0.57, 0.3), vec3(1.0, 0.86, 0.72), other);
  vColor = vec4(mix(aColor.rgb, ember, glow * 0.85), aColor.a * mix(0.35, 1.0, smoothstep(0.0, 0.25, t)));
  vFlight = glow;

  vec2 clip = position / uCanvas * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  gl_PointSize = uDot * (1.0 + glow * other * 0.9);
}
`;

const FRAGMENT = `
precision mediump float;
varying vec4 vColor;
varying float vFlight;

void main() {
  // Square while at rest so the photo is seamless; round while flying.
  if (vFlight > 0.08 && distance(gl_PointCoord, vec2(0.5)) > 0.5) discard;
  float alpha = vColor.a * (1.0 - vFlight * 0.25);
  gl_FragColor = vec4(vColor.rgb * alpha, alpha);
}
`;

export function createProgram(gl: WebGLRenderingContext): WebGLProgram | null {
  const program = gl.createProgram();
  if (!program) return null;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

/** Interleaved per pixel: x, y, seed (floats) then r, g, b, a (bytes). */
export const STRIDE = 16;

export function samplePixels(
  image: HTMLImageElement,
  width: number,
  height: number,
  dpr: number,
): { buffer: ArrayBuffer; count: number; spacing: number } {
  // object-contain object-bottom, the same placement as the photo underneath.
  const scale = Math.min(width / image.naturalWidth, height / image.naturalHeight);
  const left = (width - image.naturalWidth * scale) / 2;
  const top = height - image.naturalHeight * scale;
  // Skip source pixels only when several would share one screen pixel.
  const step = Math.max(1, Math.floor(1 / (scale * dpr)));

  const copy = document.createElement("canvas");
  copy.width = image.naturalWidth;
  copy.height = image.naturalHeight;
  const reader = copy.getContext("2d", { willReadFrequently: true })!;
  reader.drawImage(image, 0, 0);
  const { data } = reader.getImageData(0, 0, copy.width, copy.height);

  const buffer = new ArrayBuffer(
    Math.ceil(copy.width / step) * Math.ceil(copy.height / step) * STRIDE,
  );
  const floats = new Float32Array(buffer);
  const bytes = new Uint8Array(buffer);
  let count = 0;

  for (let y = 0; y < copy.height; y += step) {
    for (let x = 0; x < copy.width; x += step) {
      const i = (y * copy.width + x) * 4;
      const alpha = data[i + 3];
      if (alpha < 20) continue;
      floats[count * 4] = left + x * scale;
      floats[count * 4 + 1] = top + y * scale;
      floats[count * 4 + 2] = Math.random();
      bytes.set([data[i], data[i + 1], data[i + 2], alpha], count * STRIDE + 12);
      count++;
    }
  }
  return { buffer, count, spacing: scale * step };
}
