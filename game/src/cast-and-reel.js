// The fishing itself: charging and releasing a cast, reading nibbles,
// timing the hook, and the reel fight where tension is kept in the
// sweet zone while the fish surges, dives and jumps.

import { LINES, RODS, SPOTS, bobberYForX, phaseOf, spotAtX } from './config.js';
import { chooseFish } from './species.js';
import { recordCatch } from './state.js';

export function beginCharge(state) {
  if (state.mode !== 'idle') return;
  state.mode = 'charging';
  state.power = 0;
  state.powerDir = 1;
  state.message = 'Release SPACE to cast — land the bobber on your aim marker.';
}

export function releaseCast(state) {
  if (state.mode !== 'charging') return;
  const rod = RODS[state.rodTier];
  // Power maps to distance; the aim marker is where a perfect release lands.
  // Under- or over-charging drops the bobber short or long of the marker,
  // which can push it into a different spot entirely.
  const perfect = (state.aimX - 330) / 640;         // power that hits the aim
  const error = (state.power - perfect) * 640 * rod.cast;
  const toX = Math.max(344, Math.min(966, state.aimX + error));
  state.cast = {
    t: 0, dur: 0.85, fromX: 268, fromY: 318,
    toX, toY: bobberYForX(toX), arc: 120 + state.power * 90,
  };
  state.mode = 'flying';
  state.events.push('cast');
}

function landCast(state) {
  const { toX, toY } = state.cast;
  state.cast = null;
  state.bobber = { x: toX, y: toY, dip: 0 };
  const spot = spotAtX(toX);
  const spotIndex = SPOTS.indexOf(spot);
  const fish = chooseFish(state.rng, spotIndex, phaseOf(state.time), state.baitId, state.weather.id);
  // A bait the fish loves, in its favourite spot at its favourite hour,
  // bites fast; a mismatch means a long, thoughtful wait.
  const eagerness = Math.min(2.4,
    fish.species.spots[spotIndex] * 0.35
    + fish.species.times[['Dawn', 'Morning', 'Midday', 'Afternoon', 'Dusk'].indexOf(phaseOf(state.time))] * 0.22
    + (fish.species.baits[state.baitId] ?? 0.5) * 0.45) * state.weather.bite;
  const biteAt = state.elapsed + Math.max(1.6, state.rng.range(3.2, 6.4) / eagerness);
  const nibbles = [];
  const nibbleCount = state.rng.int(1, 3);
  for (let i = 1; i <= nibbleCount; i++) {
    nibbles.push(state.elapsed + (biteAt - state.elapsed) * (i / (nibbleCount + 1)) * state.rng.range(0.8, 1.05));
  }
  state.wait = { fish, biteAt, nibbles, nibbled: 0, spot, spotIndex, landedAt: state.elapsed };
  state.mode = 'waiting';
  addRipple(state, toX, toY, 26);
  state.events.push('splash');
  state.message = `Bobber down in ${spot.name}. Watch it — nibbles first, then the real bite.`;
  if (state.baitId !== 'worm') {
    state.baitStock[state.baitId] -= 1;
    if (state.baitStock[state.baitId] <= 0) {
      state.message += ' That was the last of that bait.';
      state.baitId = 'worm';
    }
  }
}

export function hookAttempt(state) {
  if (state.mode === 'bite') {
    startFight(state);
    return;
  }
  if (state.mode === 'waiting') {
    // Striking at a nibble — or at nothing — spooks the fish.
    state.mode = 'idle';
    state.bobber = null;
    state.wait = null;
    state.banner = { text: 'Too soon!', sub: 'That was only a nibble. Wait for the bobber to plunge.', until: state.elapsed + 2.2 };
    state.message = 'Spooked it. Cast again, and read the bobber.';
    state.events.push('escape');
  }
}

function startFight(state) {
  const { fish, spot } = state.wait;
  const dist = 0.45 + (state.bobber.x - 340) / 630 * 0.55;
  state.fight = {
    fish, spot, dist, tension: 0.45, strain: 0, slack: 0,
    surgeAt: state.elapsed + state.rng.range(1.4, 2.6),
    surgingUntil: 0, jumpAt: state.elapsed + state.rng.range(1.8, 3.4),
    jumpT: -1, fishX: state.bobber.x, fishY: state.bobber.y,
    sweetTime: 0, reelClickAt: 0,
  };
  state.mode = 'fighting';
  state.wait = null;
  state.events.push('hook');
  state.banner = {
    text: `${fish.species.name} on!`,
    sub: 'Hold to reel, ease off when it surges. Keep tension in the green.',
    until: state.elapsed + 2.4,
  };
}

