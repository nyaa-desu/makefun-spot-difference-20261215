// campaign.js — Wren's journey across six scenes: which are unlocked,
// stars earned, best scores, and saving it all between visits.

import { LEVELS, SAVE_KEY, levelIndex } from './config.js';
import { differencesFor } from './differences.js';

export function freshSave() {
  return {
    unlocked: 1, // scenes open one at a time, harbour first
    stars: {},   // levelId -> 0..3
    best: {},    // levelId -> best score
    finished: 0, // scenes ever completed
  };
}

export function loadSave() {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return freshSave();
    const parsed = JSON.parse(raw);
    const save = freshSave();
    if (Number.isInteger(parsed.unlocked)) {
      save.unlocked = Math.min(LEVELS.length, Math.max(1, parsed.unlocked));
    }
    if (parsed.stars && typeof parsed.stars === 'object') save.stars = parsed.stars;
    if (parsed.best && typeof parsed.best === 'object') save.best = parsed.best;
    if (Number.isInteger(parsed.finished)) save.finished = parsed.finished;
    return save;
  } catch {
    return freshSave();
  }
}

export function storeSave(save) {
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {
    // Private mode or a full store: the hunt still works, it just forgets.
  }
}

export function isUnlocked(save, levelId) {
  return levelIndex(levelId) < save.unlocked;
}

export function starsOf(save, levelId) {
  return save.stars[levelId] || 0;
}

export function totalStars(save) {
  return LEVELS.reduce((n, l) => n + starsOf(save, l.id), 0);
}

export function maxStars() {
  return LEVELS.length * 3;
}

// Record a finished scene; returns what changed so the UI can celebrate it.
export function recordResult(save, levelId, stars, score) {
  const before = starsOf(save, levelId);
  const bestBefore = save.best[levelId] || 0;
  save.stars[levelId] = Math.max(before, stars);
  save.best[levelId] = Math.max(bestBefore, score);
  save.finished += 1;
  const idx = levelIndex(levelId);
  let newlyUnlocked = null;
  if (idx + 1 < LEVELS.length && save.unlocked < idx + 2) {
    save.unlocked = idx + 2;
    newlyUnlocked = LEVELS[idx + 1];
  }
  storeSave(save);
  return {
    newStars: stars > before,
    newBest: score > bestBefore,
    newlyUnlocked,
  };
}

export function nextLevelId(levelId) {
  const idx = levelIndex(levelId);
  return idx + 1 < LEVELS.length ? LEVELS[idx + 1].id : null;
}

// One line of flavour per scene for the map cards.
export function sceneBlurb(levelId) {
  const n = differencesFor(levelId).length;
  const level = LEVELS[levelIndex(levelId)];
  return `${n} differences · ${Math.round(level.seconds / 60 * 10) / 10} min`;
}
