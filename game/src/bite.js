// bite.js — reading the bite: three readable patterns. Nibbles are a lie,
// the slow sink is a carp, the hard dip is the one to strike on.
export const BITE_PATTERNS = [
  { id: 'nibbles', name: 'nibble · nibble · dip', hint: 'small fish worrying the bait — wait for the dip', window: 0.85 },
  { id: 'sink', name: 'slow sink', hint: 'the bobber slides under and keeps going — strike late', window: 1.15 },
  { id: 'dip', name: 'hard dip', hint: 'gone in one pull — strike now', window: 0.6 },
];

export function planBite(rng, activity) {
  const pattern = BITE_PATTERNS[Math.floor(rng() * BITE_PATTERNS.length)];
  // Active water bites sooner; dead water makes you read the tide instead.
  const waitSec = 2.2 + rng() * 5.5 * (1.25 - activity * 0.6);
  return { pattern, waitSec, nibbleAt: waitSec * (0.35 + rng() * 0.3) };
}

// Bobber vertical offset (px) for a pattern at time t into the bite.
export function bobberOffset(patternId, t) {
  if (patternId === 'nibbles') {
    if (t < 0.5) return Math.sin(t * 26) * 3.5;
    if (t < 0.8) return 2;
    return Math.min(16, (t - 0.8) * 60); // the real dip after the teasing
  }
  if (patternId === 'sink') return Math.min(18, t * 15);
  return Math.min(20, t * 90); // hard dip: gone
}

export function strikeWindowOpen(patternId, t) {
  if (patternId === 'nibbles') return t >= 0.8;
  if (patternId === 'sink') return t >= 0.55;
  return t >= 0.08;
}