function landFish(state) {
  const { fish, spot } = state.fight;
  recordCatch(state, fish, spot.name);
  state.caughtFish = fish;
  state.caughtUntil = state.elapsed + 3.4;
  state.fight = null;
  state.bobber = null;
  state.mode = 'caught';
  state.events.push('caught');
  splashBurst(state, 330, 448, 26);
}

function loseFish(state, text, sub, sound) {
  state.fight = null;
  state.bobber = null;
  state.mode = 'idle';
  state.banner = { text, sub, until: state.elapsed + 2.6 };
  state.message = 'Cast again — the lake owes you one.';
  state.events.push(sound);
}

export function addRipple(state, x, y, r) {
  state.ripples.push({ x, y, r: 4, maxR: r, alpha: 0.75 });
}

export function splashBurst(state, x, y, count) {
  for (let i = 0; i < count; i++) {
    state.droplets.push({
      x, y, vx: state.rng.range(-90, 90), vy: state.rng.range(-260, -60),
      life: state.rng.range(0.4, 0.9),
    });
  }
}

// One simulation step. `reelHeld` is SPACE or the mouse button held down.
export function updateFishing(state, dt, reelHeld) {
  const now = state.elapsed;

  if (state.mode === 'charging') {
    state.power += state.powerDir * dt * 1.15;
    if (state.power >= 1) { state.power = 1; state.powerDir = -1; }
    if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
  }

  if (state.mode === 'flying' && state.cast) {
    state.cast.t += dt / state.cast.dur;
    if (state.cast.t >= 1) landCast(state);
  }

  if (state.mode === 'waiting' && state.wait) {
    const w = state.wait;
    while (w.nibbled < w.nibbles.length && now >= w.nibbles[w.nibbled]) {
      w.nibbled += 1;
      state.bobber.dip = 7;
      addRipple(state, state.bobber.x, state.bobber.y, 20);
      state.events.push('nibble');
      state.message = 'Nibble… wait for the plunge.';
    }
    if (now >= w.biteAt) {
      state.mode = 'bite';
      state.biteEndsAt = now + 1.05;
      state.bobber.dip = 20;
      addRipple(state, state.bobber.x, state.bobber.y, 44);
      splashBurst(state, state.bobber.x, state.bobber.y, 10);
      state.events.push('bite');
      state.message = 'BITE! Strike now — SPACE or click!';
    }
  }

  if (state.mode === 'bite' && now > state.biteEndsAt) {
    state.mode = 'idle';
    state.bobber = null;
    state.wait = null;
    state.banner = { text: 'It spat the hook…', sub: 'Strike the moment the bobber plunges.', until: now + 2.4 };
    state.message = 'Missed it. Cast again.';
    state.events.push('escape');
  }

  if (state.mode === 'fighting' && state.fight) updateFight(state, dt, reelHeld);
  if (state.mode === 'caught' && now > state.caughtUntil) dismissCaught(state);

  // Ambient life: ripples spread, droplets fall, shadows cruise.
  for (const r of state.ripples) { r.r += dt * 46; r.alpha = Math.max(0, 0.75 * (1 - r.r / r.maxR)); }
  state.ripples = state.ripples.filter((r) => r.r < r.maxR);
  for (const d of state.droplets) { d.x += d.vx * dt; d.y += d.vy * dt; d.vy += 640 * dt; d.life -= dt; }
  state.droplets = state.droplets.filter((d) => d.life > 0);
  for (const s of state.shadows) {
    s.x += s.dir * s.speed * dt;
    s.wobble += dt * 2.2;
    if (s.x > 970) s.dir = -1;
    if (s.x < 350) s.dir = 1;
    // A waiting bobber draws curious shadows in.
    if (state.bobber && state.mode === 'waiting') {
      const dx = state.bobber.x - s.x;
      if (Math.abs(dx) > 46 && Math.abs(dx) < 260) s.dir = Math.sign(dx);
    }
  }
  if (state.bobber) state.bobber.dip = Math.max(0, state.bobber.dip - dt * 26);
}

