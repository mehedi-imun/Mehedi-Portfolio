/*
 * Interface sounds, synthesised so there is nothing to download. Off until the
 * visitor turns them on; the choice is remembered in this browser only.
 */
const KEY = "sound";
const listeners = new Set<() => void>();
let context: AudioContext | undefined;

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
}

const VOICES = {
  hover: { from: 1800, to: 1500, length: 0.04, volume: 0.012 },
  click: { from: 520, to: 880, length: 0.09, volume: 0.04 },
  stage: { from: 330, to: 495, length: 0.35, volume: 0.025 },
  open: { from: 440, to: 990, length: 0.25, volume: 0.04 },
};

export function play(voice: keyof typeof VOICES) {
  if (!soundOn()) return;
  context ??= new AudioContext();
  // Browsers hold audio until a gesture; a hover before one stays silent.
  if (context.state === "suspended") void context.resume();
  const { from, to, length, volume } = VOICES[voice];
  const now = context.currentTime;
  const tone = context.createOscillator();
  const gain = context.createGain();
  tone.type = "sine";
  tone.frequency.setValueAtTime(from, now);
  tone.frequency.exponentialRampToValueAtTime(to, now + length);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + length);
  tone.connect(gain).connect(context.destination);
  tone.start(now);
  tone.stop(now + length);
}
