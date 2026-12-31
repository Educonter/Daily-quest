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
    ctx.fillStyle = '#14100c';
    ctx.font = `700 ${size * 0.44}px 'Alegreya SC', Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(f.value, 0, size * 0.03);
    if (f.value === 6 || f.value === 9) ctx.fillRect(-size * 0.09, size * 0.2, size * 0.18, size * 0.03);
    ctx.restore();
  }
}

// One throw, in ms. Every hop falls under the same gravity, so a lower hop is also a shorter one.
// Speed is constant in the air and is lost at each contact with the card, for travel and spin alike.
const HITS = [480, 910, 1090];
const HOPS = [0.2, 0.035];
const THROWN = 0.6; // extra height at the start: the die comes in already moving
const LEFT = [1, 0.323, 0.051, 0]; // share of the travel and spin still to go at the start and at each hit
const LATE = 60; // a second die lands just after the first
const DURATION = HITS[2] + LATE;

function throwAt(ms) {
  const t = Math.max(0, ms);
  const leg = HITS.findIndex((hit) => t < hit);
  if (leg < 0) return { lift: 0, left: 0 };
  const from = leg ? HITS[leg - 1] : 0;
  const u = (t - from) / (HITS[leg] - from);
  const lift = leg ? HOPS[leg - 1] * 4 * u * (1 - u) : 1 - u * u + THROWN * (1 - u);
  const left = leg === 2 ? LEFT[2] * (1 - u) ** 2 : LEFT[leg] + (LEFT[leg + 1] - LEFT[leg]) * u;
  return { lift, left };
}

/** Roll the dice. Resolves when they settle; `onImpact(force, side)` fires at each hit that the card should feel. `skip()` lands them at once. */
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
    const way = i ? -1 : 1; // travels right, or left for the second die
    return {
      target: [f.right, f.up, f.n],
      // The angle runs down to 0, so this axis is the reverse of the roll: over the top, the way the die travels.
      axis: unit([-0.6 - Math.random() * 0.4, -way * (0.8 + Math.random() * 0.3), way * 0.3]),
      turns: 10 + Math.random() * 2,
      late: i * LATE,
      x: box.width / 2 + (rolls.length > 1 ? (i ? 1 : -1) * box.width * 0.24 : 0),
      from: -way * box.width * (rolls.length > 1 ? 0.1 : 0.35), // two dice start closer in, clear of the canvas edge
      dim: i !== kept,
    };
  });
  const ground = box.height * 0.56;
  const total = rolls.length > 1 ? DURATION : HITS[2];
  let done;
  let hits = still ? 2 : 0;
  let start = still ? -Infinity : null;
  const finished = new Promise((resolve) => { done = resolve; });
  function frame(now) {
    start ??= now;
    const ms = Math.min(total, now - start);
    while (hits < 2 && ms >= HITS[hits]) {
      if (ms < total || !hits) onImpact?.(hits ? 0.3 : 1, Math.sign(dice[0].from));
      hits++;
    }
    ctx.clearRect(0, 0, box.width, box.height);
    for (const d of dice) {
      const { lift, left } = throwAt(ms === total ? Infinity : ms - d.late);
      const x = d.x + d.from * left;
      const high = Math.min(1, lift); // the shadow gathers under the die as it comes down
      ctx.globalAlpha = 0.5 - 0.44 * Math.sqrt(high);
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.ellipse(x, ground + size * 1.02, size * (0.68 + 0.4 * high), size * (0.12 + 0.08 * high), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = ms === total && d.dim ? 0.4 : 1;
      drawDie(ctx, mul(spinMatrix(d.axis, d.turns * left), d.target), x, ground - lift * box.height * 0.75, size, color);
    }
    ctx.globalAlpha = 1;
    if (ms < total) requestAnimationFrame(frame);
    else done();
  }
  if (still) frame(0); else requestAnimationFrame(frame);
  const top = dice[kept];
  return { finished, skip() { start = -Infinity; }, rest: { x: box.x + top.x, y: box.y + ground, r: size } };
}
