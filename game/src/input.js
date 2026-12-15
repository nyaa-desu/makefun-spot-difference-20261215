// input.js — mouse and keyboard for the hunt: click either picture to
// mark a difference, arrows/WASD steer a reticle, Enter marks, H hints,
// P pauses, M mutes, Esc steps back. Buttons and map cards included.

import { STAGE_W, STAGE_H, PANEL_W, PANEL_H } from './config.js';
import { panelAt } from './render-panels.js';
import { currentButtons, mapCardRect } from './hud.js';
import { LEVELS } from './config.js';
import { isUnlocked } from './campaign.js';
import { unlockAudio } from './audio.js';

// Convert a browser event into stage coordinates (the canvas is CSS-scaled
// to fit the window while its drawing buffer stays 1280x720).
export function stagePoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * STAGE_W,
    y: ((event.clientY - rect.top) / rect.height) * STAGE_H,
  };
}

function buttonAt(state, x, y) {
  for (const b of currentButtons(state)) {
    if (x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h) return b.id;
  }
  return null;
}

function mapCardAt(state, x, y) {
  for (let i = 0; i < LEVELS.length; i++) {
    const c = mapCardRect(i);
    if (x >= c.x && x < c.x + c.w && y >= c.y && y < c.y + c.h) {
      return isUnlocked(state.save, LEVELS[i].id) ? LEVELS[i].id : null;
    }
  }
  return null;
}

// handlers: { mark(panel,x,y), button(id), openLevel(id), hint(), pause(),
//             mute(), ambient(), back(), confirm() }
export function attachInput(canvas, state, handlers) {
  canvas.addEventListener('pointermove', (event) => {
    const p = stagePoint(canvas, event);
    state.mouse.stageX = p.x;
    state.mouse.stageY = p.y;
    const hit = panelAt(p.x, p.y);
    if (hit) {
      state.mouse.inside = true;
      state.mouse.panel = hit.panel;
      state.mouse.x = hit.x;
      state.mouse.y = hit.y;
    } else {
      state.mouse.inside = false;
    }
  });

  canvas.addEventListener('pointerleave', () => {
    state.mouse.inside = false;
    state.mouse.stageX = -99;
    state.mouse.stageY = -99;
  });

  canvas.addEventListener('pointerdown', (event) => {
    unlockAudio();
    const p = stagePoint(canvas, event);
    state.mouse.stageX = p.x;
    state.mouse.stageY = p.y;
    const button = buttonAt(state, p.x, p.y);
    if (button) {
      handlers.button(button);
      return;
    }
    if (state.screen === 'map') {
      const levelId = mapCardAt(state, p.x, p.y);
      if (levelId) handlers.openLevel(levelId);
      return;
    }
    if (state.screen !== 'play' || state.paused) return;
    const hit = panelAt(p.x, p.y);
    if (hit) {
      state.reticle.active = false;
      handlers.mark(hit.panel, hit.x, hit.y);
    }
  });

  window.addEventListener('keydown', (event) => {
    unlockAudio();
    const key = event.key.toLowerCase();
    const step = event.shiftKey ? 42 : 15;
    const move = (dx, dy) => {
      if (state.screen !== 'play' || state.paused) return;
      state.reticle.active = true;
      state.reticle.x = Math.max(8, Math.min(PANEL_W - 8, state.reticle.x + dx));
      state.reticle.y = Math.max(8, Math.min(PANEL_H - 8, state.reticle.y + dy));
      event.preventDefault();
    };
    switch (key) {
      case 'arrowleft': case 'a': move(-step, 0); break;
      case 'arrowright': case 'd': move(step, 0); break;
      case 'arrowup': case 'w': move(0, -step); break;
      case 'arrowdown': case 's': move(0, step); break;
      case 'tab':
        if (state.screen === 'play') {
          state.reticle.active = true;
          state.reticle.panel = state.reticle.panel === 0 ? 1 : 0;
          event.preventDefault();
        }
        break;
      case 'enter': case ' ':
        if (state.screen === 'play' && !state.paused && state.reticle.active) {
          handlers.mark(state.reticle.panel, state.reticle.x, state.reticle.y);
        } else {
          handlers.confirm();
        }
        event.preventDefault();
        break;
      case 'h': handlers.hint(); break;
      case 'p': handlers.pause(); break;
      case 'm': handlers.mute(); break;
      case 'l': handlers.ambient(); break;
      case 'escape': handlers.back(); break;
      default: break;
    }
  });
}
