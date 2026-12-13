// Keyboard and mouse: aiming, the cast button (SPACE or mouse), striking
// at a bite, reeling, and the shop / bait / pause / mute / restart keys.
// Mouse coordinates are mapped back into the 1280×720 game space.

import { PANEL_X } from './config.js';
import { beginCharge, dismissCaught, hookAttempt, releaseCast } from './cast-and-reel.js';
import { buyItem, cycleBait, shopItems, startDay } from './state.js';
import { UI, inRect, shopRowRect } from './hud-panels.js';

export function attachInput(canvas, state, hooks) {
  const held = { space: false, mouse: false, left: false, right: false };
  const toGame = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / rect.width * 1280,
      y: (event.clientY - rect.top) / rect.height * 720,
    };
  };

  function pressAction() {
    hooks.ensureAudio();
    if (state.paused) return;
    if (state.mode === 'title') { startDay(state); return; }
    if (state.mode === 'dayend') { startDay(state); return; }
    if (state.mode === 'caught') { dismissCaught(state); return; }
    if (state.mode === 'idle') beginCharge(state);
    else if (state.mode === 'waiting' || state.mode === 'bite') hookAttempt(state);
  }
  function releaseAction() {
    if (state.mode === 'charging') releaseCast(state);
  }

  canvas.addEventListener('pointermove', (event) => {
    const p = toGame(event);
    if ((state.mode === 'idle' || state.mode === 'charging') && p.x < PANEL_X) {
      state.aimX = Math.max(344, Math.min(966, p.x));
    }
  });

  canvas.addEventListener('pointerdown', (event) => {
    hooks.ensureAudio();
    const p = toGame(event);
    // Buttons first, so a click on the shop never casts a line.
    if (state.mode === 'title' && inRect(p.x, p.y, UI.startButton)) { startDay(state); return; }
    if (state.mode === 'dayend' && inRect(p.x, p.y, UI.againButton)) { startDay(state); return; }
    if (state.mode === 'shop') {
      if (inRect(p.x, p.y, UI.closeShop)) { state.mode = state.shopReturn; return; }
      const items = shopItems(state);
      for (let i = 0; i < items.length; i++) {
        if (inRect(p.x, p.y, shopRowRect(i))) { buyItem(state, i); return; }
      }
      return;
    }
    if (inRect(p.x, p.y, UI.shopButton) && state.mode === 'idle') {
      state.shopReturn = 'idle'; state.mode = 'shop'; return;
    }
    if (inRect(p.x, p.y, UI.baitButton) && state.mode === 'idle') { cycleBait(state); return; }
    if (p.x >= PANEL_X) return;
    held.mouse = true;
    pressAction();
  });
  window.addEventListener('pointerup', () => {
    if (held.mouse) { held.mouse = false; releaseAction(); }
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if ([' ', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(key)) event.preventDefault();
    hooks.ensureAudio();
    if (key === 'm') { hooks.toggleMute(); return; }
    if (key === 'p' || key === 'escape') {
      if (state.mode === 'shop') { state.mode = state.shopReturn; return; }
      if (state.mode !== 'title') state.paused = !state.paused;
      return;
    }
    if (state.paused) return;
    if (key === 'a' || key === 'arrowleft') held.left = true;
    if (key === 'd' || key === 'arrowright') held.right = true;
    if (key === 'r' && state.mode !== 'title') { startDay(state); return; }
    if (key === 'enter' && (state.mode === 'title' || state.mode === 'dayend')) { startDay(state); return; }
    if (key === 'b') {
      if (state.mode === 'idle') { state.shopReturn = 'idle'; state.mode = 'shop'; }
      else if (state.mode === 'shop') state.mode = state.shopReturn;
      return;
    }
    if (key === 'c' && state.mode === 'idle') { cycleBait(state); return; }
    if (state.mode === 'shop' && /^[1-9]$/.test(key)) { buyItem(state, Number(key) - 1); return; }
    if (key === ' ' && !event.repeat) { held.space = true; pressAction(); }
  });
  window.addEventListener('keyup', (event) => {
    const key = event.key.toLowerCase();
    if (key === 'a' || key === 'arrowleft') held.left = false;
    if (key === 'd' || key === 'arrowright') held.right = false;
    if (key === ' ') { held.space = false; releaseAction(); }
  });

  return {
    reelHeld: () => held.space || held.mouse,
    updateAim(dt) {
      if (state.mode !== 'idle' && state.mode !== 'charging') return;
      const speed = 430 * dt;
      if (held.left) state.aimX = Math.max(344, state.aimX - speed);
      if (held.right) state.aimX = Math.min(966, state.aimX + speed);
    },
  };
}
