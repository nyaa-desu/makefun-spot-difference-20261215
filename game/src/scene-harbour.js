// scene-harbour.js — Scene 1: Gullhollow Harbour at dawn.
// Paints one panel; `changed` is the set of difference ids the twin picture
// applies. Five fair, friendly changes hide in a busy little port.

import {
  INK, PAPER, GOLD, EMBER, ROSE, TEAL, DEEP_TEAL,
  skyWash, paperGrain, disc, ellipse, tri, quad, line, curve,
  fillRR, strokeRR, label, signBoard, roundWindow, bunting, gull, drawWren, makeRng, ring,
} from './palette.js';

function cloud(ctx, x, y, s, colour) {
  ellipse(ctx, x, y, 44 * s, 15 * s, colour);
  ellipse(ctx, x - 30 * s, y + 5 * s, 30 * s, 11 * s, colour);
  ellipse(ctx, x + 32 * s, y + 5 * s, 32 * s, 12 * s, colour);
  ellipse(ctx, x + 2 * s, y - 10 * s, 28 * s, 13 * s, colour);
}

function harbourHouse(ctx, x, y, w, h, wall, roof, windows) {
  fillRR(ctx, x, y, w, h, 3, wall);
  tri(ctx, x - 6, y + 2, x + w + 6, y + 2, x + w / 2, y - h * 0.34, roof);
  line(ctx, x - 6, y + 2, x + w / 2, y - h * 0.34, INK, 2.5);
  line(ctx, x + w + 6, y + 2, x + w / 2, y - h * 0.34, INK, 2.5);
  // chimney with a curl of smoke
  fillRR(ctx, x + w * 0.72, y - h * 0.34, 11, 22, 2, '#8a5a44');
  curve(ctx, x + w * 0.72 + 5, y - h * 0.34 - 4, x + w * 0.72 - 4, y - h * 0.34 - 18, x + w * 0.72 + 8, y - h * 0.34 - 30, 'rgba(247,234,210,0.75)', 4);
  const cols = windows;
  for (let i = 0; i < cols; i++) {
    const wx = x + 12 + i * ((w - 24) / Math.max(1, cols - 1 || 1));
    if (cols === 1) {
      roundWindow(ctx, x + w / 2, y + h * 0.34, 11);
    } else {
      fillRR(ctx, wx - 8, y + h * 0.22, 16, 22, 3, '#ffd98a');
      strokeRR(ctx, wx - 8, y + h * 0.22, 16, 22, 3, INK, 2.2);
      line(ctx, wx, y + h * 0.22, wx, y + h * 0.22 + 22, INK, 2);
      fillRR(ctx, wx - 10, y + h * 0.22 + 22, 20, 5, 2, INK);
    }
  }
  // door with a brass knob
  fillRR(ctx, x + w / 2 - 11, y + h - 40, 22, 40, 9, DEEP_TEAL);
  disc(ctx, x + w / 2 + 6, y + h - 20, 2.4, GOLD);
}

function lampPost(ctx, x, yBase, h) {
  line(ctx, x, yBase, x, yBase - h, INK, 4.5);
  curve(ctx, x, yBase - h, x + 12, yBase - h - 4, x + 16, yBase - h + 8, INK, 3.5);
  lanternGlow(ctx, x + 16, yBase - h + 20);
  fillRR(ctx, x - 7, yBase - 4, 14, 6, 2, INK);
}

function lanternGlow(ctx, x, y) {
  disc(ctx, x, y, 21, 'rgba(255,214,120,0.30)');
  fillRR(ctx, x - 8, y - 11, 16, 22, 4, '#ffe3a1');
  strokeRR(ctx, x - 8, y - 11, 16, 22, 4, INK, 2.4);
  tri(ctx, x - 11, y - 11, x + 11, y - 11, x, y - 20, EMBER);
  disc(ctx, x, y, 4.5, GOLD);
}

function crate(ctx, x, y, s, colour) {
  fillRR(ctx, x, y, s, s, 3, colour);
  strokeRR(ctx, x, y, s, s, 3, INK, 2.4);
  line(ctx, x, y, x + s, y + s, 'rgba(43,29,58,0.45)', 2);
  line(ctx, x + s, y, x, y + s, 'rgba(43,29,58,0.45)', 2);
}

