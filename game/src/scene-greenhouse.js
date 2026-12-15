// scene-greenhouse.js — Scene 3: Fernwick Greenhouse in the rain.
// Nine changes grow among the ferns, pots and glass panes.

import {
  INK, PAPER, GOLD, EMBER, ROSE, TEAL,
  skyWash, paperGrain, disc, ellipse, tri, quad, line, curve,
  fillRR, strokeRR, label, signBoard, pottedPlant, makeRng, drawWren,
} from './palette.js';

const GREENS = ['#2e7d4f', '#3f9e63', '#57b877', '#1f5c3d', '#7fc98f'];

function fern(ctx, x, y, s, colour) {
  for (let i = -4; i <= 4; i++) {
    const ang = -Math.PI / 2 + i * 0.3;
    const len = (64 - Math.abs(i) * 8) * s;
    const tx = x + Math.cos(ang) * len;
    const ty = y + Math.sin(ang) * len * 0.82;
    curve(ctx, x, y, x + Math.cos(ang) * len * 0.45, y + Math.sin(ang) * len * 0.55, tx, ty, colour, 3.2 * s);
    for (let j = 1; j <= 4; j++) {
      const t = j / 5;
      const lx = x + (tx - x) * t;
      const ly = y + (ty - y) * t - Math.sin(t * Math.PI) * 6 * s;
      const ll = (13 - j * 2.2) * s;
      line(ctx, lx, ly, lx - ll, ly - ll * 0.45, colour, 2.4 * s);
      line(ctx, lx, ly, lx + ll, ly - ll * 0.45, colour, 2.4 * s);
    }
  }
}

function flower(ctx, x, y, s, petal, centre = GOLD) {
  line(ctx, x, y + 26 * s, x, y + 4 * s, '#2e7d4f', 3 * s);
  ellipse(ctx, x - 8 * s, y + 17 * s, 8 * s, 3.6 * s, '#3f9e63', -0.5);
  ellipse(ctx, x + 8 * s, y + 20 * s, 8 * s, 3.6 * s, '#57b877', 0.5);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ellipse(ctx, x + Math.cos(a) * 9 * s, y + Math.sin(a) * 9 * s, 7.5 * s, 5 * s, petal, a);
  }
  disc(ctx, x, y, 5.6 * s, centre);
  disc(ctx, x - 1.6 * s, y - 1.6 * s, 1.6 * s, '#c98a2d');
}

function monsteraLeaf(ctx, x, y, s, colour, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ellipse(ctx, 0, 0, 30 * s, 40 * s, colour);
  ctx.strokeStyle = 'rgba(20,60,38,0.55)';
  ctx.lineWidth = 2.4 * s;
  ctx.beginPath();
  ctx.moveTo(0, -38 * s);
  ctx.lineTo(0, 38 * s);
  ctx.stroke();
  for (const f of [-0.6, -0.3, 0, 0.3, 0.6]) {
    line(ctx, 0, f * 56 * s, -24 * s, f * 56 * s - 12 * s, 'rgba(20,60,38,0.45)', 2 * s);
    line(ctx, 0, f * 56 * s, 24 * s, f * 56 * s - 12 * s, 'rgba(20,60,38,0.45)', 2 * s);
  }
  ctx.restore();
}

function butterfly(ctx, x, y, s, colour) {
  ellipse(ctx, x - 11 * s, y - 7 * s, 12 * s, 8 * s, colour, -0.55);
  ellipse(ctx, x + 11 * s, y - 7 * s, 12 * s, 8 * s, colour, 0.55);
  ellipse(ctx, x - 9 * s, y + 7 * s, 9 * s, 6.4 * s, colour, 0.5);
  ellipse(ctx, x + 9 * s, y + 7 * s, 9 * s, 6.4 * s, colour, -0.5);
  disc(ctx, x - 12 * s, y - 8 * s, 3 * s, PAPER);
  disc(ctx, x + 12 * s, y - 8 * s, 3 * s, PAPER);
  ellipse(ctx, x, y, 3.4 * s, 11 * s, INK);
  curve(ctx, x, y - 10 * s, x - 7 * s, y - 18 * s, x - 11 * s, y - 19 * s, INK, 1.8);
  curve(ctx, x, y - 10 * s, x + 7 * s, y - 18 * s, x + 11 * s, y - 19 * s, INK, 1.8);
}

