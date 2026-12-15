// palette.js — the one warm gouache-and-papercut art direction, plus the
// little drawing verbs every scene shares (shapes, patterns, lettering).
// Scenes never invent their own helpers; they compose these.

export const INK = '#2b1d3a';        // deep plum outline, used everywhere
export const PAPER = '#f7ead2';      // warm cream
export const GOLD = '#f2b544';
export const EMBER = '#e4572e';
export const ROSE = '#d95d7b';
export const TEAL = '#2a9d8f';
export const DEEP_TEAL = '#16697a';
export const SKY_TOP = '#3a2a63';
export const NIGHT = '#241a3d';

// Deterministic little random source so both panels (and every screenshot)
// draw the exact same speckles, stars and paper grain.
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function fillRR(ctx, x, y, w, h, r, colour) {
  ctx.fillStyle = colour;
  rr(ctx, x, y, w, h, r);
  ctx.fill();
}

export function strokeRR(ctx, x, y, w, h, r, colour, width) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  rr(ctx, x, y, w, h, r);
  ctx.stroke();
}

export function disc(ctx, x, y, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ring(ctx, x, y, r, colour, width) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
}

export function ellipse(ctx, x, y, rx, ry, colour, rot = 0) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}

export function tri(ctx, x1, y1, x2, y2, x3, y3, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fill();
}

export function quad(ctx, pts, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, colour, width, dash) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.setLineDash(dash || []);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.setLineDash([]);
}

export function curve(ctx, x1, y1, cx, cy, x2, y2, colour, width) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(cx, cy, x2, y2);
  ctx.stroke();
}

