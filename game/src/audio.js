// audio.js — TWINLIGHT's tiny synthesized soundscape. No audio files: a
// WebAudio oscillator sings a two-note chime for a find, a brighter triplet
// for a memory mark, a low thud for a miss, a rising sweep for a flare, and
// a small arpeggio when a picture is cleared. Silent until the first
// pointer gesture unlocks the context, and silent forever headless.

let ctx = null;

export function unlockAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  } catch {
    ctx = null;
  }
}

function tone(freq, at, dur, type = 'sine', gain = 0.08) {
  if (!ctx) return;
  const t0 = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playEvent(name) {
  if (!ctx) return;
  switch (name) {
    case 'find':
      tone(880, 0, 0.16);
      tone(1318, 0.07, 0.22);
      break;
    case 'memory':
      tone(1046, 0, 0.14);
      tone(1318, 0.06, 0.14);
      tone(1760, 0.12, 0.26);
      break;
    case 'miss':
      tone(160, 0, 0.2, 'triangle', 0.12);
      tone(110, 0.05, 0.24, 'triangle', 0.1);
      break;
    case 'flare':
      if (ctx) {
        const t0 = ctx.currentTime;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(300, t0);
        osc.frequency.exponentialRampToValueAtTime(1500, t0 + 0.3);
        g.gain.setValueAtTime(0.06, t0);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.35);
        osc.connect(g).connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + 0.4);
      }
      break;
    case 'clear':
      [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.09, 0.3));
      break;
    case 'fail':
      [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.11, 0.3, 'triangle', 0.09));
      break;
  }
}
