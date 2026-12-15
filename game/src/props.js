// props.js — the TWINLIGHT art kit: eighteen small canvas painters, one per
// kind of thing that can stand in a scene. Every painter draws around an
// anchor at (x, y) = the ground point under the prop, scaled by s, and takes
// a "look" of { main, trim, state } so a difference can recolor a prop, flip
// its state (lit / unlit, open / shut, awake / asleep), or swap it for
// another kind entirely. One art direction everywhere: flat dusk-storybook
// shapes with a single deep-ink outline.

export const INK = '#131a2e';

function path(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
}

function fillStroke(ctx, fill) {
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  fillStroke(ctx, fill);
}

function lanternPost(ctx, look) {
  ctx.strokeStyle = INK; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -52); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -52); ctx.quadraticCurveTo(10, -58, 14, -50); ctx.stroke();
  const glow = look.state === 1;
  if (glow) {
    const g = ctx.createRadialGradient(15, -42, 2, 15, -42, 26);
    g.addColorStop(0, 'rgba(255,196,86,0.85)');
    g.addColorStop(1, 'rgba(255,196,86,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-14, -70, 58, 58);
  }
  ctx.fillStyle = glow ? '#ffd97a' : '#5a637e';
  ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.fillRect(7, -50, 16, 18);
  ctx.strokeRect(7, -50, 16, 18);
  path(ctx, [[5, -50], [25, -50], [20, -57], [10, -57]]);
  fillStroke(ctx, look.main);
}

