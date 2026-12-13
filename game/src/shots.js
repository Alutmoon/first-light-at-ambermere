// Screenshot staging (?shot=cover|title|shop|dusk). Each shot puts the
// real game state into a moment worth judging — mid-fight with a fish on
// the line, the title, the tackle shop over a stocked log, and a rare
// dusk catch — then the ordinary renderer draws it. Nothing is faked:
// every pixel is the game's own code.

import { bobberYForX } from './config.js';
import { seedShadows, startDay } from './state.js';
import { addRipple, splashBurst } from './cast-and-reel.js';
import { speciesById } from './species.js';

function logEntry(state, speciesId, kg, value, spot, clock) {
  const s = speciesById(speciesId);
  state.catches.push({ speciesId, name: s.name, kg, value, spot, clock, colour: s.body });
}

function stockTheDay(state) {
  logEntry(state, 'perch', 0.84, 12, 'Reed Shallows', 402);
  logEntry(state, 'carp', 2.61, 29, 'Lily Cove', 688);
  logEntry(state, 'bass', 1.74, 31, 'Sunken Logs', 742);
  logEntry(state, 'trout', 1.38, 33, 'Deep Channel', 806);
  logEntry(state, 'perch', 0.57, 8, 'Reed Shallows', 884);
  state.dayWorth = state.catches.reduce((a, c) => a + c.value, 0);
  state.coins = 30 + state.dayWorth - 37; // corn and a spinner already bought
  state.baitStock.corn = 4;
  state.baitStock.spinner = 3;
  state.quests[0].done = true;
}

export function stageShot(state, shot) {
  startDay(state);
  seedShadows(state);
  state.elapsed = 42;

  if (shot === 'title') {
    state.mode = 'title';
    state.time = 392; // first light
    state.best = { worth: 186, catches: 9, biggest: 3.84 };
    // A stocked log behind the title shows the day the game promises.
    stockTheDay(state);
    return;
  }

  if (shot === 'shop') {
    stockTheDay(state);
    state.time = 742; // early afternoon
    state.mode = 'shop';
    state.shopReturn = 'idle';
    state.aimX = 756;
    return;
  }

  if (shot === 'dusk') {
    stockTheDay(state);
    logEntry(state, 'pike', 3.12, 50, 'Sunken Logs', 1044);
    state.dayWorth = state.catches.reduce((a, c) => a + c.value, 0);
    state.time = 1148; // last light
    state.aimX = 902;
    state.weather = { id: 'clear', name: 'Clear', icon: '☀', bite: 1 };
    const moonfin = speciesById('moonfin');
    const fish = { species: moonfin, kg: 2.47, value: 161 };
    state.catches.push({
      speciesId: 'moonfin', name: moonfin.name, kg: fish.kg, value: fish.value,
      spot: 'Deep Channel', clock: state.time, colour: moonfin.body,
    });
    state.dayWorth += fish.value;
    state.coins += fish.value;
    state.caughtFish = fish;
    state.caughtUntil = state.elapsed + 3.4;
    state.mode = 'caught';
    state.quests[1].done = true;
    state.quests[2].done = true;
    state.message = 'The Moonfin, at last light. The log will remember this one.';
    return;
  }

  // Cover: mid-fight at golden morning, an Ember Trout leaping on the
  // line, tension in the green, the log and day's worth on the board.
  stockTheDay(state);
  state.time = 574;
  state.aimX = 896;
  const trout = speciesById('trout');
  const fish = { species: trout, kg: 2.18, value: 52 };
  const fishX = 742;
  state.mode = 'fighting';
  state.bobber = { x: fishX, y: bobberYForX(fishX), dip: 0 };
  state.fight = {
    fish, spot: { id: 'deep', name: 'Deep Channel' },
    dist: 0.66, tension: 0.58, strain: 0, slack: 0,
    surgeAt: state.elapsed + 30, surgingUntil: 0,
    jumpAt: state.elapsed + 30, jumpT: 0.42,
    fishX, fishY: bobberYForX(fishX) - 62,
    sweetTime: 2.1, reelClickAt: 0,
  };
  state.banner = {
    text: 'Ember Trout on!',
    sub: 'Hold to reel, ease off when it surges. Keep tension in the green.',
    until: state.elapsed + 30,
  };
  state.message = 'It jumps! Keep the tension in the green…';
  addRipple(state, fishX, bobberYForX(fishX) + 24, 60);
  addRipple(state, fishX - 40, bobberYForX(fishX) + 30, 40);
  splashBurst(state, fishX, bobberYForX(fishX) + 18, 22);
  for (const d of state.droplets) { d.y -= 26; d.life = 2; }
}
