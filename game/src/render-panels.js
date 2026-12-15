// render-panels.js — draws the twin pictures and everything that marks
// them: found rings on both panels, wrong-click crosses, the hint pulse,
// the magnifier lens and the keyboard reticle.

import {
  PANEL_W, PANEL_H, PANEL_Y, PANEL_LEFT_X, PANEL_RIGHT_X,
} from './config.js';
import { INK, PAPER, GOLD, EMBER, TEAL, fillRR, strokeRR, label } from './palette.js';
import { paintScene } from './scenes.js';
import { differencesFor } from './differences.js';

export const PANEL_ORIGINS = [
  { x: PANEL_LEFT_X, y: PANEL_Y },
  { x: PANEL_RIGHT_X, y: PANEL_Y },
];

// Which panel (0 left, 1 right) a stage point falls in, and where inside it.
export function panelAt(stageX, stageY) {
  for (let i = 0; i < 2; i++) {
    const o = PANEL_ORIGINS[i];
    if (stageX >= o.x && stageX < o.x + PANEL_W && stageY >= o.y && stageY < o.y + PANEL_H) {
      return { panel: i, x: stageX - o.x, y: stageY - o.y };
    }
  }
  return null;
}

function drawPanelFrame(ctx, origin, caption, active) {
  // wooden frame with a brass corner plate
  fillRR(ctx, origin.x - 9, origin.y - 9, PANEL_W + 18, PANEL_H + 18, 14, '#5b3a29');
  fillRR(ctx, origin.x - 5, origin.y - 5, PANEL_W + 10, PANEL_H + 10, 11, '#8a5a44');
  strokeRR(ctx, origin.x - 9, origin.y - 9, PANEL_W + 18, PANEL_H + 18, 14,
    active ? GOLD : 'rgba(242,181,68,0.35)', active ? 3.4 : 2);
  // caption tab under the frame's top edge
  const w = caption.length * 9.4 + 26;
  fillRR(ctx, origin.x + 14, origin.y - 20, w, 24, 7, INK);
  label(ctx, caption, origin.x + 14 + w / 2, origin.y - 7, 14.5, PAPER);
}

function clipPanel(ctx, origin) {
  ctx.beginPath();
  ctx.rect(origin.x, origin.y, PANEL_W, PANEL_H);
  ctx.clip();
}

// One found ring: a double circle with tick marks, scaling in with a bounce
// when first found, then resting as a clear marker on both panels.
export function drawFoundRing(ctx, x, y, r, age) {
  const pop = age < 0.45 ? 1 + Math.sin((age / 0.45) * Math.PI) * 0.34 : 1;
  const rr2 = r * pop;
  ctx.save();
  ctx.shadowColor = 'rgba(242,181,68,0.9)';
  ctx.shadowBlur = age < 0.6 ? 16 : 6;
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(x, y, rr2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255,248,225,0.95)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, rr2 - 4.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(x, y, rr2 + 3.6, 0, Math.PI * 2);
  ctx.stroke();
  // four tick marks so the ring reads even shrunk to thumbnail size
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 4.4;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * (rr2 + 5), y + Math.sin(a) * (rr2 + 5));
    ctx.lineTo(x + Math.cos(a) * (rr2 + 13), y + Math.sin(a) * (rr2 + 13));
    ctx.stroke();
  }
  ctx.restore();
}

