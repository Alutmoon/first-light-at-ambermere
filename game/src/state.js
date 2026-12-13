// Game state and the day's economy: clock, weather, catch log, coins,
// gear, the shop's stock list and the three daily quests.

import { BAITS, DAY_END, DAY_START, LINES, RODS, WEATHERS, phaseOf, spotAtX } from './config.js';
import { makeRng } from './random.js';
import { nowBiting } from './species.js';

export function createState(seed) {
  return {
    rng: makeRng(seed),
    mode: 'title',           // title idle charging flying waiting bite fighting caught shop dayend
    shopReturn: 'idle',
    paused: false,
    muted: false,
    time: DAY_START,
    elapsed: 0,              // seconds of play, drives animation
    weather: WEATHERS[0],
    nextWeatherAt: DAY_START + 150,
    aimX: 700,
    power: 0,
    powerDir: 1,
    cast: null,              // {t, dur, fromX, fromY, toX, toY}
    bobber: null,            // {x, y, dip}
    wait: null,              // {fish, biteAt, nibbles:[times], nibbled, spot}
    biteEndsAt: 0,
    fight: null,             // see cast-and-reel.js startFight
    caughtFish: null,
    caughtUntil: 0,
    coins: 30,
    dayWorth: 0,
    catches: [],             // {speciesId, name, kg, value, spot, clock, colour}
    baitId: 'worm',
    baitStock: { worm: Infinity, corn: 0, spinner: 0, glow: 0 },
    rodTier: 0,
    lineTier: 0,
    banner: null,            // {text, sub, until}
    message: '',
    ripples: [],             // {x, y, r, alpha}
    droplets: [],            // {x, y, vx, vy, life}
    shadows: [],             // ambient fish silhouettes under the surface
    quests: [
      { id: 'variety', text: 'Catch 3 different species', reward: 25, done: false },
      { id: 'lunker', text: 'Land a fish over 2.5 kg', reward: 30, done: false },
      { id: 'worth', text: 'Day\'s worth reaches $150', reward: 40, done: false },
    ],
    events: [],              // sound / effect names for main.js to play
    best: loadBest(),
  };
}

function loadBest() {
  try {
    const raw = localStorage.getItem('ambermere-best');
    if (raw) return JSON.parse(raw);
  } catch { /* storage may be unavailable; the day still plays */ }
  return { worth: 0, catches: 0, biggest: 0 };
}

export function saveBest(state) {
  const biggest = state.catches.reduce((m, c) => Math.max(m, c.kg), 0);
  state.best = {
    worth: Math.max(state.best.worth, state.dayWorth),
    catches: Math.max(state.best.catches, state.catches.length),
    biggest: Math.max(state.best.biggest, biggest),
  };
  try { localStorage.setItem('ambermere-best', JSON.stringify(state.best)); } catch { /* ignore */ }
}

export function startDay(state) {
  const keepBest = state.best;
  const fresh = createState(state.rng.int(1, 1e9));
  Object.assign(state, fresh);
  state.best = keepBest;
  state.mode = 'idle';
  state.message = 'Aim with the mouse or A/D. Hold SPACE to charge your cast.';
  seedShadows(state);
}

export function seedShadows(state) {
  state.shadows = [];
  for (let i = 0; i < 7; i++) {
    state.shadows.push({
      x: state.rng.range(360, 950),
      y: state.rng.range(400, 640),
      dir: state.rng.chance(0.5) ? 1 : -1,
      speed: state.rng.range(9, 26),
      len: state.rng.range(34, 74),
      wobble: state.rng.range(0, 6.28),
    });
  }
}

export function currentSpot(state) {
  if (state.fight) return state.fight.spot;
  const x = state.bobber ? state.bobber.x : state.aimX;
  return spotAtX(x);
}

export function bitingHint(state) {
  const spot = currentSpot(state);
  const index = ['reeds', 'lilies', 'logs', 'deep'].indexOf(spot.id);
  return nowBiting(index, phaseOf(state.time), state.baitId, state.weather.id);
}

