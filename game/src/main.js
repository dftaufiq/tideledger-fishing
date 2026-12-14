// main.js — TIDELEDGER: one dawn on the estuary. Cast where the tide says,
// read the bite, fight on tension, and price every fish in the day ledger.
// Phases: ready (aim the cast) -> flying -> waiting -> bite -> fight ->
// landed (sell or keep) -> ready. L opens the ledger book and tackle shop.
import { tideAt, clockLabel, tideArrow, DAY_LENGTH_MIN } from './tide.js';
import { SPOTS, spotById, spotActivity } from './spots.js';
import { SPECIES, pickSpecies, rollWeightKg, activeSpeciesLabel } from './species.js';
import { castPowerAt, castDistanceM, sinkDepthM, bobberArc } from './cast.js';
import { planBite, bobberOffset, strikeWindowOpen } from './bite.js';
import { createFight, updateFight, tensionLabel } from './fight.js';
import { createLedger, addCatch, settleCatch, ledgerTotals } from './ledger.js';
import { createGear, buyGear, GEAR } from './shop.js';
import { drawScene, drawSplash, drawForegroundReeds, SURFACE_Y, seeded } from './render-water.js';
import { drawFish, drawAngler, drawLine, drawBobber } from './render-fish.js';
import {
  drawTitle, drawCatchCounter, drawSpotReadout, drawBottomBar,
  drawPowerMeter, drawTensionGauge, drawBiteBanner, drawLedgerBook,
  panel, text, AMBER,
} from './hud.js';
import { attachInput } from './input.js';

const W = 1280, H = 800;
const canvas = document.getElementById('game');
canvas.width = W; canvas.height = H;
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
const SEED = Number(params.get('seed') || 7);

function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rng = mulberry(SEED * 7919 + 13);

const state = {
  phase: 'ready', // ready|flying|waiting|bite|fight|landed|dayover
  t: 0,
  dayMinute: 52,
  spotId: 'pier',
  ledger: createLedger(),
  gear: createGear(),
  message: 'The tide is making. Choose a spot, then cast.',
  bobber: null, castInfo: null, bitePlan: null, biteT: 0, waitT: 0,
  fight: null, hooked: null, pendingEntry: null,
  flyT: 0, flyFrom: null, flyTo: null,
  ledgerOpen: false, ledgerGeom: null,
  lastKg: 0, leap: null, holding: false,
  autoplay: params.has('autoplay'),
  catches: 0,
};

function spot() { return spotById(state.spotId); }
function tide() { return tideAt(state.dayMinute); }
function totals() { return ledgerTotals(state.ledger); }
function say(msg) { state.message = msg; if (statusEl) statusEl.textContent = msg; }

function bobberHome(distanceM) {
  // Map cast metres to screen x: the pier deck ends near x=330.
  return { x: 430 + distanceM * 15.5, y: SURFACE_Y + 16 };
}

function doCast() {
  const power = castPowerAt(state.t);
  const distanceM = castDistanceM(spot(), power, state.gear);
  const depthM = sinkDepthM(spot(), state.gear, distanceM);
  state.castInfo = { power, distanceM, depthM };
  state.flyFrom = { x: 470, y: SURFACE_Y - 250 };
  state.flyTo = bobberHome(distanceM);
  state.flyT = 0;
  state.phase = 'flying';
  say(`Cast away — ${distanceM} m out, bait sinking to ${depthM} m over ${spot().cover}.`);
}

function landBobber() {
  state.bobber = { ...state.flyTo };
  const activity = spotActivity(spot(), tide());
  state.bitePlan = planBite(rng, activity);
  state.waitT = 0;
  state.phase = 'waiting';
  say(`Watch the bobber. ${activeSpeciesLabel(spot(), tide())} at ${spot().name}.`);
}

function startBite() {
  state.phase = 'bite';
  state.biteT = 0;
  const sp = pickSpecies(spot(), tide(), rng);
  state.hooked = { species: sp, kg: rollWeightKg(sp, rng) };
  say('Something is at the bait — read the pattern before you strike.');
}

