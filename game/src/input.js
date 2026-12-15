// input.js — pointer and keyboard wiring. Clicks on either panel are
// translated into scene coordinates (0..600, 0..450) and handed to the
// engine; the same mark lands on both pictures, as it should. Buttons in
// the canvas UI are hit-tested here too, through the render module's
// registry of clickable regions.

import { unlockAudio } from './audio.js';

export function attachInput(canvas, game, ui) {
  const toCanvas = (evt) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((evt.clientX - rect.left) / rect.width) * canvas.width,
      y: ((evt.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  canvas.addEventListener('pointerdown', (evt) => {
    unlockAudio();
    const { x, y } = toCanvas(evt);
    ui.handleTap(game, x, y);
  });

  canvas.addEventListener('pointermove', (evt) => {
    const { x, y } = toCanvas(evt);
    ui.hoverAt(game, x, y);
  });

  window.addEventListener('keydown', (evt) => {
    unlockAudio();
    ui.handleKey(game, evt.key);
  });
}
