// Table sounds, made on the spot so there is nothing to download. Each voice schedules itself on `out` from time `t`.

const noises = new WeakMap(); // one second of noise per context
function noise(ctx) {
  if (!noises.has(ctx)) {
    const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noises.set(ctx, buffer);
  }
  return noises.get(ctx);
}
function fade(ctx, out, t, peak, length, attack = 0.002) {
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(peak, t + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  gain.connect(out);
  return gain;
}
function hiss(ctx, out, t, { type = 'bandpass', from, to = from, q = 1, peak, length, attack }) {
  const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
  source.buffer = noise(ctx);
  filter.type = type;
  filter.Q.value = q;
  filter.frequency.setValueAtTime(from, t);
  filter.frequency.exponentialRampToValueAtTime(to, t + length);
  source.connect(filter).connect(fade(ctx, out, t, peak, length, attack));
  source.start(t, Math.random() * 0.3, length + 0.05);
}
function tone(ctx, out, t, { from, to = from, type = 'sine', peak, length, attack }) {
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + length);
  osc.connect(fade(ctx, out, t, peak, length, attack));
  osc.start(t);
  osc.stop(t + length + 0.05);
}

export const VOICES = {
  /** A card leaving the hand. */
  flick: (ctx, out, t) => hiss(ctx, out, t, { from: 900, to: 3800, q: 0.8, peak: 0.16, length: 0.16, attack: 0.04 }),
  /** The die meeting the card: a click for the edge, a knock for the wood below. `force` is 0 to 1. */
  knock(ctx, out, t, force = 1) {
    const bend = 0.94 + Math.random() * 0.12;
    hiss(ctx, out, t, { from: 3200 * bend, q: 2.5, peak: 0.5 * force, length: 0.045 });
    tone(ctx, out, t, { from: 210 * bend, to: 95, peak: 0.55 * force, length: 0.11 });
    tone(ctx, out, t, { from: 1240 * bend, to: 1100, type: 'triangle', peak: 0.12 * force, length: 0.05 });
  },
  success(ctx, out, t) {
    [523.25, 783.99].forEach((f, i) => tone(ctx, out, t + i * 0.09, { from: f, type: 'triangle', peak: 0.2, length: 0.35, attack: 0.01 }));
  },
  /** A natural 20: a rising chord with a shimmer on top. */
  crit(ctx, out, t) {
    [392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      tone(ctx, out, t + i * 0.075, { from: f, type: 'triangle', peak: 0.17, length: i === 4 ? 1.1 : 0.5, attack: 0.01 });
      tone(ctx, out, t + i * 0.075, { from: f * 2.003, peak: 0.05, length: 0.7, attack: 0.01 });
    });
    hiss(ctx, out, t + 0.3, { type: 'highpass', from: 6500, peak: 0.05, length: 0.9, attack: 0.15 });
  },
  /** A natural 1: a small, sorry slide. It should make you smile. */
  fumble: (ctx, out, t) => [[311, 277], [277, 185]].forEach(([from, to], i) => tone(ctx, out, t + i * 0.17, { from, to, type: 'triangle', peak: 0.2, length: i ? 0.45 : 0.16, attack: 0.012 })),
  /** A dragon beaten: a falling growl, a thud, then the good news. */
  slain(ctx, out, t) {
    hiss(ctx, out, t, { type: 'lowpass', from: 900, to: 90, q: 3, peak: 0.5, length: 0.7, attack: 0.05 });
    tone(ctx, out, t + 0.42, { from: 120, to: 42, peak: 0.7, length: 0.4 });
    [392, 587.33, 783.99].forEach((f, i) => tone(ctx, out, t + 0.75 + i * 0.1, { from: f, type: 'triangle', peak: 0.18, length: 0.6, attack: 0.01 }));
  },
  level(ctx, out, t) {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(ctx, out, t + i * 0.11, { from: f, type: 'triangle', peak: 0.18, length: i === 3 ? 0.9 : 0.3, attack: 0.01 }));
  },
};

const KEY = 'daily-quest-sound'; // kept on this device, apart from the saved game
let ctx = null, out = null;
export function soundOn() { try { return localStorage.getItem(KEY) !== 'off'; } catch { return true; } }
export function setSound(on) {
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* private mode: lasts until the app closes */ }
  if (!on) ctx?.suspend(); else wakeSound();
}

/** Browsers only start sound from a tap. Call this on every pointerup and keydown: it is cheap once running, and iOS stops sound after a call or a lock. */
export function wakeSound() {
  if (!soundOn()) return;
  const Context = window.AudioContext ?? window.webkitAudioContext;
  if (!Context) return;
  if (!ctx) {
    ctx = new Context();
    out = ctx.createDynamicsCompressor(); // two dice at once must not crackle
    const volume = ctx.createGain();
    volume.gain.value = 0.7;
    out.connect(volume).connect(ctx.destination);
  }
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
}

/** Play a voice by name. Silent when sound is off or has not been started by a tap yet. */
export function play(name, ...rest) {
  if (soundOn() && ctx?.state === 'running') VOICES[name](ctx, out, ctx.currentTime, ...rest);
}
