// main.js — Wren and the Twin Lanterns: game state, the hunt rules
// (mark, mistake, hint, clock, win/lose), screen flow and the frame loop.
// Painting lives in render-panels.js and hud.js; scenes paint themselves.

import {
  STAGE_W, STAGE_H, LEVELS, levelById, CLICK_SLOP, FIND_BASE_POINTS,
  MISTAKE_TIME_COST, HINT_POINT_COST, HINTS_PER_LEVEL,
  TIME_BONUS_PER_SECOND, starsFor,
} from './config.js';
import { differencesFor, findDifferenceAt } from './differences.js';
import { drawPanels, PANEL_ORIGINS } from './render-panels.js';
import {
  drawBackdrop, drawHeader, drawFooter, drawTitleRibbon,
  drawTitlePlaque, drawMap, drawPause, drawComplete, drawGameOver,
} from './hud.js';
import { attachInput } from './input.js';
import { Effects } from './effects.js';
import {
  loadSave, recordResult, nextLevelId, isUnlocked,
} from './campaign.js';
import {
  playFind, playWrong, playHint, playClick, playWin, playLose,
  playTick, setMuted, toggleAmbient,
} from './audio.js';
import { shotSetup, shotNameFromQuery } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = {
  screen: 'title',
  levelId: 'harbour',
  save: loadSave(),
  found: new Set(),
  foundAt: {},
  allDiffIds: new Set(),
  noDiffIds: new Set(),
  mistakes: 0,
  hintsLeft: HINTS_PER_LEVEL,
  hintsUsed: 0,
  score: 0,
  streak: 0,
  timeLeft: levelById('harbour').seconds,
  paused: false,
  muted: false,
  message: '',
  messageUntil: 0,
  mouse: { inside: false, panel: 0, x: 0, y: 0, stageX: -99, stageY: -99 },
  reticle: { active: false, panel: 0, x: 292, y: 248 },
  hint: null,
  wrongMarks: [],
  shakeUntil: 0,
  banner: false,
  completeStats: null,
  gameOverLeft: 0,
  screenAt: 0,
  lastTickSecond: -1,
};
const effects = new Effects();
let now = 0; // seconds since load, the game's one clock for animation

function refreshDiffSets() {
  state.allDiffIds = new Set(differencesFor(state.levelId).map((d) => d.id));
  state.noDiffIds = new Set();
}

function say(text, seconds = 3.2) {
  state.message = text;
  state.messageUntil = now + seconds;
}

function startLevel(levelId) {
  state.levelId = levelId;
  state.screen = 'play';
  state.screenAt = now;
  state.found = new Set();
  state.foundAt = {};
  state.mistakes = 0;
  state.hintsLeft = HINTS_PER_LEVEL;
  state.hintsUsed = 0;
  state.score = 0;
  state.streak = 0;
  state.timeLeft = levelById(levelId).seconds;
  state.paused = false;
  state.hint = null;
  state.wrongMarks = [];
  state.banner = false;
  state.reticle = { active: false, panel: 0, x: 292, y: 248 };
  effects.clear();
  refreshDiffSets();
  const total = differencesFor(levelId).length;
  say(`${levelById(levelId).name}: ${total} differences to find.`, 4);
}

// The title screen is a live harbour demo: three rings already found.
function showTitle() {
  state.screen = 'title';
  state.screenAt = now;
  state.levelId = 'harbour';
  const diffs = differencesFor('harbour');
  state.found = new Set(diffs.slice(0, 3).map((d) => d.id));
  state.foundAt = {};
  for (const id of state.found) state.foundAt[id] = -9;
  state.timeLeft = 97;
  state.score = 340;
  state.streak = 3;
  state.hintsLeft = HINTS_PER_LEVEL;
  state.paused = false;
  state.hint = null;
  state.banner = false;
  refreshDiffSets();
}

function showMap() {
  state.screen = 'map';
  state.screenAt = now;
  state.paused = false;
  state.banner = false;
}

