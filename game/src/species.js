// The nine fish of Ambermere. Each has its own silhouette and markings
// (drawn in fish-art.js), its favourite spots, times and baits, a weight
// range, a price per kilo and a fighting temperament.
//
// spots: fondness for [Reed Shallows, Lily Cove, Sunken Logs, Deep Channel]
// times: fondness for [Dawn, Morning, Midday, Afternoon, Dusk]
// baits: fondness multiplier per bait id
// fight: 'steady' | 'runner' | 'jumper' | 'diver'

export const SPECIES = [
  { id: 'perch', name: 'Sunscale Perch', shape: 'perch',
    body: '#f2a541', belly: '#ffe3ae', fin: '#d96f2e', mark: '#8a4b16',
    spots: [3.2, 1.6, 0.8, 0.3], times: [3, 2, 1.2, 1.4, 2],
    baits: { worm: 1.4, corn: 1.8, spinner: 1.0, glow: 0.5 },
    kg: [0.2, 1.1], pricePerKg: 14, strength: 0.35, fight: 'steady',
    note: 'Striped, spiny, first to breakfast.' },
  { id: 'minnow', name: 'Reed Minnow', shape: 'minnow',
    body: '#b8d8e8', belly: '#f4fbff', fin: '#7fb2c9', mark: '#4d7d99',
    spots: [3.6, 1.4, 0.4, 0.1], times: [2.4, 2.2, 2, 1.6, 1],
    baits: { worm: 1.6, corn: 1.2, spinner: 0.4, glow: 0.4 },
    kg: [0.05, 0.3], pricePerKg: 30, strength: 0.15, fight: 'steady',
    note: 'Tiny, silver, gone in a blink.' },
  { id: 'carp', name: 'Mossback Carp', shape: 'carp',
    body: '#8fae4c', belly: '#e8edb8', fin: '#5f7d33', mark: '#42591f',
    spots: [1.2, 3.4, 1.0, 0.5], times: [1.2, 1.8, 3.2, 2.2, 1.2],
    baits: { worm: 1.0, corn: 2.4, spinner: 0.3, glow: 0.6 },
    kg: [0.8, 4.2], pricePerKg: 11, strength: 0.65, fight: 'runner',
    note: 'Slow, heavy, runs for the pads.' },
  { id: 'bass', name: 'Bramble Bass', shape: 'bass',
    body: '#4e8f6a', belly: '#d9efc8', fin: '#2f5f45', mark: '#1d4030',
    spots: [0.7, 1.4, 3.4, 1.0], times: [2.2, 1.8, 1.0, 1.8, 2.6],
    baits: { worm: 0.8, corn: 0.4, spinner: 2.4, glow: 0.8 },
    kg: [0.6, 3.4], pricePerKg: 18, strength: 0.8, fight: 'jumper',
    note: 'Big mouth, bigger temper. Jumps.' },
  { id: 'trout', name: 'Ember Trout', shape: 'trout',
    body: '#e8764d', belly: '#ffd9b0', fin: '#b84a2a', mark: '#7a2d16',
    spots: [0.5, 0.8, 1.6, 3.0], times: [3.2, 1.6, 0.7, 1.2, 3.0],
    baits: { worm: 1.0, corn: 0.5, spinner: 2.0, glow: 1.0 },
    kg: [0.5, 2.8], pricePerKg: 24, strength: 0.85, fight: 'jumper',
    note: 'Copper flank, dawn and dusk only.' },
  { id: 'pike', name: 'Dusk Pike', shape: 'pike',
    body: '#5d7a4a', belly: '#e6e8c0', fin: '#3d542e', mark: '#d8e6a0',
    spots: [0.3, 0.9, 2.6, 2.2], times: [1.4, 1.0, 0.6, 1.6, 3.4],
    baits: { worm: 0.5, corn: 0.2, spinner: 2.6, glow: 1.2 },
    kg: [1.2, 5.5], pricePerKg: 16, strength: 1.05, fight: 'runner',
    note: 'A green torpedo with teeth.' },
  { id: 'catfish', name: 'Pearl Catfish', shape: 'catfish',
    body: '#7a7fa8', belly: '#e8e4f4', fin: '#565b85', mark: '#3c4066',
    spots: [0.4, 1.2, 1.4, 3.2], times: [1.6, 0.8, 0.5, 1.0, 3.2],
    baits: { worm: 1.4, corn: 0.8, spinner: 0.4, glow: 2.2 },
    kg: [1.5, 6.5], pricePerKg: 13, strength: 1.1, fight: 'diver',
    note: 'Whiskered, pearl-grey, sulks deep.' },
  { id: 'eel', name: 'Glass Eel', shape: 'eel',
    body: '#a8e0d8', belly: '#eafffb', fin: '#6fb8ad', mark: '#3f8a7d',
    spots: [0.6, 1.6, 1.8, 2.4], times: [2.0, 0.9, 0.5, 1.0, 2.8],
    baits: { worm: 1.2, corn: 0.4, spinner: 0.3, glow: 2.6 },
    kg: [0.3, 1.6], pricePerKg: 42, strength: 0.55, fight: 'diver',
    note: 'Translucent ribbon. Loves drizzle.' },
  { id: 'moonfin', name: 'Moonfin', shape: 'moonfin',
    body: '#c9d4ff', belly: '#ffffff', fin: '#8d9fe8', mark: '#5a6fc0',
    spots: [0.05, 0.2, 0.5, 3.6], times: [0.8, 0.15, 0.05, 0.4, 4.2],
    baits: { worm: 0.3, corn: 0.2, spinner: 0.8, glow: 3.0 },
    kg: [0.9, 3.2], pricePerKg: 65, strength: 1.0, fight: 'jumper',
    note: 'The lake\'s legend. Deep water, last light.' },
];