function barrel(ctx, x, y, s, colour) {
  ellipse(ctx, x, y + s * 0.5, s * 0.42, s * 0.52, colour);
  ellipse(ctx, x, y + 2, s * 0.34, s * 0.13, '#a9714b');
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  for (const f of [0.22, 0.55, 0.86]) {
    ctx.beginPath();
    ctx.ellipse(x, y + s * f, s * (0.4 - Math.abs(f - 0.5) * 0.08), s * 0.12, 0, 0.15, Math.PI - 0.15);
    ctx.stroke();
  }
}

function sailBoat(ctx, x, y, s, sailColour, hullColour) {
  // mast and rigging
  line(ctx, x, y, x, y - 118 * s, '#6b4632', 4 * s);
  line(ctx, x, y - 116 * s, x + 52 * s, y - 4 * s, 'rgba(43,29,58,0.6)', 1.8);
  line(ctx, x, y - 116 * s, x - 48 * s, y - 4 * s, 'rgba(43,29,58,0.6)', 1.8);
  // big sail and jib
  tri(ctx, x + 4 * s, y - 112 * s, x + 4 * s, y - 12 * s, x + 50 * s, y - 12 * s, sailColour);
  tri(ctx, x - 4 * s, y - 104 * s, x - 4 * s, y - 12 * s, x - 42 * s, y - 12 * s, PAPER);
  line(ctx, x + 4 * s, y - 112 * s, x + 50 * s, y - 12 * s, INK, 2.2);
  // pennant
  tri(ctx, x, y - 118 * s, x + 20 * s, y - 112 * s, x, y - 106 * s, EMBER);
  // hull with a painted stripe and portholes
  quad(ctx, [[x - 54 * s, y], [x + 56 * s, y], [x + 42 * s, y + 24 * s], [x - 40 * s, y + 24 * s]], hullColour);
  quad(ctx, [[x - 54 * s, y], [x + 56 * s, y], [x + 52 * s, y + 8 * s], [x - 50 * s, y + 8 * s]], GOLD);
  for (let i = -1; i <= 1; i++) disc(ctx, x + i * 24 * s, y + 15 * s, 4.4 * s, PAPER);
  label(ctx, 'WREN', x, y + 15 * s, 0.1, PAPER); // keeps lettering helper warm; name painted below
  ctx.fillStyle = PAPER;
  ctx.font = `bold ${11 * s}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText('· WREN ·', x, y - 2 * s);
}

export function drawHarbour(ctx, W, H, changed) {
  // dawn sky, low sun, drifting clouds
  skyWash(ctx, W, H, '#6d4f9e', '#f6b26b');
  disc(ctx, 428, 216, 52, 'rgba(255,205,120,0.35)');
  disc(ctx, 428, 216, 38, '#ffd98a');
  disc(ctx, 428, 216, 30, '#ffe9b8');
  cloud(ctx, 96, 58, 1, 'rgba(250,220,200,0.9)');
  cloud(ctx, 300, 40, 0.75, 'rgba(250,214,196,0.85)');
  cloud(ctx, 492, 74, 0.65, 'rgba(250,220,200,0.8)');
  cloud(ctx, 196, 104, 0.55, 'rgba(243,196,178,0.8)');
  // far headland hills
  quad(ctx, [[0, 262], [120, 206], [240, 244], [360, 214], [470, 252], [584, 226], [584, 340], [0, 340]], '#7a5a8c');
  quad(ctx, [[0, 292], [150, 244], [300, 282], [450, 250], [584, 282], [584, 348], [0, 348]], '#5d4470');
  // flying gulls, tiny chevrons in the dawn
  const rnd = makeRng(41);
  for (let i = 0; i < 9; i++) {
    const gx = 40 + rnd() * 470;
    const gy = 36 + rnd() * 120;
    const gs = 5 + rnd() * 5;
    curve(ctx, gx - gs, gy, gx - gs * 0.3, gy - gs * 0.7, gx, gy, INK, 2);
    curve(ctx, gx, gy, gx + gs * 0.3, gy - gs * 0.7, gx + gs, gy, INK, 2);
  }

  // --- the lighthouse on its rock, right side ---
  quad(ctx, [[452, 348], [478, 300], [540, 300], [566, 348]], '#4a3560');
  const lx = 502;
  const bands = ['#f7ead2', EMBER, '#f7ead2', EMBER, '#f7ead2'];
  for (let i = 0; i < bands.length; i++) {
    const by = 300 - i * 30;
    const bw = 30 - i * 2.4;
    let colour = bands[i];
    if (i === 3 && changed.has('lighthouse-band')) colour = TEAL; // difference: repainted band
    quad(ctx, [[lx - bw, by], [lx + bw, by], [lx + bw - 2.4, by - 30], [lx - bw + 2.4, by - 30]], colour);
  }
  // lamp room, gallery rail and roof
  fillRR(ctx, lx - 20, 138, 40, 7, 3, INK);
  fillRR(ctx, lx - 14, 112, 28, 27, 3, '#ffe3a1');
  strokeRR(ctx, lx - 14, 112, 28, 27, 3, INK, 2.6);
  disc(ctx, lx, 125, 8, GOLD);
  tri(ctx, lx - 19, 112, lx + 19, 112, lx, 88, EMBER);
  disc(ctx, lx, 84, 4, GOLD);
  // light beam sweeping left over the water
  quad(ctx, [[lx - 14, 118], [lx - 14, 134], [330, 196], [330, 150]], 'rgba(255,227,161,0.20)');
  roundWindow(ctx, lx, 238, 8);
  fillRR(ctx, lx - 8, 276, 16, 24, 7, INK);

  // --- harbour houses along the quay ---
  harbourHouse(ctx, 18, 222, 76, 112, '#e8b4a0', '#8c4a5a', 2);
  harbourHouse(ctx, 100, 204, 84, 130, '#f2d5a0', '#16697a', 2);
  harbourHouse(ctx, 190, 218, 78, 116, '#a8c8b8', '#8c4a5a', 2);
  harbourHouse(ctx, 274, 198, 88, 136, '#e8c8d8', '#5d4470', 3);
  harbourHouse(ctx, 368, 226, 72, 108, '#f7ead2', EMBER, 1);
  // bunting strung between the rooftops
  bunting(ctx, 56, 196, 142, 178, 16, [EMBER, GOLD, TEAL, ROSE]);
  bunting(ctx, 142, 178, 318, 172, 18, [TEAL, ROSE, GOLD, EMBER]);
  // the harbour sign — one letter goes missing in the twin
  line(ctx, 196, 334, 196, 276, INK, 4);
  line(ctx, 308, 334, 308, 276, INK, 4);
  signBoard(ctx, 182, 240, 140, 37, '#16697a',
    changed.has('sign-letter') ? 'GULLHOLOW' : 'GULLHOLLOW', PAPER, 19);
  label(ctx, '· EST. 1897 ·', 252, 290, 11, PAPER);

  // --- the stone quay ---
  ctx.fillStyle = '#8a7396';
  ctx.fillRect(0, 334, W, 42);
  ctx.fillStyle = '#775f86';
  ctx.fillRect(0, 334, W, 8);
  const cobble = makeRng(7);
  for (let i = 0; i < 70; i++) {
    ellipse(ctx, cobble() * W, 346 + cobble() * 26, 9 + cobble() * 8, 4.5, 'rgba(43,29,58,0.16)');
  }
  lampPost(ctx, 52, 352, 96);
  lampPost(ctx, 428, 352, 96);
  // mooring bollards with rope
  for (const bx of [140, 300, 470]) {
    fillRR(ctx, bx - 7, 352, 14, 20, 5, INK);
    disc(ctx, bx, 352, 9, INK);
  }
  curve(ctx, 140, 356, 220, 382, 300, 356, '#c9a876', 3.5);
  curve(ctx, 300, 356, 385, 382, 470, 356, '#c9a876', 3.5);
  // crates and barrels waiting for the ferry (one crate too many in the twin)
  crate(ctx, 318, 318, 34, '#c98d5a');
  crate(ctx, 352, 318, 30, '#b87a4a');
  crate(ctx, 330, 288, 30, '#d8a068');
  if (changed.has('extra-crate')) crate(ctx, 322, 256, 27, '#c98d5a');
  barrel(ctx, 398, 322, 34, '#8a5a44');
  barrel(ctx, 424, 328, 28, '#a9714b');
  // coiled rope and a fishing net draped on the rail
  ring(ctx, 250, 360, 14, '#c9a876', 4);
  ring(ctx, 250, 360, 8, '#b89468', 3.5);
  ctx.strokeStyle = 'rgba(247,234,210,0.55)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 6; i++) line(ctx, 24 + i * 9, 340, 30 + i * 9, 368, 'rgba(247,234,210,0.5)', 1.3);
  for (let i = 0; i < 4; i++) line(ctx, 24, 344 + i * 7, 72, 344 + i * 7, 'rgba(247,234,210,0.5)', 1.3);
  // the gull's post — occupied, or not
  fillRR(ctx, 87, 318, 10, 40, 3, '#6b4632');
  fillRR(ctx, 80, 312, 24, 8, 3, '#8a5a44');
  if (!changed.has('gull-gone')) gull(ctx, 92, 296, 1.05);
  // Wren on her rounds, lantern lit
  drawWren(ctx, 196, 288, 0.92);

  // --- the water ---
  const wg = ctx.createLinearGradient(0, 376, 0, H);
  wg.addColorStop(0, '#2a7f8f');
  wg.addColorStop(1, '#155e6b');
  ctx.fillStyle = wg;
  ctx.fillRect(0, 376, W, H - 376);
  // sun glitter path
  const glit = makeRng(99);
  for (let i = 0; i < 46; i++) {
    const gy = 384 + glit() * 100;
    const gx = 428 + (glit() - 0.5) * (40 + (gy - 376) * 0.9);
    line(ctx, gx - 8 - glit() * 10, gy, gx + 8 + glit() * 10, gy, 'rgba(255,217,138,0.55)', 2.4);
  }
  // wave scallops
  ctx.strokeStyle = 'rgba(247,234,210,0.4)';
  ctx.lineWidth = 2.2;
  for (let row = 0; row < 4; row++) {
    for (let i = 0; i < 12; i++) {
      const wx = 18 + i * 50 + (row % 2) * 24;
      const wy = 398 + row * 26;
      ctx.beginPath();
      ctx.arc(wx, wy, 13, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    }
  }
  // reflections of the houses
  for (const [rx, rc] of [[56, '#e8b4a0'], [142, '#f2d5a0'], [229, '#a8c8b8'], [318, '#e8c8d8']]) {
    for (let i = 0; i < 5; i++) {
      line(ctx, rx - 16 + (i % 2) * 9, 384 + i * 13, rx + 16 - (i % 2) * 7, 384 + i * 13, rc + '66', 3.4);
    }
  }
  // the little boat WREN — her sail changes colour in the twin
  sailBoat(ctx, 150, 442, 1.0, changed.has('sail-colour') ? ROSE : '#fdf3da', DEEP_TEAL);
  ellipse(ctx, 150, 472, 62, 7, 'rgba(21,94,107,0.55)');
  // a rowing boat and buoys
  quad(ctx, [[452, 452], [522, 452], [508, 470], [464, 470]], EMBER);
  line(ctx, 486, 452, 486, 424, '#6b4632', 3.5);
  tri(ctx, 486, 424, 486, 448, 508, 448, PAPER);
  disc(ctx, 330, 452, 10, EMBER);
  fillRR(ctx, 322, 446, 16, 6, 3, PAPER);
  disc(ctx, 96, 472, 8, GOLD);
  fillRR(ctx, 89, 467, 14, 5, 2, PAPER);
  disc(ctx, 548, 420, 8, TEAL);
  fillRR(ctx, 541, 415, 14, 5, 2, PAPER);
  paperGrain(ctx, W, H, 1234);
}
