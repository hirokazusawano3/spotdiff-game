// scenes.js — the expedition's twenty-four living pictures. A scene is
// composed, not painted by hand: the locale's stages are filled with props
// from a seeded rng, then a chosen few props are mutated on the right panel
// only. Some mutations BREATHE — they surface for a few seconds and sink
// back to identical — and those are the heart of TWINLIGHT: mark one from
// memory while it is sunk, or wait for it to breathe again and risk the
// clock. All totals the game quotes are counted here, from the real data.

import { makeRng, seedFromText } from './rng.js';
import { LOCALES } from './locales.js';
import { PROP_KINDS } from './props.js';

// Differences per scene, by expedition day. Counted: 33+36+51+52+54+43+43.
const DAY_DIFFS = [
  [10, 11, 12],
  [11, 12, 13],
  [12, 12, 13, 14],
  [12, 13, 13, 14],
  [13, 13, 14, 14],
  [14, 14, 15],
  [14, 14, 15],
];

// Breathing (transient) differences per scene — the later days breathe more.
const DAY_BREATHING = [
  [2, 2, 3],
  [3, 3, 3],
  [3, 4, 4, 4],
  [4, 4, 5, 5],
  [4, 5, 5, 5],
  [5, 5, 6],
  [5, 6, 6],
];

export const DAY_NAMES = [
  'Day One — First Light',
  'Day Two — Low Water',
  'Day Three — Market Murmurs',
  'Day Four — The Fox Path',
  'Day Five — High Mooring',
  'Day Six — Aurora Watch',
  'Day Seven — The Last Lantern',
];

const EPITHETS = [
  'First Watch', 'Quiet Water', 'Paper Moon', 'Low Bell',
  'Cat Nap Hour', 'Laundry Day', 'Rooftop Truce', 'Window Tax',
  'Ticking Stalls', 'Brass and Plums', 'The Bargain Bell', 'Gearfall',
  'Fox Path', 'Stone Glow', 'Ember Steps', 'Gatekeeper',
  'Cloud Crane', 'Moored Moons', 'Kite Weather', 'Balloon Post',
  'Aurora Drill', 'Dome Light', 'Snow Ledger', 'Last Lantern',
];

export const SCENE_DEFS = [];
{
  let index = 0;
  for (let day = 0; day < 7; day++) {
    for (let k = 0; k < DAY_DIFFS[day].length; k++) {
      const locale = LOCALES[index % LOCALES.length];
      SCENE_DEFS.push({
        index,
        day,
        localeId: locale.id,
        name: `${locale.name} — ${EPITHETS[index]}`,
        epithet: EPITHETS[index],
        seed: seedFromText(`twinlight/${locale.id}/${index}`),
        diffCount: DAY_DIFFS[day][k],
        breathingCount: DAY_BREATHING[day][k],
      });
      index++;
    }
  }
}

export const TOTAL_SCENES = SCENE_DEFS.length;
export const TOTAL_DIFFERENCES = SCENE_DEFS.reduce((sum, d) => sum + d.diffCount, 0);
export const TOTAL_BREATHING = SCENE_DEFS.reduce((sum, d) => sum + d.breathingCount, 0);

// Compose one scene: place its props, then choose and mutate the differences.
// Returns { def, locale, props, diffs } where each prop is
// { kind, x, y, s, flip, main, trim, state } and each diff is
// { prop, kind, altMain, altState, altKind, dx, flipAlt, scaleAlt,
//   breathing, cycle, onTime, phase, radius }.
export function buildScene(def) {
  const locale = LOCALES.find((l) => l.id === def.localeId);
  const rng = makeRng(def.seed);
  const props = [];

  for (const stage of locale.stages) {
    const count = rng.int(6, 8);
    for (let i = 0; i < count; i++) {
      const x = 42 + ((i + rng.range(0.15, 0.85)) / count) * 516;
      const kind = rng.pick(stage.kinds);
      props.push({
        kind,
        x,
        y: stage.y + rng.range(-4, 4),
        s: rng.range(0.82, 1.22),
        flip: rng.chance(0.5),
        main: rng.pick(locale.palette.main),
        trim: rng.pick(locale.palette.trim),
        state: rng.int(0, 1),
      });
    }
  }

  const order = rng.shuffle(props.map((_, i) => i));
  const diffProps = order.slice(0, def.diffCount);
  const breathingSet = new Set(rng.shuffle(diffProps.slice()).slice(0, def.breathingCount));
  const altColors = ['#c4453c', '#2e8b8b', '#d9a441', '#7a4a9e', '#4a7a9e', '#e88ca0', '#6b8a4a'];

  const diffs = diffProps.map((propIndex) => {
    const prop = props[propIndex];
    const roll = rng.next();
    let kind;
    if (roll < 0.2) kind = 'missing';
    else if (roll < 0.45) kind = 'color';
    else if (roll < 0.7) kind = 'state';
    else if (roll < 0.85) kind = 'swap';
    else kind = 'shift';
    const stageKinds = locale.stages.flatMap((s) => s.kinds);
    let altKind = rng.pick(stageKinds);
    if (altKind === prop.kind) altKind = rng.pick(PROP_KINDS);
    const diff = {
      prop: propIndex,
      kind,
      altMain: rng.pick(altColors.filter((c) => c !== prop.main)),
      altState: prop.state === 1 ? 0 : 1,
      altKind,
      dx: rng.range(16, 30) * (rng.chance(0.5) ? -1 : 1),
      flipAlt: !prop.flip,
      scaleAlt: rng.chance(0.5) ? 0.72 : 1.32,
      breathing: breathingSet.has(propIndex),
      cycle: rng.range(7.5, 12),
      onTime: rng.range(2.4, 3.8),
      phase: rng.range(0, 9),
      radius: 30,
    };
    return diff;
  });

  return { def, locale, props, diffs };
}

const sceneCache = new Map();
export function getScene(index) {
  if (!sceneCache.has(index)) sceneCache.set(index, buildScene(SCENE_DEFS[index]));
  return sceneCache.get(index);
}

export function totalPropsPlaced() {
  let total = 0;
  for (const def of SCENE_DEFS) total += getScene(def.index).props.length;
  return total;
}

// Is a breathing difference showing itself at time t (seconds)?
// Steady differences always show. A breathing one surfaces for onTime
// seconds out of every cycle; the rest of the time the right panel is
// identical to the left and the difference must be marked from memory.
export function isSurfaced(diff, t) {
  if (!diff.breathing) return true;
  const local = (t + diff.phase) % diff.cycle;
  return local < diff.onTime;
}

// The look of a prop on one panel at time t. side 0 = left (the true
// picture), side 1 = right (the picture with differences applied, when they
// are surfaced). Returns null when the prop is absent on that panel.
export function propLook(scene, propIndex, side, t) {
  const prop = scene.props[propIndex];
  const base = { kind: prop.kind, x: prop.x, y: prop.y, s: prop.s, flip: prop.flip, main: prop.main, trim: prop.trim, state: prop.state };
  if (side === 0) return base;
  const diff = scene.diffs.find((d) => d.prop === propIndex);
  if (!diff || !isSurfaced(diff, t)) return base;
  switch (diff.kind) {
    case 'missing': return null;
    case 'color': return { ...base, main: diff.altMain };
    case 'state': return { ...base, state: diff.altState };
    case 'swap': return { ...base, kind: diff.altKind };
    case 'shift': return { ...base, x: prop.x + diff.dx, flip: diff.flipAlt, s: prop.s * diff.scaleAlt };
    default: return base;
  }
}
