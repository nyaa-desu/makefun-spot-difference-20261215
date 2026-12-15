// audio.js — every sound is synthesised with WebAudio: find chimes that
// climb with your streak, a soft wrong buzz, hint shimmer, win fanfare
// and a quiet harbour-pad ambience. No audio files, no network.

let ctx = null;
let master = null;
let ambientNodes = null;
export let muted = false;

function ensureContext() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.55;
  master.connect(ctx.destination);
  return ctx;
}

// Browsers only allow sound after a gesture; main calls this on first input.
export function unlockAudio() {
  ensureContext();
}

export function setMuted(value) {
  muted = value;
  if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : 0.55, ctx.currentTime, 0.03);
  return muted;
}

function tone(freq, { type = 'sine', at = 0, dur = 0.25, gain = 0.2, slideTo = null } = {}) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// A find rings a little arpeggio; each streak step raises the key.
export function playFind(streak) {
  const base = 523.25 * Math.pow(2, Math.min(streak, 8) / 12);
  tone(base, { type: 'triangle', dur: 0.34, gain: 0.22 });
  tone(base * 1.25, { type: 'triangle', at: 0.07, dur: 0.34, gain: 0.2 });
  tone(base * 1.5, { type: 'sine', at: 0.14, dur: 0.46, gain: 0.22 });
  tone(base * 2, { type: 'sine', at: 0.21, dur: 0.5, gain: 0.14 });
}

export function playWrong() {
  tone(196, { type: 'sawtooth', dur: 0.22, gain: 0.07, slideTo: 147 });
  tone(185, { type: 'square', at: 0.02, dur: 0.18, gain: 0.045, slideTo: 139 });
}

export function playHint() {
  for (let i = 0; i < 5; i++) {
    tone(880 * Math.pow(1.122, i), { type: 'sine', at: i * 0.06, dur: 0.3, gain: 0.1 });
  }
}

export function playClick() {
  tone(660, { type: 'triangle', dur: 0.09, gain: 0.1 });
}

export function playWin() {
  const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5];
  notes.forEach((f, i) => {
    tone(f, { type: 'triangle', at: i * 0.13, dur: 0.55, gain: 0.2 });
    tone(f / 2, { type: 'sine', at: i * 0.13, dur: 0.55, gain: 0.1 });
  });
}

export function playLose() {
  [392, 349.23, 311.13, 261.63].forEach((f, i) => {
    tone(f, { type: 'triangle', at: i * 0.2, dur: 0.5, gain: 0.16 });
  });
}

export function playTick() {
  tone(1174.66, { type: 'sine', dur: 0.07, gain: 0.07 });
}

// A barely-there pad: two slow detuned triangles through a lowpass, like
// harbour air. Toggled with the sound button's long press (or key A).
export function toggleAmbient() {
  const ac = ensureContext();
  if (!ac) return false;
  if (ambientNodes) {
    const { gain, oscs } = ambientNodes;
    gain.gain.setTargetAtTime(0, ac.currentTime, 0.4);
    setTimeout(() => oscs.forEach((o) => o.stop()), 1400);
    ambientNodes = null;
    return false;
  }
  const gain = ac.createGain();
  gain.gain.value = 0;
  gain.gain.setTargetAtTime(0.05, ac.currentTime, 1.2);
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 640;
  const oscs = [130.81, 196, 261.63].map((f, i) => {
    const o = ac.createOscillator();
    o.type = 'triangle';
    o.frequency.value = f;
    o.detune.value = i * 4 - 4;
    const lfo = ac.createOscillator();
    lfo.frequency.value = 0.07 + i * 0.045;
    const lfoGain = ac.createGain();
    lfoGain.gain.value = 3.2;
    lfo.connect(lfoGain).connect(o.detune);
    o.connect(filter);
    o.start();
    lfo.start();
    return o;
  });
  filter.connect(gain).connect(master);
  ambientNodes = { gain, oscs };
  return true;
}
