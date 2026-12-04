/*
 * The Knot app's cinch sound, ported to Web Audio: a plucked string worked out in code
 * (Karplus-Strong: softened noise in a short loop that rings down), with the app's seed,
 * notes and decay. On the cinch it plays G3, and 70 ms later a second string a fifth above.
 */

let ctx: AudioContext | null = null;
const cache = new Map<string, AudioBuffer>();

function audio(): AudioContext | null {
  if (ctx) return ctx;
  const AC =
    window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

/** Call from a click, so the browser lets sound start. */
export function unlockSound() {
  const ac = audio();
  if (ac && ac.state === 'suspended') void ac.resume();
}

function buffer(ac: AudioContext, hz: number, seconds: number, decay: number, gain: number) {
  const key = `${hz}-${seconds}-${decay}-${gain}-${ac.sampleRate}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const sr = ac.sampleRate;
  const count = Math.floor(sr * seconds);
  const period = Math.max(2, Math.round(sr / hz));
  // The app's fixed seed, so a note always sounds the same
  let seed = (0x9e3779b9 ^ Math.trunc(hz * 100)) >>> 0;
  const next = () => {
    seed = (seed ^ (seed << 13)) >>> 0;
    seed = (seed ^ (seed >>> 17)) >>> 0;
    seed = (seed ^ (seed << 5)) >>> 0;
    return (seed % 20001) / 10000 - 1;
  };
  const line = new Float32Array(period);
  let last = 0;
  for (let i = 0; i < period; i++) {
    last = 0.55 * next() + 0.45 * last;
    line[i] = last;
  }
  const out = new Float32Array(count);
  let index = 0;
  for (let i = 0; i < count; i++) {
    const following = (index + 1) % period;
    const value = line[index];
    out[i] = value;
    line[index] = decay * 0.5 * (value + line[following]);
    index = following;
  }
  // A short fade at both ends, so there is never a click
  const fadeIn = Math.min(40, count);
  const fadeOut = Math.min(Math.floor(sr * 0.06), count);
  for (let i = 0; i < fadeIn; i++) out[i] *= i / fadeIn;
  for (let i = 0; i < fadeOut; i++) out[count - 1 - i] *= i / fadeOut;
  let peak = 0.0001;
  for (let i = 0; i < count; i++) peak = Math.max(peak, Math.abs(out[i]));
  const buf = ac.createBuffer(1, count, sr);
  const data = buf.getChannelData(0);
  for (let i = 0; i < count; i++) data[i] = (out[i] / peak) * gain * 0.7;
  cache.set(key, buf);
  return buf;
}

function pluck(hz: number, seconds: number, decay: number, gain: number, delay = 0) {
  const ac = audio();
  if (!ac || ac.state !== 'running') return;
  const src = ac.createBufferSource();
  src.buffer = buffer(ac, hz, seconds, decay, gain);
  src.connect(ac.destination);
  src.start(ac.currentTime + delay);
}

/** The cinch: one string, then a second a fifth above. */
export function cinchSound() {
  pluck(196.0, 1.5, 0.9972, 0.5);
  pluck(293.66, 1.3, 0.997, 0.32, 0.07);
}
