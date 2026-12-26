/*
 * The site's sound design: effects, not a soundtrack, synthesised so there is
 * nothing to download. Off until the visitor turns it on; the choice is
 * remembered in this browser only.
 *
 * Each home section sounds like its subject (cards dealt for the plan, typing
 * for the build, a heartbeat for monitoring), all through one shared room.
 * They share one tempo and one opening breath, so they read as a set.
 * Kept deliberately quiet and rare: nothing on hover, nothing continuous.
 */
const KEY = "sound";
/** The shared beat, in seconds: every pattern is laid out on it. */
const STEP = 0.09;
/** One beat of the pulse under each section, four steps long. */
const BEAT = STEP * 4;

const listeners = new Set<() => void>();

interface Engine {
  context: AudioContext;
  dry: GainNode;
  room: AudioNode;
  grain: AudioBuffer;
}
let engine: Engine | undefined;

export function soundOn() {
  try {
    return localStorage.getItem(KEY) === "on";
  } catch {
    return false;
  }
}

export function subscribeSound(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function setSound(on: boolean) {
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // Storage blocked: the sound simply stays off.
  }
  listeners.forEach((listener) => listener());
  if (on) play("open");
  else void engine?.context.suspend();
}

function noise(context: AudioContext, seconds: number, decay: number) {
  const length = Math.floor(context.sampleRate * seconds);
  const buffer = context.createBuffer(2, length, context.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** decay;
    }
  }
  return buffer;
}

function build(): Engine {
  const context = new AudioContext();
  // Tells the "click to enable sound" label when the browser lets audio start.
  context.onstatechange = () => listeners.forEach((listener) => listener());
  // Everything leaves through one gentle low-pass and level, which takes the
  // edge off the noise bursts.
  const master = context.createGain();
  master.gain.value = 0.62;
  const soften = context.createBiquadFilter();
  soften.type = "lowpass";
  soften.frequency.value = 4200;
  const limit = context.createDynamicsCompressor();
  master.connect(soften).connect(limit).connect(context.destination);

  const dry = context.createGain();
  dry.connect(master);
  // A short synthetic room, which is most of what stops a tone sounding cheap.
  const room = context.createConvolver();
  room.buffer = noise(context, 2.2, 4);
  const wet = context.createGain();
  wet.gain.value = 0.3;
  const distance = context.createDelay();
  distance.delayTime.value = 0.024;
  const damp = context.createBiquadFilter();
  damp.type = "lowpass";
  damp.frequency.value = 3000;
  room.connect(distance).connect(damp).connect(wet).connect(master);

  return { context, dry, room, grain: noise(context, 1, 0) };
}

function ready() {
  if (!soundOn()) return undefined;
  engine ??= build();
  // Browsers hold audio until a gesture; anything before one stays silent.
  if (engine.context.state === "suspended") void engine.context.resume();
  return engine;
}

/** Call from a click or key press: the only time a browser lets audio start. */
export function unlock() {
  ready();
}

export function locked() {
  return soundOn() && !audible();
}

/** False until the browser has let audio start. */
export function audible() {
  return engine?.context.state === "running";
}

interface Shape {
  length: number;
  volume: number;
  pan?: number;
  delay?: number;
  /** How much of it reaches the room. */
  send?: number;
  /** Seconds to full volume: short is a hit, long is a swell. */
  attack?: number;
}

/* Fades a source in and out, places it, and sends it to speakers and room. */
function shape(
  { context, dry, room }: Engine,
  input: AudioNode,
  { length, volume, pan = 0, delay = 0, send = 0.4, attack = 0.014 }: Shape,
) {
  const start = context.currentTime + delay;
  const gain = context.createGain();
  const place = context.createStereoPanner();
  const toRoom = context.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
  place.pan.value = Math.max(-1, Math.min(1, pan));
  toRoom.gain.value = send;
  input.connect(gain).connect(place);
  place.connect(dry);
  place.connect(toRoom).connect(room);
  return start;
}

/** Filtered noise: ticks, taps, paper, air. The filter can sweep. */
function rustle(
  live: Engine,
  {
    from,
    to = from,
    q = 1,
    kind = "bandpass",
    ...envelope
  }: Shape & { from: number; to?: number; q?: number; kind?: BiquadFilterType },
) {
  const source = live.context.createBufferSource();
  const filter = live.context.createBiquadFilter();
  source.buffer = live.grain;
  filter.type = kind;
  filter.Q.value = q;
  source.connect(filter);
  const start = shape(live, filter, envelope);
  filter.frequency.setValueAtTime(from, start);
  filter.frequency.exponentialRampToValueAtTime(to, start + envelope.length);
  source.start(start, Math.random() * 0.5);
  source.stop(start + envelope.length + 0.05);
}

/** A falling low tone, heard as a thud and not as a note. */
function thud(live: Engine, { from, ...envelope }: Shape & { from: number }) {
  const oscillator = live.context.createOscillator();
  // Weight is felt, not heard: thuds sit well under the textures.
  const start = shape(live, oscillator, { ...envelope, volume: envelope.volume * 0.5 });
  oscillator.frequency.setValueAtTime(from, start);
  oscillator.frequency.exponentialRampToValueAtTime(from * 0.4, start + envelope.length);
  oscillator.start(start);
  oscillator.stop(start + envelope.length + 0.05);
}

