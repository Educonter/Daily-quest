// A real 3D d20 on a 2D canvas: 20 shaded faces, numbered so that opposite faces add up to 21.

const PHI = (1 + Math.sqrt(5)) / 2;
const sub = (a, b) => a.map((x, i) => x - b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => a.map((x) => x / Math.hypot(...a));

const VERTS = [];
for (const s of [-1, 1]) for (const t of [-PHI, PHI]) VERTS.push([0, s, t], [s, t, 0], [t, 0, s]);
const R = Math.hypot(1, PHI);

const FACES = [];
for (let a = 0; a < 12; a++) for (let b = a + 1; b < 12; b++) for (let c = b + 1; c < 12; c++) {
  const near = (i, j) => Math.hypot(...sub(VERTS[i], VERTS[j])) < 2.01;
  if (!near(a, b) || !near(b, c) || !near(a, c)) continue;
  const mid = [0, 1, 2].map((k) => (VERTS[a][k] + VERTS[b][k] + VERTS[c][k]) / 3 / R);
  const n = unit(mid);
  const up = unit(sub(VERTS[a].map((x) => x / R), mid));
  FACES.push({ pts: [a, b, c].map((i) => VERTS[i].map((x) => x / R)), mid, n, up, right: cross(up, n), value: 0 });
}
{
  let v = 1;
  const order = [0, 7, 14, 3, 10, 17, 5, 12, 19, 1, 8, 15, 4, 11, 18, 6, 13, 2, 9, 16];
  for (const i of order) {
    const f = FACES[i];
    if (f.value) continue;
    const back = FACES.find((g) => dot(f.n, g.n) < -0.99);
    [f.value, back.value] = v % 2 ? [v, 21 - v] : [21 - v, v];
    v++;
  }
}

function spinMatrix([x, y, z], angle) {
  const c = Math.cos(angle), s = Math.sin(angle), t = 1 - c;
  return [[t * x * x + c, t * x * y - s * z, t * x * z + s * y], [t * x * y + s * z, t * y * y + c, t * y * z - s * x], [t * x * z - s * y, t * y * z + s * x, t * z * z + c]];
}
const mul = (A, B) => A.map((r) => [0, 1, 2].map((j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
const apply = (M, v) => M.map((r) => dot(r, v));
const LIGHT = unit([-0.45, 0.65, 0.75]);

function drawDie(ctx, M, x, y, size, [h, s, l]) {
  for (const f of FACES) {
    const n = apply(M, f.n);
    if (n[2] <= 0.02) continue;
    const p = f.pts.map((v) => apply(M, v));
    ctx.beginPath();
    p.forEach((v, i) => ctx[i ? 'lineTo' : 'moveTo'](x + v[0] * size, y - v[1] * size));
    ctx.closePath();
    const light = l - 22 + 28 * Math.max(0, dot(n, LIGHT));
    ctx.fillStyle = `hsl(${h} ${s}% ${light}%)`;
    ctx.strokeStyle = `hsl(${h} ${s}% ${Math.min(94, light + 10)}%)`;
    ctx.lineWidth = size / 45;
    ctx.lineJoin = 'round';
    ctx.fill();
    ctx.stroke();
    const m = apply(M, f.mid), r = apply(M, f.right), u = apply(M, f.up);
    ctx.save();
    ctx.transform(r[0], -r[1], -u[0], u[1], x + m[0] * size, y - m[1] * size);
    ctx.fillStyle = '#1d0d26';
    ctx.font = `400 ${size * 0.46}px Rakkas, Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(f.value, 0, size * 0.03);
    if (f.value === 6 || f.value === 9) ctx.fillRect(-size * 0.09, size * 0.2, size * 0.18, size * 0.03);
    ctx.restore();
  }
}

// Height above the tray: one tall drop, then two smaller bounces.
function bounce(t) {
  const arcs = [[-0.42, 0.42, 1], [0.42, 0.74, 0.3], [0.74, 0.94, 0.08]];
  for (const [a, b, h] of arcs) if (t < b) { const u = (2 * t - a - b) / (b - a); return h * (1 - u * u); }
  return 0;
}

/** Roll the dice. Resolves when they settle; `onImpact` fires as they first hit. `skip()` lands them at once. */
export function rollDice(canvas, rolls, color, { still = false, onImpact } = {}) {
  const ctx = canvas.getContext('2d');
  const box = canvas.getBoundingClientRect();
  const ratio = Math.min(3, window.devicePixelRatio || 1);
  canvas.width = box.width * ratio;
  canvas.height = box.height * ratio;
  ctx.scale(ratio, ratio);
  const size = Math.min(box.height * 0.2, box.width * 0.2);
  const kept = rolls.indexOf(Math.max(...rolls));
  const dice = rolls.map((value, i) => {
    const f = FACES.find((g) => g.value === value);
    return {
      target: [f.right, f.up, f.n],
      axis: unit([0.7 + Math.random() * 0.4, (i ? -0.8 : 0.8) + Math.random() * 0.3, 0.3]),
      turns: 13 + i * 2 + Math.random() * 2,
      x: box.width / 2 + (rolls.length > 1 ? (i ? 1 : -1) * box.width * 0.24 : 0),
      from: (i ? 1 : -1) * box.width * 0.35,
      dim: i !== kept,
    };
  });
  const ground = box.height * 0.56;
  const DURATION = 1150;
  let done;
  let struck = still;
  let start = still ? -Infinity : null;
  const finished = new Promise((resolve) => { done = resolve; });
  function frame(now) {
    start ??= now;
    const t = Math.min(1, (now - start) / DURATION);
    const rest = (1 - t) ** 3;
    if (!struck && t >= 0.42) { struck = true; onImpact?.(); }
    ctx.clearRect(0, 0, box.width, box.height);
    for (const d of dice) {
      const x = d.x + d.from * rest;
      const lift = bounce(t);
      ctx.globalAlpha = 0.45 - 0.3 * Math.min(1, lift);
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.ellipse(x, ground + size * 1.02, size * (0.8 - 0.25 * lift), size * 0.14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = t === 1 && d.dim ? 0.4 : 1;
      drawDie(ctx, mul(spinMatrix(d.axis, d.turns * rest), d.target), x, ground - lift * box.height * 0.75, size, color);
    }
    ctx.globalAlpha = 1;
    if (t < 1) requestAnimationFrame(frame);
    else done();
  }
  if (still) frame(0); else requestAnimationFrame(frame);
  return { finished, skip() { start = -Infinity; } };
}
