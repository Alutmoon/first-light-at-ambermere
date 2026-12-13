// First Light at Ambermere — shared constants: the lake's layout, the day,
// the fishing spots, baits and gear the shop sells.

export const W = 1280;
export const H = 720;
export const WATER_Y = 302;          // where sky meets water
export const PANEL_X = 992;          // right-hand log / shop board starts here
export const DOCK_END = 272;         // end of the wooden dock
export const DAY_START = 360;        // 06:00, in minutes
export const DAY_END = 1200;         // 20:00
export const MINUTES_PER_SECOND = 1.9; // a full day lasts about seven minutes

// Four spots along the water. Where the bobber lands decides the spot, and
// each species has its own fondness for them (see species.js).
export const SPOTS = [
  { id: 'reeds', name: 'Reed Shallows', x0: 336, x1: 512, tint: 'rgba(255,214,120,0.10)',
    blurb: 'Warm shallows. Small, eager fish at dawn.' },
  { id: 'lilies', name: 'Lily Cove', x0: 512, x1: 682, tint: 'rgba(120,255,190,0.08)',
    blurb: 'Pads and shade. Carp cruise here at midday.' },
  { id: 'logs', name: 'Sunken Logs', x0: 682, x1: 832, tint: 'rgba(255,150,90,0.08)',
    blurb: 'Snags and ambush. Bass and pike hold tight.' },
  { id: 'deep', name: 'Deep Channel', x0: 832, x1: 972, tint: 'rgba(70,90,255,0.14)',
    blurb: 'Cold and dark. Big fish, best near dusk.' },
];

export function spotAtX(x) {
  for (const s of SPOTS) if (x >= s.x0 && x < s.x1) return s;
  return x < SPOTS[0].x0 ? SPOTS[0] : SPOTS[SPOTS.length - 1];
}

// Farther casts land higher on screen (toward the far shore).
export function bobberYForX(x) {
  const t = Math.max(0, Math.min(1, (x - 340) / 630));
  return 452 - t * 104;
}

export const BAITS = [
  { id: 'worm', name: 'Garden Worm', price: 0, pack: 0, colour: '#e58aa5',
    blurb: 'Free, and everything nibbles it.' },
  { id: 'corn', name: 'Sweet Corn', price: 12, pack: 6, colour: '#ffd94d',
    blurb: 'Carp and perch cannot leave it alone.' },
  { id: 'spinner', name: 'Copper Spinner', price: 25, pack: 4, colour: '#ff9a3d',
    blurb: 'Flash that provokes bass, pike and trout.' },
  { id: 'glow', name: 'Glow Grub', price: 35, pack: 4, colour: '#9dffc8',
    blurb: 'Pale light for eel, catfish and moonfin.' },
];

export const RODS = [
  { name: 'Reed Rod', price: 0, cast: 1.0, reel: 1.0, sweet: 0.30,
    blurb: 'Your grandfather\'s. Honest, if whippy.' },
  { name: 'Willow Rod', price: 60, cast: 1.12, reel: 1.22, sweet: 0.38,
    blurb: 'Longer casts, faster reel, wider sweet zone.' },
  { name: 'Amberwood Rod', price: 150, cast: 1.25, reel: 1.45, sweet: 0.46,
    blurb: 'Laminated amberwood. Casts like a dream.' },
];

export const LINES = [
  { name: 'Hemp Line', price: 0, strength: 1.0,
    blurb: 'Snaps if you bully a big fish.' },
  { name: 'Braided Line', price: 45, strength: 1.45,
    blurb: 'Forgives a heavy hand on the reel.' },
  { name: 'Silksteel Line', price: 110, strength: 2.0,
    blurb: 'Nearly unbreakable. Nearly.' },
];

export const WEATHERS = [
  { id: 'clear', name: 'Clear', icon: '☀', bite: 1.0 },
  { id: 'breeze', name: 'Breeze', icon: '≋', bite: 1.12 },
  { id: 'drizzle', name: 'Drizzle', icon: '☂', bite: 1.25 },
];

export function phaseOf(minutes) {
  if (minutes < 510) return 'Dawn';
  if (minutes < 660) return 'Morning';
  if (minutes < 900) return 'Midday';
  if (minutes < 1080) return 'Afternoon';
  return 'Dusk';
}

export function clockText(minutes) {
  const m = Math.max(0, Math.min(1439, Math.floor(minutes)));
  const hh = String(Math.floor(m / 60)).padStart(2, '0');
  const mm = String(m % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}
