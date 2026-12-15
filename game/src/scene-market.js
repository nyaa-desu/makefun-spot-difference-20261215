// scene-market.js — Scene 2: Marigold Night Market after dusk.
// Eight changes hide among lanterns, steamers and pickle jars.

import {
  INK, PAPER, GOLD, EMBER, ROSE, TEAL, DEEP_TEAL,
  skyWash, paperGrain, starField, disc, ellipse, tri, quad, line, curve,
  fillRR, strokeRR, label, signBoard, lantern, bunting, awning, makeRng, drawWren,
} from './palette.js';

const LANTERN_COLOURS = ['#e4572e', '#f2b544', '#d95d7b', '#2a9d8f', '#f6c453'];

// One sagging string of lanterns; `skipAt`/`colourAt` let a difference
// remove, add or repaint a single lantern on the string.
function lanternString(ctx, x1, y1, x2, y2, sag, count, seed, opts = {}) {
  const mx = (x1 + x2) / 2;
  const my = Math.max(y1, y2) + sag;
  curve(ctx, x1, y1, mx, my, x2, y2, 'rgba(20,12,36,0.9)', 2.4);
  const rnd = makeRng(seed);
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const a = (1 - t) * (1 - t);
    const b = 2 * (1 - t) * t;
    const c = t * t;
    const x = a * x1 + b * mx + c * x2;
    const y = a * y1 + b * my + c * y2;
    const colour = LANTERN_COLOURS[Math.floor(rnd() * LANTERN_COLOURS.length)];
    const r = 15 + rnd() * 5;
    if (opts.skipIndex === i) continue;
    const shown = opts.colourIndex === i ? opts.colour : colour;
    disc(ctx, x, y + 18, r + 13, 'rgba(255,196,96,0.16)');
    lantern(ctx, x, y + 18, r, shown);
  }
}

function stall(ctx, x, w, awningA, awningB, counterColour) {
  // posts and counter
  fillRR(ctx, x + 6, 252, 8, 178, 3, '#5b3a29');
  fillRR(ctx, x + w - 14, 252, 8, 178, 3, '#5b3a29');
  fillRR(ctx, x, 356, w, 74, 5, counterColour);
  strokeRR(ctx, x, 356, w, 74, 5, INK, 2.6);
  fillRR(ctx, x - 4, 346, w + 8, 14, 4, '#8a5a44');
  // hanging menu board on the counter front
  fillRR(ctx, x + w / 2 - 34, 382, 68, 34, 4, PAPER);
  strokeRR(ctx, x + w / 2 - 34, 382, 68, 34, 4, INK, 2);
  for (let i = 0; i < 3; i++) line(ctx, x + w / 2 - 24, 392 + i * 9, x + w / 2 + 24 - i * 7, 392 + i * 9, '#8a7396', 2.6);
  awning(ctx, x - 8, 208, w + 16, 40, awningA, awningB, 8);
}

function steamerStack(ctx, x, y, tiers) {
  for (let i = 0; i < tiers; i++) {
    const ty = y - i * 17;
    ellipse(ctx, x, ty, 30, 9, '#d8a068');
    fillRR(ctx, x - 30, ty - 12, 60, 13, 4, '#c98d5a');
    ellipse(ctx, x, ty - 12, 30, 8, '#e8b87d');
    line(ctx, x - 30, ty - 5, x + 30, ty - 5, 'rgba(43,29,58,0.35)', 1.6);
  }
  // dumplings peeking from the top tier
  for (let i = -1; i <= 1; i++) {
    ellipse(ctx, x + i * 16, y - tiers * 17 - 4, 8, 6, '#fdf3da');
    curve(ctx, x + i * 16 - 5, y - tiers * 17 - 8, x + i * 16, y - tiers * 17 - 13, x + i * 16 + 5, y - tiers * 17 - 8, '#e0c9a0', 2);
  }
  // curls of steam
  for (const sx of [-14, 4, 18]) {
    curve(ctx, x + sx, y - tiers * 17 - 16, x + sx - 7, y - tiers * 17 - 34, x + sx + 3, y - tiers * 17 - 48, 'rgba(247,234,210,0.65)', 3.4);
  }
}

function pickleJar(ctx, x, y, s, contents) {
  fillRR(ctx, x - 13 * s, y - 30 * s, 26 * s, 32 * s, 6 * s, 'rgba(190,225,220,0.5)');
  fillRR(ctx, x - 10 * s, y - 20 * s, 20 * s, 20 * s, 5 * s, contents);
  fillRR(ctx, x - 11 * s, y - 36 * s, 22 * s, 8 * s, 3 * s, EMBER);
  for (let i = 0; i < 4; i++) disc(ctx, x - 6 * s + (i % 2) * 11 * s, y - 14 * s + Math.floor(i / 2) * 9 * s, 3.4 * s, 'rgba(247,234,210,0.8)');
  line(ctx, x - 8 * s, y - 27 * s, x - 8 * s, y - 6 * s, 'rgba(255,255,255,0.75)', 2.4);
}