function finishLevel() {
  const level = levelById(state.levelId);
  const total = differencesFor(state.levelId).length;
  const timeBonus = Math.round(state.timeLeft) * TIME_BONUS_PER_SECOND;
  state.score += timeBonus;
  const stars = starsFor({
    mistakes: state.mistakes,
    hintsUsed: state.hintsUsed,
    secondsLeft: state.timeLeft,
    secondsTotal: level.seconds,
  });
  const record = recordResult(state.save, state.levelId, stars, state.score);
  state.completeStats = {
    found: total,
    total,
    secondsLeft: state.timeLeft,
    mistakes: state.mistakes,
    hintsUsed: state.hintsUsed,
    timeBonus,
    score: state.score,
    stars,
    nextId: nextLevelId(state.levelId),
    newBest: record.newBest,
    newlyUnlocked: record.newlyUnlocked,
  };
  state.screen = 'complete';
  state.screenAt = now;
  effects.confetti(STAGE_W);
  playWin();
}

function timeUp() {
  state.gameOverLeft = differencesFor(state.levelId).length - state.found.size;
  state.screen = 'gameover';
  state.screenAt = now;
  playLose();
}

// Mark a point in a panel: a find rings both pictures and pays out,
// a miss costs time, breaks the streak and shakes the stage.
function mark(panel, x, y) {
  if (state.screen !== 'play' || state.paused) return;
  const hit = findDifferenceAt(state.levelId, x, y, state.found, CLICK_SLOP);
  if (hit) {
    state.found.add(hit.id);
    state.foundAt[hit.id] = now;
    state.streak += 1;
    const points = FIND_BASE_POINTS * Math.min(state.streak, 5);
    state.score += points;
    if (state.hint && Math.hypot(state.hint.x - hit.x, state.hint.y - hit.y) < 90) {
      state.hint = null;
    }
    for (const origin of PANEL_ORIGINS) {
      effects.burst(origin.x + hit.x, origin.y + hit.y, 1);
    }
    const o = PANEL_ORIGINS[panel];
    effects.floatText(o.x + hit.x, o.y + hit.y - hit.r - 16, `+${points}`);
    playFind(state.streak);
    const left = differencesFor(state.levelId).length - state.found.size;
    say(left === 0 ? 'That was the last one!' : `${hit.label} — ${left} to go.`);
    if (left === 0) finishLevel();
  } else {
    state.mistakes += 1;
    state.streak = 0;
    state.timeLeft = Math.max(0, state.timeLeft - MISTAKE_TIME_COST);
    state.wrongMarks.push({ panel, x, y, at: now });
    state.shakeUntil = now + 0.32;
    playWrong();
    say(`Not there — the lanterns lose ${MISTAKE_TIME_COST} seconds.`);
    if (state.timeLeft <= 0) timeUp();
  }
}

function useHint() {
  if (state.screen !== 'play' || state.paused) return;
  if (state.hintsLeft <= 0) {
    say('No hints left — trust your eyes.');
    return;
  }
  const remaining = differencesFor(state.levelId).filter((d) => !state.found.has(d.id));
  if (!remaining.length) return;
  const target = remaining[Math.floor(Math.random() * remaining.length)];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - HINT_POINT_COST);
  // pulse near the difference, offset so it guides rather than points
  state.hint = {
    panel: 1,
    x: Math.max(70, Math.min(514, target.x + (target.x < 292 ? 34 : -34))),
    y: Math.max(70, Math.min(426, target.y + (target.y < 248 ? 26 : -26))),
    at: now,
  };
  playHint();
  say('Wren\'s lantern glows near one of them…');
}

