// scene-bakery.js — Scene 5: Crumb & Candle Bakery Street before opening.
// Eleven changes hide in the windows, awnings and breakfast things.

import {
  INK, PAPER, GOLD, EMBER, ROSE, TEAL, DEEP_TEAL,
  skyWash, paperGrain, disc, ellipse, tri, quad, line, curve,
  fillRR, strokeRR, label, signBoard, awning, lantern, makeRng, drawWren,
} from './palette.js';

function croissant(ctx, x, y, s, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = '#e0a458';
  ctx.beginPath();
  ctx.arc(0, 4 * s, 15 * s, Math.PI * 1.05, Math.PI * 1.95);
  ctx.arc(0, -2 * s, 10 * s, Math.PI * 1.95, Math.PI * 1.05, true);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(140,84,32,0.65)';
  ctx.lineWidth = 2 * s;
  for (const fx of [-9, -3.4, 3.4, 9]) {
    ctx.beginPath();
    ctx.moveTo(fx * s, -8 * s);
    ctx.quadraticCurveTo(fx * 1.15 * s, 0, fx * 1.3 * s, 6 * s);
    ctx.stroke();
  }
  ellipse(ctx, 0, -5 * s, 6 * s, 3.4 * s, 'rgba(255,230,180,0.8)');
  ctx.restore();
}

function loaf(ctx, x, y, s, colour = '#d8954f') {
  ellipse(ctx, x, y, 24 * s, 13 * s, colour);
  ellipse(ctx, x, y - 4 * s, 20 * s, 10 * s, '#e8b87d');
  ctx.strokeStyle = 'rgba(140,84,32,0.7)';
  ctx.lineWidth = 2.4 * s;
  for (const fx of [-11, 0, 11]) {
    ctx.beginPath();
    ctx.moveTo((fx - 4) * s + x, y - 11 * s);
    ctx.quadraticCurveTo(x + fx * s, y - 6 * s, x + (fx + 4) * s, y - 11 * s);
    ctx.stroke();
  }
}

function layerCake(ctx, x, y, cherries) {
  // stand
  line(ctx, x, y + 26, x, y + 44, GOLD, 5);
  ellipse(ctx, x, y + 46, 30, 6, GOLD);
  ellipse(ctx, x, y + 26, 46, 8, '#f2e3c8');
  // three tiers with dripping icing
  const tiers = [[40, ROSE], [31, PAPER], [22, '#8c2f39']];
  let ty = y + 24;
  for (const [tw, tc] of tiers) {
    fillRR(ctx, x - tw, ty - 24, tw * 2, 24, 5, tc);
    ctx.fillStyle = tc === PAPER ? ROSE : PAPER;
    ctx.beginPath();
    ctx.moveTo(x - tw, ty - 24);
    ctx.lineTo(x + tw, ty - 24);
    ctx.lineTo(x + tw, ty - 17);
    for (let i = 0; i < 6; i++) {
      const dx = x + tw - (i + 0.5) * (tw * 2 / 6);
      ctx.quadraticCurveTo(dx, ty - 9 - (i % 2) * 4, dx - tw / 6, ty - 17);
    }
    ctx.closePath();
    ctx.fill();
    ty -= 24;
  }
  for (let i = 0; i < cherries; i++) {
    const cx = x + (i - (cherries - 1) / 2) * 17;
    disc(ctx, cx, ty - 4, 6.4, '#c22f4e');
    ellipse(ctx, cx - 2, ty - 6.4, 2.2, 1.6, 'rgba(255,255,255,0.8)', -0.6);
    curve(ctx, cx, ty - 9, cx + 4, ty - 16, cx + 8, ty - 17, '#2e7d4f', 2);
  }
}

function streetLamp(ctx, x, yBase, glowColour) {
  line(ctx, x, yBase, x, yBase - 150, INK, 5);
  curve(ctx, x, yBase - 150, x + 16, yBase - 158, x + 22, yBase - 140, INK, 4);
  disc(ctx, x + 22, yBase - 122, 30, glowColour.replace(')', ',0.28)').replace('rgb', 'rgba'));
  fillRR(ctx, x + 11, yBase - 138, 22, 30, 6, glowColour);
  strokeRR(ctx, x + 11, yBase - 138, 22, 30, 6, INK, 2.6);
  tri(ctx, x + 7, yBase - 138, x + 37, yBase - 138, x + 22, yBase - 152, EMBER);
  disc(ctx, x + 22, yBase - 123, 5.4, GOLD);
  fillRR(ctx, x - 9, yBase - 5, 18, 7, 3, INK);
  // hanging flower basket on the post
  curve(ctx, x, yBase - 96, x - 20, yBase - 100, x - 24, yBase - 88, INK, 3);
  quad(ctx, [[x - 40, yBase - 88], [x - 8, yBase - 88], [x - 14, yBase - 70], [x - 34, yBase - 70]], '#8a5a44');
  for (const [fx, fc] of [[-34, ROSE], [-24, GOLD], [-14, EMBER]]) {
    disc(ctx, x + fx, yBase - 92, 6, fc);
    disc(ctx, x + fx, yBase - 92, 2.4, PAPER);
  }
}

