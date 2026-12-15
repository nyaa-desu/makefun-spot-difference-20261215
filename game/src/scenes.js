// scenes.js — the registry that pairs each level id with its painter.
// Every painter takes (ctx, width, height, changedIds) and draws one panel.

import { drawHarbour } from './scene-harbour.js';
import { drawMarket } from './scene-market.js';
import { drawGreenhouse } from './scene-greenhouse.js';
import { drawObservatory } from './scene-observatory.js';
import { drawBakery } from './scene-bakery.js';
import { drawReef } from './scene-reef.js';

export const SCENE_PAINTERS = {
  harbour: drawHarbour,
  market: drawMarket,
  greenhouse: drawGreenhouse,
  observatory: drawObservatory,
  bakery: drawBakery,
  reef: drawReef,
};

export function paintScene(ctx, levelId, width, height, changedIds) {
  const painter = SCENE_PAINTERS[levelId] || drawHarbour;
  painter(ctx, width, height, changedIds);
}