const handlers = {
  mark,
  hint: useHint,
  pause() {
    if (state.screen !== 'play') return;
    state.paused = !state.paused;
    playClick();
  },
  mute() {
    state.muted = setMuted(!state.muted);
    say(state.muted ? 'Sound off.' : 'Sound on.');
  },
  ambient() {
    say(toggleAmbient() ? 'Harbour air on.' : 'Harbour air off.');
  },
  openLevel(levelId) {
    if (isUnlocked(state.save, levelId)) {
      playClick();
      startLevel(levelId);
    }
  },
  button(id) {
    playClick();
    if (id === 'play') startLevel(firstUnfinished());
    else if (id === 'map') showMap();
    else if (id === 'title') showTitle();
    else if (id === 'hint') useHint();
    else if (id === 'pause') handlers.pause();
    else if (id === 'sound') handlers.mute();
    else if (id === 'replay') startLevel(state.levelId);
    else if (id === 'next' && state.completeStats?.nextId) startLevel(state.completeStats.nextId);
  },
  confirm() {
    if (state.screen === 'title') startLevel(firstUnfinished());
    else if (state.screen === 'complete' && state.completeStats?.nextId) {
      startLevel(state.completeStats.nextId);
    } else if (state.screen === 'gameover') startLevel(state.levelId);
  },
  back() {
    if (state.screen === 'play' || state.screen === 'complete' || state.screen === 'gameover') showMap();
    else if (state.screen === 'map') showTitle();
  },
};

function firstUnfinished() {
  for (const level of LEVELS) {
    if (isUnlocked(state.save, level.id) && !(state.save.stars[level.id] > 0)) return level.id;
  }
  return 'harbour';
}

// ---- screenshot states: fixed moments, rendered by the game itself ----
function applyShot(name) {
  const setup = shotSetup(name);
  if (!setup) return false;
  state.screen = setup.screen;
  state.levelId = setup.levelId;
  state.found = new Set(setup.foundIds);
  state.foundAt = {};
  for (const id of state.found) state.foundAt[id] = -9;
  state.timeLeft = setup.timeLeft;
  state.score = setup.score;
  state.streak = setup.streak;
  state.mistakes = setup.mistakes;
  state.hintsLeft = setup.hintsLeft;
  state.hintsUsed = setup.hintsUsed;
  state.banner = Boolean(setup.banner);
  state.completeStats = setup.completeStats || null;
  if (setup.save) state.save = setup.save;
  if (setup.mouse) state.mouse = setup.mouse;
  if (setup.hint) state.hint = { ...setup.hint, at: -setup.hint.age };
  state.screenAt = -2.4; // stars already popped for the complete shot
  refreshDiffSets();
  if (setup.message) {
    state.message = setup.message;
    state.messageUntil = Infinity;
  }
  if (setup.screen === 'complete') {
    // a settled scatter of confetti for the celebration shot
    effects.confetti(STAGE_W, 55);
    for (const p of effects.particles) {
      p.y = 60 + Math.random() * 560;
      p.life = p.ttl * 0.35;
    }
  }
  return true;
}