/* One effect per life cycle stage, in the order of the home sections. */
const STAGE_SOUNDS: ((live: Engine, pan: number) => void)[] = [
  // Idea: a spark, a scatter of tiny bright crackles.
  (live, pan) => {
    for (let i = 0; i < 4; i++) {
      rustle(live, { from: 5000 + Math.random() * 5000, q: 4, length: 0.04, volume: 0.2, delay: (i * STEP) / 3, pan: pan + Math.random() - 0.5, send: 0.9 });
    }
  },
  // Plan: three cards dealt on to a table.
  (live, pan) => {
    [0, STEP, STEP * 2].forEach((delay, i) => {
      rustle(live, { from: 2600, to: 900, length: 0.07, volume: 0.2, delay, pan: pan - 0.3 + i * 0.3 });
      thud(live, { from: 150, length: 0.07, volume: 0.08, delay });
    });
  },
  // Design: a camera shutter, open then shut.
  (live, pan) => {
    rustle(live, { from: 3400, q: 2, length: 0.04, volume: 0.28, pan });
    rustle(live, { from: 1800, q: 2, length: 0.07, volume: 0.22, delay: STEP, pan });
    thud(live, { from: 220, length: 0.05, volume: 0.07, delay: STEP, pan });
  },
  // Build: typing, three keys on the beat.
  (live, pan) => {
    for (let key = 0; key < 3; key++) {
      const delay = key * STEP;
      rustle(live, { from: 1700 + Math.random() * 1600, q: 3, length: 0.035, volume: 0.2, delay, pan: pan + (Math.random() - 0.5) * 0.4, send: 0.2 });
      thud(live, { from: 260, length: 0.03, volume: 0.035, delay });
    }
  },
  // Test: a ratchet running through its checks, then a solid stop.
  (live, pan) => {
    for (let i = 0; i < 3; i++) {
      rustle(live, { from: 4200, q: 8, length: 0.02, volume: 0.26, delay: (i * STEP) / 2, pan, send: 0.2 });
    }
    rustle(live, { from: 1100, q: 4, length: 0.09, volume: 0.2, delay: STEP * 2, pan });
  },
  // Deploy: a lift-off, air rising away over a low push.
  (live, pan) => {
    rustle(live, { from: 250, to: 6000, q: 1.4, length: 0.8, volume: 0.17, attack: 0.3, pan, send: 0.8 });
    thud(live, { from: 120, length: 0.35, volume: 0.1 });
  },
  // Monitor: a heartbeat.
  (live, pan) => {
    thud(live, { from: 110, length: 0.16, volume: 0.22, pan });
    thud(live, { from: 90, length: 0.2, volume: 0.16, delay: STEP * 2, pan });
  },
  // Iterate: a paper plane sent off, swooping from one side to the other.
  (live) => {
    [-0.7, 0, 0.7].forEach((pan, i) =>
      rustle(live, { from: 700 + i * 700, to: 1800 + i * 900, q: 1.8, length: 0.3, volume: 0.13, attack: 0.08, delay: i * STEP, pan, send: 0.7 }),
    );
  },
];

let playing: GainNode[] = [];

/* A soft three-beat pulse, a muted kick with a brush between, fading as it goes. */
function beat(live: Engine, pan: number) {
  [1, 0.7, 0.45].forEach((level, i) => {
    thud(live, { from: 165, length: 0.16, volume: 0.13 * level, delay: i * BEAT, send: 0.15 });
    rustle(live, { from: 6000, kind: "highpass", length: 0.035, volume: 0.025 * level, delay: (i + 0.5) * BEAT, pan, send: 0.2 });
  });
}

/* Each pattern has its own faders, so the next one can take over cleanly
 * instead of piling on top of it. */
function playStage(live: Engine, step: number, pan: number) {
  const { context } = live;
  const now = context.currentTime;
  playing.forEach((fader) => fader.gain.setTargetAtTime(0, now, 0.03));
  const dry = context.createGain();
  const room = context.createGain();
  dry.connect(live.dry);
  room.connect(live.room);
  playing = [dry, room];
  const bus = { ...live, dry, room };
  // The breath under the heading as its words rise.
  rustle(bus, { from: 600, to: 2200, q: 0.8, length: STEP * 5, volume: 0.04, attack: STEP * 1.5, pan });
  const stage = Math.max(0, Math.min(STAGE_SOUNDS.length - 1, step));
  STAGE_SOUNDS[stage](bus, pan);
  beat(bus, pan);
}

export type Voice = "click" | "stage" | "travel" | "page" | "open";

export function play(voice: Voice, { pan = 0, step = 0 }: { pan?: number; step?: number } = {}) {
  const live = ready();
  if (!live) return;

  if (voice === "click") {
    // A soft tap.
    rustle(live, { from: 1900, q: 1.5, length: 0.045, volume: 0.09, pan, send: 0.1 });
    thud(live, { from: 150, length: 0.07, volume: 0.07, pan });
  } else if (voice === "travel") {
    // The particles lifting off towards the next shape.
    rustle(live, { from: 450, to: 1500, q: 1.1, length: 0.7, volume: 0.035, attack: 0.3, pan, send: 0.7 });
  } else if (voice === "stage") {
    playStage(live, step, pan);
  } else if (voice === "page") {
    // A page turned.
    rustle(live, { from: 700, to: 2600, q: 0.8, length: 0.4, volume: 0.07, attack: 0.14 });
  } else {
    // Power on: a swell, then the switch catching.
    rustle(live, { from: 200, to: 2600, q: 1.2, length: 0.5, volume: 0.14, attack: 0.3, send: 0.8 });
    rustle(live, { from: 2400, q: 2, length: 0.04, volume: 0.2, delay: 0.42 });
    thud(live, { from: 160, length: 0.12, volume: 0.12, delay: 0.42 });
  }
}