export function label(ctx, text, x, y, size, colour, align = 'center', weight = 'bold') {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

export function signBoard(ctx, x, y, w, h, board, text, textColour, size) {
  fillRR(ctx, x, y, w, h, 5, board);
  strokeRR(ctx, x, y, w, h, 5, INK, 2.5);
  label(ctx, text, x + w / 2, y + h / 2 + 1, size, textColour);
}

// Vertical sky wash between two colours.
export function skyWash(ctx, w, h, top, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

// Paper grain: faint speckles that make flat fills feel hand-painted.
export function paperGrain(ctx, w, h, seed, count = 260) {
  const rnd = makeRng(seed);
  for (let i = 0; i < count; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    ctx.fillStyle = rnd() > 0.5 ? 'rgba(255,244,214,0.05)' : 'rgba(43,29,58,0.05)';
    ctx.fillRect(x, y, 2.2, 2.2);
  }
}

export function starField(ctx, w, h, seed, count = 90, colour = '#ffe9b8') {
  const rnd = makeRng(seed);
  for (let i = 0; i < count; i++) {
    const x = rnd() * w;
    const y = rnd() * h;
    const r = 0.8 + rnd() * 1.7;
    disc(ctx, x, y, r, colour);
    if (rnd() > 0.86) {
      line(ctx, x - r * 3, y, x + r * 3, y, colour, 1);
      line(ctx, x, y - r * 3, x, y + r * 3, colour, 1);
    }
  }
}

// A hanging paper lantern: ribbed oval, cap, tassel, warm core.
export function lantern(ctx, x, y, r, colour, lit = true) {
  line(ctx, x, y - r - 16, x, y - r * 0.82, INK, 2);
  ellipse(ctx, x, y, r * 0.82, r, colour);
  ctx.strokeStyle = 'rgba(43,29,58,0.35)';
  ctx.lineWidth = 1.4;
  for (const f of [-0.55, -0.28, 0, 0.28, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(2, r * 0.82 * Math.cos(f * 1.4)), r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (lit) ellipse(ctx, x, y, r * 0.34, r * 0.44, 'rgba(255,230,160,0.9)');
  fillRR(ctx, x - r * 0.3, y - r - 4, r * 0.6, 6, 2, GOLD);
  fillRR(ctx, x - r * 0.3, y + r - 2, r * 0.6, 6, 2, GOLD);
  line(ctx, x, y + r + 4, x, y + r + 15, EMBER, 2.5);
  disc(ctx, x, y + r + 17, 3, EMBER);
}

// Bunting: a sagging string of triangle flags between two points.
export function bunting(ctx, x1, y1, x2, y2, sag, colours, flagW = 17, flagH = 21) {
  const mx = (x1 + x2) / 2;
  const my = Math.max(y1, y2) + sag;
  curve(ctx, x1, y1, mx, my + sag * 0.4, x2, y2, INK, 2);
  const n = Math.max(3, Math.floor(Math.hypot(x2 - x1, y2 - y1) / (flagW + 7)));
  for (let i = 0; i < n; i++) {
    const t0 = (i + 0.12) / n;
    const t1 = (i + 0.88) / n;
    const p = (t) => {
      const a = (1 - t) * (1 - t);
      const b = 2 * (1 - t) * t;
      const c = t * t;
      return [a * x1 + b * mx + c * x2, a * y1 + b * (my + sag * 0.4) + c * y2];
    };
    const [ax, ay] = p(t0);
    const [bx, by] = p(t1);
    tri(ctx, ax, ay, bx, by, (ax + bx) / 2, Math.max(ay, by) + flagH, colours[i % colours.length]);
  }
}

// Striped awning with a scalloped hem.
export function awning(ctx, x, y, w, h, colourA, colourB, stripes = 7) {
  const sw = w / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 ? colourB : colourA;
    ctx.beginPath();
    ctx.moveTo(x + i * sw, y);
    ctx.lineTo(x + (i + 1) * sw, y);
    ctx.lineTo(x + (i + 1) * sw + 5, y + h);
    ctx.lineTo(x + i * sw - 5, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + i * sw + sw / 2, y + h, sw / 2 + 2, 0, Math.PI);
    ctx.fill();
  }
  line(ctx, x - 4, y, x + w + 4, y, INK, 3);
}

// A round window with cross mullions and a warm glow.
export function roundWindow(ctx, x, y, r, glow = '#ffd98a') {
  disc(ctx, x, y, r + 3.5, INK);
  disc(ctx, x, y, r, glow);
  line(ctx, x - r, y, x + r, y, INK, 2.4);
  line(ctx, x, y - r, x, y + r, INK, 2.4);
  ellipse(ctx, x - r * 0.34, y - r * 0.38, r * 0.2, r * 0.13, 'rgba(255,255,255,0.75)', -0.6);
}

// A potted plant: terracotta pot, leaves fanning out.
export function pottedPlant(ctx, x, y, scale, leafColour, potColour = '#c65b39') {
  const s = scale;
  quad(ctx, [[x - 13 * s, y], [x + 13 * s, y], [x + 9 * s, y + 24 * s], [x - 9 * s, y + 24 * s]], potColour);
  fillRR(ctx, x - 15 * s, y - 6 * s, 30 * s, 8 * s, 3, potColour);
  for (let i = -3; i <= 3; i++) {
    const ang = -Math.PI / 2 + i * 0.34;
    const len = (30 - Math.abs(i) * 4) * s;
    const tx = x + Math.cos(ang) * len;
    const ty = y - 4 * s + Math.sin(ang) * len;
    curve(ctx, x, y - 4 * s, x + Math.cos(ang) * len * 0.5, y - 4 * s + Math.sin(ang) * len * 0.6, tx, ty, leafColour, 3.4 * s);
    ellipse(ctx, tx, ty, 7 * s, 3.6 * s, leafColour, ang);
  }
}

// A simple gull: white body, folded wing, orange beak.
export function gull(ctx, x, y, s, flip = 1) {
  ellipse(ctx, x, y, 17 * s, 10 * s, '#fdf6e9');
  ellipse(ctx, x - 3 * s * flip, y - 2 * s, 11 * s, 6.5 * s, '#d9e2ec', -0.25 * flip);
  disc(ctx, x + 15 * s * flip, y - 8 * s, 7 * s, '#fdf6e9');
  tri(ctx, x + 20 * s * flip, y - 9 * s, x + 31 * s * flip, y - 6 * s, x + 20 * s * flip, y - 4 * s, GOLD);
  disc(ctx, x + 17 * s * flip, y - 9 * s, 1.7 * s, INK);
  line(ctx, x - 2 * s, y + 9 * s, x - 2 * s, y + 17 * s, EMBER, 2.2 * s);
  line(ctx, x + 5 * s, y + 9 * s, x + 5 * s, y + 17 * s, EMBER, 2.2 * s);
  tri(ctx, x - 16 * s * flip, y - 2 * s, x - 27 * s * flip, y - 7 * s, x - 25 * s * flip, y + 3 * s, '#d9e2ec');
}

// Wren herself: harbour lantern-keeper, mustard coat, teal scarf, big lantern.
export function drawWren(ctx, x, y, s, holding = true) {
  // coat
  quad(ctx, [[x - 15 * s, y + 52 * s], [x - 10 * s, y + 6 * s], [x + 10 * s, y + 6 * s], [x + 15 * s, y + 52 * s]], '#e8a33d');
  line(ctx, x, y + 10 * s, x, y + 50 * s, INK, 2 * s);
  disc(ctx, x, y + 20 * s, 2.2 * s, INK);
  disc(ctx, x, y + 31 * s, 2.2 * s, INK);
  disc(ctx, x, y + 42 * s, 2.2 * s, INK);
  // boots
  fillRR(ctx, x - 13 * s, y + 52 * s, 10 * s, 9 * s, 3 * s, '#5b3a29');
  fillRR(ctx, x + 3 * s, y + 52 * s, 10 * s, 9 * s, 3 * s, '#5b3a29');
  // arm reaching to the lantern
  if (holding) {
    curve(ctx, x + 9 * s, y + 14 * s, x + 24 * s, y + 20 * s, x + 30 * s, y + 30 * s, '#e8a33d', 8 * s);
    disc(ctx, x + 30 * s, y + 31 * s, 4.4 * s, '#f2c49b');
    lantern(ctx, x + 31 * s, y + 52 * s, 13 * s, '#f6c453');
  } else {
    curve(ctx, x + 9 * s, y + 14 * s, x + 18 * s, y + 28 * s, x + 16 * s, y + 40 * s, '#e8a33d', 8 * s);
  }
  curve(ctx, x - 9 * s, y + 14 * s, x - 18 * s, y + 28 * s, x - 16 * s, y + 40 * s, '#e8a33d', 8 * s);
  // head, bob hair, cap
  disc(ctx, x, y - 6 * s, 13 * s, '#f2c49b');
  ctx.fillStyle = '#4a2c4f';
  ctx.beginPath();
  ctx.arc(x, y - 8 * s, 14 * s, Math.PI * 0.95, Math.PI * 2.05);
  ctx.lineTo(x + 13 * s, y + 8 * s);
  ctx.lineTo(x + 8 * s, y + 8 * s);
  ctx.lineTo(x + 8 * s, y - 6 * s);
  ctx.lineTo(x - 8 * s, y - 6 * s);
  ctx.lineTo(x - 8 * s, y + 8 * s);
  ctx.lineTo(x - 13 * s, y + 8 * s);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, x, y - 17 * s, 15 * s, 6 * s, TEAL);
  fillRR(ctx, x - 9 * s, y - 24 * s, 18 * s, 8 * s, 4 * s, TEAL);
  disc(ctx, x + 6 * s, y - 20 * s, 2.6 * s, GOLD);
  // face
  disc(ctx, x - 4.6 * s, y - 6 * s, 1.7 * s, INK);
  disc(ctx, x + 4.6 * s, y - 6 * s, 1.7 * s, INK);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8 * s;
  ctx.beginPath();
  ctx.arc(x, y - 2 * s, 4.4 * s, 0.25, Math.PI - 0.25);
  ctx.stroke();
  ellipse(ctx, x - 8.4 * s, y - 2 * s, 3 * s, 2 * s, 'rgba(217,93,123,0.55)');
  ellipse(ctx, x + 8.4 * s, y - 2 * s, 3 * s, 2 * s, 'rgba(217,93,123,0.55)');
  // scarf
  fillRR(ctx, x - 10 * s, y + 3 * s, 20 * s, 7 * s, 3.5 * s, TEAL);
  quad(ctx, [[x + 4 * s, y + 9 * s], [x + 11 * s, y + 9 * s], [x + 13 * s, y + 24 * s], [x + 6 * s, y + 24 * s]], DEEP_TEAL);
}
