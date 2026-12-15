// locales.js — the six TWINLIGHT locales. Each paints its own backdrop
// (sky, far silhouettes, ground) in the shared dusk-storybook style, and
// declares the "stages" — floor lines where props may stand, with the kinds
// that belong there. The backdrop is painted from the locale's own seed and
// is identical on both panels; only props ever differ.

import { INK } from './props.js';

function sky(ctx, w, h, top, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function stars(ctx, w, h, rng, n, yMax) {
  ctx.fillStyle = 'rgba(245,233,208,0.8)';
  for (let i = 0; i < n; i++) {
    const x = rng.range(8, w - 8);
    const y = rng.range(6, yMax);
    const r = rng.range(0.7, 1.9);
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
}

function moon(ctx, x, y, r) {
  ctx.fillStyle = '#f7ecd2';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(19,26,46,0.10)';
  ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.2, r * 0.22, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + r * 0.25, y + r * 0.3, r * 0.16, 0, Math.PI * 2); ctx.fill();
}

function ridge(ctx, w, y, color, rng, jag) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, y);
  let x = 0;
  while (x < w) {
    x += rng.range(30, 80);
    ctx.lineTo(Math.min(x, w), y - rng.range(0, jag));
  }
  ctx.lineTo(w, y + 90);
  ctx.lineTo(0, y + 90);
  ctx.closePath();
  ctx.fill();
}

function water(ctx, w, y, h, base, sparkle, rng) {
  const g = ctx.createLinearGradient(0, y, 0, h);
  g.addColorStop(0, base);
  g.addColorStop(1, '#101a33');
  ctx.fillStyle = g;
  ctx.fillRect(0, y, w, h - y);
  ctx.strokeStyle = sparkle;
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const sx = rng.range(6, w - 26);
    const sy = rng.range(y + 8, h - 8);
    ctx.globalAlpha = rng.range(0.15, 0.5);
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + rng.range(8, 22), sy); ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function ground(ctx, w, y, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(0, y, w, h - y);
  ctx.fillStyle = 'rgba(245,233,208,0.08)';
  ctx.fillRect(0, y, w, 3);
}

function houseRow(ctx, w, baseY, rng, wallA, wallB, roof) {
  let x = -10;
  while (x < w) {
    const bw = rng.range(64, 104);
    const bh = rng.range(58, 108);
    ctx.fillStyle = rng.chance(0.5) ? wallA : wallB;
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.fillRect(x, baseY - bh, bw, bh);
    ctx.strokeRect(x, baseY - bh, bw, bh);
    ctx.fillStyle = roof;
    ctx.beginPath();
    ctx.moveTo(x - 6, baseY - bh);
    ctx.lineTo(x + bw / 2, baseY - bh - rng.range(16, 26));
    ctx.lineTo(x + bw + 6, baseY - bh);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    x += bw + rng.range(4, 14);
  }
}

