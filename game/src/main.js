// main.js — TWINLIGHT's boot and heartbeat. Creates the game, wires the
// input, runs the render loop, advances the engine clock (unless a
// screenshot set-up has frozen it), and speaks the engine's events aloud
// through the little synthesized soundscape.

import { createGame, tick } from './engine.js';
import { draw, ui, VIEW_W, VIEW_H } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';
import { playEvent } from './audio.js';

const canvas = document.getElementById('game');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const ctx = canvas.getContext('2d');

const game = createGame();
const params = new URLSearchParams(window.location.search);
applyShot(game, params);
attachInput(canvas, game, ui);

const status = document.getElementById('status');
let last = performance.now();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!game.frozen) tick(game, dt);
  while (game.events.length > 0) playEvent(game.events.shift());
  draw(ctx, game);
  if (status && game.play && game.screen === 'play') {
    const left = game.play.scene.diffs.length - game.play.found.size;
    status.textContent = `${game.play.scene.def.name}: ${left} differences remain.`;
  }
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