function fruitPile(ctx, x, y, colour, rows = 3) {
  for (let r = 0; r < rows; r++) {
    const n = rows - r;
    for (let i = 0; i < n; i++) {
      const fx = x + (i - (n - 1) / 2) * 21;
      const fy = y - r * 16;
      disc(ctx, fx, fy, 10.5, colour);
      ellipse(ctx, fx - 3.4, fy - 3.6, 3.6, 2.4, 'rgba(255,255,255,0.55)', -0.6);
      line(ctx, fx, fy - 10, fx + 2, fy - 15, '#5b7a3a', 2.2);
      ellipse(ctx, fx + 6, fy - 14, 5.4, 2.8, '#6fae5a', -0.5);
    }
  }
}

function skewerStand(ctx, x, y) {
  fillRR(ctx, x - 34, y - 8, 68, 12, 4, '#8a5a44');
  const bits = [EMBER, GOLD, ROSE, TEAL, '#f6c453', EMBER];
  for (let i = 0; i < 6; i++) {
    const sx = x - 26 + i * 10.5;
    line(ctx, sx, y - 6, sx + 3, y - 58, '#d8c9a8', 2.2);
    for (let j = 0; j < 3; j++) {
      disc(ctx, sx + 1 + j * 0.8, y - 22 - j * 14, 6.4, bits[(i + j) % bits.length]);
    }
  }
}

function roofCat(ctx, x, y) {
  // sitting cat silhouette with a curled tail and one ear notch
  ellipse(ctx, x, y, 17, 13, '#57406e');
  disc(ctx, x + 12, y - 13, 10, '#57406e');
  tri(ctx, x + 4, y - 20, x + 8, y - 30, x + 12, y - 20, '#2e2140');
  tri(ctx, x + 14, y - 21, x + 20, y - 29, x + 22, y - 18, '#2e2140');
  curve(ctx, x - 15, y + 8, x - 30, y + 4, x - 27, y - 12, '#2e2140', 5.5);
  disc(ctx, x + 15, y - 14, 1.9, GOLD);
  disc(ctx, x + 20, y - 14, 1.9, GOLD);
  line(ctx, x + 10, y + 12, x + 22, y + 12, '#2e2140', 4.5);
}