export const LOCALES = [
  {
    id: 'harbor',
    name: 'Lantern Harbor',
    tag: 'where the fleet sleeps under paper moons',
    backdrop(ctx, w, h, rng) {
      sky(ctx, w, h, '#1d2a52', '#3a4a7d');
      stars(ctx, w, h, rng, 40, 120);
      moon(ctx, 492, 62, 30);
      ridge(ctx, w, 168, '#26355f', rng, 22);
      // lighthouse on the left point
      ctx.fillStyle = '#e8dfc8'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.fillRect(36, 108, 26, 84); ctx.strokeRect(36, 108, 26, 84);
      ctx.fillStyle = '#c4453c';
      ctx.fillRect(36, 128, 26, 14); ctx.fillRect(36, 158, 26, 14);
      ctx.fillStyle = '#ffd97a';
      ctx.fillRect(40, 88, 18, 20); ctx.strokeRect(40, 88, 18, 20);
      const beam = ctx.createLinearGradient(58, 96, 240, 70);
      beam.addColorStop(0, 'rgba(255,217,122,0.35)');
      beam.addColorStop(1, 'rgba(255,217,122,0)');
      ctx.fillStyle = beam;
      ctx.beginPath(); ctx.moveTo(58, 92); ctx.lineTo(250, 58); ctx.lineTo(250, 104); ctx.lineTo(58, 104); ctx.closePath(); ctx.fill();
      water(ctx, w, 196, h, '#274b6d', '#ffd97a', rng);
    },
    stages: [
      { y: 300, kinds: ['boat', 'buoy', 'fish'] },
      { y: 356, kinds: ['boat', 'buoy', 'lantern', 'crate'] },
      { y: 252, kinds: ['gloworb', 'flag', 'bird'] },
      { y: 414, kinds: ['crate', 'barrel', 'lantern', 'buoy'] },
    ],
    palette: { main: ['#c4453c', '#2e8b8b', '#d9a441', '#5b7fb4'], trim: ['#f5e9d0', '#ffd97a', '#e88ca0'] },
  },
  {
    id: 'alley',
    name: 'Cat Alley',
    tag: 'rooftops, laundry lines and nine lives',
    backdrop(ctx, w, h, rng) {
      sky(ctx, w, h, '#241f4d', '#4a3a6b');
      stars(ctx, w, h, rng, 30, 90);
      moon(ctx, 84, 56, 24);
      houseRow(ctx, w, 330, rng, '#4d4468', '#5d517a', '#2c2444');
      ground(ctx, w, 330, h, '#33294d');
      // laundry lines strung between the roofs
      ctx.strokeStyle = 'rgba(245,233,208,0.5)'; ctx.lineWidth = 1.6;
      for (const [x0, y0, x1, y1] of [[30, 150, 240, 128], [250, 140, 470, 122], [380, 168, 590, 146]]) {
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + 16, x1, y1); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(19,26,46,0.35)';
      for (let i = 0; i < 12; i++) ctx.fillRect(rng.range(0, w), rng.range(360, h - 6), rng.range(14, 40), 3);
    },
    stages: [
      { y: 236, kinds: ['cat', 'window', 'gloworb'] },
      { y: 300, kinds: ['cat', 'window', 'barrel', 'crate'] },
      { y: 366, kinds: ['cat', 'crate', 'barrel', 'gloworb'] },
      { y: 424, kinds: ['cat', 'mushroom', 'crate', 'lantern'] },
    ],
    palette: { main: ['#3c3c46', '#8a5a3c', '#c8c2b4', '#5d517a'], trim: ['#c4453c', '#ffd97a', '#e88ca0'] },
  },
  {
    id: 'market',
    name: 'Clockwork Market',
    tag: 'stalls that tick, bells that bargain',
    backdrop(ctx, w, h, rng) {
      sky(ctx, w, h, '#2a2140', '#6b4a5e');
      stars(ctx, w, h, rng, 18, 70);
      // the great clock tower
      ctx.fillStyle = '#6e5a49'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.fillRect(262, 30, 76, 210); ctx.strokeRect(262, 30, 76, 210);
      ctx.fillStyle = '#3a2c22';
      ctx.beginPath(); ctx.moveTo(254, 32); ctx.lineTo(300, 2); ctx.lineTo(346, 32); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f5e9d0';
      ctx.beginPath(); ctx.arc(300, 78, 30, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = INK; ctx.stroke();
      ctx.strokeStyle = '#131a2e'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(300, 78); ctx.lineTo(300, 58); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(300, 78); ctx.lineTo(316, 86); ctx.stroke();
      houseRow(ctx, w, 330, rng, '#71563e', '#7d6248', '#472f28');
      ground(ctx, w, 330, h, '#3d2c26');
      ctx.fillStyle = 'rgba(245,233,208,0.10)';
      for (let i = 0; i < 16; i++) ctx.fillRect(rng.range(0, w), rng.range(344, h - 8), rng.range(10, 26), 4);
    },
    stages: [
      { y: 268, kinds: ['gear', 'bell', 'crate', 'gloworb'] },
      { y: 330, kinds: ['crate', 'barrel', 'bell', 'gear'] },
      { y: 384, kinds: ['barrel', 'crate', 'mushroom', 'flag'] },
      { y: 428, kinds: ['crate', 'barrel', 'gear', 'lantern'] },
    ],
    palette: { main: ['#b07a3f', '#7a4a56', '#4a6b8a', '#6b8a4a'], trim: ['#ffd97a', '#c4453c', '#f5e9d0'] },
  },
  {
    id: 'shrine',
    name: 'Emberwood Shrine',
    tag: 'stone lanterns along the fox path',
    backdrop(ctx, w, h, rng) {
      sky(ctx, w, h, '#16283e', '#2e4a52');
      stars(ctx, w, h, rng, 26, 100);
      moon(ctx, 520, 52, 22);
      ridge(ctx, w, 150, '#1d3644', rng, 30);
      // the great gate
      ctx.fillStyle = '#a03c31'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.fillRect(238, 118, 14, 130); ctx.strokeRect(238, 118, 14, 130);
      ctx.fillRect(348, 118, 14, 130); ctx.strokeRect(348, 118, 14, 130);
      ctx.fillRect(214, 96, 172, 14); ctx.strokeRect(214, 96, 172, 14);
      ctx.fillRect(228, 126, 144, 10); ctx.strokeRect(228, 126, 144, 10);
      // shrine house behind the gate
      ctx.fillStyle = '#5d4a38';
      ctx.fillRect(266, 168, 68, 62); ctx.strokeRect(266, 168, 68, 62);
      ctx.fillStyle = '#2c2444';
      ctx.beginPath(); ctx.moveTo(256, 168); ctx.lineTo(300, 140); ctx.lineTo(344, 168); ctx.closePath(); ctx.fill(); ctx.stroke();
      ground(ctx, w, 330, h, '#22382e');
      ctx.strokeStyle = 'rgba(245,233,208,0.14)'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(300, 450); ctx.lineTo(300, 250); ctx.stroke();
    },
    stages: [
      { y: 262, kinds: ['stonelantern', 'pine', 'mushroom'] },
      { y: 322, kinds: ['stonelantern', 'cat', 'mushroom', 'pine'] },
      { y: 380, kinds: ['pine', 'stonelantern', 'bell', 'mushroom'] },
      { y: 428, kinds: ['mushroom', 'stonelantern', 'cat', 'pine'] },
    ],
    palette: { main: ['#7d7466', '#3f6b4f', '#a03c31', '#8a7a4a'], trim: ['#ffd97a', '#e88ca0', '#f5e9d0'] },
  },
  {
    id: 'dock',
    name: 'Airship Dock',
    tag: 'moored moons above the cloud cranes',
    backdrop(ctx, w, h, rng) {
      sky(ctx, w, h, '#1c2f56', '#4a6b9e');
      stars(ctx, w, h, rng, 34, 110);
      moon(ctx, 70, 300, 20);
      // cloud banks
      ctx.fillStyle = 'rgba(220,228,245,0.20)';
      for (let i = 0; i < 9; i++) {
        const cx = rng.range(0, w);
        const cy = rng.range(180, 300);
        ctx.beginPath();
        ctx.ellipse(cx, cy, rng.range(40, 90), rng.range(10, 20), 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // dock deck and crane
      ctx.fillStyle = '#5d4630'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.fillRect(0, 356, w, 14); ctx.strokeRect(-4, 356, w + 8, 14);
      for (let x = 20; x < w; x += 56) { ctx.fillRect(x, 370, 10, 80); ctx.strokeRect(x, 370, 10, 80); }
      ctx.fillStyle = '#71563e';
      ctx.fillRect(452, 120, 12, 240); ctx.strokeRect(452, 120, 12, 240);
      ctx.fillRect(452, 112, 140, 12); ctx.strokeRect(452, 112, 140, 12);
      ctx.strokeStyle = 'rgba(19,26,46,0.7)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(560, 124); ctx.lineTo(560, 168); ctx.stroke();
      ground(ctx, w, 370, h, '#2c3550');
    },
    stages: [
      { y: 176, kinds: ['balloon', 'kite', 'bird'] },
      { y: 250, kinds: ['balloon', 'bird', 'flag', 'kite'] },
      { y: 352, kinds: ['crate', 'barrel', 'lantern', 'flag'] },
      { y: 424, kinds: ['crate', 'barrel', 'gear', 'buoy'] },
    ],
    palette: { main: ['#c4453c', '#d9a441', '#4a7a9e', '#6b8a4a'], trim: ['#f5e9d0', '#2e8b8b', '#ffd97a'] },
  },
  {
    id: 'observatory',
    name: 'Snowbound Observatory',
    tag: 'aurora watch on the last hill',
    backdrop(ctx, w, h, rng) {
      sky(ctx, w, h, '#101d3d', '#274068');
      // aurora ribbons
      for (const [color, yBase, amp] of [['rgba(94,234,180,0.20)', 60, 26], ['rgba(150,120,255,0.16)', 96, 34], ['rgba(94,200,234,0.14)', 130, 22]]) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(0, yBase);
        for (let x = 0; x <= w; x += 30) ctx.lineTo(x, yBase + Math.sin(x / 90 + yBase) * amp);
        for (let x = w; x >= 0; x -= 30) ctx.lineTo(x, yBase + 34 + Math.sin(x / 90 + yBase) * amp);
        ctx.closePath(); ctx.fill();
      }
      stars(ctx, w, h, rng, 52, 190);
      moon(ctx, 540, 210, 18);
      // the dome
      ctx.fillStyle = '#8a93a8'; ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.fillRect(56, 218, 130, 96); ctx.strokeRect(56, 218, 130, 96);
      ctx.beginPath(); ctx.arc(121, 218, 65, Math.PI, 0); ctx.closePath();
      ctx.fillStyle = '#a8b2c8'; ctx.fill(); ctx.stroke();
      ctx.save();
      ctx.translate(150, 196); ctx.rotate(-0.5);
      ctx.fillStyle = '#3a4a6b'; ctx.fillRect(-8, -10, 74, 20); ctx.strokeRect(-8, -10, 74, 20);
      ctx.restore();
      ridge(ctx, w, 300, '#dfe7f2', rng, 8);
      ctx.fillStyle = '#eef3fa';
      ctx.fillRect(0, 316, w, h - 316);
      ctx.fillStyle = 'rgba(39,64,104,0.18)';
      for (let i = 0; i < 14; i++) ctx.fillRect(rng.range(0, w), rng.range(330, h - 6), rng.range(16, 44), 3);
    },
    stages: [
      { y: 306, kinds: ['pine', 'stonelantern', 'cat'] },
      { y: 356, kinds: ['pine', 'cat', 'mushroom', 'kite'] },
      { y: 402, kinds: ['pine', 'lantern', 'mushroom', 'bird'] },
      { y: 436, kinds: ['mushroom', 'pine', 'cat', 'lantern'] },
    ],
    palette: { main: ['#3f6b4f', '#8a93a8', '#3c3c46', '#a03c31'], trim: ['#f5e9d0', '#ffd97a', '#5eeab4'] },
  },
];

export function localeById(id) {
  return LOCALES.find((l) => l.id === id) || LOCALES[0];
}
