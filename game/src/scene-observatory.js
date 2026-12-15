// scene-observatory.js — Scene 4: Observatory of Brass & Stars, past midnight.
// Ten changes hide in the charts, gears and candlelight.

import {
  INK, PAPER, GOLD, EMBER, ROSE, TEAL, DEEP_TEAL,
  skyWash, paperGrain, starField, disc, ellipse, tri, quad, line, curve,
  fillRR, strokeRR, label, signBoard, makeRng, drawWren,
} from './palette.js';

function gear(ctx, x, y, r, teeth, colour, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = colour;
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    ctx.save();
    ctx.rotate(a);
    ctx.fillRect(r * 0.82, -r * 0.14, r * 0.34, r * 0.28);
    ctx.restore();
  }
  disc(ctx, 0, 0, r, colour);
  disc(ctx, 0, 0, r * 0.62, 'rgba(43,29,58,0.28)');
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    disc(ctx, Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42, r * 0.17, '#241a3d');
  }
  disc(ctx, 0, 0, r * 0.2, GOLD);
  disc(ctx, 0, 0, r * 0.09, INK);
  ctx.restore();
}

function candle(ctx, x, y, h, wax = '#f2e3c8') {
  disc(ctx, x, y - h - 12, 17, 'rgba(255,196,96,0.28)');
  fillRR(ctx, x - 7, y - h, 14, h, 4, wax);
  ellipse(ctx, x, y - h, 7, 3.4, '#fff6e0');
  // drips
  curve(ctx, x - 6, y - h + 2, x - 8, y - h + 14, x - 5, y - h + 20, wax, 3.4);
  curve(ctx, x + 6, y - h + 2, x + 8, y - h + 10, x + 5, y - h + 15, wax, 3);
  ellipse(ctx, x, y - h - 11, 4.6, 8.4, GOLD);
  ellipse(ctx, x, y - h - 9, 2.4, 5, '#fff3c4');
  ellipse(ctx, x, y + 2, 13, 4.4, '#8a5a44');
}

function bookRow(ctx, x, y, count, seed, swapIndex = -1) {
  const rnd = makeRng(seed);
  const spines = ['#8c2f39', TEAL, '#5d4470', EMBER, DEEP_TEAL, ROSE, '#2e7d4f', GOLD];
  let bx = x;
  for (let i = 0; i < count; i++) {
    const bw = 15 + rnd() * 8;
    const bh = 44 + rnd() * 16;
    let colour = spines[Math.floor(rnd() * spines.length)];
    if (i === swapIndex) colour = '#7a5af8';
    fillRR(ctx, bx, y - bh, bw, bh, 2.5, colour);
    line(ctx, bx + 3, y - bh + 8, bx + bw - 3, y - bh + 8, 'rgba(247,234,210,0.8)', 2);
    line(ctx, bx + 3, y - 9, bx + bw - 3, y - 9, 'rgba(247,234,210,0.8)', 2);
    disc(ctx, bx + bw / 2, y - bh / 2, 3, 'rgba(247,234,210,0.85)');
    bx += bw + 2.5;
  }
  return bx;
}

function owl(ctx, x, y, s) {
  ellipse(ctx, x, y, 17 * s, 22 * s, '#8a5a44');
  ellipse(ctx, x, y + 7 * s, 12 * s, 14 * s, '#d8b48f');
  for (let r = 0; r < 3; r++) {
    for (let i = -1; i <= 1; i++) {
      ctx.strokeStyle = 'rgba(107,70,50,0.7)';
      ctx.lineWidth = 1.8 * s;
      ctx.beginPath();
      ctx.arc(x + i * 8 * s, y + (2 + r * 8) * s, 4.4 * s, 0.2, Math.PI - 0.2);
      ctx.stroke();
    }
  }
  disc(ctx, x - 8 * s, y - 13 * s, 8.4 * s, '#f2e3c8');
  disc(ctx, x + 8 * s, y - 13 * s, 8.4 * s, '#f2e3c8');
  disc(ctx, x - 8 * s, y - 13 * s, 3.6 * s, INK);
  disc(ctx, x + 8 * s, y - 13 * s, 3.6 * s, INK);
  disc(ctx, x - 9.4 * s, y - 14.6 * s, 1.3 * s, PAPER);
  disc(ctx, x + 6.6 * s, y - 14.6 * s, 1.3 * s, PAPER);
  tri(ctx, x - 3.4 * s, y - 7 * s, x + 3.4 * s, y - 7 * s, x, y - 2 * s, GOLD);
  tri(ctx, x - 15 * s, y - 20 * s, x - 10 * s, y - 30 * s, x - 5 * s, y - 20 * s, '#6b4632');
  tri(ctx, x + 15 * s, y - 20 * s, x + 10 * s, y - 30 * s, x + 5 * s, y - 20 * s, '#6b4632');
  line(ctx, x - 7 * s, y + 22 * s, x - 7 * s, y + 27 * s, GOLD, 2.6 * s);
  line(ctx, x + 7 * s, y + 22 * s, x + 7 * s, y + 27 * s, GOLD, 2.6 * s);
}

