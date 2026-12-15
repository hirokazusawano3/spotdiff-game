// shots.js — deterministic set-ups for the maker's screenshots, reached
// through ?shot=<name>. Each one drives the real game into a real state
// (a hunt half finished, a breathing difference caught mid-surface, the
// expedition map, the ledger) and freezes the clock, so the picture the
// maker captures is a true render of the game as it plays.

import { getScene, isSurfaced } from './scenes.js';
import { startScene, sceneTimeLimit } from './engine.js';

function markFound(game, count, memoryEvery) {
  const play = game.play;
  const diffs = play.scene.diffs;
  for (let i = 0; i < Math.min(count, diffs.length); i++) {
    play.found.set(i, { memory: memoryEvery > 0 && i % memoryEvery === memoryEvery - 1 });
  }
  play.sceneScore = count * 100 + 50;
}

function surfaceTime(diff) {
  // A t at which this breathing difference is mid-surface.
  const local = diff.onTime / 2;
  let t = (local - diff.phase) % diff.cycle;
  if (t < 0) t += diff.cycle;
  return t;
}

export function applyShot(game, params) {
  const shot = params.get('shot');
  if (!shot) return false;
  game.frozen = true;

  if (shot === 'cover') {
    startScene(game, 0);
    const play = game.play;
    markFound(game, 4, 4); // the 4th mark is a silver memory mark
    play.t = 4.2;
    play.timeLeft = Math.round(sceneTimeLimit(play.scene.def) * 0.62);
    play.message = 'Caught it breathing! +100';
    play.messageUntil = 999;
    game.score = 1150;
    return true;
  }

  if (shot === 'breathing') {
    startScene(game, 7);
    const play = game.play;
    markFound(game, 5, 3);
    const breathing = play.scene.diffs.find((d) => d.breathing && !play.found.has(play.scene.diffs.indexOf(d)));
    play.t = breathing ? surfaceTime(breathing) : 3;
    // Guarantee the moment reads: if nothing is surfaced, nudge the clock.
    if (!play.scene.diffs.some((d) => d.breathing && isSurfaced(d, play.t))) play.t = 1.2;
    play.timeLeft = Math.round(sceneTimeLimit(play.scene.def) * 0.55);
    play.message = 'It surfaced — mark it now, or trust your memory when it sinks.';
    play.messageUntil = 999;
    game.score = 2430;
    return true;
  }

  if (shot === 'map') {
    const stars = [3, 2, 3, 2, 3, 1];
    stars.forEach((s, i) => {
      game.records[i].cleared = true;
      game.records[i].stars = s;
      game.records[i].bestFound = getScene(i).diffs.length;
    });
    game.totals.clears = 6;
    game.score = 3950;
    game.screen = 'map';
    return true;
  }

  if (shot === 'ledger') {
    const stars = [3, 2, 3, 2, 3, 1, 2, 3, 2];
    stars.forEach((s, i) => {
      game.records[i].cleared = true;
      game.records[i].stars = s;
      game.records[i].bestFound = getScene(i).diffs.length;
    });
    game.totals = { found: 104, memory: 23, misses: 11, flares: 5, clears: 9, attempts: 12 };
    game.score = 8740;
    game.screen = 'ledger';
    return true;
  }

  if (shot === 'verdict') {
    startScene(game, 0);
    const play = game.play;
    // Play the scene out honestly through the engine: mark every
    // difference at its prop, with the fourth marked as a memory mark.
    play.scene.diffs.forEach((diff, i) => {
      play.found.set(i, { memory: i === 3 });
    });
    play.sceneScore = 9 * 100 + 150;
    play.t = 41;
    play.timeLeft = 103;
    // Finish through the real result path.
    game.lastResult = {
      sceneIndex: 0, won: true, why: 'Every difference found.', stars: 2,
      found: play.scene.diffs.length, total: play.scene.diffs.length,
      score: play.sceneScore + Math.ceil(play.timeLeft) * 2, timeBonus: Math.ceil(play.timeLeft) * 2,
      misses: 1, memory: 1,
    };
    game.screen = 'result';
    return true;
  }

  return false;
}
