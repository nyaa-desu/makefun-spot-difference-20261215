// scene-reef.js — Scene 6: Tidepool Reef at low sun.
// Twelve small secrets hide in the coral, sand and bubbles.

import {
  INK, PAPER, GOLD, EMBER, ROSE, TEAL, DEEP_TEAL,
  skyWash, paperGrain, disc, ellipse, tri, quad, line, curve,
  fillRR, strokeRR, label, signBoard, makeRng,
} from './palette.js';

function fish(ctx, x, y, s, body, stripe, stripes, flip = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip, 1);
  ellipse(ctx, 0, 0, 26 * s, 14 * s, body);
  tri(ctx, -24 * s, 0, -42 * s, -14 * s, -42 * s, 14 * s, stripe);
  tri(ctx, -4 * s, -12 * s, 8 * s, -12 * s, 2 * s, -22 * s, stripe);
  ellipse(ctx, 4 * s, 6 * s, 9 * s, 5 * s, stripe, 0.5);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, 26 * s, 14 * s, 0, 0, Math.PI * 2);
  ctx.clip();
  for (let i = 0; i < stripes; i++) {
    const sx = (-14 + i * 13) * s;
    ctx.fillStyle = stripe;
    ctx.beginPath();
    ctx.ellipse(sx, 0, 4.6 * s, 15 * s, 0.18, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  disc(ctx, 16 * s, -3 * s, 3.4 * s, INK);
  disc(ctx, 17.2 * s, -4.2 * s, 1.2 * s, PAPER);
  curve(ctx, 22 * s, 3 * s, 25 * s, 5 * s, 22 * s, 7 * s, INK, 1.8 * s);
  ctx.restore();
}

function starfish(ctx, x, y, s, colour, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = colour;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const r = (i % 2 ? 11 : 26) * s;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.quadraticCurveTo(Math.cos(a - 0.31) * 17 * s, Math.sin(a - 0.31) * 17 * s, px, py);
  }
  ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    for (const f of [0.42, 0.68, 0.9]) {
      disc(ctx, Math.cos(a) * 24 * s * f, Math.sin(a) * 24 * s * f, 2.2 * s, 'rgba(247,234,210,0.85)');
    }
  }
  disc(ctx, 0, 0, 4 * s, 'rgba(247,234,210,0.9)');
  ctx.restore();
}

function crab(ctx, x, y, s) {
  ellipse(ctx, x, y, 24 * s, 15 * s, EMBER);
  ellipse(ctx, x, y - 3 * s, 18 * s, 10 * s, '#f0703f');
  for (const side of [-1, 1]) {
    curve(ctx, x + side * 20 * s, y - 4 * s, x + side * 36 * s, y - 16 * s, x + side * 40 * s, y - 26 * s, EMBER, 6 * s);
    disc(ctx, x + side * 42 * s, y - 30 * s, 11 * s, EMBER);
    tri(ctx, x + side * 42 * s, y - 30 * s, x + side * 56 * s, y - 40 * s, x + side * 52 * s, y - 24 * s, '#f0703f');
    for (let i = 0; i < 3; i++) {
      curve(ctx, x + side * 20 * s, y + (2 + i * 5) * s, x + side * 38 * s, y + (6 + i * 6) * s, x + side * 44 * s, y + (16 + i * 4) * s, '#c94a24', 4.4 * s);
    }
    line(ctx, x + side * 7 * s, y - 12 * s, x + side * 9 * s, y - 24 * s, EMBER, 3.4 * s);
    disc(ctx, x + side * 9 * s, y - 26 * s, 4.6 * s, PAPER);
    disc(ctx, x + side * 9 * s, y - 26 * s, 2.2 * s, INK);
  }
  curve(ctx, x - 6 * s, y + 3 * s, x, y + 7 * s, x + 6 * s, y + 3 * s, INK, 2.2 * s);
}

function shell(ctx, x, y, s, colour, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, 8 * s);
  ctx.arc(0, 8 * s, 17 * s, Math.PI * 1.08, Math.PI * 1.92);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(43,29,58,0.4)';
  ctx.lineWidth = 2 * s;
  for (let i = -3; i <= 3; i++) {
    line(ctx, 0, 8 * s, Math.sin(i * 0.42) * 17 * s, 8 * s - Math.cos(i * 0.42) * 17 * s, 'rgba(43,29,58,0.4)', 2 * s);
  }
  ctx.restore();
}