function strike() {
  const plan = state.bitePlan;
  const open = strikeWindowOpen(plan.pattern.id, state.biteT);
  if (!open) {
    say('Too soon — you pulled the bait from its mouth. Cast again.');
    state.phase = 'ready'; state.bobber = null; state.hooked = null;
    return;
  }
  if (state.biteT > plan.pattern.window + 0.9) {
    say('Too late — it felt the hook and left. Cast again.');
    state.phase = 'ready'; state.bobber = null; state.hooked = null;
    return;
  }
  const { species, kg } = state.hooked;
  state.fight = createFight(species, kg, state.castInfo.distanceM, state.gear);
  state.phase = 'fight';
  say(`Hooked! A ${species.name.toLowerCase()} runs for ${spot().cover}. Keep the needle green.`);
}

function landFish() {
  const { species, kg } = state.hooked;
  const entry = addCatch(state.ledger, species, kg, spot().name,
    tide().label.replace('tide ', ''), clockLabel(state.dayMinute));
  state.pendingEntry = entry;
  state.lastKg = kg;
  state.catches += 1;
  state.leap = { species, kg, t: 0 };
  state.phase = 'landed';
  say(`Catch ${entry.n}: ${species.name}, ${kg.toFixed(1)} kg — worth ${entry.price}. S sell · K keep.`);
}

function settle(disposition) {
  if (state.phase !== 'landed' || !state.pendingEntry) return;
  settleCatch(state.ledger, state.pendingEntry, disposition);
  const tot = totals();
  say(disposition === 'sold'
    ? `Sold. Day worth ${tot.dayWorth}, purse ${tot.purse}. The tide keeps moving.`
    : `Kept for the pot. Day worth ${tot.dayWorth}. Cast again.`);
  state.pendingEntry = null;
  state.fight = null; state.hooked = null; state.bobber = null; state.leap = null;
  state.phase = state.dayMinute >= DAY_LENGTH_MIN ? 'dayover' : 'ready';
}

function actionDown() {
  if (state.ledgerOpen) return;
  state.holding = true;
  if (state.phase === 'ready') doCast();
  else if (state.phase === 'bite') strike();
  else if (state.phase === 'waiting') {
    say('Nothing yet — striking at shadows spooks the swim. Wait for the dip.');
  } else if (state.phase === 'dayover') restart();
}
function actionUp() { state.holding = false; }

function restart() {
  state.ledger = createLedger();
  state.gear = createGear();
  state.dayMinute = 52;
  state.phase = 'ready';
  state.bobber = null; state.fight = null; state.hooked = null;
  state.pendingEntry = null; state.lastKg = 0; state.catches = 0;
  say('A new dawn. The ledger is blank and the tide is making.');
}

function numberKey(key) {
  const spotPick = SPOTS.find((s) => s.key === key);
  if (spotPick && (state.phase === 'ready' || state.ledgerOpen)) {
    state.spotId = spotPick.id;
    say(`${spotPick.name} — ${spotPick.blurb}`);
    return;
  }
  const gearPick = GEAR.find((g) => g.key === key);
  if (gearPick) {
    const res = buyGear(state.ledger, state.gear, gearPick.id);
    say(res.ok ? res.why : `Cannot buy: ${res.why}.`);
  }
}

function canvasClick(x, y) {
  if (state.ledgerOpen && state.ledgerGeom) {
    const g = state.ledgerGeom;
    if (y >= g.gearY && y <= g.gearY + 128) {
      const idx = Math.floor((x - (g.x + 30)) / (g.cardW + 12));
      if (idx >= 0 && idx < GEAR.length) { numberKey(GEAR[idx].key); return true; }
    }
    state.ledgerOpen = false;
    return true;
  }
  if (state.phase === 'landed') {
    settle(x > W / 2 ? 'sold' : 'kept');
    return true;
  }
  return false;
}

