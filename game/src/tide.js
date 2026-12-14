// tide.js — the estuary clock: one dawn, a tide that rises, turns and falls,
// moving fish between spots while the day's ledger fills.
export const DAWN_START_MIN = 5 * 60 + 40; // 05:40, first light
export const DAY_LENGTH_MIN = 240; // four hours of fishing until the market bell

export function tideAt(dayMinute) {
  // A smooth sine tide: low at dawn, high mid-morning, ebbing by the bell.
  const phase = (dayMinute / DAY_LENGTH_MIN) * Math.PI * 1.35;
  const height = Math.sin(phase - 0.4); // -1 low .. +1 high
  const rising = Math.cos(phase - 0.4) > 0;
  const label = height > 0.55 ? 'high water' : height < -0.45 ? 'low water'
    : rising ? 'tide rising' : 'tide falling';
  return { height, rising, label, phase };
}

export function clockLabel(dayMinute) {
  const total = DAWN_START_MIN + Math.floor(dayMinute);
  const hh = String(Math.floor(total / 60)).padStart(2, '0');
  const mm = String(total % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function tideArrow(tide) {
  return tide.rising ? '▲ rising' : '▼ falling';
}
