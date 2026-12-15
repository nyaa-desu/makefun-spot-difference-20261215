// config.js — stage geometry, level table and tuning numbers for the hunt.
// One clear job: every magic number the rest of the game shares lives here.

export const STAGE_W = 1280;
export const STAGE_H = 720;

// The two twin pictures. Each panel is a window onto one scene drawing;
// scene art is authored in panel-local coordinates (0..PANEL_W, 0..PANEL_H).
export const PANEL_W = 584;
export const PANEL_H = 496;
export const PANEL_Y = 118;
export const PANEL_LEFT_X = 20;
export const PANEL_RIGHT_X = 676;

// Header band above the panels and the footer strip below them.
export const HEADER_H = 104;
export const FOOTER_Y = 628;

// How forgiving a click is, in panel pixels, beyond a difference's own radius.
export const CLICK_SLOP = 14;

// Scoring: a find pays base points times the streak multiplier; a mistake
// burns seconds off the clock; a hint costs points and one of a few charges.
export const FIND_BASE_POINTS = 100;
export const MISTAKE_TIME_COST = 6;
export const HINT_POINT_COST = 150;
export const HINTS_PER_LEVEL = 3;
export const TIME_BONUS_PER_SECOND = 4;

// Six scenes, gentle first, sneaky last. `seconds` is the whole clock for the
// scene; later scenes hide more differences in less time.
export const LEVELS = [
  { id: 'harbour',     name: 'Gullhollow Harbour',        sub: 'at dawn',        seconds: 150, mood: 'The tide left five things out of place.' },
  { id: 'market',      name: 'Marigold Night Market',     sub: 'after dusk',     seconds: 165, mood: 'Lanterns, dumplings, and things quietly swapped.' },
  { id: 'greenhouse',  name: 'Fernwick Greenhouse',       sub: 'in the rain',    seconds: 175, mood: 'Everything grows here — including mistakes.' },
  { id: 'observatory', name: 'Observatory of Brass & Stars', sub: 'past midnight', seconds: 185, mood: 'The charts disagree with the sky tonight.' },
  { id: 'bakery',      name: 'Crumb & Candle Bakery Street', sub: 'before opening', seconds: 195, mood: 'Someone rearranged breakfast.' },
  { id: 'reef',        name: 'Tidepool Reef',             sub: 'at low sun',     seconds: 205, mood: 'The reef keeps its secrets small.' },
];

export const SAVE_KEY = 'wren-twin-lanterns-save-v1';

export function levelById(id) {
  return LEVELS.find((l) => l.id === id) || LEVELS[0];
}

export function levelIndex(id) {
  const i = LEVELS.findIndex((l) => l.id === id);
  return i === -1 ? 0 : i;
}

// Stars for a finished scene: accuracy and leftover clock both count.
export function starsFor({ mistakes, hintsUsed, secondsLeft, secondsTotal }) {
  let stars = 1;
  if (mistakes <= 2 && hintsUsed <= 1) stars += 1;
  if (mistakes === 0 && hintsUsed === 0 && secondsLeft > secondsTotal * 0.25) stars += 1;
  return stars;
}

export function formatClock(totalSeconds) {
  const s = Math.max(0, Math.ceil(totalSeconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}