attachInput(canvas, {
  onActionDown: actionDown,
  onActionUp: actionUp,
  onNumberKey: numberKey,
  onLedgerKey: () => { state.ledgerOpen = !state.ledgerOpen; },
  onSettleKey: settle,
  onSpotStep: (dir) => {
    if (state.phase !== 'ready') return;
    const i = SPOTS.findIndex((s) => s.id === state.spotId);
    const next = SPOTS[(i + dir + SPOTS.length) % SPOTS.length];
    state.spotId = next.id;
    say(`${next.name} — ${next.blurb}`);
  },
  onRestartKey: restart,
  onCanvasClick: canvasClick,
});

// ---------- simulation ----------
function update(dt) {
  state.t += dt;
  if (!SHOT) state.dayMinute += dt * 0.55; // a dawn in about seven minutes
  if (state.dayMinute >= DAY_LENGTH_MIN && state.phase === 'ready') {
    state.phase = 'dayover';
    const tot = totals();
    say(`Market bell. ${tot.count} fish, ${tot.totalKg.toFixed(1)} kg, day worth ${tot.dayWorth}. R for a new dawn.`);
  }
  if (state.autoplay) autoplayStep(dt);

  if (state.phase === 'flying') {
    state.flyT += dt / 0.85;
    if (state.flyT >= 1) landBobber();
  } else if (state.phase === 'waiting') {
    state.waitT += dt;
    if (state.waitT >= state.bitePlan.waitSec) startBite();
  } else if (state.phase === 'bite') {
    state.biteT += dt;
    if (state.biteT > state.bitePlan.pattern.window + 1.6) {
      say('It took the bait and left. Read faster next cast.');
      state.phase = 'ready'; state.bobber = null; state.hooked = null;
    }
  } else if (state.phase === 'fight' && state.fight) {
    updateFight(state.fight, dt, state.holding, state.t);
    if (state.fight.landed) landFish();
    else if (state.fight.lost) {
      say(`Lost it — ${state.fight.lost}. The ledger keeps the empty line.`);
      state.phase = 'ready'; state.fight = null; state.hooked = null; state.bobber = null;
    }
  } else if (state.phase === 'landed' && state.leap) {
    state.leap.t += dt;
  }
}

let autoT = 0;
function autoplayStep(dt) {
  autoT += dt;
  if (state.phase === 'ready' && autoT > 1.2) { autoT = 0; doCast(); }
  else if (state.phase === 'bite' && strikeWindowOpen(state.bitePlan.pattern.id, state.biteT)) strike();
  else if (state.phase === 'fight' && state.fight) {
    state.holding = state.fight.tension < (state.fight.greenLo + state.fight.greenHi) / 2;
  } else if (state.phase === 'landed' && autoT > 1.6) { autoT = 0; settle(rng() > 0.3 ? 'sold' : 'kept'); }
}

// ---------- rendering ----------
function hintLine() {
  if (SHOT === 'cover') return '1·2·3 spots · SPACE cast · read the bite · hold the green · L ledger & shop';
  if (state.ledgerOpen) return 'L close the book · 4·5·6 buy gear · click a card';
  switch (state.phase) {
    case 'ready': return '1 Reed Shallows · 2 Old Pier · 3 Deep Channel · SPACE cast · L ledger & shop';
    case 'waiting': return 'watch the bobber — nibbles lie, the dip tells the truth';
    case 'bite': return 'SPACE / CLICK to strike inside the window';
    case 'fight': return 'hold SPACE to reel · release to give line · green gains, red snaps, slack loses';
    case 'landed': return 'S sell at the market price · K keep for the pot (worth 60%)';
    case 'dayover': return 'R — a new dawn, a blank ledger';
    default: return '';
  }
}

function drawUnderwaterShadow(x, y, len, species, t) {
  drawFish(ctx, species, x, y + Math.sin(t * 1.8) * 6, len, Math.sin(t * 1.3) * 0.08,
    { silhouette: true, bend: Math.sin(t * 3.2) * 0.7 });
}

