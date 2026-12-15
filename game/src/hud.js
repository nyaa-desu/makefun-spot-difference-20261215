// hud.js — everything around the twin pictures: header with the big
// remaining counter and draining clock, footer buttons, the title plaque,
// the campaign map, and the complete / time-up / pause overlays.

import {
  STAGE_W, STAGE_H, LEVELS, levelById, formatClock, PANEL_W, PANEL_H,
} from './config.js';
import {
  INK, PAPER, GOLD, EMBER, ROSE, TEAL, DEEP_TEAL,
  fillRR, strokeRR, disc, ellipse, label, drawWren, lantern, skyWash, starField,
} from './palette.js';
import { differencesFor } from './differences.js';
import { paintScene } from './scenes.js';
import { isUnlocked, starsOf, totalStars, maxStars, sceneBlurb } from './campaign.js';

// ---- buttons: one registry drives both drawing and click handling ----
export function currentButtons(state) {
  if (state.screen === 'title') {
    return [
      { id: 'play', x: 440, y: 548, w: 190, h: 52, text: '▶  Start the hunt' },
      { id: 'map', x: 650, y: 548, w: 190, h: 52, text: '🗺  Scene map' },
    ];
  }
  if (state.screen === 'map') {
    return [{ id: 'title', x: 24, y: 656, w: 150, h: 44, text: '←  Title' }];
  }
  if (state.screen === 'complete') {
    const buttons = [];
    if (state.completeStats && state.completeStats.nextId) {
      buttons.push({ id: 'next', x: 452, y: 556, w: 200, h: 52, text: 'Next scene  →' });
    }
    buttons.push({ id: 'replay', x: state.completeStats?.nextId ? 668 : 452, y: 556, w: 160, h: 52, text: '↻  Replay' });
    buttons.push({ id: 'map', x: state.completeStats?.nextId ? 844 : 628, y: 556, w: 150, h: 52, text: '🗺  Map' });
    return buttons;
  }
  if (state.screen === 'gameover') {
    return [
      { id: 'replay', x: 472, y: 520, w: 170, h: 52, text: '↻  Try again' },
      { id: 'map', x: 658, y: 520, w: 150, h: 52, text: '🗺  Map' },
    ];
  }
  // play screen footer buttons
  return [
    { id: 'hint', x: 772, y: 640, w: 118, h: 48, text: `💡 Hint ×${state.hintsLeft}` },
    { id: 'pause', x: 902, y: 640, w: 112, h: 48, text: state.paused ? '▶ Resume' : '⏸ Pause' },
    { id: 'sound', x: 1026, y: 640, w: 112, h: 48, text: state.muted ? '🔇 Sound' : '🔊 Sound' },
    { id: 'map', x: 1150, y: 640, w: 106, h: 48, text: '🗺 Map' },
  ];
}

export function drawButton(ctx, b, state, primary = false) {
  const hover = state.mouse.stageX >= b.x && state.mouse.stageX < b.x + b.w
    && state.mouse.stageY >= b.y && state.mouse.stageY < b.y + b.h;
  const disabled = b.id === 'hint' && state.hintsLeft <= 0;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.4)';
  ctx.shadowBlur = hover && !disabled ? 12 : 5;
  ctx.shadowOffsetY = 3;
  fillRR(ctx, b.x, b.y, b.w, b.h, 12,
    disabled ? '#4a3a5e' : primary || hover ? EMBER : '#3a2a63');
  ctx.shadowBlur = 0;
  strokeRR(ctx, b.x, b.y, b.w, b.h, 12, hover && !disabled ? GOLD : 'rgba(242,181,68,0.55)', 2.4);
  label(ctx, b.text, b.x + b.w / 2, b.y + b.h / 2 + 1, 19,
    disabled ? '#8a7396' : PAPER);
  ctx.restore();
}

// ---- backdrop shared by every screen ----
export function drawBackdrop(ctx, now) {
  skyWash(ctx, STAGE_W, STAGE_H, '#241a3d', '#171226');
  starField(ctx, STAGE_W, 150, 31415, 70, 'rgba(255,233,184,0.7)');
  ellipse(ctx, STAGE_W / 2, STAGE_H + 60, 760, 130, 'rgba(58,42,99,0.5)');
}

