// hud.js — interface at the frame edges, out of the water: title, catch
// counter, day-ledger chip, spot/tide readout, tension gauge, ledger book.
import { GEAR } from './shop.js';

export const CREAM = '#fdf3d8';
export const AMBER = '#f7c46a';
export const PANEL = 'rgba(6,38,46,0.86)';

export function panel(ctx, x, y, w, h, r = 14) {
  ctx.fillStyle = PANEL;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.strokeStyle = 'rgba(247,196,106,0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

export function text(ctx, str, x, y, size, color = CREAM, align = 'left', weight = 700, font = 'Georgia, serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function drawTitle(ctx) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 3;
  text(ctx, 'TIDELEDGER', 34, 46, 54, '#fff6d8', 'left', 800);
  ctx.restore();
  text(ctx, 'one dawn · one estuary · every cast priced by the tide', 36, 86, 19, '#ffe2ae', 'left', 600, 'Verdana, sans-serif');
}

export function drawCatchCounter(ctx, W, totals, lastKg) {
  // The counted catch, big enough to read shrunk to a thumbnail.
  const w = 458, x = W - w - 26, y = 22;
  panel(ctx, x, y, w, 118, 16);
  text(ctx, `Catch ${totals.count}`, x + 24, y + 40, 56, '#fff6d8');
  text(ctx, lastKg ? `· ${lastKg.toFixed(1)} kg` : `· ${totals.totalKg.toFixed(1)} kg`, x + 258, y + 42, 38, AMBER);
  text(ctx, `Day worth ${totals.dayWorth}  ·  sold ${totals.sold}  ·  kept ${totals.kept}`,
    x + 24, y + 92, 26, '#bfe6da', 'left', 700, 'Verdana, sans-serif');
}

export function drawSpotReadout(ctx, W, H, spot, tideLabel, clock, activeLabel, purse) {
  // Bottom-left, above the message bar: never hides the angler or the hero.
  void W;
  panel(ctx, 26, H - 186, 452, 84, 14);
  text(ctx, `${spot.name}  ·  ${clock}  ·  purse ${purse}`, 46, H - 160, 29, '#fff6d8');
  text(ctx, `${tideLabel} · ${activeLabel}`,
    46, H - 126, 20, '#bfe6da', 'left', 600, 'Verdana, sans-serif');
}

export function drawBottomBar(ctx, W, H, message, hint) {
  panel(ctx, 26, H - 84, W - 52, 62, 14);
  text(ctx, message, 48, H - 64, 27, '#fff6d8', 'left', 700, 'Verdana, sans-serif');
  text(ctx, hint, 48, H - 36, 18, '#9fd0c4', 'left', 600, 'Verdana, sans-serif');
}

export function drawPowerMeter(ctx, W, power, distanceM, depthM) {
  const w = 460, x = (W - w) / 2, y = 172;
  panel(ctx, x - 18, y - 34, w + 36, 92, 14);
  text(ctx, `CAST  ${distanceM} m · bait sinks ${depthM} m`, W / 2, y - 12, 26, '#fff6d8', 'center', 700, 'Verdana, sans-serif');
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.roundRect(x, y + 12, w, 22, 11); ctx.fill();
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#3fae8a'); g.addColorStop(0.65, AMBER); g.addColorStop(1, '#e05a35');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.roundRect(x, y + 12, Math.max(22, w * power), 22, 11); ctx.fill();
  text(ctx, 'SPACE / CLICK to cast', W / 2, y + 48, 18, '#bfe6da', 'center', 700, 'Verdana, sans-serif');
}

export function drawTensionGauge(ctx, W, fight, label) {
  const w = 640, x = (W - w) / 2, y = 182;
  panel(ctx, x - 24, y - 58, w + 48, 128, 16);
  text(ctx, `TENSION — ${label}`, W / 2, y - 32, 29, '#fff6d8', 'center', 800, 'Verdana, sans-serif');
  // Track with slack / green / red zones.
  const zones = [
    [0, fight.greenLo, '#4a7d96'],
    [fight.greenLo, fight.greenHi, '#3fae5a'],
    [fight.greenHi, 0.88, '#e0a035'],
    [0.88, 1, '#d8432f'],
  ];
  for (const [a, b, color] of zones) {
    ctx.fillStyle = color;
    ctx.fillRect(x + a * w, y, (b - a) * w, 34);
  }
  ctx.strokeStyle = 'rgba(255,246,216,0.8)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, 34);
  text(ctx, 'SLACK', x + 8, y + 17, 17, '#eaf6f2', 'left', 800, 'Verdana, sans-serif');
  text(ctx, 'GREEN', x + ((fight.greenLo + fight.greenHi) / 2) * w, y + 17, 19, '#eaffea', 'center', 800, 'Verdana, sans-serif');
  text(ctx, 'SNAP', x + w - 8, y + 17, 17, '#ffe9e2', 'right', 800, 'Verdana, sans-serif');
  // Needle.
  const nx = x + Math.min(1, fight.tension) * w;
  ctx.fillStyle = '#fff6d8';
  ctx.beginPath();
  ctx.moveTo(nx, y - 12); ctx.lineTo(nx - 11, y - 30); ctx.lineTo(nx + 11, y - 30);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(nx - 3, y - 4, 6, 42);
  text(ctx, `fish ${Math.max(0, fight.distance).toFixed(0)} m out · hold SPACE to reel, release to give line`,
    W / 2, y + 56, 20, '#bfe6da', 'center', 700, 'Verdana, sans-serif');
}

export function drawBiteBanner(ctx, W, pattern, open) {
  const w = 560, x = (W - w) / 2, y = 152;
  panel(ctx, x, y, w, 104, 16);
  text(ctx, open ? 'BITE — STRIKE NOW!' : 'reading the bite…', W / 2, y + 34, 40,
    open ? AMBER : '#fff6d8', 'center', 800, 'Verdana, sans-serif');
  text(ctx, `${pattern.name} — ${pattern.hint}`, W / 2, y + 74, 19, '#bfe6da', 'center', 600, 'Verdana, sans-serif');
}

export function drawLedgerBook(ctx, W, H, ledger, totals, gear) {
  // The day book and tackle shop, right side; water and fish stay visible left.
  const x = W * 0.4, y = 156, w = W - x - 26, h = H - 268;
  panel(ctx, x, y, w, h, 18);
  text(ctx, 'DAY LEDGER', x + 30, y + 38, 42, '#fff6d8');
  text(ctx, `Day worth ${totals.dayWorth}`, x + w - 30, y + 38, 44, AMBER, 'right');
  text(ctx, `${totals.count} caught · ${totals.totalKg.toFixed(1)} kg · sold ${totals.sold} · kept ${totals.kept} · purse ${totals.purse}`,
    x + 30, y + 76, 21, '#bfe6da', 'left', 700, 'Verdana, sans-serif');
  // Table header + rows (latest eight).
  const cols = [x + 30, x + 336, x + 424, x + 512, x + w - 30];
  const hy = y + 108;
  ctx.fillStyle = 'rgba(247,196,106,0.18)';
  ctx.fillRect(x + 18, hy - 20, w - 36, 38);
  for (const [i, label] of ['species · spot', 'kg', 'price', 'tide', ''].entries()) {
    text(ctx, label, cols[i], hy, 19, AMBER, i === 4 ? 'right' : 'left', 800, 'Verdana, sans-serif');
  }
  const rows = ledger.entries.slice(-8);
  rows.forEach((e, i) => {
    const ry = hy + 36 + i * 32;
    if (i % 2) { ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(x + 18, ry - 17, w - 36, 34); }
    const shortSpot = e.spot.replace('Reed Shallows', 'Reeds').replace('Old Pier', 'Pier').replace('Deep Channel', 'Channel');
    text(ctx, `#${e.n} ${e.species} · ${shortSpot}`, cols[0], ry, 21, CREAM, 'left', 600, 'Verdana, sans-serif');
    text(ctx, e.kg.toFixed(1), cols[1], ry, 21, CREAM, 'left', 700, 'Verdana, sans-serif');
    text(ctx, String(e.price), cols[2], ry, 21, AMBER, 'left', 700, 'Verdana, sans-serif');
    text(ctx, e.tide, cols[3], ry, 18, '#9fd0c4', 'left', 600, 'Verdana, sans-serif');
    text(ctx, e.disposition, cols[4], ry, 19,
      e.disposition === 'sold' ? '#7fd6a4' : '#f0c98a', 'right', 700, 'Verdana, sans-serif');
  });
  // Gear cards.
  const gy = y + h - 132;
  text(ctx, 'TACKLE SHOP — keys 4·5·6 or click', x + 30, gy - 16, 20, AMBER, 'left', 800, 'Verdana, sans-serif');
  const cardW = (w - 84) / 3;
  GEAR.forEach((item, i) => {
    const cx = x + 30 + i * (cardW + 12);
    const owned = gear[item.id];
    ctx.fillStyle = owned ? 'rgba(63,174,90,0.28)' : 'rgba(255,255,255,0.09)';
    ctx.beginPath(); ctx.roundRect(cx, gy, cardW, 112, 12); ctx.fill();
    ctx.strokeStyle = owned ? '#3fae5a' : 'rgba(247,196,106,0.6)';
    ctx.lineWidth = 2; ctx.stroke();
    text(ctx, item.name, cx + 14, gy + 26, 20, '#fff6d8', 'left', 800, 'Verdana, sans-serif');
    text(ctx, item.effect, cx + 14, gy + 56, 18, AMBER, 'left', 700, 'Verdana, sans-serif');
    text(ctx, owned ? 'OWNED ✓' : `buy · ${item.price}`, cx + 14, gy + 86, 24,
      owned ? '#7fd6a4' : CREAM, 'left', 800, 'Verdana, sans-serif');
  });
  return { x, y, w, h, gearY: gy, cardW };
}