function render() {
  const t = state.t;
  drawScene(ctx, W, H, t, spot());
  const deckY = spot().pier ? SURFACE_Y - 46 : SURFACE_Y - 34;
  const fighting = state.phase === 'fight' || state.phase === 'landed' || SHOT === 'cover';
  const rod = drawAngler(ctx, 196, deckY, fighting ? 0.92 : state.phase === 'bite' ? 0.35 : 0.12, t);
  const tip = { x: rod.tipX, y: rod.tipY };

  if (SHOT === 'cover' || (state.phase === 'landed' && state.leap)) {
    // The hero moment: a big pike breaking the surface on a taut line.
    const species = state.leap ? state.leap.species : SPECIES.pike;
    const kg = state.leap ? state.leap.kg : 4.2;
    const leapT = SHOT === 'cover' ? 0.62 : Math.min(1, state.leap.t / 1.1);
    const fx = 490 + leapT * 250;
    const fy = SURFACE_Y + 52 - Math.sin(leapT * Math.PI) * 122;
    const angle = -0.68 + leapT * 0.58;
    drawSplash(ctx, 492, SURFACE_Y + 22, 1.3, t);
    const mouth = drawFish(ctx, species, fx, fy, 430 + kg * 26, angle,
      { bend: Math.sin(leapT * Math.PI * 2) * 0.9 });
    drawLine(ctx, tip, { x: mouth.mouthX, y: mouth.mouthY }, 1, t);
    drawSplash(ctx, fx - 190, SURFACE_Y + 30, 0.85, t + 2);
    // Hook glint at the jaw.
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath(); ctx.arc(mouth.mouthX, mouth.mouthY, 5, 0, Math.PI * 2); ctx.fill();
  } else if (state.phase === 'flying') {
    const pos = bobberArc(state.flyFrom, state.flyTo, Math.min(1, state.flyT));
    drawLine(ctx, tip, pos, 0.25, t);
    drawBobber(ctx, pos.x, pos.y, 0);
  } else if (state.phase === 'waiting' || state.phase === 'bite') {
    const dipped = state.phase === 'bite'
      ? bobberOffset(state.bitePlan.pattern.id, state.biteT)
      : Math.sin(t * 2.4) * 2.2;
    const bx = state.bobber.x, by = state.bobber.y + dipped;
    // The fish is down there, circling the bait.
    const shadowSpecies = state.hooked ? state.hooked.species : SPECIES.perch;
    drawUnderwaterShadow(bx - 60 + Math.sin(t * 0.9) * 46, SURFACE_Y + 150, 240, shadowSpecies, t);
    drawLine(ctx, tip, { x: bx, y: by - 24 }, state.phase === 'bite' ? 0.85 : 0.3, t);
    drawBobber(ctx, bx, by, dipped);
    if (state.phase === 'bite') {
      // Hint ring pulses around the bobber as the window opens.
      const open = strikeWindowOpen(state.bitePlan.pattern.id, state.biteT);
      ctx.strokeStyle = open ? 'rgba(247,196,106,0.95)' : 'rgba(190,230,220,0.6)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(bx, by, 44 + Math.sin(t * 7) * 5, 0, Math.PI * 2);
      ctx.stroke();
    }
  } else if (state.phase === 'fight' && state.fight) {
    const f = state.fight;
    const fx = 430 + f.distance * 15.5;
    const fy = SURFACE_Y + 150 + Math.sin(t * 2.1) * 34;
    const len = 300 + f.kg * 34;
    if (f.distance < 9) drawSplash(ctx, fx - 40, SURFACE_Y + 24, 0.9, t);
    const mouth = drawFish(ctx, f.species, fx, fy, len,
      -0.14 + Math.sin(t * 2.6) * 0.1, { bend: Math.sin(t * 5) * 1.1, flip: true });
    // Fish faces the angler (head left): mouth from the flipped draw.
    drawLine(ctx, tip, { x: fx - len * 0.42, y: fy - 30 }, Math.min(1, 0.45 + f.tension * 0.7), t);
    void mouth;
  } else if (state.phase === 'ready') {
    // Bait dangling, fish shadows cruising — the water is alive before the cast.
    drawUnderwaterShadow(760 + Math.sin(t * 0.5) * 90, SURFACE_Y + 190, 300, SPECIES.carp, t);
    drawUnderwaterShadow(1010 + Math.cos(t * 0.4) * 70, SURFACE_Y + 300, 220, SPECIES.perch, t + 3);
    if (!state.ledgerOpen) {
      const bx = tip.x + 26, by = tip.y + 128 + Math.sin(t * 1.8) * 5;
      drawLine(ctx, tip, { x: bx, y: by - 24 }, 0.12, t);
      drawBobber(ctx, bx, by, 0);
    }
  }

  drawTitle(ctx);
  drawCatchCounter(ctx, W, totals(), state.lastKg || null);
  drawForegroundReeds(ctx, W, H, t);
  drawSpotReadout(ctx, W, H, spot(), `${tideArrow(tide())} · ${tide().label}`,
    clockLabel(state.dayMinute), activeSpeciesLabel(spot(), tide()), state.ledger.purse);

  if (state.phase === 'ready' && !state.ledgerOpen && SHOT !== 'ledger') {
    const power = castPowerAt(t);
    drawPowerMeter(ctx, W, power,
      castDistanceM(spot(), power, state.gear),
      sinkDepthM(spot(), state.gear, castDistanceM(spot(), power, state.gear)));
  }
  if (state.phase === 'bite' && state.bitePlan) {
    drawBiteBanner(ctx, W, state.bitePlan.pattern,
      strikeWindowOpen(state.bitePlan.pattern.id, state.biteT));
  }
  if (state.phase === 'fight' && state.fight) {
    drawTensionGauge(ctx, W, state.fight, tensionLabel(state.fight));
  }
  if (state.phase === 'landed' && state.pendingEntry) {
    const e = state.pendingEntry;
    panel(ctx, W / 2 - 330, 118, 660, 104, 16);
    text(ctx, `Catch ${e.n} — ${e.species} · ${e.kg.toFixed(1)} kg · worth ${e.price}`,
      W / 2, 152, 36, '#fff6d8', 'center', 800, 'Verdana, sans-serif');
    text(ctx, 'S sell · K keep for the pot', W / 2, 196, 24, AMBER, 'center', 700, 'Verdana, sans-serif');
  }
  if (state.ledgerOpen || SHOT === 'ledger') {
    state.ledgerGeom = drawLedgerBook(ctx, W, H, state.ledger, totals(), state.gear);
  }
  drawBottomBar(ctx, W, H, state.message, hintLine());
}