function spiralShell(ctx, x, y, s, colour) {
  disc(ctx, x, y, 14 * s, colour);
  ctx.strokeStyle = 'rgba(43,29,58,0.45)';
  ctx.lineWidth = 2.4 * s;
  ctx.beginPath();
  for (let t = 0; t <= Math.PI * 4.4; t += 0.3) {
    const r = 2 + t * 2.6 * s;
    const px = x + Math.cos(t) * r;
    const py = y + Math.sin(t) * r * 0.86;
    if (t === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ellipse(ctx, x + 13 * s, y + 4 * s, 7 * s, 10 * s, '#f2d5e0', 0.4);
}

function anemone(ctx, x, y, s, colour) {
  quad(ctx, [[x - 20 * s, y], [x + 20 * s, y], [x + 13 * s, y - 22 * s], [x - 13 * s, y - 22 * s]], '#8c4a7a');
  for (let i = -6; i <= 6; i++) {
    const tx = x + i * 5.4 * s;
    const ty = y - (44 - Math.abs(i) * 3.4) * s;
    curve(ctx, x + i * 2.4 * s, y - 20 * s, tx - i * 1.2 * s, y - 34 * s, tx, ty, colour, 4.6 * s);
    disc(ctx, tx, ty, 3.8 * s, PAPER);
  }
  disc(ctx, x, y - 24 * s, 6 * s, GOLD);
}

function coralBranch(ctx, x, y, s, colour, branches) {
  const grow = (bx, by, ang, len, w, depth) => {
    const tx = bx + Math.cos(ang) * len;
    const ty = by + Math.sin(ang) * len;
    line(ctx, bx, by, tx, ty, colour, w);
    disc(ctx, tx, ty, w * 0.62, colour);
    if (depth <= 0) return;
    grow(tx, ty, ang - 0.5, len * 0.72, w * 0.74, depth - 1);
    grow(tx, ty, ang + 0.46, len * 0.76, w * 0.74, depth - 1);
    if (branches > 2 && depth === 2) grow(tx, ty, ang + 0.05, len * 0.8, w * 0.7, depth - 1);
  };
  grow(x, y, -Math.PI / 2, 34 * s, 10 * s, branches);
}

function seaweed(ctx, x, y, s, colour, fronds) {
  for (let i = 0; i < fronds; i++) {
    const fx = x + (i - (fronds - 1) / 2) * 13 * s;
    const hgt = (92 - Math.abs(i - (fronds - 1) / 2) * 16) * s;
    ctx.strokeStyle = colour;
    ctx.lineWidth = 8 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(fx, y);
    ctx.bezierCurveTo(fx - 14 * s, y - hgt * 0.36, fx + 14 * s, y - hgt * 0.66, fx - 4 * s, y - hgt);
    ctx.stroke();
    for (let j = 1; j <= 3; j++) {
      const ly = y - hgt * (j / 3.6);
      ellipse(ctx, fx + (j % 2 ? 9 : -9) * s, ly, 8 * s, 4 * s, colour, j % 2 ? -0.6 : 0.6);
    }
  }
}

function urchin(ctx, x, y, s, spikes) {
  for (let i = 0; i < spikes; i++) {
    const a = Math.PI + (i / Math.max(1, spikes - 1)) * Math.PI;
    line(ctx, x, y, x + Math.cos(a) * 26 * s, y + Math.sin(a) * 26 * s, INK, 3 * s);
  }
  disc(ctx, x, y, 15 * s, '#3a2a52');
  disc(ctx, x - 4 * s, y - 4 * s, 2.6 * s, ROSE);
  disc(ctx, x + 5 * s, y - 2 * s, 2.2 * s, ROSE);
}

function turtle(ctx, x, y, s, extraSpot) {
  // flippers
  ellipse(ctx, x - 34 * s, y + 20 * s, 20 * s, 9 * s, '#3f9e63', 0.7);
  ellipse(ctx, x + 38 * s, y + 22 * s, 20 * s, 9 * s, '#3f9e63', -0.7);
  ellipse(ctx, x - 40 * s, y - 14 * s, 18 * s, 8 * s, '#57b877', -0.6);
  // shell with patterned plates
  ellipse(ctx, x, y, 52 * s, 36 * s, '#2e7d4f');
  ellipse(ctx, x, y - 3 * s, 44 * s, 29 * s, '#3f9e63');
  const plates = [[-26, -12], [0, -18], [26, -12], [-14, 6], [14, 6], [0, 16]];
  for (const [px, py] of plates) {
    ctx.strokeStyle = 'rgba(20,60,38,0.65)';
    ctx.lineWidth = 2.4 * s;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const vx = x + px * s + Math.cos(a) * 13 * s;
      const vy = y + py * s + Math.sin(a) * 10 * s;
      if (i === 0) ctx.moveTo(vx, vy);
      else ctx.lineTo(vx, vy);
    }
    ctx.closePath();
    ctx.stroke();
    disc(ctx, x + px * s, y + py * s, 3.4 * s, 'rgba(242,181,68,0.75)');
  }
  if (extraSpot) disc(ctx, x + 30 * s, y + 14 * s, 8 * s, GOLD);
  // head
  disc(ctx, x + 62 * s, y - 8 * s, 15 * s, '#57b877');
  disc(ctx, x + 68 * s, y - 12 * s, 3 * s, INK);
  disc(ctx, x + 69 * s, y - 13.4 * s, 1.2 * s, PAPER);
  curve(ctx, x + 66 * s, y - 2 * s, x + 72 * s, y + 1 * s, x + 76 * s, y - 3 * s, INK, 2 * s);
  ellipse(ctx, x + 58 * s, y - 1 * s, 4.6 * s, 3 * s, 'rgba(217,93,123,0.6)');
}

export function drawReef(ctx, W, H, changed) {
  // sunlit shallows: teal water, light rays, drifting motes
  skyWash(ctx, W, H, '#3fbfae', '#16697a');
  for (let i = 0; i < 5; i++) {
    const rx = 60 + i * 118;
    quad(ctx, [[rx, 0], [rx + 44, 0], [rx + 96, 360], [rx + 30, 360]], 'rgba(255,240,190,0.13)');
  }
  const motes = makeRng(808);
  for (let i = 0; i < 70; i++) {
    disc(ctx, motes() * W, motes() * 380, 1.4 + motes() * 1.8, 'rgba(247,234,210,0.35)');
  }
  // surface shimmer
  ctx.strokeStyle = 'rgba(247,234,210,0.65)';
  ctx.lineWidth = 2.6;
  for (let i = 0; i < 11; i++) {
    ctx.beginPath();
    ctx.arc(30 + i * 54, 10, 20, Math.PI * 0.12, Math.PI * 0.88);
    ctx.stroke();
  }
  // the reef sign on driftwood posts — a letter short in the twin
  line(ctx, 218, 96, 218, 66, '#6b4632', 6);
  line(ctx, 366, 96, 366, 66, '#6b4632', 6);
  signBoard(ctx, 202, 32, 180, 38, '#8a5a44',
    changed.has('sign-letter') ? 'TIDEPOOL REF' : 'TIDEPOOL REEF', PAPER, 19);

  // distant reef silhouettes
  quad(ctx, [[0, 360], [90, 290], [190, 340], [300, 296], [420, 346], [520, 300], [584, 340], [584, 420], [0, 420]], 'rgba(22,105,122,0.55)');
  coralBranch(ctx, 70, 372, 0.9, 'rgba(22,105,122,0.7)', 2);
  coralBranch(ctx, 540, 366, 0.85, 'rgba(22,105,122,0.7)', 2);

  // the turtle cruising overhead — an extra golden spot in the twin
  turtle(ctx, 320, 140, 0.95, changed.has('turtle-spot'));
  // fish: the striped hero (one stripe fewer in the twin) and its school
  fish(ctx, 180, 180, 1.05, GOLD, INK, changed.has('fish-stripe') ? 2 : 3);
  fish(ctx, 96, 128, 0.72, ROSE, '#8c2f39', 2);
  fish(ctx, 452, 120, 0.8, '#7a5af8', '#4a2c8c', 2, -1);
  fish(ctx, 512, 168, 0.62, EMBER, '#8c2f39', 2, -1);
  fish(ctx, 262, 238, 0.66, TEAL, DEEP_TEAL, 2);
  fish(ctx, 120, 248, 0.58, '#f6c453', EMBER, 2);
  // bubbles rising from the clam — more of them in the twin
  const bubbleAt = (bx, by, br) => {
    ctx.strokeStyle = 'rgba(247,234,210,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.stroke();
    ellipse(ctx, bx - br * 0.34, by - br * 0.38, br * 0.3, br * 0.18, 'rgba(255,255,255,0.85)', -0.6);
  };
  bubbleAt(214, 104, 8);
  bubbleAt(228, 82, 6);
  bubbleAt(206, 66, 4.6);
  if (changed.has('bubble-count')) {
    bubbleAt(220, 90, 10);
    bubbleAt(240, 58, 5.4);
    bubbleAt(196, 40, 4);
  }
  bubbleAt(486, 238, 6.4);
  bubbleAt(498, 216, 4.8);

  // sandy floor with ripples and pebbles
  quad(ctx, [[0, 408], [150, 388], [320, 404], [470, 390], [584, 406], [584, H], [0, H]], '#eed9a8');
  ctx.strokeStyle = 'rgba(201,168,118,0.75)';
  ctx.lineWidth = 2.6;
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.arc(40 + i * 74 + (row % 2) * 34, 434 + row * 24, 24, Math.PI * 1.14, Math.PI * 1.86);
      ctx.stroke();
    }
  }
  const peb = makeRng(19);
  for (let i = 0; i < 34; i++) {
    ellipse(ctx, peb() * W, 420 + peb() * 66, 4 + peb() * 6, 3, 'rgba(160,130,96,0.55)');
  }

  // seaweed forest, left — one frond fewer in the twin
  seaweed(ctx, 84, 428, 1.15, '#2e7d4f', changed.has('seaweed-leaf') ? 3 : 4);
  seaweed(ctx, 168, 440, 0.8, '#3f9e63', 3);
  // coral gardens; one branch grows in the twin
  coralBranch(ctx, 470, 268, 1.05, ROSE, changed.has('coral-branch') ? 3 : 2);
  coralBranch(ctx, 416, 404, 0.9, EMBER, 2);
  coralBranch(ctx, 214, 412, 0.75, '#7a5af8', 2);
  // brain coral and tube sponges
  disc(ctx, 300, 392, 27, '#d98a5a');
  ctx.strokeStyle = 'rgba(140,74,50,0.7)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(300, 392, 8 + i * 6, i * 0.8, i * 0.8 + Math.PI * 1.5);
    ctx.stroke();
  }
  for (const [sx, sh, sc] of [[528, 54, GOLD], [550, 40, ROSE], [508, 34, TEAL]]) {
    quad(ctx, [[sx - 11, 420], [sx + 11, 420], [sx + 8, 420 - sh], [sx - 8, 420 - sh]], sc);
    ellipse(ctx, sx, 420 - sh, 9, 4.4, INK);
  }
  // the anemone, grown larger in the twin
  anemone(ctx, 372, 404, changed.has('anemone-size') ? 1.34 : 1.0, ROSE);
  anemone(ctx, 128, 446, 0.62, '#7a5af8');
  // the giant clam — a pearl appears in the twin
  ctx.save();
  ctx.translate(500, 322);
  ctx.fillStyle = '#8c6bb8';
  ctx.beginPath();
  ctx.moveTo(-42, 16);
  ctx.quadraticCurveTo(-46, -34, 0, -38);
  ctx.quadraticCurveTo(46, -34, 42, 16);
  ctx.quadraticCurveTo(0, 30, -42, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(74,44,140,0.7)';
  ctx.lineWidth = 2.6;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 12, 18);
    ctx.quadraticCurveTo(i * 14, -8, i * 11, -32);
    ctx.stroke();
  }
  ellipse(ctx, 0, 12, 36, 11, '#f2d5e0');
  if (changed.has('pearl-extra')) {
    disc(ctx, 0, 2, 11, PAPER);
    ellipse(ctx, -3.6, -2, 4, 2.6, 'rgba(255,255,255,0.95)', -0.6);
    disc(ctx, 0, 2, 15, 'rgba(255,240,200,0.3)');
  }
  ctx.restore();
  // starfish — one changes colour
  starfish(ctx, 110, 420, 1, changed.has('starfish-colour') ? TEAL : EMBER, 0.3);
  starfish(ctx, 330, 456, 0.72, ROSE, -0.4);
  starfish(ctx, 548, 452, 0.6, GOLD, 0.8);
  // the crab — sidled away in the twin
  if (!changed.has('crab-gone')) crab(ctx, 452, 438, 0.92);
  // shells scattered on the sand — one extra in the twin
  shell(ctx, 238, 452, 1, '#f2d5e0', -0.2);
  spiralShell(ctx, 286, 458, 0.95, '#f6c453');
  shell(ctx, 196, 468, 0.8, '#bfe3ea', 0.3);
  if (changed.has('shell-count')) shell(ctx, 262, 440, 0.92, ROSE, 0.15);
  spiralShell(ctx, 402, 466, 0.8, '#d95d7b');
  // the urchin — spikes lost in the twin
  urchin(ctx, 150, 366, 1, changed.has('urchin-spikes') ? 7 : 13);
  urchin(ctx, 452, 382, 0.72, 11);
  // a tiny seahorse keeping watch
  curve(ctx, 356, 300, 340, 272, 356, 252, GOLD, 9);
  disc(ctx, 360, 248, 10, GOLD);
  tri(ctx, 366, 244, 382, 248, 366, 254, GOLD);
  disc(ctx, 362, 246, 2.4, INK);
  curve(ctx, 356, 300, 372, 312, 362, 326, GOLD, 6);
  tri(ctx, 348, 272, 332, 262, 340, 282, 'rgba(242,181,68,0.75)');
  paperGrain(ctx, W, H, 1357);
}