const PHASE_INDEX = { Dawn: 0, Morning: 1, Midday: 2, Afternoon: 3, Dusk: 4 };

export function speciesById(id) {
  return SPECIES.find((s) => s.id === id) || SPECIES[0];
}

// How likely each species is to take the bait here, now, on this bait.
// Weather stirs the eel and catfish up in drizzle.
export function biteWeights(spotIndex, phase, baitId, weatherId) {
  return SPECIES.map((s) => {
    let w = s.spots[spotIndex] * s.times[PHASE_INDEX[phase]] * (s.baits[baitId] ?? 0.5);
    if (weatherId === 'drizzle' && (s.id === 'eel' || s.id === 'catfish')) w *= 2.2;
    if (weatherId === 'breeze' && (s.id === 'trout' || s.id === 'bass')) w *= 1.4;
    return w;
  });
}

export function chooseFish(rng, spotIndex, phase, baitId, weatherId) {
  const weights = biteWeights(spotIndex, phase, baitId, weatherId);
  const total = weights.reduce((a, b) => a + b, 0);
  let roll = rng.next() * total;
  let species = SPECIES[0];
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) { species = SPECIES[i]; break; }
  }
  // Weight skews small; the rare lunker is the story you tell at supper.
  const t = Math.pow(rng.next(), 1.6);
  const kg = species.kg[0] + t * (species.kg[1] - species.kg[0]);
  const value = Math.max(1, Math.round(kg * species.pricePerKg));
  return { species, kg: Math.round(kg * 100) / 100, value };
}

// The two likeliest species here and now — the "now biting" hint that
// teaches spots and times without a manual.
export function nowBiting(spotIndex, phase, baitId, weatherId) {
  const weights = biteWeights(spotIndex, phase, baitId, weatherId);
  return SPECIES
    .map((s, i) => ({ s, w: weights[i] }))
    .sort((a, b) => b.w - a.w)
    .slice(0, 2)
    .map((e) => e.s);
}