export function recordCatch(state, fish, spotName) {
  const entry = {
    speciesId: fish.species.id,
    name: fish.species.name,
    kg: fish.kg,
    value: fish.value,
    spot: spotName,
    clock: state.time,
    colour: fish.species.body,
  };
  state.catches.push(entry);
  state.dayWorth += fish.value;
  state.coins += fish.value;
  checkQuests(state);
  return entry;
}

function checkQuests(state) {
  const speciesSeen = new Set(state.catches.map((c) => c.speciesId)).size;
  const biggest = state.catches.reduce((m, c) => Math.max(m, c.kg), 0);
  const progress = { variety: speciesSeen >= 3, lunker: biggest > 2.5, worth: state.dayWorth >= 150 };
  for (const q of state.quests) {
    if (!q.done && progress[q.id]) {
      q.done = true;
      state.coins += q.reward;
      state.banner = { text: `Quest done: +$${q.reward}`, sub: q.text, until: state.elapsed + 2.6 };
      state.events.push('quest');
    }
  }
}

// The shop board, rebuilt each time it opens so prices and ownership are
// always current. Rows are bought by number key or by clicking them.
export function shopItems(state) {
  const items = [];
  for (const bait of BAITS.slice(1)) {
    items.push({
      kind: 'bait', id: bait.id, name: `${bait.name} ×${bait.pack}`,
      price: bait.price, blurb: bait.blurb, colour: bait.colour,
      owned: state.baitStock[bait.id] > 0 ? `have ${state.baitStock[bait.id]}` : '',
    });
  }
  if (state.rodTier < RODS.length - 1) {
    const rod = RODS[state.rodTier + 1];
    items.push({ kind: 'rod', id: 'rod', name: rod.name, price: rod.price,
      blurb: rod.blurb, colour: '#c98a4b', owned: '' });
  }
  if (state.lineTier < LINES.length - 1) {
    const line = LINES[state.lineTier + 1];
    items.push({ kind: 'line', id: 'line', name: line.name, price: line.price,
      blurb: line.blurb, colour: '#d8d8e8', owned: '' });
  }
  return items;
}

export function buyItem(state, index) {
  const item = shopItems(state)[index];
  if (!item) return false;
  if (state.coins < item.price) {
    state.message = `Not enough coins for ${item.name} ($${item.price}).`;
    state.events.push('denied');
    return false;
  }
  state.coins -= item.price;
  if (item.kind === 'bait') {
    const bait = BAITS.find((b) => b.id === item.id);
    state.baitStock[item.id] += bait.pack;
    state.baitId = item.id;
    state.message = `Bought ${item.name} — now on your hook.`;
  } else if (item.kind === 'rod') {
    state.rodTier += 1;
    state.message = `${item.name} in hand. Feel that balance.`;
  } else {
    state.lineTier += 1;
    state.message = `${item.name} spooled on.`;
  }
  state.events.push('coin');
  return true;
}

export function cycleBait(state) {
  const usable = BAITS.filter((b) => state.baitStock[b.id] > 0);
  const i = usable.findIndex((b) => b.id === state.baitId);
  const next = usable[(i + 1) % usable.length];
  state.baitId = next.id;
  state.message = `Bait: ${next.name}${next.id === 'worm' ? '' : ` (${state.baitStock[next.id]} left)`}. ${next.blurb}`;
}

export function advanceClock(state, dt) {
  if (state.mode === 'title' || state.mode === 'dayend') return;
  state.time += dt * 1.9;
  if (state.time >= state.nextWeatherAt && state.time < DAY_END) {
    state.nextWeatherAt = state.time + state.rng.range(120, 210);
    state.weather = state.rng.pick(WEATHERS);
    state.message = `Weather turns: ${state.weather.name.toLowerCase()} over Ambermere.`;
  }
  if (state.time >= DAY_END && state.mode !== 'fighting' && state.mode !== 'caught') {
    state.time = DAY_END;
    state.mode = 'dayend';
    saveBest(state);
    state.events.push('dayEnd');
  }
}