// ---------- staged screenshot states (real renders of this same code) ----------
function seedDayLedger() {
  // A morning already fished: five sold, two kept, the pike makes seven.
  const rows = [
    ['perch', 1.0, 'Reed Shallows', 'rising', 'sold'],
    ['bream', 2.0, 'Reed Shallows', 'rising', 'sold'],
    ['carp', 3.4, 'Old Pier', 'high water', 'kept'],
    ['perch', 1.5, 'Old Pier', 'high water', 'sold'],
    ['trout', 2.6, 'Deep Channel', 'falling', 'sold'],
    ['eel', 1.3, 'Deep Channel', 'falling', 'kept'],
  ];
  for (const [id, kg, spotName, tideLabel, disp] of rows) {
    const e = addCatch(state.ledger, SPECIES[id], kg, spotName, tideLabel, '06:1' + state.ledger.entries.length);
    settleCatch(state.ledger, e, disp);
  }
  const pike = addCatch(state.ledger, SPECIES.pike, 4.2, 'Old Pier', 'high water', '07:32');
  settleCatch(state.ledger, pike, 'sold');
  state.lastKg = 4.2;
  state.catches = 7;
}

function stageShot(name) {
  state.t = 12.4;
  if (name === 'cover') {
    seedDayLedger();
    state.dayMinute = 112;
    state.phase = 'landed';
    state.leap = { species: SPECIES.pike, kg: 4.2, t: 0.68 };
    state.pendingEntry = null;
    say('Catch 7 — Pike, 4.2 kg, on the Old Pier at high water. Worth 46.');
  } else if (name === 'bite') {
    seedDayLedger();
    state.ledger.entries.pop(); // six in the book, seventh at the bait
    state.catches = 6; state.lastKg = 0.9;
    state.dayMinute = 96;
    state.phase = 'bite';
    state.bobber = { x: 852, y: SURFACE_Y + 16 };
    state.castInfo = { power: 0.7, distanceM: 27, depthM: 1.9 };
    state.bitePlan = { pattern: { id: 'dip', name: 'hard dip', hint: 'gone in one pull — strike now', window: 0.6 }, waitSec: 0, nibbleAt: 0 };
    state.biteT = 0.34;
    state.hooked = { species: SPECIES.perch, kg: 1.3 };
    say('Old Pier · tide rising · perch active — the bobber just vanished.');
  } else if (name === 'fight') {
    seedDayLedger();
    state.ledger.entries.pop();
    state.catches = 6; state.lastKg = 0.9;
    state.dayMinute = 104;
    state.phase = 'fight';
    state.hooked = { species: SPECIES.carp, kg: 3.8 };
    state.fight = createFight(SPECIES.carp, 3.8, 18, { rod: true, lure: true, line: true });
    state.fight.tension = 0.58;
    state.gear = { rod: true, lure: true, line: false };
    say('Carp, 3.8 kg, running for the pier piles — hold the needle in the green.');
  } else if (name === 'ledger') {
    seedDayLedger();
    state.dayMinute = 128;
    state.phase = 'ready';
    state.gear = { rod: true, lure: false, line: false };
    state.ledgerOpen = true;
    say('The day book: seven fish priced by the tide, gear that changes the next cast.');
  }
}