// ---- autotest: ?autotest=1 plays every scene through the real mark() ----
function runAutotest() {
  const results = [];
  for (const level of LEVELS) {
    startLevel(level.id);
    const diffs = differencesFor(level.id);
    // a deliberate miss first: far corner, unless a difference lives there
    mark(0, 6, 490);
    const mistakesAfterMiss = state.mistakes;
    for (const d of diffs) {
      const hit = findDifferenceAt(level.id, d.x, d.y, state.found, CLICK_SLOP);
      if (!hit || hit.id !== d.id) {
        results.push(`${level.id}: hit-test failed for ${d.id}`);
      }
      mark(1, d.x, d.y);
    }
    const left = diffs.length - state.found.size;
    results.push(
      `${level.id}: ${diffs.length} differences, left=${left}, ` +
      `screen=${state.screen}, mistakes=${state.mistakes} (miss counted=${mistakesAfterMiss === 1}), ` +
      `score=${state.score}, stars=${state.completeStats?.stars}`);
    if (left !== 0 || state.screen !== 'complete') {
      results.push(`${level.id}: FAIL — scene did not complete`);
    }
  }
  // hint + pause + time-up paths
  startLevel('market');
  useHint();
  results.push(`hint: hintsLeft=${state.hintsLeft}, pulse=${Boolean(state.hint)}`);
  handlers.pause();
  const frozen = state.timeLeft;
  update(1);
  results.push(`pause: clock frozen=${state.timeLeft === frozen}`);
  handlers.pause();
  state.timeLeft = 0.05;
  update(0.2);
  results.push(`time-up: screen=${state.screen}, left=${state.gameOverLeft}`);
  // every screen and scene must also paint without throwing
  try {
    for (const level of LEVELS) {
      startLevel(level.id);
      state.found = new Set(differencesFor(level.id).map((d) => d.id));
      draw();
    }
    showMap(); draw();
    showTitle(); draw();
    startLevel('reef'); timeUp(); draw();
    startLevel('bakery');
    for (const d of differencesFor('bakery')) mark(0, d.x, d.y);
    draw();
    results.push('paint: all scenes and screens drew cleanly');
  } catch (err) {
    results.push(`paint: FAIL — ${err.message}`);
  }
  const ok = !results.some((r) => r.includes('FAIL') || r.includes('failed'));
  const text = `AUTOTEST ${ok ? 'PASS' : 'FAIL'}\n${results.join('\n')}`;
  window.__autotest = text;
  document.title = ok ? 'AUTOTEST PASS' : 'AUTOTEST FAIL';
  console.log(text);
  showTitle();
}

// ---- per-frame update: clock, hint expiry, effects ----
function update(dt) {
  if (state.screen === 'play' && !state.paused) {
    state.timeLeft -= dt;
    const whole = Math.ceil(state.timeLeft);
    if (state.timeLeft <= 10.5 && whole !== state.lastTickSecond && whole > 0) {
      state.lastTickSecond = whole;
      playTick();
    }
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      timeUp();
    }
  }
  if (state.hint && now - state.hint.at > 4.2) state.hint = null;
  state.wrongMarks = state.wrongMarks.filter((w) => now - w.at < 0.95);
  if (state.message && now > state.messageUntil) state.message = '';
  effects.update(dt);
}

function draw() {
  ctx.save();
  if (now < state.shakeUntil) {
    const t = (state.shakeUntil - now) / 0.32;
    ctx.translate(Math.sin(now * 90) * 7 * t, Math.cos(now * 77) * 4 * t);
  }
  drawBackdrop(ctx, now);
  if (state.screen === 'map') {
    drawMap(ctx, state, now);
  } else {
    drawHeader(ctx, state, now);
    drawPanels(ctx, state, now);
    drawFooter(ctx, state);
    if (state.banner) drawTitleRibbon(ctx);
    if (state.screen === 'title') drawTitlePlaque(ctx, state, now);
    if (state.screen === 'complete') drawComplete(ctx, state, now);
    if (state.screen === 'gameover') drawGameOver(ctx, state, now);
    if (state.paused && state.screen === 'play') drawPause(ctx, state);
  }
  effects.draw(ctx);
  ctx.restore();
}

// Fit the 1280x720 stage into the window, keeping its shape.
function fitCanvas() {
  const scale = Math.min(window.innerWidth / STAGE_W, window.innerHeight / STAGE_H);
  canvas.style.width = `${Math.floor(STAGE_W * scale)}px`;
  canvas.style.height = `${Math.floor(STAGE_H * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

attachInput(canvas, state, handlers);

const params = new URLSearchParams(window.location.search);
const shot = shotNameFromQuery(window.location.search);
if (shot) {
  applyShot(shot);
  now = 0; // frozen moment: hint pulse and stars already settled
  draw();
  window.__shotReady = shot;
} else {
  showTitle();
  if (params.get('autotest')) runAutotest();
  let last = performance.now();
  const frame = (t) => {
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    now += dt;
    update(dt);
    draw();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
