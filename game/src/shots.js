// shots.js — deterministic screenshot states. ?shot=cover|map|market|complete
// puts the game into a fixed, photogenic moment rendered by its own code:
// the harbour mid-hunt for the cover, the campaign map, the night market
// with hint and magnifier showing, and a scene-complete celebration.

import { differencesFor } from './differences.js';
import { freshSave } from './campaign.js';

// Each setup returns plain data; main.js applies it to the live state.
export function shotSetup(name) {
  switch (name) {
    case 'cover': {
      const diffs = differencesFor('harbour');
      return {
        screen: 'play',
        levelId: 'harbour',
        foundIds: diffs.slice(0, 3).map((d) => d.id),
        timeLeft: 97,
        score: 340,
        streak: 3,
        mistakes: 1,
        hintsLeft: 3,
        hintsUsed: 0,
        banner: true,
        message: 'Three found — the tide hid two more.',
        mouse: { inside: false, panel: 0, x: 0, y: 0, stageX: -99, stageY: -99 },
      };
    }
    case 'map': {
      const save = freshSave();
      save.unlocked = 5;
      save.stars = { harbour: 3, market: 2, greenhouse: 3, observatory: 1 };
      save.best = { harbour: 1240, market: 980, greenhouse: 1410, observatory: 860 };
      save.finished = 7;
      return {
        screen: 'map',
        levelId: 'harbour',
        foundIds: [],
        timeLeft: 150,
        score: 0,
        streak: 0,
        mistakes: 0,
        hintsLeft: 3,
        hintsUsed: 0,
        save,
        mouse: { inside: false, panel: 0, x: 0, y: 0, stageX: -99, stageY: -99 },
      };
    }
    case 'market': {
      const diffs = differencesFor('market');
      const hintTarget = diffs.find((d) => d.id === 'jar-count');
      return {
        screen: 'play',
        levelId: 'market',
        foundIds: ['lantern-colour', 'sign-letter', 'roof-cat'],
        timeLeft: 64,
        score: 520,
        streak: 2,
        mistakes: 2,
        hintsLeft: 2,
        hintsUsed: 1,
        message: 'Wren\'s lantern glows near the pickle jars…',
        // hint pulse on the right panel, magnifier inspecting the left
        hint: { panel: 1, x: hintTarget.x, y: hintTarget.y, age: 1.6 },
        mouse: { inside: true, panel: 0, x: 262, y: 300, stageX: 282, stageY: 418 },
      };
    }
    case 'complete': {
      const diffs = differencesFor('greenhouse');
      return {
        screen: 'complete',
        levelId: 'greenhouse',
        foundIds: diffs.map((d) => d.id),
        timeLeft: 58,
        score: 1680,
        streak: 9,
        mistakes: 1,
        hintsUsed: 0,
        hintsLeft: 3,
        completeStats: {
          found: diffs.length,
          total: diffs.length,
          secondsLeft: 58,
          mistakes: 1,
          hintsUsed: 0,
          timeBonus: 232,
          score: 1680,
          stars: 3,
          nextId: 'observatory',
          newBest: true,
          newlyUnlocked: { id: 'observatory', name: 'Observatory of Brass & Stars' },
        },
        mouse: { inside: false, panel: 0, x: 0, y: 0, stageX: -99, stageY: -99 },
      };
    }
    default:
      return null;
  }
}

export function shotNameFromQuery(search) {
  const params = new URLSearchParams(search);
  const name = params.get('shot');
  return ['cover', 'map', 'market', 'complete'].includes(name) ? name : null;
}