function bicycle(ctx, x, y, spokes) {
  const wheel = (wx) => {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.arc(wx, y, 30, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 1.7;
    ctx.strokeStyle = 'rgba(43,29,58,0.75)';
    for (let i = 0; i < spokes; i++) {
      const a = (i / spokes) * Math.PI * 2;
      line(ctx, wx, y, wx + Math.cos(a) * 28, y + Math.sin(a) * 28, 'rgba(43,29,58,0.75)', 1.7);
    }
    disc(ctx, wx, y, 4.4, GOLD);
  };
  wheel(x - 44);
  wheel(x + 48);
  // frame in bakery teal
  line(ctx, x - 44, y, x - 8, y - 40, TEAL, 5);
  line(ctx, x - 8, y - 40, x + 38, y - 44, TEAL, 5);
  line(ctx, x + 38, y - 44, x + 48, y, TEAL, 5);
  line(ctx, x - 8, y - 40, x + 6, y - 2, TEAL, 5);
  line(ctx, x + 6, y - 2, x - 44, y, TEAL, 4.4);
  line(ctx, x + 6, y - 2, x + 48, y, TEAL, 4);
  disc(ctx, x + 6, y - 2, 8, GOLD);
  // saddle, handlebar, basket of baguettes
  line(ctx, x - 14, y - 46, x + 2, y - 46, '#5b3a29', 6);
  curve(ctx, x + 38, y - 44, x + 46, y - 58, x + 34, y - 62, INK, 4);
  quad(ctx, [[x + 44, y - 52], [x + 78, y - 52], [x + 72, y - 26], [x + 50, y - 26]], '#c98d5a');
  for (let i = 0; i < 4; i++) line(ctx, x + 48 + i * 8, y - 52, x + 50 + i * 8, y - 28, 'rgba(43,29,58,0.4)', 2);
  loaf(ctx, x + 56, y - 60, 0.72);
  loaf(ctx, x + 70, y - 56, 0.62, '#c97e3f');
}

function bakeryCat(ctx, x, y, collar) {
  ellipse(ctx, x, y, 21, 15, '#e8e0d0');
  ellipse(ctx, x - 8, y - 4, 9, 7, '#c9b8a3');
  disc(ctx, x + 17, y - 14, 12, '#e8e0d0');
  tri(ctx, x + 7, y - 22, x + 11, y - 34, x + 16, y - 23, '#e8e0d0');
  tri(ctx, x + 19, y - 24, x + 26, y - 33, x + 28, y - 20, '#e8e0d0');
  tri(ctx, x + 10, y - 24, x + 12, y - 30, x + 15, y - 24, ROSE);
  disc(ctx, x + 20, y - 15, 2.2, INK);
  disc(ctx, x + 27, y - 11, 2.4, ROSE);
  curve(ctx, x - 19, y + 9, x - 38, y + 6, x - 34, y - 14, '#e8e0d0', 7);
  curve(ctx, x - 36, y - 6, x - 35, y - 12, x - 34, y - 14, '#c9b8a3', 7);
  // the collar, repainted in the twin
  ctx.strokeStyle = collar;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(x + 14, y - 6, 10, 0.5, Math.PI * 1.15);
  ctx.stroke();
  disc(ctx, x + 17, y + 4, 3.6, GOLD);
  line(ctx, x + 12, y + 13, x + 26, y + 13, '#e8e0d0', 5.4);
}

export function drawBakery(ctx, W, H, changed) {
  // first light over the rooftops
  skyWash(ctx, W, H, '#8a6bb8', '#f6c98b');
  disc(ctx, 84, 66, 30, 'rgba(255,217,138,0.4)');
  disc(ctx, 84, 66, 21, '#ffe9b8');
  const rnd = makeRng(31);
  for (let i = 0; i < 7; i++) {
    const gx = 180 + rnd() * 380;
    const gy = 30 + rnd() * 60;
    curve(ctx, gx - 7, gy, gx - 2, gy - 5, gx, gy, INK, 2);
    curve(ctx, gx, gy, gx + 2, gy - 5, gx + 7, gy, INK, 2);
  }

  // --- left house with the curtained window ---
  fillRR(ctx, 16, 150, 150, 282, 4, '#e8b4a0');
  tri(ctx, 8, 152, 174, 152, 91, 92, '#8c4a5a');
  fillRR(ctx, 128, 96, 18, 40, 3, '#8a5a44');
  // curtained window — spots become stripes in the twin
  fillRR(ctx, 116, 166, 68, 62, 5, '#ffd98a');
  strokeRR(ctx, 116, 166, 68, 62, 5, INK, 3);
  ctx.save();
  ctx.beginPath();
  ctx.rect(116, 166, 68, 62);
  ctx.clip();
  for (const side of [0, 1]) {
    const cx = side ? 162 : 116;
    ctx.fillStyle = ROSE;
    ctx.beginPath();
    ctx.moveTo(cx, 166);
    ctx.lineTo(cx + (side ? 22 : 22), 166);
    ctx.quadraticCurveTo(cx + 11, 200, cx + (side ? 22 : 0), 228);
    ctx.lineTo(cx, 228);
    ctx.closePath();
    ctx.fill();
    if (changed.has('window-curtain')) {
      for (let i = 0; i < 4; i++) line(ctx, cx + 3 + i * 6, 166, cx + 3 + i * 6, 228, PAPER, 2.6);
    } else {
      for (let i = 0; i < 6; i++) disc(ctx, cx + 5 + (i % 3) * 8, 178 + Math.floor(i / 3) * 26, 2.6, PAPER);
    }
  }
  ctx.restore();
  line(ctx, 150, 166, 150, 228, INK, 2.6);
  // round attic window and door
  disc(ctx, 62, 196, 17, INK);
  disc(ctx, 62, 196, 13.5, '#ffe3a1');
  line(ctx, 48.5, 196, 75.5, 196, INK, 2.2);
  line(ctx, 62, 182.5, 62, 209.5, INK, 2.2);
  fillRR(ctx, 38, 344, 46, 88, 16, DEEP_TEAL);
  disc(ctx, 74, 390, 3.4, GOLD);
  signBoard(ctx, 100, 256, 62, 24, PAPER, 'No. 9', '#8c2f39', 14);

  // --- the bakery itself, centre ---
  fillRR(ctx, 176, 140, 232, 292, 4, '#f2d5a0');
  tri(ctx, 166, 142, 418, 142, 292, 76, '#16697a');
  // chimney smoke curls one way, or the other
  fillRR(ctx, 368, 84, 20, 44, 3, '#8a5a44');
  const curl = changed.has('chimney-smoke') ? -1 : 1;
  curve(ctx, 378, 80, 378 + 16 * curl, 58, 378 + 4 * curl, 38, 'rgba(247,234,210,0.85)', 6);
  curve(ctx, 378 + 4 * curl, 38, 378 - 10 * curl, 22, 378 + 12 * curl, 8, 'rgba(247,234,210,0.6)', 5);
  // the great sign — a letter short in the twin
  signBoard(ctx, 186, 98, 212, 44, '#8c2f39',
    changed.has('sign-letter') ? 'CRUM & CANDLE' : 'CRUMB & CANDLE', '#ffe9b8', 21);
  label(ctx, '· BAKED AT DAWN ·', 292, 156, 11, '#8c2f39');
  // upper windows with flower box; one flower changes colour
  for (const wx of [212, 292, 372]) {
    fillRR(ctx, wx - 24, 172, 48, 56, 5, '#ffd98a');
    strokeRR(ctx, wx - 24, 172, 48, 56, 5, INK, 2.8);
    line(ctx, wx, 172, wx, 228, INK, 2.4);
    line(ctx, wx - 24, 200, wx + 24, 200, INK, 2.4);
  }
  fillRR(ctx, 262, 252, 156, 16, 4, '#8a5a44');
  const boxFlowers = [ROSE, GOLD, EMBER, '#7a5af8', ROSE, GOLD, EMBER];
  boxFlowers.forEach((fc, i) => {
    const fx = 278 + i * 21;
    const colour = i === 3 && changed.has('flower-box') ? TEAL : fc;
    disc(ctx, fx, 250, 7.4, colour);
    disc(ctx, fx, 250, 2.8, PAPER);
    ellipse(ctx, fx + 7, 258, 6, 3, '#3f9e63', 0.5);
  });
  // shop window: croissants, cake, loaves behind glass
  fillRR(ctx, 192, 282, 200, 118, 7, '#ffe9c4');
  strokeRR(ctx, 192, 282, 200, 118, 7, INK, 3.4);
  line(ctx, 292, 282, 292, 400, INK, 3);
  awning(ctx, 186, 252, 212, 30, EMBER, PAPER, 9);
  // croissant tray in the left pane — two extra in the twin
  ellipse(ctx, 242, 340, 46, 9, '#c9d4dc');
  croissant(ctx, 220, 328, 1, -0.2);
  croissant(ctx, 250, 324, 1.05, 0.15);
  croissant(ctx, 236, 310, 0.95, 0.5);
  if (changed.has('croissant-count')) {
    croissant(ctx, 204, 316, 0.9, -0.6);
    croissant(ctx, 272, 314, 0.9, 0.7);
  }
  label(ctx, 'CROISSANTS', 242, 360, 11, '#8c2f39');
  loaf(ctx, 228, 384, 0.85);
  loaf(ctx, 262, 386, 0.78, '#c97e3f');
  // the celebration cake in the right pane — a cherry short in the twin
  layerCake(ctx, 342, 330, changed.has('cake-cherry') ? 2 : 3);
  label(ctx, 'SOURDOUGH', 242, 398, 10.5, '#8c2f39');
  // glass shine
  quad(ctx, [[206, 392], [248, 290], [272, 290], [230, 392]], 'rgba(255,255,255,0.20)');
  quad(ctx, [[312, 392], [344, 290], [358, 290], [326, 392]], 'rgba(255,255,255,0.16)');

  // --- right house with striped awning and bread sign ---
  fillRR(ctx, 418, 158, 150, 274, 4, '#a8c8b8');
  tri(ctx, 410, 160, 576, 160, 493, 102, '#5d4470');
  fillRR(ctx, 462, 108, 17, 36, 3, '#8a5a44');
  for (const wx of [452, 520]) {
    fillRR(ctx, wx - 19, 178, 38, 46, 5, '#ffd98a');
    strokeRR(ctx, wx - 19, 178, 38, 46, 5, INK, 2.6);
    line(ctx, wx, 178, wx, 224, INK, 2.2);
  }
  // awning stripes swap order in the twin
  if (changed.has('awning-stripes')) awning(ctx, 424, 196, 140, 36, PAPER, TEAL, 8);
  else awning(ctx, 424, 196, 140, 36, TEAL, PAPER, 8);
  fillRR(ctx, 436, 244, 116, 92, 6, '#ffe9c4');
  strokeRR(ctx, 436, 244, 116, 92, 6, INK, 3);
  // jars of jam in the window
  for (let i = 0; i < 4; i++) {
    const jx = 456 + i * 27;
    fillRR(ctx, jx - 9, 282, 18, 26, 5, [ROSE, EMBER, GOLD, '#7a5af8'][i]);
    fillRR(ctx, jx - 10, 276, 20, 8, 3, PAPER);
    disc(ctx, jx, 296, 4, 'rgba(247,234,210,0.85)');
  }
  loaf(ctx, 470, 322, 0.8);
  croissant(ctx, 522, 320, 0.9, 0.3);
  // hanging bread sign, flipped in the twin
  line(ctx, 452, 300, 452, 282, INK, 3);
  ctx.save();
  ctx.translate(452, 322);
  ctx.scale(changed.has('bread-sign') ? -1 : 1, 1);
  fillRR(ctx, -34, -20, 68, 40, 8, '#8c2f39');
  strokeRR(ctx, -34, -20, 68, 40, 8, GOLD, 2.6);
  loaf(ctx, -6, 2, 0.78);
  label(ctx, 'FRESH', 16, -8, 10, '#ffe9b8');
  ctx.restore();
  fillRR(ctx, 486, 356, 44, 76, 14, '#8c2f39');
  disc(ctx, 520, 396, 3.2, GOLD);

  // --- street level ---
  ctx.fillStyle = '#7a6488';
  ctx.fillRect(0, 432, W, H - 432);
  const cob = makeRng(47);
  for (let i = 0; i < 56; i++) {
    ellipse(ctx, cob() * W, 440 + cob() * 48, 13 + cob() * 9, 5.4, 'rgba(43,29,58,0.18)');
  }
  // bunting across the street and a lantern pair
  lantern(ctx, 196, 196, 14, ROSE);
  lantern(ctx, 404, 190, 14, GOLD);
  // the street lamp — teal glow in the twin
  streetLamp(ctx, 44, 452, changed.has('lamp-colour') ? 'rgb(63,191,174)' : 'rgb(255,227,161)');
  // bicycle with fewer spokes in the twin
  bicycle(ctx, 120, 436, changed.has('bicycle-wheel') ? 6 : 12);
  // crates of flour sacks by the bakery door
  for (const [sx, sy] of [[404, 420], [430, 424], [417, 398]]) {
    ellipse(ctx, sx, sy, 17, 14, '#f2e3c8');
    curve(ctx, sx - 12, sy - 6, sx, sy - 12, sx + 12, sy - 6, '#d8c9a8', 2.6);
    label(ctx, 'FLOUR', sx, sy + 2, 8.5, '#8a7396');
  }
  // the bakery cat, collar repainted
  bakeryCat(ctx, 500, 404, changed.has('cat-collar') ? TEAL : EMBER);
  ellipse(ctx, 500, 424, 34, 6, 'rgba(43,29,58,0.25)');
  // Wren arriving for the first batch
  drawWren(ctx, 318, 396, 0.9);
  paperGrain(ctx, W, H, 60606);
}