function telescope(ctx, x, y, tilt) {
  // tripod
  line(ctx, x, y, x - 44, y + 96, '#6b4632', 7);
  line(ctx, x, y, x + 8, y + 100, '#6b4632', 7);
  line(ctx, x, y, x + 52, y + 92, '#6b4632', 7);
  line(ctx, x - 30, y + 64, x + 36, y + 62, '#8a5a44', 4);
  disc(ctx, x, y, 13, GOLD);
  disc(ctx, x, y, 6, INK);
  // brass tube angled at the sky; the twin tilts it further
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  const tube = ctx.createLinearGradient(0, -17, 0, 17);
  tube.addColorStop(0, '#f6c453');
  tube.addColorStop(0.5, '#c98a2d');
  tube.addColorStop(1, '#8a5a1d');
  ctx.fillStyle = tube;
  fillRR(ctx, -34, -16, 150, 32, 12, '#c98a2d');
  ctx.fillStyle = tube;
  rrPath(ctx, -34, -16, 150, 32, 12);
  ctx.fill();
  fillRR(ctx, 96, -19, 26, 38, 8, '#8c2f39');
  ellipse(ctx, 122, 0, 7, 16, '#bfe3ea');
  ellipse(ctx, 122, 0, 4, 10, DEEP_TEAL);
  fillRR(ctx, -52, -9, 20, 18, 6, INK);
  for (const bx of [-6, 34, 72]) fillRR(ctx, bx, -17, 9, 34, 3, '#8a5a1d');
  // finder scope on top
  fillRR(ctx, 30, -30, 56, 11, 5, '#8a5a1d');
  ellipse(ctx, 86, -24.5, 4, 5.4, '#bfe3ea');
  ctx.restore();
}

function rrPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawObservatory(ctx, W, H, changed) {
  // stone walls and a great arched window onto the night
  skyWash(ctx, W, H, '#2e2140', '#1d1436');
  const stone = makeRng(17);
  for (let i = 0; i < 46; i++) {
    strokeRR(ctx, stone() * W, stone() * H, 44 + stone() * 40, 22, 5, 'rgba(247,234,210,0.06)', 2);
  }
  // window arch
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(70, 240);
  ctx.lineTo(70, 130);
  ctx.arc(292, 130, 222, Math.PI, 0);
  ctx.lineTo(514, 240);
  ctx.closePath();
  ctx.clip();
  skyWash(ctx, W, 260, '#14102e', '#3a2a63');
  starField(ctx, W, 240, 2024, 130);
  // a named constellation; one extra star joins it in the twin
  const constellation = [[86, 108], [118, 76], [158, 92], [196, 58], [238, 78]];
  ctx.strokeStyle = 'rgba(255,233,184,0.65)';
  ctx.lineWidth = 1.8;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  constellation.forEach(([sx, sy], i) => (i ? ctx.lineTo(sx, sy) : ctx.moveTo(sx, sy)));
  ctx.stroke();
  ctx.setLineDash([]);
  for (const [sx, sy] of constellation) {
    disc(ctx, sx, sy, 4.4, '#ffe9b8');
    line(ctx, sx - 9, sy, sx + 9, sy, 'rgba(255,233,184,0.8)', 1.6);
    line(ctx, sx, sy - 9, sx, sy + 9, 'rgba(255,233,184,0.8)', 1.6);
  }
  if (changed.has('star-count')) {
    disc(ctx, 130, 84, 5.2, '#ffe9b8');
    line(ctx, 119, 84, 141, 84, 'rgba(255,233,184,0.9)', 1.8);
    line(ctx, 130, 73, 130, 95, 'rgba(255,233,184,0.9)', 1.8);
  }
  label(ctx, 'THE LANTERN', 162, 122, 12, 'rgba(255,233,184,0.85)');
  // ringed planet — ringless in the twin
  disc(ctx, 452, 104, 26, '#d95d7b');
  ellipse(ctx, 444, 96, 12, 7, 'rgba(255,255,255,0.35)', -0.5);
  ctx.strokeStyle = 'rgba(146,64,90,0.8)';
  ctx.lineWidth = 3;
  for (const fy of [-10, 2, 13]) {
    ctx.beginPath();
    ctx.ellipse(452, 104 + fy, 23, 7, 0, 0.3, Math.PI - 0.3);
    ctx.stroke();
  }
  if (!changed.has('planet-ring')) {
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(452, 108, 46, 13, -0.32, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(242,181,68,0.55)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(452, 108, 55, 16, -0.32, 0, Math.PI * 2);
    ctx.stroke();
  }
  // the moon changes phase in the twin
  disc(ctx, 540, 60, 21, '#ffe9b8');
  disc(ctx, 540 - (changed.has('moon-phase') ? -11 : 11), 54, 18, '#1d1740');
  disc(ctx, 546, 68, 3.4, 'rgba(201,168,118,0.7)');
  ctx.restore();
  // window frame and mullions
  ctx.strokeStyle = '#8a5a44';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(70, 244);
  ctx.lineTo(70, 130);
  ctx.arc(292, 130, 222, Math.PI, 0);
  ctx.lineTo(514, 244);
  ctx.stroke();
  line(ctx, 292, -88, 292, 244, 'rgba(138,90,68,0.85)', 6);
  line(ctx, 70, 168, 514, 168, 'rgba(138,90,68,0.7)', 5);
  fillRR(ctx, 52, 240, 480, 14, 4, '#6b4632');

  // star chart pinned left — a star renamed in the twin
  fillRR(ctx, 96, 252, 168, 104, 5, PAPER);
  strokeRR(ctx, 96, 252, 168, 104, 5, INK, 2.6);
  disc(ctx, 104, 260, 4, EMBER);
  disc(ctx, 256, 260, 4, EMBER);
  label(ctx, changed.has('chart-letter') ? 'VEGAR' : 'VEGA', 180, 276, 19, '#5d4470');
  const chartStars = [[122, 306], [152, 292], [186, 310], [216, 294], [240, 318], [140, 332], [204, 336]];
  ctx.strokeStyle = 'rgba(93,68,112,0.6)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([4, 4]);
  ctx.beginPath();
  chartStars.forEach(([sx, sy], i) => (i ? ctx.lineTo(sx, sy) : ctx.moveTo(sx, sy)));
  ctx.stroke();
  ctx.setLineDash([]);
  for (const [sx, sy] of chartStars) disc(ctx, sx, sy, 3.6, GOLD);
  label(ctx, 'summer triangle', 180, 348, 11, '#8a7396', 'center', 'italic');

  // the globe on its stand — a continent drifts
  line(ctx, 150, 232, 150, 252, '#6b4632', 6);
  quad(ctx, [[122, 254], [178, 254], [166, 240], [134, 240]], '#8a5a44');
  disc(ctx, 150, 192, 40, DEEP_TEAL);
  const drift = changed.has('globe-land') ? 17 : 0;
  ellipse(ctx, 134 + drift, 176, 19, 13, '#57b877', -0.4);
  ellipse(ctx, 166 - drift * 0.4, 206, 15, 11, '#7fc98f', 0.5);
  ellipse(ctx, 128, 208, 11, 8, '#3f9e63', 0.3);
  ctx.strokeStyle = 'rgba(247,234,210,0.4)';
  ctx.lineWidth = 1.6;
  for (const fy of [-22, 0, 22]) {
    ctx.beginPath();
    ctx.ellipse(150, 192 + fy, 38 - Math.abs(fy) * 0.5, 9, 0, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.ellipse(150, 192, 44, 44, 0.42, Math.PI * 0.9, Math.PI * 1.75);
  ctx.stroke();
  disc(ctx, 150, 192, 40, 'rgba(0,0,0,0)');

  // floor boards
  ctx.fillStyle = '#3a2a52';
  ctx.fillRect(0, 452, W, H - 452);
  for (let i = 0; i < 9; i++) line(ctx, i * 72, 452, i * 72 - 18, H, 'rgba(20,12,36,0.6)', 3);
  ellipse(ctx, 300, 472, 190, 17, 'rgba(140,47,57,0.55)');
  ellipse(ctx, 300, 472, 160, 12, 'rgba(242,181,68,0.25)');

  // bookshelf with two rows; one spine repainted in the twin
  fillRR(ctx, 176, 372, 196, 92, 5, '#5b3a29');
  fillRR(ctx, 184, 380, 180, 76, 3, '#2e2140');
  bookRow(ctx, 190, 418, 8, 55, changed.has('book-spine') ? 3 : -1);
  fillRR(ctx, 184, 418, 180, 7, 2, '#8a5a44');
  bookRow(ctx, 190, 456, 7, 91);
  // an hourglass and astrolabe on top of the shelf
  tri(ctx, 206, 344, 228, 344, 217, 362, 'rgba(190,225,220,0.75)');
  tri(ctx, 206, 380, 228, 380, 217, 362, 'rgba(190,225,220,0.75)');
  tri(ctx, 211, 352, 223, 352, 217, 362, GOLD);
  fillRR(ctx, 202, 340, 30, 6, 3, '#8a5a44');
  fillRR(ctx, 202, 378, 30, 6, 3, '#8a5a44');
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  for (const rot of [0, 0.7, 1.4]) {
    ctx.beginPath();
    ctx.ellipse(322, 348, 25, 10, rot, 0, Math.PI * 2);
    ctx.stroke();
  }
  disc(ctx, 322, 348, 7, EMBER);

  // clockwork gears under the window; one turns copper
  gear(ctx, 292, 330, 26, 9, '#c98a2d', 0.3);
  gear(ctx, 330, 372, 31, 10, changed.has('gear-colour') ? '#b87333' : GOLD, 0.12);
  gear(ctx, 374, 338, 21, 8, '#a9714b', 0.55);

  // the great telescope, tilted further in the twin
  telescope(ctx, 430, 300, changed.has('telescope-angle') ? -0.78 : -0.52);
  // star maps and a stool by the telescope
  fillRR(ctx, 486, 420, 62, 42, 4, PAPER);
  strokeRR(ctx, 486, 420, 62, 42, 4, INK, 2.2);
  for (const [sx, sy] of [[500, 434], [518, 428], [534, 440], [508, 450]]) disc(ctx, sx, sy, 3, GOLD);
  label(ctx, 'LYRA', 517, 436, 10, '#5d4470');
  fillRR(ctx, 356, 428, 40, 9, 3, '#8a5a44');
  line(ctx, 362, 437, 358, 462, INK, 4);
  line(ctx, 390, 437, 394, 462, INK, 4);

  // candles on the left desk — one extra in the twin
  fillRR(ctx, 36, 424, 128, 12, 3, '#6b4632');
  line(ctx, 48, 436, 48, 470, '#5b3a29', 7);
  line(ctx, 152, 436, 152, 470, '#5b3a29', 7);
  candle(ctx, 66, 424, 44);
  candle(ctx, 96, 424, 58);
  candle(ctx, 126, 424, 38);
  if (changed.has('candle-count')) candle(ctx, 96, 424, 84, '#f2d5e0');
  // open logbook and quill
  quad(ctx, [[104, 418], [140, 410], [140, 424], [104, 430]], PAPER);
  quad(ctx, [[140, 410], [174, 418], [174, 430], [140, 424]], '#f2e3c8');
  for (let i = 0; i < 3; i++) line(ctx, 110, 417 + i * 4, 134, 413 + i * 4, '#8a7396', 1.8);

  // the owl's perch, right side — empty in the twin
  line(ctx, 548, 470, 548, 356, '#6b4632', 7);
  line(ctx, 520, 356, 560, 350, '#8a5a44', 6);
  quad(ctx, [[528, 470], [568, 470], [556, 452], [540, 452]], '#5b3a29');
  if (!changed.has('owl-gone')) owl(ctx, 520, 322, 1.0);
  signBoard(ctx, 486, 262, 88, 26, '#5d4470', 'HUSH', PAPER, 13);
  // Wren taking notes
  drawWren(ctx, 238, 384, 0.84);
  paperGrain(ctx, W, H, 9090);
}
