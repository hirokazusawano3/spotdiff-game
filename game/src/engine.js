// engine.js — the TWINLIGHT rules. An expedition of seven days and
// twenty-four living pictures. In each picture the player hunts differences
// against the clock; breathing differences surface and sink, so every mark
// is a decision: take it now while it shows, take it from memory while it
// hides (worth more), or wait for it to breathe again and pay in time.
// Shimmers ripple over honest props on both panels at once — click one and
// the lanterns laugh at you. Three wrong marks gutter the scene's lantern.

import { getScene, isSurfaced, SCENE_DEFS } from './scenes.js';
import { makeRng } from './rng.js';

export const SCORE_FIND = 100;
export const SCORE_MEMORY = 150;
export const SCORE_MISS = -30;
export const SCORE_FLARE = -60;
export const FLARES_PER_SCENE = 2;
export const MAX_MISSES = 3;

export function sceneTimeLimit(def) {
  return Math.round(84 + def.diffCount * 6 - def.day * 3);
}

export function createGame() {
  return {
    screen: 'title',
    score: 0,
    records: SCENE_DEFS.map(() => ({ stars: 0, bestScore: 0, bestFound: 0, cleared: false })),
    totals: { found: 0, memory: 0, misses: 0, flares: 0, clears: 0, attempts: 0 },
    play: null,
    events: [],
    lastResult: null,
  };
}

export function startScene(game, sceneIndex) {
  const scene = getScene(sceneIndex);
  const def = scene.def;
  game.play = {
    sceneIndex,
    scene,
    t: 0,
    timeLeft: sceneTimeLimit(def),
    found: new Map(), // diffIndex -> { memory: boolean }
    misses: 0,
    flaresLeft: FLARES_PER_SCENE,
    flaresUsed: 0,
    sceneScore: 0,
    shimmer: null,
    nextShimmerAt: 2.5,
    flareReveal: null, // { diff, until }
    message: '',
    messageUntil: 0,
    over: false,
    won: false,
    rng: makeRng(def.seed ^ 0x51ab),
  };
  game.totals.attempts++;
  game.screen = 'play';
}

function say(game, text, seconds = 2.2) {
  game.play.message = text;
  game.play.messageUntil = game.play.t + seconds;
}

export function tick(game, dt) {
  const play = game.play;
  if (!play || play.over || game.screen !== 'play') return;
  play.t += dt;
  play.timeLeft -= dt;

  // Decoy shimmers: a ripple of light over one honest prop, on BOTH panels.
  if (play.t >= play.nextShimmerAt) {
    const diffProps = new Set(play.scene.diffs.map((d) => d.prop));
    const honest = play.scene.props.map((_, i) => i).filter((i) => !diffProps.has(i));
    const prop = play.rng.pick(honest);
    play.shimmer = { prop, until: play.t + 1.7 };
    play.nextShimmerAt = play.t + play.rng.range(3.6, 6.8);
  }
  if (play.shimmer && play.t > play.shimmer.until) play.shimmer = null;
  if (play.flareReveal && play.t > play.flareReveal.until) play.flareReveal = null;

  if (play.timeLeft <= 0) {
    play.timeLeft = 0;
    finishScene(game, false, 'The light ran out.');
  }
}

