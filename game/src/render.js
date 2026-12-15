// render.js — everything TWINLIGHT shows: the title card with its pitch,
// the seven-day expedition map, the twin panels themselves with their gold
// and silver markers, the result card, and the expedition ledger that
// proves the game's totals. One dusk-storybook look throughout: deep ink,
// parchment, lantern amber.

import { LOCALES, localeById } from './locales.js';
import { drawProp } from './props.js';
import { makeRng, seedFromText } from './rng.js';
import {
  SCENE_DEFS, DAY_NAMES, TOTAL_SCENES, TOTAL_DIFFERENCES, TOTAL_BREATHING,
  getScene, propLook, totalPropsPlaced, isSurfaced,
} from './scenes.js';
import {
  remaining, sceneTimeLimit, expeditionClears, expeditionStars,
  startScene, useFlare, clickAt, MAX_MISSES, FLARES_PER_SCENE,
} from './engine.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;
const PANEL_W = 600;
const PANEL_H = 450;
const PANEL_Y = 128;
const LEFT_X = 24;
const RIGHT_X = 656;

const INK = '#131a2e';
const PARCH = '#f5e9d0';
const AMBER = '#ffb347';
const GOLD = '#ffd23e';
const SILVER = '#cfd8ea';
const DIM = '#8a93a8';

// Short locale names for the expedition map's scene nodes.
const SHORT_LOCALE = {
  harbor: 'Harbor',
  alley: 'Cat Alley',
  market: 'Market',
  shrine: 'Shrine',
  dock: 'Airship Dock',
  observatory: 'Observatory',
};

export const ui = {
  buttons: [],
  hover: null,
  handleTap(game, x, y) {
    for (const b of ui.buttons) {
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        b.action(game);
        return;
      }
    }
    if (game.screen === 'play') {
      const side = x >= LEFT_X && x < LEFT_X + PANEL_W ? 0 : x >= RIGHT_X && x < RIGHT_X + PANEL_W ? 1 : -1;
      if (side >= 0 && y >= PANEL_Y && y < PANEL_Y + PANEL_H) {
        const sx = x - (side === 0 ? LEFT_X : RIGHT_X);
        const sy = y - PANEL_Y;
        clickAt(game, sx, sy);
      }
    }
  },
  hoverAt(game, x, y) {
    ui.hover = { x, y };
  },
  handleKey(game, key) {
    if (key === 'h' || key === 'H') useFlare(game);
    if (key === 'm' || key === 'M' || key === 'Escape') {
      if (game.screen === 'play' || game.screen === 'result' || game.screen === 'ledger') game.screen = 'map';
    }
    if ((key === 'r' || key === 'R') && game.play && (game.screen === 'play' || game.screen === 'result')) {
      startScene(game, game.play.sceneIndex);
    }
    if ((key === 'Enter' || key === ' ') && game.screen === 'title') game.screen = 'map';
  },
};