// ---- header: scene name, BIG remaining counter, score, clock ----
export function drawHeader(ctx, state, now) {
  const level = levelById(state.levelId);
  const total = differencesFor(state.levelId).length;
  const left = total - state.found.size;
  // left: scene name
  label(ctx, level.name, 28, 36, 31, PAPER, 'left');
  label(ctx, `${level.sub} — ${level.mood}`, 28, 68, 16.5, '#c9b8e8', 'left', 'italic');
  // centre plaque: the counter the whole game is about
  const px = 468;
  const pw = 344;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 4;
  fillRR(ctx, px, 8, pw, 88, 16, INK);
  ctx.restore();
  strokeRR(ctx, px, 8, pw, 88, 16, GOLD, 3);
  const pulse = left <= 2 && state.screen === 'play' ? 1 + Math.sin(now * 5) * 0.045 : 1;
  ctx.save();
  ctx.translate(px + pw / 2, 42);
  ctx.scale(pulse, pulse);
  label(ctx, left === 0 ? 'ALL FOUND!' : `${left} LEFT`, 0, 0, 52, left === 0 ? '#3fbfae' : GOLD);
  ctx.restore();
  // pips: one lantern dot per difference, lit as they are found
  const pipGap = Math.min(30, (pw - 60) / total);
  const pipX0 = px + pw / 2 - ((total - 1) * pipGap) / 2;
  for (let i = 0; i < total; i++) {
    const found = i < state.found.size;
    disc(ctx, pipX0 + i * pipGap, 80, found ? 8 : 6.4, found ? GOLD : '#5d4470');
    if (found) disc(ctx, pipX0 + i * pipGap, 80, 3.4, '#fff3c4');
  }
  // right: clock, score, streak
  const lowTime = state.timeLeft <= 30 && state.screen === 'play';
  const clockColour = lowTime && Math.sin(now * 7) > -0.2 ? EMBER : PAPER;
  label(ctx, `⏳ ${formatClock(state.timeLeft)}`, 1252, 34, 34, clockColour, 'right');
  label(ctx, `Score ${state.score}`, 1252, 66, 20, GOLD, 'right');
  if (state.streak >= 2) {
    label(ctx, `🔥 streak ×${Math.min(state.streak, 5)}`, 1036, 66, 18, EMBER, 'right');
  }
  label(ctx, `found ${state.found.size} of ${total}`, 1036, 34, 17, '#c9b8e8', 'right');
  // draining timer bar under the header, pulsing red in the last half minute
  const frac = Math.max(0, state.timeLeft / level.seconds);
  fillRR(ctx, 20, 104, STAGE_W - 40, 9, 4.5, 'rgba(93,68,112,0.55)');
  const barColour = lowTime ? (Math.sin(now * 7) > 0 ? EMBER : '#ff8a5c') : frac < 0.35 ? GOLD : TEAL;
  if (frac > 0) fillRR(ctx, 20, 104, (STAGE_W - 40) * frac, 9, 4.5, barColour);
  for (let i = 1; i < 12; i++) {
    const tx = 20 + ((STAGE_W - 40) / 12) * i;
    label(ctx, '|', tx, 108.5, 10, 'rgba(23,18,38,0.65)');
  }
}

// ---- footer: controls reminder, message line, buttons ----
export function drawFooter(ctx, state) {
  label(ctx, 'Click either picture · H hint · P pause',
    28, 664, 16.5, '#a68fc7', 'left');
  if (state.message) {
    label(ctx, state.message, 545, 664, 18, GOLD, 'center', 'italic');
  }
  for (const b of currentButtons(state)) drawButton(ctx, b, state, b.id === 'hint');
}