function hangingLantern(ctx, look) {
  ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(0, -22); ctx.stroke();
  const glow = look.state === 1;
  if (glow) {
    const g = ctx.createRadialGradient(0, -10, 2, 0, -10, 30);
    g.addColorStop(0, 'rgba(255,170,80,0.8)');
    g.addColorStop(1, 'rgba(255,170,80,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-30, -40, 60, 60);
  }
  ctx.beginPath();
  ctx.ellipse(0, -10, 13, 15, 0, 0, Math.PI * 2);
  fillStroke(ctx, glow ? '#ffc65c' : look.main);
  ctx.strokeStyle = 'rgba(19,26,46,0.55)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.ellipse(0, -10, 6, 15, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = look.trim;
  ctx.fillRect(-6, -27, 12, 4);
  ctx.fillRect(-5, 5, 10, 4);
}

function boat(ctx, look) {
  path(ctx, [[-30, -6], [30, -6], [20, 8], [-20, 8]]);
  fillStroke(ctx, look.main);
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(2, -6); ctx.lineTo(2, -44); ctx.stroke();
  path(ctx, [[4, -44], [4, -14], [24, -14]]);
  fillStroke(ctx, look.state === 1 ? look.trim : '#e8dfc8');
  path(ctx, [[0, -40], [0, -14], [-16, -14]]);
  fillStroke(ctx, '#e8dfc8');
  ctx.fillStyle = INK;
  ctx.fillRect(-3, -50, 6, 7);
}

function cat(ctx, look) {
  ctx.beginPath();
  ctx.ellipse(0, -10, 17, 11, 0, 0, Math.PI * 2);
  fillStroke(ctx, look.main);
  circle(ctx, 15, -20, 10, look.main);
  path(ctx, [[7, -27], [10, -36], [15, -28]]);
  fillStroke(ctx, look.main);
  path(ctx, [[19, -28], [23, -36], [25, -27]]);
  fillStroke(ctx, look.main);
  ctx.strokeStyle = look.main; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-15, -8); ctx.quadraticCurveTo(-28, -12, -26, -26); ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(-15, -8); ctx.quadraticCurveTo(-28, -12, -26, -26); ctx.stroke();
  // Eyes: state 1 = open (two amber slits), state 0 = asleep (curved lines).
  ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 2;
  if (look.state === 1) {
    ctx.beginPath(); ctx.moveTo(11, -22); ctx.lineTo(11, -17); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(19, -22); ctx.lineTo(19, -17); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(11, -20, 2.6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(19, -20, 2.6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
  ctx.fillStyle = look.trim;
  ctx.fillRect(-8, -16, 5, 9);
}

function windowProp(ctx, look) {
  ctx.fillStyle = look.main;
  ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.fillRect(-13, -34, 26, 34);
  ctx.strokeRect(-13, -34, 26, 34);
  const lit = look.state === 1;
  ctx.fillStyle = lit ? '#ffd97a' : '#39466a';
  ctx.fillRect(-9, -30, 18, 26);
  ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(0, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-9, -17); ctx.lineTo(9, -17); ctx.stroke();
  if (look.trim) {
    ctx.fillStyle = look.trim;
    ctx.fillRect(-15, -2, 30, 5);
    circle(ctx, -9, -8, 2.4, look.trim);
    circle(ctx, 0, -8, 2.4, look.trim);
    circle(ctx, 9, -8, 2.4, look.trim);
  }
}

function barrel(ctx, look) {
  ctx.beginPath();
  ctx.ellipse(0, -15, 14, 17, 0, 0, Math.PI * 2);
  fillStroke(ctx, look.main);
  ctx.strokeStyle = 'rgba(19,26,46,0.6)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-13, -24); ctx.quadraticCurveTo(0, -20, 13, -24); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-13, -7); ctx.quadraticCurveTo(0, -3, 13, -7); ctx.stroke();
  if (look.state === 1) circle(ctx, 0, -33, 6, look.trim); // an apple rests on top
}

function crate(ctx, look) {
  ctx.fillStyle = look.main;
  ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.fillRect(-15, -28, 30, 28);
  ctx.strokeRect(-15, -28, 30, 28);
  ctx.beginPath();
  ctx.moveTo(-15, -28); ctx.lineTo(15, 0);
  ctx.moveTo(15, -28); ctx.lineTo(-15, 0);
  ctx.stroke();
  if (look.state === 1) {
    ctx.fillStyle = look.trim;
    ctx.beginPath(); ctx.arc(0, -14, 6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.stroke();
  }
}

function flag(ctx, look) {
  ctx.strokeStyle = INK; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -46); ctx.stroke();
  if (look.state === 1) {
    path(ctx, [[0, -46], [24, -40], [0, -32]]);
    fillStroke(ctx, look.main);
  } else {
    path(ctx, [[0, -46], [22, -45], [0, -38]]);
    fillStroke(ctx, look.main);
    ctx.fillStyle = 'rgba(19,26,46,0.25)';
    ctx.fillRect(0, -40, 22, 3);
  }
  circle(ctx, 0, -48, 3, look.trim);
}

function gear(ctx, look) {
  ctx.save();
  ctx.rotate(look.state === 1 ? Math.PI / 8 : 0);
  ctx.fillStyle = look.main;
  ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const a2 = a + Math.PI / 10;
    ctx.lineTo(Math.cos(a) * 13, Math.sin(a) * 13 - 16);
    ctx.lineTo(Math.cos(a + 0.28) * 18, Math.sin(a + 0.28) * 18 - 16);
    ctx.lineTo(Math.cos(a2 + 0.28) * 18, Math.sin(a2 + 0.28) * 18 - 16);
    ctx.lineTo(Math.cos(a2 + 0.55) * 13, Math.sin(a2 + 0.55) * 13 - 16);
  }
  ctx.closePath();
  ctx.fill(); ctx.stroke();
  circle(ctx, 0, -16, 6, look.trim);
  ctx.restore();
}

function balloon(ctx, look) {
  ctx.beginPath();
  ctx.ellipse(0, -38, 17, 21, 0, 0, Math.PI * 2);
  fillStroke(ctx, look.main);
  ctx.strokeStyle = 'rgba(19,26,46,0.45)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.ellipse(0, -38, 7, 21, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(-8, -20); ctx.lineTo(-4, -6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(8, -20); ctx.lineTo(4, -6); ctx.stroke();
  ctx.fillStyle = look.trim;
  ctx.strokeStyle = INK;
  ctx.fillRect(-6, -7, 12, 8);
  ctx.strokeRect(-6, -7, 12, 8);
  if (look.state === 1) {
    ctx.fillStyle = '#ffd97a';
    ctx.beginPath(); ctx.arc(0, -3, 2.4, 0, Math.PI * 2); ctx.fill();
  }
}

function pine(ctx, look) {
  ctx.fillStyle = '#4a3220';
  ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
  ctx.fillRect(-3, -10, 6, 10);
  ctx.strokeRect(-3, -10, 6, 10);
  path(ctx, [[-17, -8], [17, -8], [0, -30]]);
  fillStroke(ctx, look.main);
  path(ctx, [[-13, -24], [13, -24], [0, -42]]);
  fillStroke(ctx, look.main);
  path(ctx, [[-9, -38], [9, -38], [0, -52]]);
  fillStroke(ctx, look.main);
  if (look.state === 1) {
    ctx.fillStyle = '#f5e9d0';
    ctx.beginPath();
    ctx.moveTo(-9, -38); ctx.lineTo(9, -38); ctx.lineTo(0, -52);
    ctx.closePath();
    ctx.fillStyle = 'rgba(245,233,208,0.9)';
    ctx.fill();
  }
}

function stoneLantern(ctx, look) {
  ctx.fillStyle = look.main;
  ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.fillRect(-4, -18, 8, 18);
  ctx.strokeRect(-4, -18, 8, 18);
  const lit = look.state === 1;
  ctx.fillStyle = lit ? '#ffd97a' : '#6a7390';
  ctx.fillRect(-9, -32, 18, 14);
  ctx.strokeStyle = INK;
  ctx.strokeRect(-9, -32, 18, 14);
  path(ctx, [[-13, -32], [13, -32], [0, -42]]);
  fillStroke(ctx, look.main);
  circle(ctx, 0, -45, 3, look.main);
  if (lit) {
    const g = ctx.createRadialGradient(0, -25, 2, 0, -25, 24);
    g.addColorStop(0, 'rgba(255,196,86,0.7)');
    g.addColorStop(1, 'rgba(255,196,86,0)');
    ctx.fillStyle = g;
    ctx.fillRect(-24, -49, 48, 48);
  }
}

function bird(ctx, look) {
  ctx.beginPath();
  ctx.ellipse(0, -14, 13, 8, -0.25, 0, Math.PI * 2);
  fillStroke(ctx, look.main);
  circle(ctx, 11, -20, 5.5, look.main);
  path(ctx, [[15, -21], [22, -18], [15, -16]]);
  fillStroke(ctx, look.trim);
  path(ctx, [[-11, -12], [-22, -6], [-20, -16], [-12, -19]]);
  fillStroke(ctx, look.main);
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(12, -21, 1.4, 0, Math.PI * 2); ctx.fill();
  if (look.state === 1) {
    ctx.strokeStyle = look.trim; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-4, -22); ctx.quadraticCurveTo(0, -30, 5, -24); ctx.stroke();
  }
}

function fish(ctx, look) {
  ctx.beginPath();
  ctx.ellipse(0, -8, 16, 7, 0, 0, Math.PI * 2);
  fillStroke(ctx, look.main);
  path(ctx, [[13, -8], [24, -15], [24, -1]]);
  fillStroke(ctx, look.main);
  ctx.fillStyle = '#f5e9d0';
  ctx.beginPath(); ctx.arc(-8, -9, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath(); ctx.arc(-8, -9, 1.1, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(19,26,46,0.5)'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(2, -8, 5, -1.1, 1.1); ctx.stroke();
  if (look.state === 1) {
    path(ctx, [[-2, -14], [5, -21], [8, -13]]);
    fillStroke(ctx, look.trim);
  }
}

function shell(ctx, look) {
  ctx.beginPath();
  ctx.arc(0, -2, 14, Math.PI, 0);
  ctx.closePath();
  fillStroke(ctx, look.main);
  ctx.strokeStyle = 'rgba(19,26,46,0.45)'; ctx.lineWidth = 1.4;
  for (const dx of [-8, 0, 8]) {
    ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(dx, -15 + Math.abs(dx) * 0.4); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(-14, -2); ctx.lineTo(14, -2); ctx.stroke();
  if (look.state === 1) circle(ctx, 0, -19, 4.5, '#f5e9d0'); // a pearl
}

function mushroom(ctx, look) {
  ctx.fillStyle = '#e8dfc8';
  ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.fillRect(-4, -12, 8, 12);
  ctx.strokeRect(-4, -12, 8, 12);
  ctx.beginPath();
  ctx.arc(0, -12, 16, Math.PI, 0);
  ctx.closePath();
  fillStroke(ctx, look.main);
  ctx.fillStyle = 'rgba(245,233,208,0.9)';
  for (const [dx, dy, r] of [[-8, -18, 3], [4, -22, 2.4], [9, -15, 2]]) {
    ctx.beginPath(); ctx.arc(dx, dy, r, 0, Math.PI * 2); ctx.fill();
  }
  if (look.state === 1) circle(ctx, 14, -6, 5, look.trim);
}

function bell(ctx, look) {
  ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(0, -34); ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -20, 13, Math.PI, 0);
  ctx.lineTo(15, -8);
  ctx.quadraticCurveTo(0, -3, -15, -8);
  ctx.closePath();
  fillStroke(ctx, look.main);
  ctx.fillStyle = look.trim;
  ctx.fillRect(-15, -9, 30, 4);
  circle(ctx, 0, -2, 3.4, look.trim);
  if (look.state === 1) {
    ctx.strokeStyle = 'rgba(255,217,122,0.9)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, -20, 19, -0.7, 0.7); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -20, 19, Math.PI - 0.7, Math.PI + 0.7); ctx.stroke();
  }
}

function kite(ctx, look) {
  path(ctx, [[0, -44], [13, -28], [0, -10], [-13, -28]]);
  fillStroke(ctx, look.main);
  ctx.strokeStyle = 'rgba(19,26,46,0.5)'; ctx.lineWidth = 1.3;
  ctx.beginPath(); ctx.moveTo(0, -44); ctx.lineTo(0, -10); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-13, -28); ctx.lineTo(13, -28); ctx.stroke();
  ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(0, -10); ctx.quadraticCurveTo(6, 0, 0, 4); ctx.stroke();
  if (look.state === 1) {
    circle(ctx, -7, -24, 2.4, look.trim);
    circle(ctx, 5, -30, 2.4, look.trim);
    circle(ctx, 2, -18, 2.4, look.trim);
  }
}

function buoy(ctx, look) {
  path(ctx, [[-11, 0], [11, 0], [7, -22], [-7, -22]]);
  fillStroke(ctx, look.main);
  ctx.fillStyle = look.trim;
  ctx.fillRect(-9, -14, 18, 6);
  circle(ctx, 0, -27, 4, look.state === 1 ? '#ffd97a' : look.trim);
  ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(0, -24); ctx.stroke();
}

// The registry: kind name -> painter. Painters draw in local space with the
// anchor at the origin; the wrapper applies position, scale and mirroring.
export const PROP_PAINTERS = {
  lantern: lanternPost,
  gloworb: hangingLantern,
  boat,
  cat,
  window: windowProp,
  barrel,
  crate,
  flag,
  gear,
  balloon,
  pine,
  stonelantern: stoneLantern,
  bird,
  fish,
  shell,
  mushroom,
  bell,
  kite,
  buoy,
};

export const PROP_KINDS = Object.keys(PROP_PAINTERS);

// Draw one prop instance. `prop` = { kind, x, y, s, flip } and `look` =
// { main, trim, state } resolved for the panel being drawn.
export function drawProp(ctx, prop, look) {
  const painter = PROP_PAINTERS[prop.kind];
  if (!painter) return;
  ctx.save();
  ctx.translate(prop.x, prop.y);
  ctx.scale((prop.flip ? -1 : 1) * prop.s, prop.s);
  painter(ctx, look);
  ctx.restore();
}