function updateFight(state, dt, reelHeld) {
  const f = state.fight;
  const now = state.elapsed;
  const rod = RODS[state.rodTier];
  const line = LINES[state.lineTier];
  const strength = f.fish.species.strength * (0.75 + f.fish.kg * 0.16);
  const temperament = f.fish.species.fight;

  // Surges: telegraphed by a shudder, then the fish runs. Reeling hard
  // through a surge is how lines snap; easing off is how fish are landed.
  const surging = now < f.surgingUntil;
  if (now >= f.surgeAt && !surging) {
    const surgeLen = temperament === 'runner' ? state.rng.range(0.9, 1.5)
      : temperament === 'diver' ? state.rng.range(0.7, 1.1)
      : state.rng.range(0.5, 0.9);
    f.surgingUntil = now + surgeLen;
    f.surgeAt = now + surgeLen + state.rng.range(1.5, 2.8) / (0.6 + strength * 0.5);
    state.events.push('surge');
    state.message = temperament === 'diver' ? 'It dives for the bottom — ease off!'
      : temperament === 'jumper' ? 'It runs and shakes its head — ease off!'
      : 'It surges away — ease off the reel!';
  }

  if (reelHeld) {
    f.tension += dt * (0.42 + strength * 0.34 + (surging ? 0.85 : 0)) / line.strength;
    const sweet = f.tension >= 0.34 && f.tension <= 0.34 + rod.sweet;
    const pull = (0.115 + rod.reel * 0.045) * (sweet ? 1.35 : 0.8) / (0.7 + strength * 0.55);
    f.dist -= dt * pull;
    if (sweet) f.sweetTime += dt;
    if (now >= f.reelClickAt) { f.reelClickAt = now + 0.09; state.events.push('reelClick'); }
  } else {
    f.tension -= dt * 0.8;
  }
  if (surging) f.dist += dt * 0.055 * strength;
  else if (!reelHeld) f.dist += dt * 0.008;
  f.tension = Math.max(0, Math.min(1.15, f.tension));
  f.dist = Math.max(0, Math.min(1.12, f.dist));

  // Strain: time spent in the red. Slack: time with a loose line.
  if (f.tension > 0.9) f.strain += dt; else f.strain = Math.max(0, f.strain - dt * 1.6);
  if (f.tension < 0.07) f.slack += dt; else f.slack = Math.max(0, f.slack - dt * 2);

  // Jumps: the fish leaves the water, shaking — glorious and dangerous.
  if (temperament === 'jumper' && f.jumpT < 0 && now >= f.jumpAt) {
    f.jumpT = 0;
    state.events.push('jump');
    splashBurst(state, f.fishX, f.fishY, 16);
  }
  if (f.jumpT >= 0) {
    f.jumpT += dt / 0.85;
    if (f.jumpT >= 1) {
      f.jumpT = -1;
      f.jumpAt = now + state.rng.range(2.2, 4.2);
      splashBurst(state, f.fishX, f.fishY, 18);
      state.events.push('splash');
    }
  }

  // Where the fish is on screen: far end of the line, drawn toward the dock.
  const farX = 340 + f.dist * 610;
  f.fishX = farX;
  f.fishY = bobberYForX(farX) + 26 + Math.sin(now * 3.1) * 5;
  if (f.jumpT >= 0) f.fishY -= Math.sin(f.jumpT * Math.PI) * 96;

  if (f.dist <= 0.02) { landFish(state); return; }
  if (f.strain > 0.55) {
    loseFish(state, 'The line snapped!', 'Ease off when it surges — or buy a stronger line.', 'snap');
    return;
  }
  if (f.slack > 1.7 || f.dist >= 1.12) {
    loseFish(state, 'It shook free…', 'Keep some tension on: a slack line loses fish.', 'escape');
  }
}

export function dismissCaught(state) {
  if (state.mode !== 'caught') return;
  state.mode = 'idle';
  state.caughtFish = null;
  state.message = 'Aim with the mouse or A/D. Hold SPACE to charge. B opens the shop.';
}