// Small title ribbon shown over gameplay in the cover screenshot state.
export function drawTitleRibbon(ctx) {
  const w = 560;
  const x = (STAGE_W - w) / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 16;
  fillRR(ctx, x, 552, w, 58, 14, 'rgba(36,26,61,0.94)');
  ctx.restore();
  strokeRR(ctx, x, 552, w, 58, 14, GOLD, 2.8);
  drawWren(ctx, x + 44, 556, 0.72);
  label(ctx, 'WREN AND THE TWIN LANTERNS', STAGE_W / 2 + 22, 574, 25, GOLD);
  label(ctx, 'a spot-the-difference hunt in six scenes', STAGE_W / 2 + 22, 597, 15, PAPER, 'center', 'italic');
}

// ---- title plaque over the live harbour demo ----
export function drawTitlePlaque(ctx, state, now) {
  const w = 700;
  const x = (STAGE_W - w) / 2;
  const y = 398;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  fillRR(ctx, x, y, w, 218, 20, 'rgba(36,26,61,0.96)');
  ctx.restore();
  strokeRR(ctx, x, y, w, 218, 20, GOLD, 3.2);
  lantern(ctx, x + 52, y + 58 + Math.sin(now * 1.6) * 3, 24, EMBER);
  lantern(ctx, x + w - 52, y + 58 + Math.cos(now * 1.6) * 3, 24, TEAL);
  drawWren(ctx, x + 108, y + 96, 1.05);
  label(ctx, 'WREN AND THE', STAGE_W / 2 + 30, y + 44, 30, PAPER);
  label(ctx, 'TWIN LANTERNS', STAGE_W / 2 + 30, y + 88, 54, GOLD);
  label(ctx, 'Every night the tide changes Wren\'s harbour pictures.',
    STAGE_W / 2 + 30, y + 124, 18.5, '#e8dcf7', 'center', 'italic');
  label(ctx, 'Spot what changed — before the lanterns burn down.',
    STAGE_W / 2 + 30, y + 148, 18.5, '#e8dcf7', 'center', 'italic');
  for (const b of currentButtons(state)) drawButton(ctx, b, state, b.id === 'play');
}

// ---- campaign map ----
export function mapCardRect(i) {
  const col = i % 3;
  const row = Math.floor(i / 3);
  return { x: 28 + col * 412, y: 138 + row * 258, w: 392, h: 242 };
}

