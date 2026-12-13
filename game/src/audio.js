// Synthesised sound: every noise is made with WebAudio oscillators and
// filtered noise — no audio files, nothing loaded. A soft water-and-birds
// bed runs under the day; one-shots mark casts, nibbles, bites and catches.

let ctx = null;
let master = null;
let muted = false;
let bedStarted = false;

export function ensureAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.55;
  master.connect(ctx.destination);
  startLakeBed();
}

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.55;
}
export function isMuted() { return muted; }

function noiseBuffer(seconds) {
  const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

function startLakeBed() {
  if (bedStarted || !ctx) return;
  bedStarted = true;
  // Water: looped noise through a slow-breathing lowpass.
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(3);
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = 420;
  const gain = ctx.createGain(); gain.gain.value = 0.035;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.13;
  const lfoGain = ctx.createGain(); lfoGain.gain.value = 140;
  lfo.connect(lfoGain); lfoGain.connect(filter.frequency);
  src.connect(filter); filter.connect(gain); gain.connect(master);
  src.start(); lfo.start();
  scheduleBird();
}

function scheduleBird() {
  if (!ctx) return;
  const wait = 3500 + Math.random() * 7000;
  setTimeout(() => {
    if (ctx && !muted) chirp(2400 + Math.random() * 1400);
    scheduleBird();
  }, wait);
}

function tone(freq, dur, type = 'sine', vol = 0.16, slideTo = null, delay = 0) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain); gain.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function splashNoise(dur = 0.35, vol = 0.2, freq = 900) {
  if (!ctx) return;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(dur);
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass'; filter.frequency.value = freq; filter.Q.value = 0.8;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  src.connect(filter); filter.connect(gain); gain.connect(master);
  src.start();
}

function chirp(base) {
  tone(base, 0.12, 'sine', 0.045, base * 1.35);
  tone(base * 1.15, 0.1, 'sine', 0.04, base * 0.9, 0.16);
}

export const sfx = {
  cast() { tone(700, 0.28, 'sine', 0.05, 1500); },
  splash() { splashNoise(0.4, 0.22, 800); },
  plip() { tone(620, 0.14, 'sine', 0.12, 240); },
  nibble() { tone(880, 0.08, 'triangle', 0.07, 660); },
  bite() { tone(1320, 0.16, 'square', 0.07); tone(1760, 0.2, 'square', 0.06, null, 0.1); splashNoise(0.25, 0.16, 1200); },
  hook() { tone(520, 0.18, 'triangle', 0.16, 980); },
  reelClick() { tone(1900, 0.03, 'square', 0.025); },
  surge() { tone(300, 0.3, 'sawtooth', 0.05, 180); },
  jump() { splashNoise(0.3, 0.18, 1500); tone(900, 0.2, 'sine', 0.06, 1500); },
  caught() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.32, 'triangle', 0.15, null, i * 0.11)); splashNoise(0.5, 0.14, 700); },
  snap() { tone(2200, 0.09, 'square', 0.14, 300); },
  escape() { tone(700, 0.4, 'sine', 0.1, 320); },
  coin() { tone(1568, 0.1, 'square', 0.06); tone(2093, 0.22, 'square', 0.06, null, 0.08); },
  denied() { tone(220, 0.18, 'square', 0.06, 180); },
  quest() { [784, 988, 1175].forEach((f, i) => tone(f, 0.3, 'triangle', 0.13, null, i * 0.1)); },
  dayEnd() { [392, 523, 659, 523].forEach((f, i) => tone(f, 0.5, 'triangle', 0.12, null, i * 0.22)); },
};
