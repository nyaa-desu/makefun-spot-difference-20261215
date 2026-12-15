// differences.js — the data behind the hunt: where each scene's twin picture
// disagrees with the original. Coordinates are panel-local (584 x 496).
// Scene painters read these ids and alter exactly one thing per id, so the
// two panels always come from a single drawing function.

function diff(id, x, y, r, label) {
  return { id, x, y, r, label };
}

export const DIFFERENCES = {
  // Scene 1 — five friendly changes, big and fair.
  harbour: [
    diff('sail-colour', 172, 382, 40, 'The little boat changed its sail'),
    diff('gull-gone', 92, 300, 30, 'A gull left its post'),
    diff('lighthouse-band', 502, 196, 34, 'The lighthouse repainted a band'),
    diff('extra-crate', 336, 272, 30, 'One crate too many on the quay'),
    diff('sign-letter', 252, 258, 44, 'The harbour sign lost a letter'),
  ],

  // Scene 2 — eight changes among the lanterns.
  market: [
    diff('lantern-colour', 122, 70, 30, 'A lantern changed its glow'),
    diff('sign-letter', 300, 176, 42, 'The dumpling sign misspells itself'),
    diff('roof-cat', 478, 128, 30, 'The roof cat slipped away'),
    diff('extra-lantern', 420, 66, 28, 'An extra lantern joined the string'),
    diff('awning-colour', 128, 238, 40, 'A stall awning changed colour'),
    diff('jar-count', 452, 318, 32, 'The pickle jars multiplied'),
    diff('flag-colour', 252, 120, 28, 'One bunting flag swapped colour'),
    diff('fish-sign', 512, 252, 30, 'The fish sign turned around'),
  ],

  // Scene 3 — nine changes in the glasshouse.
  greenhouse: [
    diff('flower-colour', 104, 330, 30, 'A bloom changed colour'),
    diff('butterfly-gone', 430, 150, 28, 'A butterfly left the fern'),
    diff('pot-count', 250, 414, 34, 'One pot too many on the bench'),
    diff('watering-can', 478, 392, 32, 'The watering can turned teal'),
    diff('sign-letter', 292, 96, 44, 'The glasshouse sign lost a letter'),
    diff('mushroom-extra', 150, 442, 26, 'A mushroom sprouted overnight'),
    diff('leaf-size', 372, 250, 34, 'A monstera leaf grew'),
    diff('bird-nest', 512, 210, 28, 'An egg appeared in the nest'),
    diff('clock-hands', 84, 140, 30, 'The wall clock jumped an hour'),
  ],

  // Scene 4 — ten changes under the stars.
  observatory: [
    diff('star-count', 130, 84, 32, 'A star joined the constellation'),
    diff('planet-ring', 452, 104, 34, 'The ringed planet lost its ring'),
    diff('chart-letter', 180, 300, 40, 'The star chart renamed a star'),
    diff('gear-colour', 330, 372, 32, 'A brass gear turned copper'),
    diff('telescope-angle', 430, 280, 40, 'The telescope tilted'),
    diff('candle-count', 96, 398, 30, 'One candle too many'),
    diff('moon-phase', 540, 60, 30, 'The moon changed phase'),
    diff('book-spine', 262, 416, 30, 'A book spine changed colour'),
    diff('owl-gone', 520, 330, 30, 'The owl left its perch'),
    diff('globe-land', 150, 180, 34, 'A continent drifted on the globe'),
  ],

  // Scene 5 — eleven changes on bakery street.
  bakery: [
    diff('sign-letter', 292, 120, 46, 'The bakery sign lost a letter'),
    diff('croissant-count', 242, 320, 34, 'The croissants multiplied'),
    diff('awning-stripes', 494, 216, 40, 'The awning stripes swapped'),
    diff('cat-collar', 512, 400, 28, 'The bakery cat changed collars'),
    diff('cake-cherry', 342, 282, 28, 'A cherry vanished from the cake'),
    diff('lamp-colour', 66, 329, 30, 'A street lamp changed glow'),
    diff('window-curtain', 150, 196, 32, 'A curtain changed pattern'),
    diff('bread-sign', 452, 322, 32, 'The bread sign turned around'),
    diff('flower-box', 341, 250, 30, 'A flower changed colour'),
    diff('bicycle-wheel', 122, 436, 42, 'The bicycle wheel lost spokes'),
    diff('chimney-smoke', 384, 46, 30, 'The chimney smoke curled the other way'),
  ],

  // Scene 6 — twelve small secrets in the reef.
  reef: [
    diff('starfish-colour', 110, 420, 28, 'A starfish changed colour'),
    diff('crab-gone', 452, 438, 28, 'A crab sidled away'),
    diff('shell-count', 262, 452, 30, 'One shell too many'),
    diff('fish-stripe', 180, 180, 30, 'A fish lost a stripe'),
    diff('anemone-size', 372, 360, 32, 'An anemone grew'),
    diff('pearl-extra', 500, 300, 26, 'A pearl appeared in the clam'),
    diff('seaweed-leaf', 84, 300, 30, 'A seaweed frond vanished'),
    diff('turtle-spot', 330, 140, 34, 'The turtle gained a spot'),
    diff('coral-branch', 470, 190, 30, 'A coral branch grew'),
    diff('bubble-count', 220, 90, 28, 'The bubbles multiplied'),
    diff('urchin-spikes', 150, 352, 28, 'An urchin lost spikes'),
    diff('sign-letter', 292, 56, 40, 'The reef sign lost a letter'),
  ],
};

export function differencesFor(levelId) {
  return DIFFERENCES[levelId] || [];
}

export function totalDifferences() {
  return Object.values(DIFFERENCES).reduce((n, list) => n + list.length, 0);
}

// Hit test shared by mouse, keyboard reticle and the autotest: a point finds
// the nearest still-unfound difference whose circle (plus slop) contains it.
export function findDifferenceAt(levelId, x, y, foundIds, slop) {
  let best = null;
  let bestDist = Infinity;
  for (const d of differencesFor(levelId)) {
    if (foundIds.has(d.id)) continue;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist <= d.r + slop && dist < bestDist) {
      best = d;
      bestDist = dist;
    }
  }
  return best;
}