// ---------- selftest: scripted full loop, deterministic ----------
function runSelftest() {
  const log = [];
  const step = (sec, hold = false) => {
    state.holding = hold;
    for (let s = 0; s < sec; s += 1 / 60) update(1 / 60);
  };
  restart();
  log.push('phase:' + state.phase);
  doCast(); log.push('cast:' + state.phase + ':' + state.castInfo.distanceM + 'm');
  step(1); log.push('after flight:' + state.phase);
  let waitGuard = 0;
  while (state.phase === 'waiting' && waitGuard++ < 80) step(0.25);
  log.push('bite or waiting:' + state.phase);
  let biteGuard = 0;
  while (state.phase === 'bite'
    && !strikeWindowOpen(state.bitePlan.pattern.id, state.biteT)
    && biteGuard++ < 40) step(0.05);
  strike(); log.push('after strike:' + state.phase);
  let guard = 0;
  while (state.phase === 'fight' && guard++ < 240) {
    const f = state.fight;
    step(0.25, f.tension < (f.greenLo + f.greenHi) / 2);
  }
  log.push('fight end:' + state.phase + ' catches:' + state.catches);
  if (state.phase === 'landed') settle('sold');
  log.push('settled:' + state.phase + ' worth:' + totals().dayWorth);
  const buy = buyGear(state.ledger, state.gear, 'lure');
  log.push('buy lure:' + buy.ok);
  numberKey('1'); log.push('spot:' + state.spotId);
  numberKey('3'); log.push('spot:' + state.spotId);
  const ok = state.catches >= 1 && totals().count >= 1;
  window.__tideledger.selftest = { ok, log };
  say('Selftest ' + (ok ? 'passed' : 'FAILED') + ': ' + log.join(' · '));
  return ok;
}

window.__tideledger = { state, totals, doCast, strike, settle, restart, runSelftest, seeded };

if (SHOT) {
  stageShot(SHOT);
  render();
} else {
  if (params.has('selftest')) runSelftest();
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    render();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
