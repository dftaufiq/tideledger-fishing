// shop.js — the tackle shop on the pier: three pieces of gear, each changing
// a number you can feel on the next cast.
export const GEAR = [
  {
    id: 'rod', name: 'Long Rod 3.9 m', price: 45, key: '4',
    effect: '+7 m cast reach', detail: 'reach the channel drop-off from the pier',
  },
  {
    id: 'lure', name: 'Sinking Lure', price: 30, key: '5',
    effect: 'bait sinks to 1.9 m', detail: 'fish under the small fry, where pike wait',
  },
  {
    id: 'line', name: 'Braided Line', price: 38, key: '6',
    effect: 'wider green band', detail: 'forgive a heavy hand in the fight',
  },
];

export function createGear() {
  return { rod: false, lure: false, line: false };
}

export function buyGear(ledger, gear, gearId) {
  const item = GEAR.find((g) => g.id === gearId);
  if (!item || gear[gearId]) return { ok: false, why: 'already in the bag' };
  if (ledger.purse < item.price) return { ok: false, why: 'the purse is short — sell a fish first' };
  ledger.purse -= item.price;
  gear[gearId] = true;
  return { ok: true, why: `${item.name} — ${item.effect}` };
}
