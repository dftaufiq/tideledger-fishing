// render-water.js — dawn over the estuary: amber sky, deep teal water filling
// the lower frame, reed beds, pier piles, sun glitter and underwater plants.
export const SURFACE_Y = 332;

export function seeded(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function sky(ctx, W, t) {
  const g = ctx.createLinearGradient(0, 0, 0, SURFACE_Y + 40);
  g.addColorStop(0, '#2c4a63');
  g.addColorStop(0.38, '#7d6a72');
  g.addColorStop(0.68, '#e08a4e');
  g.addColorStop(0.92, '#f7c46a');
  g.addColorStop(1, '#ffd98a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, SURFACE_Y + 2);

  // Low sun, right of centre, with a soft halo.
  const sx = W * 0.84, sy = SURFACE_Y - 58;
  const halo = ctx.createRadialGradient(sx, sy, 8, sx, sy, 260);
  halo.addColorStop(0, 'rgba(255,214,130,0.95)');
  halo.addColorStop(0.25, 'rgba(255,178,92,0.45)');
  halo.addColorStop(1, 'rgba(255,160,80,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sx - 280, sy - 280, 560, 560);
  ctx.fillStyle = '#ffe9b0';
  ctx.beginPath(); ctx.arc(sx, sy, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff6d8';
  ctx.beginPath(); ctx.arc(sx, sy, 26, 0, Math.PI * 2); ctx.fill();

  // Long dawn cloud bands, lit from below.
  for (let i = 0; i < 9; i++) {
    const cy = 34 + i * 34 + seeded(i * 3) * 14;
    const cw = 260 + seeded(i * 7) * 520;
    const cx = seeded(i * 11) * W + Math.sin(t * 0.02 + i) * 6;
    ctx.fillStyle = i % 2 ? 'rgba(70,58,84,0.55)' : 'rgba(255,183,120,0.5)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, cw / 2, 10 + seeded(i) * 8, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + cw * 0.22, cy + 6, cw / 3, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Two distant birds.
  ctx.strokeStyle = 'rgba(40,36,54,0.8)';
  ctx.lineWidth = 2.4;
  for (const [bx, by, s] of [[W * 0.42, 92, 13], [W * 0.47, 116, 10]]) {
    const flap = Math.sin(t * 2.2 + bx) * 4;
    ctx.beginPath();
    ctx.moveTo(bx - s, by + flap);
    ctx.quadraticCurveTo(bx - s * 0.3, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + s * 0.3, by - 5, bx + s, by + flap);
    ctx.stroke();
  }
}

function farBank(ctx, W, spot) {
  // Tree-lined far bank silhouette above the waterline.
  ctx.fillStyle = '#274b4a';
  ctx.beginPath();
  ctx.moveTo(0, SURFACE_Y);
  for (let x = 0; x <= W; x += 32) {
    const h = 26 + seeded(x * 0.7) * 34 + Math.sin(x * 0.006) * 12;
    ctx.lineTo(x, SURFACE_Y - h);
  }
  ctx.lineTo(W, SURFACE_Y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,190,110,0.35)';
  ctx.fillRect(0, SURFACE_Y - 4, W, 4);
  // Reed fringe along the far bank, denser in the shallows.
  const n = Math.floor(90 * spot.reedDensity) + 18;
  ctx.strokeStyle = '#1d3d33';
  ctx.lineWidth = 2.2;
  for (let i = 0; i < n; i++) {
    const x = seeded(i * 13 + 5) * W;
    const h = 34 + seeded(i * 17) * 52;
    const sway = Math.sin(i * 1.7) * 7;
    ctx.beginPath();
    ctx.moveTo(x, SURFACE_Y + 4);
    ctx.quadraticCurveTo(x + sway * 0.4, SURFACE_Y - h * 0.6, x + sway, SURFACE_Y - h);
    ctx.stroke();
    if (seeded(i * 19) > 0.72) { // cattail head
      ctx.fillStyle = '#5d4026';
      ctx.beginPath();
      ctx.ellipse(x + sway, SURFACE_Y - h - 5, 3.4, 9, sway * 0.02, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function waterBody(ctx, W, H, t, spot) {
  const g = ctx.createLinearGradient(0, SURFACE_Y, 0, H);
  g.addColorStop(0, '#1b6a6e');
  g.addColorStop(0.16, spot.waterTint);
  g.addColorStop(0.55, '#0a3d4a');
  g.addColorStop(1, '#062733');
  ctx.fillStyle = g;
  ctx.fillRect(0, SURFACE_Y, W, H - SURFACE_Y);

  // Sun glitter path under the sun.
  for (let i = 0; i < 130; i++) {
    const y = SURFACE_Y + 6 + seeded(i * 23) * 210;
    const spread = 40 + (y - SURFACE_Y) * 0.85;
    const x = W * 0.84 + (seeded(i * 29) - 0.5) * 2 * spread
      + Math.sin(t * 1.6 + i * 2.1) * 7;
    const w = 12 + seeded(i * 31) * 46 * (1 - (y - SURFACE_Y) / 320);
    ctx.fillStyle = `rgba(255,${190 + Math.floor(seeded(i) * 40)},110,${0.5 - (y - SURFACE_Y) / 520})`;
    ctx.beginPath(); ctx.ellipse(x, y, w / 2, 2.1, 0, 0, Math.PI * 2); ctx.fill();
  }
  // Surface wave lines.
  ctx.lineWidth = 2;
  for (let r = 0; r < 7; r++) {
    const y = SURFACE_Y + 3 + r * 15;
    ctx.strokeStyle = `rgba(190,235,225,${0.34 - r * 0.04})`;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 26) {
      const yy = y + Math.sin(x * 0.018 + t * 1.4 + r * 1.9) * 2.6;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  // Light rays slanting into the depths.
  ctx.fillStyle = 'rgba(255,214,140,0.055)';
  for (let i = 0; i < 5; i++) {
    const x = W * (0.52 + i * 0.11);
    ctx.beginPath();
    ctx.moveTo(x, SURFACE_Y);
    ctx.lineTo(x + 54, SURFACE_Y);
    ctx.lineTo(x - 120, H);
    ctx.lineTo(x - 230, H);
    ctx.closePath(); ctx.fill();
  }
}

function underwater(ctx, W, H, t) {
  // Riverbed, rocks and weed.
  ctx.fillStyle = '#0b3238';
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, H - 26 - seeded(x) * 30);
  ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 26; i++) {
    const x = seeded(i * 37) * W, y = H - 18 - seeded(i * 41) * 44;
    ctx.fillStyle = i % 2 ? '#14424a' : '#0e3742';
    ctx.beginPath();
    ctx.ellipse(x, y, 16 + seeded(i) * 34, 8 + seeded(i * 3) * 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.lineWidth = 3;
  for (let i = 0; i < 46; i++) {
    const x = seeded(i * 43 + 2) * W;
    const h = 60 + seeded(i * 47) * 150;
    const sway = Math.sin(t * 0.9 + i * 1.3) * 13;
    ctx.strokeStyle = i % 3 ? 'rgba(46,122,92,0.75)' : 'rgba(84,160,110,0.8)';
    ctx.beginPath();
    ctx.moveTo(x, H - 8);
    ctx.quadraticCurveTo(x + sway * 0.3, H - h * 0.55, x + sway, H - h);
    ctx.stroke();
  }
  // Small fry drifting mid-water.
  ctx.fillStyle = 'rgba(190,225,210,0.5)';
  for (let i = 0; i < 16; i++) {
    const x = ((seeded(i * 53) * W + t * (9 + seeded(i) * 12)) % (W + 80)) - 40;
    const y = SURFACE_Y + 90 + seeded(i * 59) * 240 + Math.sin(t * 2 + i) * 5;
    const s = 7 + seeded(i * 61) * 8;
    ctx.beginPath();
    ctx.ellipse(x, y, s, s * 0.36, 0, 0, Math.PI * 2);
    ctx.moveTo(x - s, y); ctx.lineTo(x - s * 1.7, y - s * 0.5); ctx.lineTo(x - s * 1.7, y + s * 0.5);
    ctx.closePath(); ctx.fill();
  }
  // Rising bubbles.
  ctx.strokeStyle = 'rgba(210,245,240,0.55)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 22; i++) {
    const x = seeded(i * 67) * W;
    const y = H - ((t * 26 + seeded(i * 71) * 420) % 430);
    if (y < SURFACE_Y + 14) continue;
    ctx.beginPath(); ctx.arc(x, y, 2 + seeded(i) * 3.4, 0, Math.PI * 2); ctx.stroke();
  }
}

export function drawPier(ctx, W) {
  // Weathered planks on piles, entering from the left bank.
  const deckY = SURFACE_Y - 46, deckEnd = 330;
  ctx.fillStyle = '#4a3524';
  for (const px of [36, 128, 224, 306]) {
    ctx.fillRect(px, deckY, 17, SURFACE_Y - deckY + 150);
    ctx.fillStyle = 'rgba(20,60,66,0.55)';
    ctx.fillRect(px, SURFACE_Y + 26, 17, 124);
    ctx.fillStyle = '#4a3524';
  }
  ctx.fillStyle = '#6d4e30';
  ctx.fillRect(0, deckY, deckEnd, 15);
  ctx.fillStyle = '#7d5a38';
  for (let x = 4; x < deckEnd; x += 44) ctx.fillRect(x, deckY + 2, 38, 11);
  ctx.strokeStyle = 'rgba(40,26,14,0.8)';
  ctx.lineWidth = 2;
  ctx.strokeRect(0, deckY, deckEnd, 15);
  // A bucket and a lantern on the deck.
  ctx.fillStyle = '#8a4a2a';
  ctx.beginPath();
  ctx.moveTo(52, deckY - 26); ctx.lineTo(88, deckY - 26);
  ctx.lineTo(82, deckY); ctx.lineTo(58, deckY); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2c2c34';
  ctx.fillRect(102, deckY - 34, 20, 34);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(106, deckY - 28, 12, 18);
  const glow = ctx.createRadialGradient(112, deckY - 19, 2, 112, deckY - 19, 54);
  glow.addColorStop(0, 'rgba(255,205,110,0.55)');
  glow.addColorStop(1, 'rgba(255,205,110,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(52, deckY - 79, 120, 120);
  return { deckY, deckEnd };
}

export function drawScene(ctx, W, H, t, spot) {
  sky(ctx, W, t);
  farBank(ctx, W, spot);
  waterBody(ctx, W, H, t, spot);
  underwater(ctx, W, H, t);
  if (spot.pier) drawPier(ctx, W);
  else {
    // Grassy bank wedge the angler stands on.
    ctx.fillStyle = '#2c5238';
    ctx.beginPath();
    ctx.moveTo(0, SURFACE_Y + 66);
    ctx.quadraticCurveTo(190, SURFACE_Y - 52, 360, SURFACE_Y - 30);
    ctx.lineTo(360, SURFACE_Y + 90);
    ctx.lineTo(0, SURFACE_Y + 130);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3a6b45';
    ctx.beginPath();
    ctx.moveTo(0, SURFACE_Y + 40);
    ctx.quadraticCurveTo(180, SURFACE_Y - 58, 352, SURFACE_Y - 34);
    ctx.lineTo(352, SURFACE_Y - 16);
    ctx.quadraticCurveTo(170, SURFACE_Y - 34, 0, SURFACE_Y + 66);
    ctx.closePath(); ctx.fill();
  }
}

export function drawForegroundReeds(ctx, W, H, t) {
  // Dark reed silhouettes framing the bottom corners — depth, not emptiness.
  ctx.lineCap = 'round';
  for (const side of [0, 1]) {
    for (let i = 0; i < 22; i++) {
      const baseX = side ? W - seeded(i * 7 + 3) * 150 : seeded(i * 7 + 3) * 150;
      const h = 130 + seeded(i * 11 + side) * 210;
      const sway = Math.sin(t * 0.8 + i * 1.4) * 10 + (side ? -14 : 14);
      ctx.strokeStyle = i % 3 ? 'rgba(10,44,40,0.92)' : 'rgba(18,66,54,0.92)';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(baseX, H + 6);
      ctx.quadraticCurveTo(baseX + sway * 0.3, H - h * 0.55, baseX + sway, H - h);
      ctx.stroke();
      if (seeded(i * 13 + side) > 0.62) {
        ctx.fillStyle = 'rgba(52,36,22,0.95)';
        ctx.beginPath();
        ctx.ellipse(baseX + sway, H - h - 12, 5, 17, sway * 0.01, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

export function drawSplash(ctx, x, y, scale, t) {
  // Crown splash + expanding rings + sunlit spray droplets.
  ctx.strokeStyle = 'rgba(225,250,246,0.85)';
  for (let r = 0; r < 4; r++) {
    const rad = (26 + r * 30) * scale * (1 + Math.sin(t * 2 + r) * 0.04);
    ctx.lineWidth = 3.2 - r * 0.55;
    ctx.beginPath();
    ctx.ellipse(x, y, rad * 1.7, rad * 0.34, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(240,255,250,0.92)';
  for (let i = 0; i < 64; i++) {
    const a = seeded(i * 3 + 1) * Math.PI - Math.PI; // upward fan
    const d = (26 + seeded(i * 7) * 120) * scale;
    const dx = Math.cos(a) * d * 1.25;
    const dy = Math.sin(a) * d - seeded(i * 11) * 44 * scale;
    const r = 1.6 + seeded(i * 13) * 3.6 * scale;
    ctx.beginPath(); ctx.arc(x + dx, y + dy, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,220,150,0.8)';
  for (let i = 0; i < 26; i++) {
    const a = seeded(i * 17 + 4) * Math.PI - Math.PI;
    const d = (40 + seeded(i * 19) * 130) * scale;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * d * 1.25, y + Math.sin(a) * d - 18 * scale,
      1.4 + seeded(i) * 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // White water churn at the base.
  ctx.fillStyle = 'rgba(235,252,248,0.75)';
  ctx.beginPath(); ctx.ellipse(x, y + 3, 92 * scale, 15 * scale, 0, 0, Math.PI * 2); ctx.fill();
}
