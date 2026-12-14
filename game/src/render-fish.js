// render-fish.js — species-true fish drawn in code: perch stripes and spiny
// dorsal, pike's long jaw, carp scales and barbels, eel ribbon, trout
// speckles, bream's deep body. Plus the angler and the bending rod.
import { seeded } from './render-water.js';

const SHAPES = {
  perch: { depth: 0.34, snout: 0.5, tail: 0.2 },
  pike: { depth: 0.2, snout: 0.62, tail: 0.17 },
  carp: { depth: 0.36, snout: 0.46, tail: 0.2 },
  trout: { depth: 0.27, snout: 0.52, tail: 0.19 },
  bream: { depth: 0.46, snout: 0.42, tail: 0.18 },
  eel: { depth: 0.11, snout: 0.5, tail: 0.1 },
};

function bodyPath(ctx, len, depth, bend) {
  const hx = len / 2, tx = -len / 2;
  ctx.beginPath();
  ctx.moveTo(hx, bend * 0.2);
  ctx.bezierCurveTo(hx * 0.55, -depth + bend * 0.5, -len * 0.08, -depth * 1.02 + bend, tx * 0.82, -depth * 0.34 + bend * 1.5);
  ctx.lineTo(tx, bend * 1.7);
  ctx.lineTo(tx * 0.82, depth * 0.34 + bend * 1.5);
  ctx.bezierCurveTo(-len * 0.08, depth * 1.02 + bend, hx * 0.55, depth * 0.92 + bend * 0.5, hx, bend * 0.2);
  ctx.closePath();
}