function mushroom(ctx, x, y, s, cap) {
  fillRR(ctx, x - 5 * s, y - 14 * s, 10 * s, 15 * s, 4 * s, '#f2e3c8');
  ctx.fillStyle = cap;
  ctx.beginPath();
  ctx.arc(x, y - 13 * s, 15 * s, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  disc(ctx, x - 6 * s, y - 20 * s, 2.8 * s, PAPER);
  disc(ctx, x + 5 * s, y - 24 * s, 2.2 * s, PAPER);
  disc(ctx, x + 1 * s, y - 16 * s, 1.9 * s, PAPER);
}

function wateringCan(ctx, x, y, colour) {
  fillRR(ctx, x - 24, y - 26, 48, 38, 8, colour);
  strokeRR(ctx, x - 24, y - 26, 48, 38, 8, INK, 2.6);
  quad(ctx, [[x - 22, y - 18], [x - 52, y - 40], [x - 44, y - 48], [x - 14, y - 26]], colour);
  ellipse(ctx, x - 50, y - 45, 9, 6, colour, -0.7);
  curve(ctx, x + 22, y - 22, x + 46, y - 8, x + 22, y + 8, colour, 7);
  curve(ctx, x - 14, y - 26, x, y - 44, x + 16, y - 26, INK, 4);
  disc(ctx, x, y - 7, 7, GOLD);
  for (let i = 0; i < 5; i++) {
    line(ctx, x - 56 - i * 3, y - 34 + i * 2, x - 62 - i * 4, y - 16 + i * 3, 'rgba(140,200,230,0.8)', 2.2);
  }
}

function wallClock(ctx, x, y, hourAngle) {
  disc(ctx, x, y, 27, '#8a5a44');
  disc(ctx, x, y, 22, PAPER);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    disc(ctx, x + Math.sin(a) * 17.5, y - Math.cos(a) * 17.5, i % 3 === 0 ? 2.2 : 1.3, INK);
  }
  line(ctx, x, y, x + Math.sin(hourAngle) * 11, y - Math.cos(hourAngle) * 11, INK, 3.6);
  line(ctx, x, y, x + 6, y - 16, EMBER, 2.6);
  disc(ctx, x, y, 3, GOLD);
}