function finishScene(game, won, why) {
  const play = game.play;
  play.over = true;
  play.won = won;
  const foundCount = play.found.size;
  const record = game.records[play.sceneIndex];
  record.bestFound = Math.max(record.bestFound, foundCount);
  let stars = 0;
  let timeBonus = 0;
  if (won) {
    timeBonus = Math.ceil(play.timeLeft) * 2;
    play.sceneScore += timeBonus;
    stars = play.misses === 0 && play.flaresUsed === 0 ? 3 : play.misses <= 1 && play.flaresUsed <= 1 ? 2 : 1;
    record.cleared = true;
    record.stars = Math.max(record.stars, stars);
    record.bestScore = Math.max(record.bestScore, play.sceneScore);
    game.totals.clears++;
    game.events.push('clear');
  } else {
    game.events.push('fail');
  }
  game.score += Math.max(0, play.sceneScore);
  game.totals.found += foundCount;
  game.totals.memory += [...play.found.values()].filter((f) => f.memory).length;
  game.totals.misses += play.misses;
  game.totals.flares += play.flaresUsed;
  game.lastResult = {
    sceneIndex: play.sceneIndex,
    won,
    why,
    stars,
    found: foundCount,
    total: play.scene.diffs.length,
    score: play.sceneScore,
    timeBonus,
    misses: play.misses,
    memory: [...play.found.values()].filter((f) => f.memory).length,
  };
  game.screen = 'result';
}

// A click in scene coordinates (0..600, 0..450) on either panel.
export function clickAt(game, x, y) {
  const play = game.play;
  if (!play || play.over) return;
  const scene = play.scene;

  let best = -1;
  let bestDist = Infinity;
  scene.diffs.forEach((diff, i) => {
    if (play.found.has(i)) return;
    const prop = scene.props[diff.prop];
    const px = diff.kind === 'shift' && isSurfaced(diff, play.t) ? prop.x + diff.dx : prop.x;
    const d = Math.hypot(px - x, prop.y - 22 - y);
    if (d < bestDist) { bestDist = d; best = i; }
  });

  if (best >= 0 && bestDist <= 36) {
    const diff = scene.diffs[best];
    const memory = diff.breathing && !isSurfaced(diff, play.t);
    play.found.set(best, { memory });
    const gained = memory ? SCORE_MEMORY : SCORE_FIND;
    play.sceneScore += gained;
    game.events.push(memory ? 'memory' : 'find');
    if (memory) say(game, `Marked from memory! +${gained} — it was hiding, you were not.`);
    else if (diff.breathing) say(game, `Caught it breathing! +${gained}`);
    else say(game, `Found! +${gained}`);
    if (play.found.size === scene.diffs.length) finishScene(game, true, 'Every difference found.');
    return;
  }

  // A miss — and if the click landed on the shimmering decoy, say so.
  play.misses++;
  play.sceneScore += SCORE_MISS;
  game.events.push('miss');
  if (play.shimmer) {
    const prop = scene.props[play.shimmer.prop];
    if (Math.hypot(prop.x - x, prop.y - 22 - y) <= 40) {
      say(game, 'A shimmer! Both pictures agree — the lanterns laugh.');
    } else {
      say(game, `Nothing there. ${SCORE_MISS}`);
    }
  } else {
    say(game, `Nothing there. ${SCORE_MISS}`);
  }
  if (play.misses >= MAX_MISSES) finishScene(game, false, 'Three wrong marks guttered the lantern.');
}

// Spend one flare: the lantern flares and rings one unfound difference for
// a few seconds. It costs score, so it is a decision, not a crutch.
export function useFlare(game) {
  const play = game.play;
  if (!play || play.over || play.flaresLeft <= 0) return;
  const unfound = play.scene.diffs.map((d, i) => i).filter((i) => !play.found.has(i));
  if (unfound.length === 0) return;
  play.flaresLeft--;
  play.flaresUsed++;
  play.sceneScore += SCORE_FLARE;
  const diffIndex = unfound[Math.floor(play.rng.next() * unfound.length)];
  play.flareReveal = { diff: diffIndex, until: play.t + 3 };
  game.events.push('flare');
  say(game, `The lantern flares… a difference rings. (${SCORE_FLARE})`);
}

export function remaining(game) {
  const play = game.play;
  if (!play) return 0;
  return play.scene.diffs.length - play.found.size;
}

export function expeditionClears(game) {
  return game.records.filter((r) => r.cleared).length;
}

export function expeditionStars(game) {
  return game.records.reduce((sum, r) => sum + r.stars, 0);
}
