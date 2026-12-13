// First Light at Ambermere — entry point. Wires the canvas, the clock,
// input, sound and the frame loop together; the rules live in
// cast-and-reel.js, the drawing in render.js and scenery.js.

import { H, W } from './config.js';
import { advanceClock, createState, seedShadows } from './state.js';
import { updateFishing } from './cast-and-reel.js';
import { renderFrame } from './render.js';
import { attachInput } from './input.js';
import { ensureAudio, setMuted, sfx } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

const params = new URLSearchParams(location.search);
const seed = params.has('seed') ? Number(params.get('seed')) : Math.floor(Math.random() * 1e9);
const state = createState(seed);
seedShadows(state);
state.message = 'Aim with the mouse or A/D. Hold SPACE to charge your cast.';

const shot = params.get('shot');
if (shot) stageShot(state, shot);

const input = attachInput(canvas, state, {
  ensureAudio,
  toggleMute() {
    state.muted = !state.muted;
    setMuted(state.muted);
  },
});

// A small handle for play-testing: read the state, drive the same actions
// the keyboard drives. Harmless in ordinary play.
window.__ambermere = { state, version: '1.0.0' };

const statusEl = document.getElementById('status');
let lastStatus = '';
function announce() {
  const text = `${state.mode}. ${state.message} Catches ${state.catches.length}, day's worth $${state.dayWorth}.`;
  if (text !== lastStatus) { lastStatus = text; statusEl.textContent = text; }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!state.paused) {
    state.elapsed += dt;
    if (!shot) {
      input.updateAim(dt);
      advanceClock(state, dt);
      updateFishing(state, dt, input.reelHeld());
    }
    for (const name of state.events.splice(0)) {
      if (sfx[name]) sfx[name]();
    }
  }
  renderFrame(ctx, state);
  announce();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