export function drawMarket(ctx, W, H, changed) {
  skyWash(ctx, W, H, '#1d1436', '#4a2c5a');
  starField(ctx, W, 190, 515, 80);
  // crescent moon, top right
  disc(ctx, 536, 46, 24, '#ffe9b8');
  disc(ctx, 526, 40, 21, '#241a3d');
  // rooftops behind the stalls, tiled silhouettes
  for (const [rx, rw, rh] of [[-10, 190, 96], [150, 210, 78], [330, 190, 104], [480, 130, 86]]) {
    quad(ctx, [[rx, 210], [rx + rw, 210], [rx + rw - 24, 210 - rh], [rx + 24, 210 - rh]], '#33234d');
    for (let i = 0; i < 7; i++) {
      line(ctx, rx + 18 + i * (rw - 36) / 6, 208, rx + 30 + i * (rw - 60) / 6, 214 - rh, 'rgba(20,12,36,0.55)', 2.4);
    }
    // lit attic windows
    fillRR(ctx, rx + rw * 0.3, 176 - rh * 0.3, 17, 21, 3, '#ffd98a');
    fillRR(ctx, rx + rw * 0.62, 184 - rh * 0.3, 15, 19, 3, '#f6c453');
  }
  // the roof cat keeps watch — or has slipped away
  if (!changed.has('roof-cat')) roofCat(ctx, 478, 128);

  // three strings of lanterns overhead; two differences live up here
  lanternString(ctx, -6, 26, 300, 8, 58, 6, 31,
    changed.has('lantern-colour') ? { colourIndex: 2, colour: TEAL } : {});
  lanternString(ctx, 286, 6, 592, 30, 52, 6, 77,
    changed.has('extra-lantern') ? {} : { skipIndex: 2 });
  lanternString(ctx, 60, 118, 530, 104, 40, 7, 113);
  // bunting under the lanterns, one flag repainted in the twin
  const flagColours = Array.from({ length: 24 }, (_, i) => [EMBER, GOLD, TEAL, ROSE][i % 4]);
  if (changed.has('flag-colour')) flagColours[8] = TEAL;
  bunting(ctx, 30, 104, 554, 96, 26, flagColours);

  // the dumpling sign over the middle stall
  line(ctx, 252, 196, 252, 158, INK, 3.4);
  line(ctx, 348, 196, 348, 158, INK, 3.4);
  signBoard(ctx, 222, 158, 156, 38, '#8c2f39',
    changed.has('sign-letter') ? 'DUMPLINCS' : 'DUMPLINGS', '#ffe9b8', 22);
  label(ctx, '· STEAMED ALL NIGHT ·', 300, 206, 10.5, PAPER);

  // three stalls
  stall(ctx, 24, 182, changed.has('awning-colour') ? TEAL : EMBER, PAPER, '#7a4a63');
  stall(ctx, 218, 176, GOLD, '#8c2f39', '#5d4470');
  stall(ctx, 406, 160, ROSE, PAPER, '#16697a');

  // left stall: skewers, fruit, bowls
  skewerStand(ctx, 74, 344);
  fruitPile(ctx, 150, 338, '#f08c3a');
  fruitPile(ctx, 186, 340, '#c94f6d', 2);
  for (let i = 0; i < 3; i++) {
    ellipse(ctx, 52 + i * 8, 330 - i * 9, 15, 6, TEAL);
    ellipse(ctx, 52 + i * 8, 327 - i * 9, 15, 5.4, '#3fbfae');
  }
  signBoard(ctx, 52, 272, 92, 27, PAPER, 'SKEWERS 5¢', '#8c2f39', 14);

  // middle stall: steamer towers and sauce pots
  steamerStack(ctx, 262, 344, 4);
  steamerStack(ctx, 330, 344, 3);
  for (const [px, pc] of [[296, EMBER], [356, TEAL]]) {
    ellipse(ctx, px, 338, 13, 7, pc);
    fillRR(ctx, px - 13, 326, 26, 12, 4, pc);
    ellipse(ctx, px, 326, 13, 5.4, '#fdf3da');
  }

  // right stall: pickle jars (one extra in the twin) and the fish sign
  pickleJar(ctx, 430, 346, 1, '#7fae5a');
  pickleJar(ctx, 460, 346, 1.08, '#d95d7b');
  pickleJar(ctx, 490, 346, 0.94, '#f2b544');
  if (changed.has('jar-count')) pickleJar(ctx, 445, 306, 0.9, '#2a9d8f');
  fruitPile(ctx, 532, 340, '#9ec95f', 2);
  // hanging fish sign, flipped in the twin
  line(ctx, 512, 248, 512, 224, INK, 3);
  const flip = changed.has('fish-sign') ? -1 : 1;
  ctx.save();
  ctx.translate(512, 266);
  ctx.scale(flip, 1);
  ellipse(ctx, 0, 0, 30, 14, '#3fbfae');
  tri(ctx, -28, 0, -46, -13, -46, 13, DEEP_TEAL);
  disc(ctx, 18, -3, 3.2, INK);
  curve(ctx, 8, -11, 14, 0, 8, 11, DEEP_TEAL, 2.6);
  for (let i = 0; i < 3; i++) curve(ctx, -8 - i * 8, -8, -3 - i * 8, 0, -8 - i * 8, 8, 'rgba(22,105,122,0.7)', 2);
  ctx.restore();
  label(ctx, 'FRESH FISH', 512, 296, 11.5, PAPER);

  // market ground: cobbles, puddle lantern-light, stools and crates
  ctx.fillStyle = '#3a2a52';
  ctx.fillRect(0, 430, W, H - 430);
  const cob = makeRng(23);
  for (let i = 0; i < 60; i++) {
    ellipse(ctx, cob() * W, 438 + cob() * 50, 12 + cob() * 10, 5, 'rgba(247,234,210,0.07)');
  }
  ellipse(ctx, 150, 466, 74, 11, 'rgba(242,181,68,0.22)');
  ellipse(ctx, 430, 458, 64, 10, 'rgba(217,93,123,0.20)');
  ellipse(ctx, 300, 482, 90, 10, 'rgba(63,191,174,0.16)');
  for (const sx of [70, 108, 470, 512]) {
    fillRR(ctx, sx - 15, 440, 30, 9, 3, '#c65b39');
    line(ctx, sx - 11, 449, sx - 13, 466, INK, 3.4);
    line(ctx, sx + 11, 449, sx + 13, 466, INK, 3.4);
  }
  // shoppers as warm silhouettes along the bottom edge
  for (const [hx, hs, hc] of [[196, 1, '#2e2140'], [238, 0.86, '#3a2a52'], [382, 0.94, '#2e2140']]) {
    disc(ctx, hx, 470, 13 * hs, hc);
    ellipse(ctx, hx, 496, 21 * hs, 18 * hs, hc);
    ellipse(ctx, hx, 458, 15 * hs, 5 * hs, hc); // hat brim
  }
  // Wren browsing with her lantern
  drawWren(ctx, 322, 404, 0.86);
  paperGrain(ctx, W, H, 777);
}