function drawStars(ctx, x, y, earned, size = 15) {
  for (let i = 0; i < 3; i++) {
    const sx = x + i * (size * 2.15);
    ctx.save();
    ctx.translate(sx, y);
    ctx.fillStyle = i < earned ? GOLD : 'rgba(93,68,112,0.8)';
    ctx.beginPath();
    for (let p = 0; p < 10; p++) {
      const a = (p / 10) * Math.PI * 2 - Math.PI / 2;
      const r = p % 2 ? size * 0.46 : size;
      const vx = Math.cos(a) * r;
      const vy = Math.sin(a) * r;
      if (p === 0) ctx.moveTo(vx, vy);
      else ctx.lineTo(vx, vy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawOneStar(ctx, earned, size) {
  ctx.fillStyle = earned ? GOLD : 'rgba(93,68,112,0.85)';
  ctx.beginPath();
  for (let p = 0; p < 10; p++) {
    const a = (p / 10) * Math.PI * 2 - Math.PI / 2;
    const r = p % 2 ? size * 0.46 : size;
    const vx = Math.cos(a) * r;
    const vy = Math.sin(a) * r;
    if (p === 0) ctx.moveTo(vx, vy);
    else ctx.lineTo(vx, vy);
  }
  ctx.closePath();
  ctx.fill();
}

export function drawMap(ctx, state, now) {
  label(ctx, 'Wren\'s Lantern Rounds', STAGE_W / 2, 52, 44, GOLD);
  label(ctx, `Six scenes to set right · ${totalStars(state.save)} of ${maxStars()} stars earned`,
    STAGE_W / 2, 92, 19, '#e8dcf7', 'center', 'italic');
  drawWren(ctx, 84, 36, 0.95);
  lantern(ctx, 1196, 54 + Math.sin(now * 1.5) * 3, 22, ROSE);
  LEVELS.forEach((level, i) => {
    const card = mapCardRect(i);
    const unlocked = isUnlocked(state.save, level.id);
    const hover = state.mouse.stageX >= card.x && state.mouse.stageX < card.x + card.w
      && state.mouse.stageY >= card.y && state.mouse.stageY < card.y + card.h;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = hover && unlocked ? 18 : 8;
    ctx.shadowOffsetY = 5;
    fillRR(ctx, card.x, card.y, card.w, card.h, 16, unlocked ? '#32234d' : '#241a3d');
    ctx.restore();
    strokeRR(ctx, card.x, card.y, card.w, card.h, 16,
      hover && unlocked ? GOLD : 'rgba(242,181,68,0.4)', hover && unlocked ? 3.4 : 2.2);
    // scene preview: the real painter, scaled into the card
    ctx.save();
    ctx.beginPath();
    ctx.rect(card.x + 12, card.y + 12, card.w - 24, 132);
    ctx.clip();
    ctx.translate(card.x + 12, card.y - 26);
    const scale = (card.w - 24) / PANEL_W;
    ctx.scale(scale, scale);
    paintScene(ctx, level.id, PANEL_W, PANEL_H, state.noDiffIds);
    if (!unlocked) {
      ctx.fillStyle = 'rgba(23,18,38,0.72)';
      ctx.fillRect(0, 0, PANEL_W, PANEL_H);
    }
    ctx.restore();
    strokeRR(ctx, card.x + 12, card.y + 12, card.w - 24, 132, 8, 'rgba(242,181,68,0.5)', 2);
    if (!unlocked) {
      label(ctx, '🔒', card.x + card.w / 2, card.y + 72, 40, PAPER);
      label(ctx, 'finish the scene before to unlock', card.x + card.w / 2, card.y + 112, 15, '#c9b8e8', 'center', 'italic');
    }
    label(ctx, `${i + 1}. ${level.name}`, card.x + 18, card.y + 168, 21.5,
      unlocked ? PAPER : '#8a7396', 'left');
    label(ctx, `${level.sub} · ${sceneBlurb(level.id)}`, card.x + 18, card.y + 196, 15.5,
      '#c9b8e8', 'left', 'italic');
    drawStars(ctx, card.x + 30, card.y + 222, starsOf(state.save, level.id), 12.5);
    const best = state.save.best[level.id];
    if (best) label(ctx, `best ${best}`, card.x + card.w - 18, card.y + 222, 16, GOLD, 'right');
    else if (unlocked) label(ctx, 'not yet played', card.x + card.w - 18, card.y + 222, 15, '#a68fc7', 'right', 'italic');
  });
  for (const b of currentButtons(state)) drawButton(ctx, b, state);
  label(ctx, 'Click a scene to play · Esc for title', STAGE_W / 2, 678, 16.5, '#a68fc7');
}

// ---- overlays ----
function dimStage(ctx) {
  ctx.fillStyle = 'rgba(18,12,32,0.62)';
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
}

export function drawPause(ctx, state) {
  dimStage(ctx);
  const w = 460;
  const x = (STAGE_W - w) / 2;
  fillRR(ctx, x, 250, w, 190, 18, 'rgba(36,26,61,0.97)');
  strokeRR(ctx, x, 250, w, 190, 18, GOLD, 3);
  lantern(ctx, STAGE_W / 2, 308, 26, GOLD, false);
  label(ctx, 'Lanterns dimmed', STAGE_W / 2, 366, 34, PAPER);
  label(ctx, 'Press P or the Resume button to keep hunting.',
    STAGE_W / 2, 402, 17.5, '#c9b8e8', 'center', 'italic');
}

export function drawComplete(ctx, state, now) {
  dimStage(ctx);
  const s = state.completeStats;
  const level = levelById(state.levelId);
  const w = 620;
  const x = (STAGE_W - w) / 2;
  const y = 128;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 26;
  fillRR(ctx, x, y, w, 500, 22, 'rgba(36,26,61,0.97)');
  ctx.restore();
  strokeRR(ctx, x, y, w, 500, 22, GOLD, 3.4);
  lantern(ctx, x + 56, y + 62 + Math.sin(now * 2) * 3, 24, EMBER);
  lantern(ctx, x + w - 56, y + 62 + Math.cos(now * 2) * 3, 24, TEAL);
  drawWren(ctx, x + 104, y + 118, 1.1);
  label(ctx, 'Scene set right!', STAGE_W / 2 + 26, y + 58, 46, GOLD);
  label(ctx, `${level.name} ${level.sub}`, STAGE_W / 2 + 26, y + 98, 20, PAPER, 'center', 'italic');
  // stars pop in one by one
  for (let i = 0; i < 3; i++) {
    const popAt = 0.35 + i * 0.4;
    const age = now - state.screenAt;
    const scale = age > popAt ? Math.min(1, (age - popAt) / 0.3) : 0;
    if (scale <= 0) continue;
    const bounce = 1 + Math.sin(Math.min(1, scale) * Math.PI) * 0.35;
    ctx.save();
    ctx.translate(STAGE_W / 2 + 26 + (i - 1) * 92, y + 168);
    ctx.scale(bounce, bounce);
    drawOneStar(ctx, i < s.stars, 34);
    ctx.restore();
  }
  const rows = [
    ['Differences found', `${s.found} of ${s.total}`],
    ['Time to spare', formatClock(s.secondsLeft)],
    ['Mistakes', `${s.mistakes}`],
    ['Hints used', `${s.hintsUsed}`],
    ['Time bonus', `+${s.timeBonus}`],
    ['Final score', `${s.score}`],
  ];
  rows.forEach(([k, v], i) => {
    const ry = y + 222 + i * 32;
    const last = i === rows.length - 1;
    label(ctx, k, x + 150, ry, last ? 23 : 19, last ? GOLD : '#c9b8e8', 'left');
    label(ctx, v, x + w - 150, ry, last ? 27 : 20, last ? GOLD : PAPER, 'right');
    if (!last) {
      ctx.strokeStyle = 'rgba(93,68,112,0.6)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([3, 6]);
      ctx.beginPath();
      ctx.moveTo(x + 150, ry + 15);
      ctx.lineTo(x + w - 150, ry + 15);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  });
  if (s.newlyUnlocked) {
    label(ctx, `✦ New scene unlocked: ${s.newlyUnlocked.name} ✦`,
      STAGE_W / 2, y + 414, 19, TEAL);
  } else if (s.newBest) {
    label(ctx, '✦ A new best score for this scene ✦', STAGE_W / 2, y + 414, 19, TEAL);
  }
  for (const b of currentButtons(state)) drawButton(ctx, b, state, b.id === 'next');
}

export function drawGameOver(ctx, state, now) {
  dimStage(ctx);
  const level = levelById(state.levelId);
  const w = 580;
  const x = (STAGE_W - w) / 2;
  const y = 168;
  fillRR(ctx, x, y, w, 420, 22, 'rgba(36,26,61,0.97)');
  strokeRR(ctx, x, y, w, 420, 22, EMBER, 3.2);
  lantern(ctx, STAGE_W / 2, y + 74, 30, GOLD, false);
  drawWren(ctx, x + 96, y + 150, 1.05, false);
  label(ctx, 'The lanterns burned down…', STAGE_W / 2 + 24, y + 152, 36, PAPER);
  label(ctx, `${level.name} still hides ${state.gameOverLeft} ` +
    (state.gameOverLeft === 1 ? 'difference' : 'differences') + '.',
    STAGE_W / 2 + 24, y + 196, 20, '#e8dcf7', 'center', 'italic');
  label(ctx, `You found ${state.found.size} of ${differencesFor(state.levelId).length} · score ${state.score}`,
    STAGE_W / 2 + 24, y + 234, 19, GOLD);
  label(ctx, 'Wren relights the lanterns — the pictures will wait.',
    STAGE_W / 2, y + 290, 17.5, '#c9b8e8', 'center', 'italic');
  for (const b of currentButtons(state)) drawButton(ctx, b, state, b.id === 'replay');
}
