// cast.js — the cast: a swinging power meter, a bobber arc, and gear that
// genuinely changes how far and how deep the bait fishes.
export function castPowerAt(t) {
  // Triangle wave 0..1..0 — stop it where you want the bait to land.
  const cyc = (t * 0.55) % 2;
  return cyc < 1 ? cyc : 2 - cyc;
}

export function castDistanceM(spot, power, gear) {
  const reach = spot.castMax - spot.castMin;
  const rodBonus = gear.rod ? 7 : 0;
  return Math.round(spot.castMin + reach * power + rodBonus * power);
}

export function sinkDepthM(spot, gear, distanceM) {
  // A sinking lure fishes the drop-off; a float rig stays near the top.
  const lure = gear.lure ? 1.9 : 0.55;
  const far = Math.min(1.4, distanceM / 30);
  return Math.min(spot.depth, Math.round((lure + far) * 10) / 10);
}

export function bobberArc(from, to, t) {
  // Parabolic flight with the line trailing behind the bobber.
  const x = from.x + (to.x - from.x) * t;
  const peak = Math.min(from.y, to.y) - 190;
  const y = (1 - t) * (1 - t) * from.y + 2 * (1 - t) * t * peak + t * t * to.y;
  return { x, y };
}
