// species.js — six estuary species, each drawn like itself: perch stripes,
// pike jaw, carp scales and barbels, eel ribbon, trout speckles, bream depth.
export const SPECIES = {
  perch: {
    id: 'perch', name: 'Perch', shape: 'perch',
    body: '#7d9b4a', belly: '#e8dfae', back: '#3f6128', fin: '#d97b2f',
    marking: 'stripes', kgMin: 0.3, kgMax: 1.6, pricePerKg: 14,
    spots: { reeds: 5, pier: 3, channel: 1 }, tidePref: 0.6, fight: 0.45,
    note: 'striped ambusher of the reed edge',
  },
  pike: {
    id: 'pike', name: 'Pike', shape: 'pike',
    body: '#5d7d4f', belly: '#dfe3c2', back: '#2e4d33', fin: '#8a6b35',
    marking: 'spots', kgMin: 1.8, kgMax: 6.5, pricePerKg: 11,
    spots: { reeds: 1, pier: 5, channel: 2 }, tidePref: 0.2, fight: 0.9,
    note: 'long jaw, waits under the pier piles',
  },
  carp: {
    id: 'carp', name: 'Carp', shape: 'carp',
    body: '#b08a3e', belly: '#ecd9a0', back: '#7a5a22', fin: '#8a5a2a',
    marking: 'scales', kgMin: 1.2, kgMax: 5.2, pricePerKg: 8,
    spots: { reeds: 3, pier: 4, channel: 1 }, tidePref: 0.8, fight: 0.75,
    note: 'gold scales, slow power, loves high water',
  },
  trout: {
    id: 'trout', name: 'Sea Trout', shape: 'trout',
    body: '#9db3ad', belly: '#f2e8d8', back: '#4c6b66', fin: '#c47a6a',
    marking: 'speckles', kgMin: 0.8, kgMax: 3.4, pricePerKg: 22,
    spots: { reeds: 0, pier: 2, channel: 5 }, tidePref: -0.6, fight: 0.85,
    note: 'silver runner of the falling tide',
  },
  eel: {
    id: 'eel', name: 'Eel', shape: 'eel',
    body: '#4a5d3a', belly: '#c9cf9e', back: '#2c3a24', fin: '#5d7048',
    marking: 'ribbon', kgMin: 0.4, kgMax: 1.9, pricePerKg: 18,
    spots: { reeds: 2, pier: 2, channel: 4 }, tidePref: -0.3, fight: 0.6,
    note: 'a ribbon that ties itself in knots',
  },
  bream: {
    id: 'bream', name: 'Bream', shape: 'bream',
    body: '#a8a06a', belly: '#eee6c4', back: '#6d683f', fin: '#7d744a',
    marking: 'scales', kgMin: 0.6, kgMax: 2.8, pricePerKg: 9,
    spots: { reeds: 4, pier: 3, channel: 2 }, tidePref: 0.4, fight: 0.4,
    note: 'deep-bodied, shoals over the shallows',
  },
};

export function pickSpecies(spot, tide, rng) {
  let total = 0;
  const weights = [];
  for (const sp of Object.values(SPECIES)) {
    const base = sp.spots[spot.id] || 0;
    if (!base) continue;
    const tideFit = 1 - Math.abs(tide.height - sp.tidePref) * 0.55;
    const w = base * Math.max(0.15, tideFit);
    weights.push([sp, w]);
    total += w;
  }
  let roll = rng() * total;
  for (const [sp, w] of weights) {
    roll -= w;
    if (roll <= 0) return sp;
  }
  return weights[weights.length - 1][0];
}

export function rollWeightKg(species, rng) {
  // Skewed small: most fish are modest, the ledger remembers the big ones.
  const t = Math.pow(rng(), 1.6);
  const kg = species.kgMin + (species.kgMax - species.kgMin) * t;
  return Math.round(kg * 10) / 10;
}

export function priceOf(species, kg) {
  return Math.max(2, Math.round(species.pricePerKg * kg));
}

export function activeSpeciesLabel(spot, tide) {
  const ranked = Object.values(SPECIES)
    .filter((sp) => (sp.spots[spot.id] || 0) > 0)
    .sort((a, b) => (b.spots[spot.id] * (1 - Math.abs(tide.height - b.tidePref) * 0.5))
      - (a.spots[spot.id] * (1 - Math.abs(tide.height - a.tidePref) * 0.5)));
  return ranked.slice(0, 2).map((sp) => sp.name.toLowerCase()).join(' + ') + ' active';
}