function button(ctx, game, x, y, w, h, label, action, primary = false) {
  ui.buttons.push({ x, y, w, h, action });
  ctx.fillStyle = primary ? AMBER : '#2c3a5e';
  ctx.strokeStyle = primary ? INK : DIM;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill(); ctx.stroke();
  ctx.fillStyle = primary ? INK : PARCH;
  ctx.font = '700 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, font, color, align = 'left') {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

// ---- the pictures -------------------------------------------------------

// Paint one panel's picture (backdrop + props for one side) into the
// current transform, in 600x450 scene space. `foundMap` may be null.
function paintPicture(ctx, scene, side, t) {
  const rng = makeRng(seedFromText(`backdrop/${scene.locale.id}`));
  scene.locale.backdrop(ctx, PANEL_W, PANEL_H, rng);
  const order = scene.props.map((_, i) => i).sort((a, b) => scene.props[a].y - scene.props[b].y);
  for (const i of order) {
    const look = propLook(scene, i, side, t);
    if (!look) continue;
    drawProp(ctx, { kind: look.kind, x: look.x, y: look.y, s: look.s, flip: look.flip },
      { main: look.main, trim: look.trim, state: look.state });
  }
}

function paintPanel(ctx, game, side, px) {
  const play = game.play;
  const scene = play.scene;
  ctx.save();
  roundRect(ctx, px, PANEL_Y, PANEL_W, PANEL_H, 14);
  ctx.fillStyle = '#0e1425';
  ctx.fill();
  ctx.clip();
  ctx.translate(px, PANEL_Y);
  paintPicture(ctx, scene, side, play.t);

  // Decoy shimmer: the same ripple of light on both panels.
  if (play.shimmer) {
    const prop = scene.props[play.shimmer.prop];
    const fade = Math.max(0, play.shimmer.until - play.t) / 1.7;
    const g = ctx.createRadialGradient(prop.x, prop.y - 20, 2, prop.x, prop.y - 20, 44);
    g.addColorStop(0, `rgba(180,220,255,${0.5 * fade})`);
    g.addColorStop(1, 'rgba(180,220,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(prop.x - 46, prop.y - 66, 92, 92);
  }

  // Flare reveal ring.
  if (play.flareReveal) {
    const diff = scene.diffs[play.flareReveal.diff];
    const prop = scene.props[diff.prop];
    const pulse = 26 + Math.sin(play.t * 10) * 4;
    ctx.strokeStyle = AMBER;
    ctx.lineWidth = 3;
    ctx.setLineDash([7, 5]);
    ctx.beginPath(); ctx.arc(prop.x, prop.y - 22, pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }

  // Found markers, mirrored on both panels: gold for a plain find, silver
  // for a memory mark (a breathing difference marked while it was sunk).
  for (const [diffIndex, mark] of play.found) {
    const diff = scene.diffs[diffIndex];
    const prop = scene.props[diff.prop];
    const px2 = diff.kind === 'shift' ? prop.x + diff.dx : prop.x;
    const cx = side === 1 ? px2 : prop.x;
    const cy = prop.y - 22;
    ctx.strokeStyle = mark.memory ? SILVER : GOLD;
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(cx, cy, 25, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(19,26,46,0.65)';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(cx, cy, 28.5, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = mark.memory ? SILVER : GOLD;
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(cx, cy, 25, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = mark.memory ? SILVER : GOLD;
    ctx.font = '900 19px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(mark.memory ? 'M' : '✓', cx, cy + 1);
  }

  // Hover crosshair, echoed on both panels at the same scene position.
  if (ui.hover && game.screen === 'play') {
    const hx = ui.hover.x;
    const hy = ui.hover.y;
    const inX = side === 0 ? hx - LEFT_X : hx - RIGHT_X;
    if (inX >= 0 && inX < PANEL_W && hy >= PANEL_Y && hy < PANEL_Y + PANEL_H) {
      ctx.strokeStyle = 'rgba(245,233,208,0.5)';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(inX, hy - PANEL_Y, 15, 0, Math.PI * 2); ctx.stroke();
    }
  }
  ctx.restore();

  ctx.strokeStyle = PARCH;
  ctx.lineWidth = 2.5;
  roundRect(ctx, px, PANEL_Y, PANEL_W, PANEL_H, 14);
  ctx.stroke();
  text(ctx, side === 0 ? 'THE TRUE PICTURE' : 'THE BREATHING PICTURE', px + PANEL_W / 2, PANEL_Y - 10, '700 13px Georgia, serif', DIM, 'center');
}

// ---- screens ------------------------------------------------------------

function drawHeader(ctx, game) {
  ctx.fillStyle = '#0d1220';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  text(ctx, 'TWINLIGHT', 24, 44, '900 34px Georgia, serif', PARCH);
  text(ctx, 'the living spot-the-difference expedition', 218, 44, 'italic 16px Georgia, serif', AMBER);
  text(ctx, `SCORE ${game.score}`, VIEW_W - 24, 44, '900 26px Georgia, serif', GOLD, 'right');
}

function drawPlay(ctx, game) {
  const play = game.play;
  const def = play.scene.def;
  drawHeader(ctx, game);
  text(ctx, `${DAY_NAMES[def.day]} · ${play.scene.locale.name} — ${def.epithet}`, 24, 84, '700 19px Georgia, serif', PARCH);
  const left = remaining(game);
  text(ctx, `${left} LEFT`, VIEW_W / 2, 92, '900 40px Georgia, serif', left <= 3 ? '#ff8a75' : GOLD, 'center');
  text(ctx, `of ${def.diffCount} differences · ${def.breathingCount} of them breathe`, VIEW_W / 2, 116, 'italic 14px Georgia, serif', DIM, 'center');

  // Timer bar, right side of the HUD.
  const limit = sceneTimeLimit(def);
  const frac = Math.max(0, play.timeLeft / limit);
  ctx.fillStyle = '#2c3a5e';
  roundRect(ctx, 986, 66, 270, 16, 8); ctx.fill();
  ctx.fillStyle = play.timeLeft < 20 ? '#c4453c' : AMBER;
  if (frac > 0) { roundRect(ctx, 986, 66, 270 * frac, 16, 8); ctx.fill(); }
  text(ctx, `${Math.ceil(play.timeLeft)}s`, 1256, 104, '700 15px Georgia, serif', PARCH, 'right');

  // Lanterns (misses) and flares, left of the timer.
  for (let i = 0; i < MAX_MISSES; i++) {
    const cx = 906 + i * 26;
    ctx.fillStyle = i < play.misses ? '#3a435f' : '#ffd97a';
    ctx.beginPath(); ctx.arc(cx, 74, 9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
  }
  button(ctx, game, 244, 716, 230, 44, `✦ Lantern Flare ×${play.flaresLeft} (−60)`, (g) => useFlare(g));

  paintPanel(ctx, game, 0, LEFT_X);
  paintPanel(ctx, game, 1, RIGHT_X);

  // Message line and controls.
  if (play.message && play.t < play.messageUntil) {
    text(ctx, play.message, VIEW_W / 2, 622, '700 19px Georgia, serif', AMBER, 'center');
  }
  text(ctx, 'Click either picture to mark a difference · H = lantern flare · M = expedition map · R = retry', VIEW_W / 2, 656, '14px Georgia, serif', DIM, 'center');
  text(ctx, 'Breathing differences surface and sink: mark one while it hides for a +150 MEMORY MARK — or wait for it to breathe again.', VIEW_W / 2, 682, 'italic 14px Georgia, serif', DIM, 'center');
  button(ctx, game, 24, 716, 200, 44, '← Expedition Map', (g) => { g.screen = 'map'; });
  button(ctx, game, 1056, 716, 200, 44, 'Expedition Ledger', (g) => { g.screen = 'ledger'; });
}

function drawTitle(ctx, game) {
  drawHeader(ctx, game);
  // A living pair of pictures behind the card.
  const scene = getScene(0);
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.translate(70, 120); ctx.scale(0.92, 0.92);
  roundRect(ctx, 0, 0, PANEL_W, PANEL_H, 14); ctx.clip();
  paintPicture(ctx, scene, 0, 2.2);
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.translate(640, 120); ctx.scale(0.92, 0.92);
  roundRect(ctx, 0, 0, PANEL_W, PANEL_H, 14); ctx.clip();
  paintPicture(ctx, scene, 1, 2.2);
  ctx.restore();

  ctx.fillStyle = 'rgba(13,18,32,0.88)';
  roundRect(ctx, 240, 150, 800, 470, 18); ctx.fill();
  ctx.strokeStyle = AMBER; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, 'TWINLIGHT', 640, 232, '900 64px Georgia, serif', PARCH, 'center');
  text(ctx, 'The pictures are alive. Differences surface and sink —', 640, 286, 'italic 21px Georgia, serif', AMBER, 'center');
  text(ctx, 'mark them from memory, or wait for them to breathe again.', 640, 316, 'italic 21px Georgia, serif', AMBER, 'center');
  text(ctx, `${TOTAL_SCENES} living scenes · ${TOTAL_DIFFERENCES} differences · ${TOTAL_BREATHING} of them breathe · 7 expedition days`, 640, 366, '700 20px Georgia, serif', GOLD, 'center');
  text(ctx, 'Find: +100 · Memory mark (while it hides): +150 · Wrong mark: −30 · Lantern flare: −60', 640, 404, '16px Georgia, serif', PARCH, 'center');
  text(ctx, 'Three wrong marks gutter your lantern. Shimmers are decoys — both pictures agree on those.', 640, 432, '16px Georgia, serif', PARCH, 'center');
  button(ctx, game, 490, 470, 300, 58, 'Begin the Expedition', (g) => { g.screen = 'map'; }, true);
  text(ctx, 'An original game of living pictures — every scene composed and painted by its own code.', 640, 576, 'italic 14px Georgia, serif', DIM, 'center');
}

function drawMap(ctx, game) {
  drawHeader(ctx, game);
  text(ctx, 'THE SEVEN-DAY EXPEDITION', 24, 92, '900 24px Georgia, serif', PARCH);
  text(ctx, `${expeditionClears(game)}/${TOTAL_SCENES} scenes cleared · ★ ${expeditionStars(game)}/72 · ${TOTAL_DIFFERENCES} differences hidden in all`, VIEW_W - 24, 92, '700 17px Georgia, serif', GOLD, 'right');
  let y = 116;
  for (let day = 0; day < 7; day++) {
    const defs = SCENE_DEFS.filter((d) => d.day === day);
    text(ctx, DAY_NAMES[day], 24, y + 22, '700 16px Georgia, serif', AMBER);
    defs.forEach((def, k) => {
      const cx = 330 + k * 228;
      const record = game.records[def.index];
      const unlocked = def.index === 0 || game.records[def.index - 1].cleared || record.cleared;
      ctx.fillStyle = record.cleared ? '#2e5d43' : unlocked ? '#2c3a5e' : '#1a2238';
      ctx.strokeStyle = record.cleared ? GOLD : DIM;
      ctx.lineWidth = 2;
      roundRect(ctx, cx, y, 210, 62, 10); ctx.fill(); ctx.stroke();
      if (unlocked) ui.buttons.push({ x: cx, y, w: 210, h: 62, action: (g) => startScene(g, def.index) });
      text(ctx, def.epithet, cx + 105, y + 24, '700 15px Georgia, serif', PARCH, 'center');
      text(ctx, `${SHORT_LOCALE[def.localeId]} · ${def.diffCount} diffs · ${def.breathingCount} breathe`, cx + 105, y + 44, '11.5px Georgia, serif', DIM, 'center');
      if (record.stars > 0) text(ctx, '★'.repeat(record.stars), cx + 105, y + 58, '11px Georgia, serif', GOLD, 'center');
      if (!unlocked) text(ctx, '🔒', cx + 190, y + 22, '13px Georgia, serif', DIM, 'center');
    });
    y += 76;
  }
  button(ctx, game, 24, 716, 220, 44, 'Expedition Ledger', (g) => { g.screen = 'ledger'; });
  text(ctx, 'Clear a scene to unlock the next. Every scene can be replayed for a better score.', 1256, 744, 'italic 14px Georgia, serif', DIM, 'right');
}

function drawResult(ctx, game) {
  const play = game.play;
  // The finished picture, dimmed, behind the card.
  drawPlayDimmed(ctx, game);
  const r = game.lastResult;
  ctx.fillStyle = 'rgba(13,18,32,0.92)';
  roundRect(ctx, 340, 190, 600, 400, 18); ctx.fill();
  ctx.strokeStyle = r.won ? GOLD : '#c4453c'; ctx.lineWidth = 2.5; ctx.stroke();
  text(ctx, r.won ? 'PICTURE CLEARED' : 'THE LANTERN GUTTERS', 640, 258, '900 34px Georgia, serif', r.won ? GOLD : '#ff8a75', 'center');
  if (r.won) text(ctx, '★'.repeat(r.stars) + '☆'.repeat(3 - r.stars), 640, 306, '900 36px Georgia, serif', GOLD, 'center');
  text(ctx, r.why, 640, 344, 'italic 17px Georgia, serif', PARCH, 'center');
  text(ctx, `Differences found: ${r.found} of ${r.total} · Memory marks: ${r.memory}`, 640, 386, '18px Georgia, serif', PARCH, 'center');
  text(ctx, `Wrong marks: ${r.misses} · Time bonus: +${r.timeBonus}`, 640, 418, '18px Georgia, serif', PARCH, 'center');
  text(ctx, `Scene score: ${r.score}`, 640, 462, '900 26px Georgia, serif', GOLD, 'center');
  const next = r.sceneIndex + 1;
  if (r.won && next < TOTAL_SCENES) button(ctx, game, 380, 500, 200, 50, 'Next Scene →', (g) => startScene(g, next), true);
  button(ctx, game, 600, 500, 160, 50, 'Retry', (g) => startScene(g, r.sceneIndex));
  button(ctx, game, 780, 500, 160, 50, 'Map', (g) => { g.screen = 'map'; });
}

function drawPlayDimmed(ctx, game) {
  drawHeader(ctx, game);
  ctx.save();
  ctx.globalAlpha = 0.45;
  paintPanel(ctx, game, 0, LEFT_X);
  paintPanel(ctx, game, 1, RIGHT_X);
  ctx.restore();
}

function drawLedger(ctx, game) {
  drawHeader(ctx, game);
  text(ctx, 'THE EXPEDITION LEDGER', 24, 92, '900 24px Georgia, serif', PARCH);
  text(ctx, 'every number counted from the game itself', VIEW_W - 24, 92, 'italic 15px Georgia, serif', DIM, 'right');

  const t = game.totals;
  const accuracy = t.found + t.misses > 0 ? Math.round((t.found / (t.found + t.misses)) * 100) : 100;
  const rows = [
    ['Living scenes', `${TOTAL_SCENES}`, 'Props placed', `${totalPropsPlaced()}`],
    ['Differences hidden', `${TOTAL_DIFFERENCES}`, 'Breathing differences', `${TOTAL_BREATHING}`],
    ['Prop kinds in the art kit', '19', 'Locales', `${LOCALES.length}`],
    ['Scenes cleared', `${expeditionClears(game)} / ${TOTAL_SCENES}`, 'Stars earned', `${expeditionStars(game)} / 72`],
    ['Differences found', `${t.found}`, 'Memory marks', `${t.memory}`],
    ['Wrong marks', `${t.misses}`, 'Accuracy', `${accuracy}%`],
    ['Lantern flares spent', `${t.flares}`, 'Expedition score', `${game.score}`],
  ];
  let y = 134;
  for (const [l1, v1, l2, v2] of rows) {
    ctx.fillStyle = '#1a2440';
    roundRect(ctx, 24, y - 26, 596, 44, 8); ctx.fill();
    roundRect(ctx, 660, y - 26, 596, 44, 8); ctx.fill();
    text(ctx, l1, 44, y + 4, '16px Georgia, serif', DIM);
    text(ctx, v1, 600, y + 4, '900 21px Georgia, serif', GOLD, 'right');
    text(ctx, l2, 680, y + 4, '16px Georgia, serif', DIM);
    text(ctx, v2, 1236, y + 4, '900 21px Georgia, serif', GOLD, 'right');
    y += 52;
  }

  text(ctx, 'DAY BY DAY', 24, y + 16, '700 17px Georgia, serif', AMBER);
  y += 30;
  for (let day = 0; day < 7; day++) {
    const defs = SCENE_DEFS.filter((d) => d.day === day);
    const cleared = defs.filter((d) => game.records[d.index].cleared).length;
    const stars = defs.reduce((s, d) => s + game.records[d.index].stars, 0);
    const diffs = defs.reduce((s, d) => s + d.diffCount, 0);
    text(ctx, DAY_NAMES[day], 44, y + 16, '15px Georgia, serif', PARCH);
    text(ctx, `${cleared}/${defs.length} scenes · ${diffs} differences · ★ ${stars}`, 700, y + 16, '15px Georgia, serif', DIM);
    y += 26;
  }
  button(ctx, game, 24, 716, 220, 44, '← Expedition Map', (g) => { g.screen = 'map'; });
  if (expeditionClears(game) === TOTAL_SCENES) {
    text(ctx, 'EXPEDITION COMPLETE — every picture read, every lantern still lit.', 1256, 744, '700 16px Georgia, serif', GOLD, 'right');
  }
}

export function draw(ctx, game) {
  ui.buttons = [];
  ctx.fillStyle = '#0d1220';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  switch (game.screen) {
    case 'title': drawTitle(ctx, game); break;
    case 'map': drawMap(ctx, game); break;
    case 'play': drawPlay(ctx, game); break;
    case 'result': drawResult(ctx, game); break;
    case 'ledger': drawLedger(ctx, game); break;
    default: drawTitle(ctx, game);
  }
}

// Exposed for the shots module: paint a bare picture pair for inspection.
export function paintPicturePair(ctx, scene, t) {
  paintPicture(ctx, scene, 0, t);
}