export function drawGreenhouse(ctx, W, H, changed) {
  // rainy glass: pale green-grey wash, arched panes, rain streaks outside
  skyWash(ctx, W, H, '#b9d4c2', '#e6efdc');
  ctx.strokeStyle = 'rgba(70,110,92,0.55)';
  ctx.lineWidth = 4;
  for (let i = 0; i <= 6; i++) {
    const x = i * (W / 6);
    line(ctx, x, 60, x, H, 'rgba(70,110,92,0.5)', 4);
  }
  ctx.beginPath();
  ctx.arc(W / 2, 470, 430, Math.PI * 1.18, Math.PI * 1.82);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(W / 2, 470, 340, Math.PI * 1.16, Math.PI * 1.84);
  ctx.stroke();
  line(ctx, 0, 180, W, 180, 'rgba(70,110,92,0.4)', 3.4);
  line(ctx, 0, 320, W, 320, 'rgba(70,110,92,0.35)', 3);
  const rain = makeRng(61);
  for (let i = 0; i < 90; i++) {
    const rx = rain() * W;
    const ry = rain() * 330;
    line(ctx, rx, ry, rx - 5, ry + 17, 'rgba(110,160,190,0.45)', 2);
  }
  // soft light pools on the glass
  ellipse(ctx, 150, 120, 130, 60, 'rgba(255,246,200,0.25)');
  ellipse(ctx, 460, 90, 110, 50, 'rgba(255,246,200,0.2)');

  // hanging planters from the arch
  for (const [hx, hy, hc] of [[120, 128, GREENS[1]], [292, 84, GREENS[2]], [462, 122, GREENS[0]]]) {
    line(ctx, hx, 0, hx, hy - 14, INK, 2.2);
    quad(ctx, [[hx - 26, hy - 14], [hx + 26, hy - 14], [hx + 18, hy + 16], [hx - 18, hy + 16]], '#c65b39');
    for (let i = -3; i <= 3; i++) {
      const vx = hx + i * 8;
      curve(ctx, vx, hy - 12, vx + i * 4, hy + 26, vx + i * 6, hy + 44 + Math.abs(i) * -4, hc, 3);
      ellipse(ctx, vx + i * 6, hy + 42 - Math.abs(i) * 4, 6.4, 3.6, hc, i * 0.4);
      ellipse(ctx, vx + i * 3, hy + 16, 5.6, 3.2, GREENS[3], i * 0.4);
    }
  }
  // the glasshouse sign, one letter short in the twin
  signBoard(ctx, 212, 78, 160, 38, '#1f5c3d',
    changed.has('sign-letter') ? 'FERNWIK' : 'FERNWICK', PAPER, 23);
  label(ctx, '· EST. 1911 ·', 292, 128, 10.5, '#1f5c3d');
  // wall clock — an hour fast in the twin
  wallClock(ctx, 84, 140, changed.has('clock-hands') ? 3.1 : 2.1);

  // back row: tall ferns and a little tree in a tub
  fern(ctx, 66, 330, 1.25, GREENS[3]);
  fern(ctx, 520, 336, 1.15, GREENS[0]);
  fern(ctx, 196, 318, 0.9, GREENS[1]);
  fillRR(ctx, 428, 300, 54, 44, 5, '#8a5a44');
  line(ctx, 455, 302, 455, 238, '#6b4632', 7);
  curve(ctx, 455, 262, 424, 240, 408, 214, '#6b4632', 5);
  curve(ctx, 455, 252, 486, 232, 502, 208, '#6b4632', 5);
  for (const [cx, cy, cr] of [[408, 202, 34], [502, 196, 36], [455, 176, 42], [430, 224, 28], [484, 226, 28]]) {
    disc(ctx, cx, cy, cr, GREENS[1]);
    disc(ctx, cx - cr * 0.3, cy - cr * 0.3, cr * 0.55, GREENS[2]);
  }
  // a nest in the branches — two eggs, or three
  ellipse(ctx, 512, 214, 22, 11, '#a9714b');
  ellipse(ctx, 512, 208, 19, 8, '#8a5a44');
  ellipse(ctx, 503, 204, 6.4, 8, '#bfe3ea');
  ellipse(ctx, 516, 203, 6.4, 8, '#f2d5e0');
  if (changed.has('bird-nest')) ellipse(ctx, 510, 196, 6.4, 8, '#ffe9b8');
  // butterflies over the ferns; one leaves in the twin
  butterfly(ctx, 168, 196, 0.9, ROSE);
  if (!changed.has('butterfly-gone')) butterfly(ctx, 430, 150, 1.05, '#7a5af8');
  butterfly(ctx, 330, 168, 0.7, GOLD);

  // the big monstera, centre right — one leaf grows in the twin
  line(ctx, 372, 420, 366, 300, GREENS[3], 6);
  line(ctx, 372, 420, 404, 316, GREENS[3], 5);
  line(ctx, 372, 420, 336, 322, GREENS[3], 5);
  monsteraLeaf(ctx, 336, 300, 0.95, GREENS[0], -0.5);
  monsteraLeaf(ctx, 408, 296, 1.0, GREENS[1], 0.55);
  monsteraLeaf(ctx, 372, 250, changed.has('leaf-size') ? 1.45 : 1.08, GREENS[2], 0.08);
  quad(ctx, [[338, 418], [406, 418], [396, 466], [348, 466]], '#c65b39');
  fillRR(ctx, 332, 408, 80, 14, 4, '#a94e2f');

  // flower bed, left — one bloom changes colour
  quad(ctx, [[16, 392], [206, 392], [196, 452], [26, 452]], '#6b4a35');
  quad(ctx, [[16, 392], [206, 392], [202, 406], [20, 406]], '#54382a');
  const bed = [
    [44, 356, ROSE], [78, 342, GOLD], [104, 330, null], [134, 346, '#7a5af8'],
    [162, 358, EMBER], [188, 344, ROSE], [60, 376, '#f2d5e0'], [146, 378, GOLD],
  ];
  for (const [fx, fy, fc] of bed) {
    const colour = fc || (changed.has('flower-colour') ? TEAL : '#e4572e');
    flower(ctx, fx, fy, 1.05, colour);
  }
  fern(ctx, 110, 402, 0.62, GREENS[2]);

  // potting bench across the bottom with its row of pots
  fillRR(ctx, 206, 430, 220, 12, 3, '#8a5a44');
  fillRR(ctx, 216, 442, 10, 40, 3, '#6b4632');
  fillRR(ctx, 406, 442, 10, 40, 3, '#6b4632');
  pottedPlant(ctx, 232, 404, 0.85, GREENS[1]);
  if (changed.has('pot-count')) pottedPlant(ctx, 262, 406, 0.78, GREENS[2], '#2a9d8f');
  pottedPlant(ctx, 292, 402, 0.9, GREENS[0]);
  pottedPlant(ctx, 352, 406, 0.8, GREENS[2], '#d95d7b');
  pottedPlant(ctx, 396, 404, 0.85, GREENS[1]);
  // seed trays and a trowel on the bench
  fillRR(ctx, 306, 418, 38, 12, 3, '#3a2a52');
  for (let i = 0; i < 4; i++) ellipse(ctx, 314 + i * 9, 414, 4.4, 6, GREENS[2], (i - 1.5) * 0.3);
  line(ctx, 420, 424, 438, 414, '#b8c4cc', 4);
  fillRR(ctx, 436, 408, 16, 7, 3, EMBER);

  // mushrooms in the damp corner — one extra sprouts
  mushroom(ctx, 104, 470, 1.1, EMBER);
  mushroom(ctx, 132, 476, 0.8, ROSE);
  if (changed.has('mushroom-extra')) mushroom(ctx, 152, 458, 0.95, '#7a5af8');
  mushroom(ctx, 76, 480, 0.66, GOLD);
  // the watering can, repainted in the twin
  wateringCan(ctx, 486, 436, changed.has('watering-can') ? TEAL : EMBER);
  // stone path and puddle
  for (let i = 0; i < 5; i++) ellipse(ctx, 240 + i * 46, 482 - (i % 2) * 5, 21, 8, '#b8b0a4');
  ellipse(ctx, 520, 478, 46, 9, 'rgba(140,200,230,0.5)');
  // Wren with a seedling tray
  drawWren(ctx, 196, 392, 0.88);
  paperGrain(ctx, W, H, 4242);
}