function drawWrongMark(ctx, x, y, age) {
  const t = Math.max(0, 1 - age / 0.9);
  if (t <= 0) return;
  ctx.save();
  ctx.globalAlpha = t;
  ctx.strokeStyle = EMBER;
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';
  const s = 15 + (1 - t) * 5;
  ctx.beginPath();
  ctx.moveTo(x - s, y - s);
  ctx.lineTo(x + s, y + s);
  ctx.moveTo(x + s, y - s);
  ctx.lineTo(x - s, y + s);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,248,225,0.9)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(x, y, s + 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

// The hint: a shrinking double ring that settles around the right quadrant,
// pulsing for a few seconds without pointing at the exact spot.
function drawHintPulse(ctx, x, y, age, now) {
  const settle = Math.min(1, age / 0.9);
  const baseR = 134 - settle * 66 + Math.sin(now * 6) * 5;
  ctx.save();
  for (const [r, w, alpha] of [[baseR, 5, 0.95], [baseR * 0.72, 3.4, 0.7], [baseR * 1.28, 2.6, 0.45]]) {
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = TEAL;
    ctx.lineWidth = w;
    ctx.setLineDash([16, 11]);
    ctx.lineDashOffset = -now * 46;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;
  // a little lantern tag so the hint reads as Wren's doing
  fillRR(ctx, x - 34, y - baseR - 30, 68, 24, 8, TEAL);
  label(ctx, 'HINT', x, y - baseR - 17, 14, PAPER);
  ctx.restore();
}

// Magnifier lens: the scene redrawn at 1.9x inside a brass-rimmed circle
// following the mouse, so small differences can be inspected closely.
function drawMagnifier(ctx, state, origin, panelIndex) {
  const m = state.mouse;
  if (!m.inside || m.panel !== panelIndex || state.screen !== 'play' || state.paused) return;
  const lensR = 86;
  const zoom = 1.9;
  const cx = origin.x + m.x;
  const cy = origin.y + m.y;
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, lensR, 0, Math.PI * 2);
  ctx.clip();
  ctx.translate(cx, cy);
  ctx.scale(zoom, zoom);
  ctx.translate(-m.x, -m.y);
  const changed = panelIndex === 1 ? state.allDiffIds : state.noDiffIds;
  paintScene(ctx, state.levelId, PANEL_W, PANEL_H, changed);
  // rings inside the lens too, at scene scale
  for (const d of differencesFor(state.levelId)) {
    if (state.found.has(d.id)) drawFoundRing(ctx, d.x, d.y, Math.min(d.r, 36) + 5, 9);
  }
  ctx.restore();
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 14;
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, lensR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, lensR + 4.4, 0, Math.PI * 2);
  ctx.stroke();
  // handle
  ctx.strokeStyle = '#5b3a29';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + lensR * 0.72, cy + lensR * 0.72);
  ctx.lineTo(cx + lensR * 0.72 + 40, cy + lensR * 0.72 + 40);
  ctx.stroke();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx + lensR * 0.72 + 30, cy + lensR * 0.72 + 30);
  ctx.lineTo(cx + lensR * 0.72 + 40, cy + lensR * 0.72 + 40);
  ctx.stroke();
  // crosshair at the lens centre
  ctx.strokeStyle = 'rgba(228,87,46,0.85)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(cx - 13, cy);
  ctx.lineTo(cx - 4, cy);
  ctx.moveTo(cx + 4, cy);
  ctx.lineTo(cx + 13, cy);
  ctx.moveTo(cx, cy - 13);
  ctx.lineTo(cx, cy - 4);
  ctx.moveTo(cx, cy + 4);
  ctx.lineTo(cx, cy + 13);
  ctx.stroke();
  ctx.restore();
}

function drawReticle(ctx, state, origin, panelIndex) {
  const r = state.reticle;
  if (!r.active || r.panel !== panelIndex || state.screen !== 'play') return;
  const x = origin.x + r.x;
  const y = origin.y + r.y;
  ctx.save();
  ctx.strokeStyle = PAPER;
  ctx.lineWidth = 3;
  ctx.setLineDash([9, 7]);
  ctx.beginPath();
  ctx.arc(x, y, 30, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = EMBER;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 42, y);
  ctx.lineTo(x - 18, y);
  ctx.moveTo(x + 18, y);
  ctx.lineTo(x + 42, y);
  ctx.moveTo(x, y - 42);
  ctx.lineTo(x, y - 18);
  ctx.moveTo(x, y + 18);
  ctx.lineTo(x, y + 42);
  ctx.stroke();
  ctx.restore();
}

// Draw both panels with all their marks. `now` is seconds since start.
export function drawPanels(ctx, state, now) {
  const captions = ['THE PICTURE', 'THE TWIN'];
  for (let i = 0; i < 2; i++) {
    const origin = PANEL_ORIGINS[i];
    const active = state.mouse.inside && state.mouse.panel === i;
    drawPanelFrame(ctx, origin, captions[i], active);
    ctx.save();
    clipPanel(ctx, origin);
    ctx.translate(origin.x, origin.y);
    const changed = i === 1 ? state.allDiffIds : state.noDiffIds;
    paintScene(ctx, state.levelId, PANEL_W, PANEL_H, changed);
    // found rings on BOTH panels, so either picture can be clicked
    for (const d of differencesFor(state.levelId)) {
      if (!state.found.has(d.id)) continue;
      const age = now - (state.foundAt[d.id] ?? 0);
      drawFoundRing(ctx, d.x, d.y, Math.min(d.r, 36) + 5, age);
    }
    ctx.restore();
    // marks that may spill past the frame edge
    ctx.save();
    clipPanel(ctx, origin);
    for (const w of state.wrongMarks) {
      if (w.panel === i) drawWrongMark(ctx, origin.x + w.x, origin.y + w.y, now - w.at);
    }
    if (state.hint && state.hint.panel === i) {
      drawHintPulse(ctx, origin.x + state.hint.x, origin.y + state.hint.y, now - state.hint.at, now);
    }
    ctx.restore();
    drawMagnifier(ctx, state, origin, i);
    drawReticle(ctx, state, origin, i);
  }
  // the equals sign between the twins, struck through by the hunt
  const midX = (PANEL_LEFT_X + PANEL_W + PANEL_RIGHT_X) / 2;
  const midY = PANEL_Y + PANEL_H / 2;
  fillRR(ctx, midX - 26, midY - 34, 52, 68, 12, INK);
  strokeRR(ctx, midX - 26, midY - 34, 52, 68, 12, GOLD, 2.6);
  label(ctx, '≠', midX, midY + 2, 42, GOLD);
}
