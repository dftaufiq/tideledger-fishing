// spots.js — three named places on the estuary. Where you stand is the first
// decision of every cast: depth, cover and which species hold there.
export const SPOTS = [
  {
    id: 'reeds', name: 'Reed Shallows', key: '1',
    depth: 1.2, cover: 'reed beds', castMin: 6, castMax: 22,
    blurb: 'Perch hunt the reed edge when the tide pushes in.',
    waterTint: '#14555c', reedDensity: 1.0, pier: false,
  },
  {
    id: 'pier', name: 'Old Pier', key: '2',
    depth: 2.8, cover: 'pier piles', castMin: 10, castMax: 34,
    blurb: 'Pike wait under the piles. Carp cruise the shadow line.',
    waterTint: '#0d4753', reedDensity: 0.35, pier: true,
  },
  {
    id: 'channel', name: 'Deep Channel', key: '3',
    depth: 5.5, cover: 'the drop-off', castMin: 18, castMax: 48,
    blurb: 'Trout and eels run the channel on a falling tide.',
    waterTint: '#083845', reedDensity: 0.12, pier: false,
  },
];

export function spotById(id) {
  return SPOTS.find((s) => s.id === id) || SPOTS[1];
}

// How active a spot feels at this tide height (-1..1): shallows wake as the
// tide rises, the channel fishes best on the ebb.
export function spotActivity(spot, tide) {
  if (spot.id === 'reeds') return 0.45 + 0.55 * Math.max(0, tide.height);
  if (spot.id === 'channel') return 0.45 + 0.55 * Math.max(0, -tide.height) + (tide.rising ? 0 : 0.15);
  return 0.75 + 0.25 * Math.abs(tide.height); // pier piles hold fish all tide
}