export function drawFish(ctx, species, x, y, len, angle, opts = {}) {
  const shape = SHAPES[species.shape] || SHAPES.perch;
  const depth = len * shape.depth / 2;
  const bend = (opts.bend || 0) * len * 0.06;
  const sil = opts.silhouette;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (opts.flip) ctx.scale(-1, 1);

  if (species.shape === 'eel') {
    // A swimming ribbon, not a body with fins.
    ctx.strokeStyle = sil ? 'rgba(8,34,40,0.85)' : species.body;
    ctx.lineCap = 'round';
    for (let pass = 0; pass < 2; pass++) {
      ctx.lineWidth = len * (pass ? 0.055 : 0.085);
      ctx.strokeStyle = sil ? 'rgba(8,34,40,0.85)' : (pass ? species.belly : species.body);
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const px = len / 2 - (i / 24) * len;
        const py = Math.sin(i * 0.62 + (opts.wiggle || 0)) * len * 0.055 * (i / 24 + 0.2)
          + (pass ? len * 0.02 : 0);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.fillStyle = sil ? '#06222a' : '#10181c';
    ctx.beginPath(); ctx.arc(len * 0.44, -len * 0.02, Math.max(2, len * 0.016), 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return { mouthX: x + Math.cos(angle) * len / 2, mouthY: y + Math.sin(angle) * len / 2 };
  }

  // Tail fin behind the body.
  ctx.fillStyle = sil ? 'rgba(8,34,40,0.8)' : species.fin;
  ctx.globalAlpha = sil ? 1 : 0.92;
  const tailLen = len * shape.tail, tailSpread = depth * 1.32;
  ctx.beginPath();
  ctx.moveTo(-len * 0.4, bend * 1.55);
  ctx.lineTo(-len * 0.4 - tailLen, bend * 1.9 - tailSpread);
  ctx.quadraticCurveTo(-len * 0.4 - tailLen * 0.55, bend * 1.7, -len * 0.4 - tailLen, bend * 1.9 + tailSpread);
  ctx.closePath(); ctx.fill();
  // Dorsal fin.
  ctx.beginPath();
  if (species.shape === 'perch') {
    // Spiny dorsal: a sawtooth sail.
    ctx.moveTo(len * 0.16, -depth * 0.92);
    for (let i = 0; i <= 7; i++) {
      const fx = len * 0.16 - i * len * 0.045;
      ctx.lineTo(fx - len * 0.02, -depth * (1.3 - i * 0.04));
      ctx.lineTo(fx - len * 0.045, -depth * 0.98);
    }
    ctx.closePath();
  } else if (species.shape === 'pike') {
    ctx.moveTo(-len * 0.18, -depth * 0.9);
    ctx.quadraticCurveTo(-len * 0.3, -depth * 1.9, -len * 0.4, -depth * 0.7);
    ctx.quadraticCurveTo(-len * 0.3, -depth * 0.55, -len * 0.18, -depth * 0.9);
  } else {
    ctx.moveTo(len * 0.1, -depth * 0.94);
    ctx.quadraticCurveTo(-len * 0.08, -depth * 1.34, -len * 0.3, -depth * 0.78);
    ctx.quadraticCurveTo(-len * 0.1, -depth * 0.6, len * 0.1, -depth * 0.94);
  }
  ctx.fill();
  ctx.globalAlpha = 1;

  // Body with a dawn-lit gradient: dark back, bright belly.
  bodyPath(ctx, len, depth, bend);
  if (sil) {
    ctx.fillStyle = 'rgba(7,32,40,0.88)';
  } else {
    const g = ctx.createLinearGradient(0, -depth, 0, depth);
    g.addColorStop(0, species.back);
    g.addColorStop(0.42, species.body);
    g.addColorStop(0.78, species.belly);
    g.addColorStop(1, '#fff3d0');
    ctx.fillStyle = g;
  }
  ctx.fill();
  ctx.strokeStyle = sil ? 'rgba(160,220,215,0.35)' : 'rgba(24,36,28,0.55)';
  ctx.lineWidth = Math.max(1.4, len * 0.006);
  ctx.stroke();

  if (!sil) {
    ctx.save();
    bodyPath(ctx, len, depth, bend);
    ctx.clip();
    if (species.marking === 'stripes') {
      ctx.fillStyle = 'rgba(30,52,26,0.72)';
      for (let i = 0; i < 6; i++) {
        const sx = len * 0.24 - i * len * 0.105;
        ctx.beginPath();
        ctx.moveTo(sx, -depth * 1.1);
        ctx.quadraticCurveTo(sx - len * 0.03, 0, sx - len * 0.015, depth * 1.1);
        ctx.lineTo(sx + len * 0.045, depth * 1.1);
        ctx.quadraticCurveTo(sx + len * 0.02, 0, sx + len * 0.055, -depth * 1.1);
        ctx.closePath(); ctx.fill();
      }
    } else if (species.marking === 'spots' || species.marking === 'speckles') {
      for (let i = 0; i < 90; i++) {
        const px = (seeded(i * 3 + len) - 0.52) * len * 0.92;
        const py = (seeded(i * 7 + len) - 0.5) * depth * 1.7 + bend;
        ctx.fillStyle = species.marking === 'spots'
          ? 'rgba(226,232,178,0.75)' : 'rgba(38,54,52,0.7)';
        ctx.beginPath();
        ctx.ellipse(px, py, len * 0.016, len * 0.009, 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      if (species.shape === 'trout') {
        ctx.fillStyle = 'rgba(216,120,110,0.5)';
        ctx.fillRect(-len * 0.46, -depth * 0.16 + bend, len * 0.9, depth * 0.34);
      }
    } else if (species.marking === 'scales') {
      ctx.strokeStyle = 'rgba(92,64,24,0.5)';
      ctx.lineWidth = Math.max(1.2, len * 0.005);
      const r = len * 0.045;
      for (let row = -3; row <= 3; row++) {
        for (let col = 0; col < 11; col++) {
          const px = len * 0.36 - col * r * 1.55 + (row % 2) * r * 0.7;
          const py = row * r * 0.95 + bend * 0.8;
          ctx.beginPath(); ctx.arc(px, py, r, Math.PI * 0.15, Math.PI * 0.95); ctx.stroke();
        }
      }
    }
    // Sunlit sheen along the flank.
    const sheen = ctx.createLinearGradient(0, -depth, 0, depth * 0.4);
    sheen.addColorStop(0, 'rgba(255,220,150,0.5)');
    sheen.addColorStop(1, 'rgba(255,220,150,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(-len / 2, -depth * 1.1, len, depth * 1.5);
    ctx.restore();
  }

  // Pectoral fin.
  ctx.fillStyle = sil ? 'rgba(8,34,40,0.8)' : species.fin;
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.moveTo(len * 0.2, depth * 0.28);
  ctx.quadraticCurveTo(len * 0.06, depth * 0.95, -len * 0.04, depth * 0.82);
  ctx.quadraticCurveTo(len * 0.06, depth * 0.44, len * 0.2, depth * 0.28);
  ctx.fill();
  ctx.globalAlpha = 1;

  // Gill curve.
  ctx.strokeStyle = sil ? 'rgba(160,220,215,0.3)' : 'rgba(24,36,28,0.6)';
  ctx.lineWidth = Math.max(1.6, len * 0.008);
  ctx.beginPath();
  ctx.arc(len * 0.3, bend * 0.3, depth * 0.82, -1.15, 1.15);
  ctx.stroke();

  // Head: jaw by species.
  if (species.shape === 'pike') {
    // Long duck-bill jaw, slightly open, teeth hinted.
    ctx.fillStyle = sil ? 'rgba(7,32,40,0.9)' : species.body;
    ctx.beginPath();
    ctx.moveTo(len * 0.34, -depth * 0.52);
    ctx.lineTo(len * 0.62, -depth * 0.2);
    ctx.lineTo(len * 0.6, depth * 0.02);
    ctx.lineTo(len * 0.34, depth * 0.1);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(len * 0.34, depth * 0.34);
    ctx.lineTo(len * 0.6, depth * 0.3);
    ctx.lineTo(len * 0.58, depth * 0.48);
    ctx.lineTo(len * 0.34, depth * 0.62);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    if (!sil) {
      ctx.fillStyle = '#f4ecd2';
      for (let i = 0; i < 7; i++) {
        const tx = len * (0.4 + i * 0.03);
        ctx.beginPath();
        ctx.moveTo(tx, depth * 0.04); ctx.lineTo(tx + len * 0.012, depth * 0.04);
        ctx.lineTo(tx + len * 0.006, depth * 0.16); ctx.closePath(); ctx.fill();
      }
    }
  } else {
    // Mouth line; carp gets barbels.
    ctx.strokeStyle = sil ? 'rgba(160,220,215,0.4)' : 'rgba(30,32,24,0.8)';
    ctx.lineWidth = Math.max(1.8, len * 0.009);
    ctx.beginPath();
    ctx.moveTo(len * 0.5, bend * 0.2 + depth * 0.08);
    ctx.quadraticCurveTo(len * 0.42, depth * 0.3, len * 0.35, depth * 0.26);
    ctx.stroke();
    if (species.shape === 'carp' && !sil) {
      ctx.strokeStyle = 'rgba(90,64,30,0.9)';
      ctx.lineWidth = Math.max(1.4, len * 0.006);
      for (const s of [0.22, 0.4]) {
        ctx.beginPath();
        ctx.moveTo(len * 0.48, depth * s);
        ctx.quadraticCurveTo(len * 0.54, depth * (s + 0.3), len * 0.5, depth * (s + 0.55));
        ctx.stroke();
      }
    }
  }

  // Eye: amber iris, black pupil, dawn highlight.
  const ex = len * (species.shape === 'pike' ? 0.33 : 0.37);
  const ey = -depth * 0.18;
  const er = Math.max(2.6, len * 0.026);
  ctx.fillStyle = sil ? '#0a2e38' : '#e8a83c';
  ctx.beginPath(); ctx.arc(ex, ey, er, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#10181c';
  ctx.beginPath(); ctx.arc(ex + er * 0.18, ey, er * 0.58, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,250,230,0.95)';
  ctx.beginPath(); ctx.arc(ex + er * 0.34, ey - er * 0.34, er * 0.24, 0, Math.PI * 2); ctx.fill();

  ctx.restore();
  const mouthLocal = species.shape === 'pike' ? len * 0.6 : len * 0.5;
  const dir = opts.flip ? -1 : 1;
  return {
    mouthX: x + Math.cos(angle) * mouthLocal * dir,
    mouthY: y + Math.sin(angle) * mouthLocal * dir,
  };
}

export function drawAngler(ctx, x, deckY, rodBend, t) {
  // Silhouetted angler in a waxed jacket and flat cap, leaning into the rod.
  const hipY = deckY - 62, shoulderY = deckY - 118;
  ctx.lineCap = 'round';
  // Legs in waders.
  ctx.strokeStyle = '#22303a';
  ctx.lineWidth = 15;
  ctx.beginPath(); ctx.moveTo(x, hipY); ctx.lineTo(x - 16, deckY - 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 6, hipY); ctx.lineTo(x + 26, deckY - 2); ctx.stroke();
  // Jacket torso, leaning back against the fish.
  const lean = rodBend * 10;
  ctx.strokeStyle = '#7a4a26';
  ctx.lineWidth = 30;
  ctx.beginPath();
  ctx.moveTo(x + 2, hipY);
  ctx.quadraticCurveTo(x - lean * 0.4, (hipY + shoulderY) / 2, x - lean, shoulderY);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,190,110,0.55)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 14, hipY - 6);
  ctx.quadraticCurveTo(x + 12 - lean * 0.4, (hipY + shoulderY) / 2, x + 12 - lean, shoulderY + 4);
  ctx.stroke();
  // Head + flat cap.
  const hx = x - lean + 4, hy = shoulderY - 20;
  ctx.fillStyle = '#c98d5f';
  ctx.beginPath(); ctx.arc(hx, hy, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#33413a';
  ctx.beginPath(); ctx.ellipse(hx + 2, hy - 10, 19, 8, -0.08, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillRect(hx + 8, hy - 12, 20, 5);
  // Arms reaching to the rod handle.
  const gripX = x + 58 - lean * 0.4, gripY = shoulderY + 26;
  ctx.strokeStyle = '#6d4022';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(x - lean + 8, shoulderY + 6);
  ctx.quadraticCurveTo(x + 34, shoulderY + 30, gripX, gripY);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - lean + 4, shoulderY + 14);
  ctx.quadraticCurveTo(x + 26, shoulderY + 48, gripX - 16, gripY + 14);
  ctx.stroke();
  ctx.fillStyle = '#c98d5f';
  ctx.beginPath(); ctx.arc(gripX, gripY, 8, 0, Math.PI * 2); ctx.fill();

  // The rod: cork handle, blank bending under load, guides, tip.
  const buttX = gripX - 34, buttY = gripY + 20;
  const tipX = gripX + 252 - rodBend * 66;
  const tipY = gripY - 196 + rodBend * 92;
  const ctrlX = gripX + 150, ctrlY = gripY - 150 + rodBend * 30;
  ctx.strokeStyle = '#8a5a34';
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(buttX, buttY); ctx.lineTo(gripX + 22, gripY - 8); ctx.stroke();
  ctx.strokeStyle = '#2c3438';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(gripX + 18, gripY - 7);
  ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,205,130,0.7)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(gripX + 18, gripY - 9);
  ctx.quadraticCurveTo(ctrlX, ctrlY - 2, tipX, tipY - 2);
  ctx.stroke();
  // Reel.
  ctx.fillStyle = '#3a4248';
  ctx.beginPath(); ctx.arc(gripX + 4, gripY + 16, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c8ccd0';
  ctx.beginPath(); ctx.arc(gripX + 4, gripY + 16, 6, 0, Math.PI * 2); ctx.fill();
  void t;
  return { tipX, tipY, gripX, gripY };
}

export function drawLine(ctx, tip, target, taut, t) {
  // Sagging when slack, a straight singing line when the fish is on.
  const midX = (tip.x + target.x) / 2;
  const dist = Math.hypot(target.x - tip.x, target.y - tip.y);
  const sag = (1 - taut) * Math.min(120, dist * 0.22) - taut * 16;
  const midY = (tip.y + target.y) / 2 + sag + Math.sin(t * 3) * (1 - taut) * 3;
  ctx.strokeStyle = taut > 0.7 ? 'rgba(255,240,200,0.95)' : 'rgba(235,245,240,0.75)';
  ctx.lineWidth = taut > 0.7 ? 2.6 : 1.8;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo(midX, midY, target.x, target.y);
  ctx.stroke();
  if (taut > 0.75) { // strain shimmer along a loaded line
    ctx.strokeStyle = 'rgba(255,190,110,0.5)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(midX, midY, target.x, target.y);
    ctx.stroke();
  }
}

export function drawBobber(ctx, x, y, dipped) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#f3ead2';
  ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#d8432f';
  ctx.beginPath(); ctx.arc(0, 0, 11, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f7c46a';
  ctx.fillRect(-2.4, -26, 4.8, 17);
  ctx.fillStyle = '#d8432f';
  ctx.beginPath(); ctx.arc(0, -28, 5, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (dipped > 2) {
    ctx.strokeStyle = 'rgba(230,250,246,0.8)';
    ctx.lineWidth = 2.4;
    for (let r = 1; r <= 3; r++) {
      ctx.beginPath();
      ctx.ellipse(x, y + 4, r * 22 + dipped, r * 6 + 3, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}
