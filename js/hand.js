// The fanned hand. Swipe sideways to browse, flick up to play, tap to bring a card forward or open it.

const STIFF = 260, DAMP = 28;
const FLICK = 0.55; // px per ms
const DEAL = 0.36, DEAL_GAP = 0.05; // seconds: one card's trip from the deck, and the wait before the next
const CLOSE = 0.45; // how far the fan opens, in cards, before it closes over a played card

export function mountHand(el, { index = 0, calm = false, deal = false, onIndex, onPlay, onOpen }) {
  const slots = [...el.querySelectorAll('.slot')];
  const last = slots.length - 1;
  const pos = { x: Math.min(index, last), v: 0, to: Math.min(index, last) };
  const lift = { x: 0, v: 0, to: 0 };
  let current = pos.to;
  let drag = null;
  let frame = 0;
  let before = 0;
  let step = 100;
  let dealing = deal && !calm ? 0 : Infinity; // seconds since the deal began

  function measure() { step = (slots[0]?.offsetWidth || 240) * 0.5; }
  function paint() {
    const front = Math.round(pos.x);
    slots.forEach((slot, i) => {
      const d = i - pos.x;
      const near = Math.min(1, Math.abs(d));
      const side = Math.sign(d) * near * step * 0.32; // open a gap around the front card
      const raised = i === current ? lift.x : 0;
      const out = dealing === Infinity ? 1 : dealtOut(i); // 0 in the deck below the screen, 1 in the hand
      slot.style.transform = `translate(${(d * step + side) * out}px, ${Math.abs(d) ** 1.6 * step * 0.13 - raised + (1 - out) * step * 3.6}px) rotate(${d * 7 * (1 - Math.min(1, raised / 120)) - (1 - out) * 14}deg) scale(${1 - near * 0.12})`;
      const z = String(50 - Math.abs(i - front)), seen = Math.abs(d) > 4 ? 'hidden' : '';
      if (slot.style.zIndex !== z) slot.style.zIndex = z;
      if (slot.style.visibility !== seen) slot.style.visibility = seen;
    });
  }
  const dealOrder = (i) => Math.max(0, Math.min(4, i - Math.max(0, pos.to - 2)));
  function dealtOut(i) {
    const u = Math.max(0, Math.min(1, (dealing - dealOrder(i) * DEAL_GAP) / DEAL)) - 1;
    return 1 + 1.9 * u ** 3 + 0.9 * u ** 2; // slides in, runs a little past its place and settles
  }
  function choose(i, tell = true) {
    const next = Math.max(0, Math.min(last, i));
    pos.to = next;
    if (next !== current) {
      current = next;
      if (tell) onIndex(next);
    }
    run();
  }
  function spring(s, dt) {
    s.v += ((s.to - s.x) * STIFF - s.v * DAMP) * dt;
    s.x += s.v * dt;
    if (Math.abs(s.to - s.x) < 0.001 && Math.abs(s.v) < 0.01) { s.x = s.to; s.v = 0; return false; }
    return true;
  }
  function tick(now) {
    const dt = Math.min(0.032, (now - before) / 1000 || 0.016);
    before = now;
    frame = 0;
    let moving = false;
    // The finger holds one axis; the other keeps settling under it.
    for (let i = 0; i < 2; i++) moving = [(!drag || drag.axis === 'y') && spring(pos, dt / 2), (!drag || drag.axis === 'x') && spring(lift, dt / 2)].some(Boolean);
    if (dealing !== Infinity) {
      dealing += dt;
      if (dealing > DEAL + 4 * DEAL_GAP) dealing = Infinity;
      moving = true;
    }
    paint();
    if (moving && el.isConnected) frame = requestAnimationFrame(tick);
  }
  function run() {
    if (calm) { pos.x = pos.to; lift.x = lift.to; paint(); return; }
    if (!frame) { before = performance.now(); frame = requestAnimationFrame(tick); }
  }

  el.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, from: pos.x, axis: null, vx: 0, vy: 0, px: e.clientX, py: e.clientY, t: e.timeStamp };
  });
  el.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.axis) {
      if (Math.hypot(dx, dy) < 8) return;
      drag.axis = Math.abs(dy) > Math.abs(dx) ? 'y' : 'x';
      // Start from here, so the card does not jump by the distance it took to tell.
      Object.assign(drag, { x: e.clientX, y: e.clientY, from: pos.x, lift: lift.x });
      run();
      el.setPointerCapture(drag.id); // only once it is a drag, so that taps still reach the card
    }
    const dt = Math.max(1, e.timeStamp - drag.t);
    drag.vx = drag.vx * 0.4 + ((e.clientX - drag.px) / dt) * 0.6;
    drag.vy = drag.vy * 0.4 + ((e.clientY - drag.py) / dt) * 0.6;
    Object.assign(drag, { px: e.clientX, py: e.clientY, t: e.timeStamp });
    if (drag.axis === 'x') {
      const raw = drag.from - (e.clientX - drag.x) / step;
      pos.x = raw < 0 ? raw * 0.35 : raw > last ? last + (raw - last) * 0.35 : raw; // rubber band at the ends
    } else {
      const up = drag.lift + drag.y - e.clientY;
      lift.x = up > 0 ? up : up * 0.2;
      el.classList.toggle('ready', lift.x > 90);
    }
    paint();
  });
  function release(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    el.classList.remove('ready');
    if (e.timeStamp - d.t > 80) d.vx = d.vy = 0; // the finger had stopped, so nothing is thrown
    if (d.axis === 'x') {
      pos.v = -d.vx * 1000 / step;
      choose(Math.round(pos.x - (d.vx * 130) / step));
    } else if (d.axis === 'y') {
      const played = e.type === 'pointerup' && ((lift.x > 90 && d.vy < FLICK) || (d.vy < -FLICK && lift.x > 20)); // pulling back down keeps the card
      if (played) {
        slots[current].flick = { x: d.vx * 1000, y: d.vy * 1000 };
        onPlay(current, slots[current]);
      } else { lift.v = -d.vy * 1000; run(); }
    } else run(); // a touch that caught the fan mid-turn lets it go again
  }
  el.addEventListener('pointerup', release);
  el.addEventListener('pointercancel', release);
  el.addEventListener('click', (e) => {
    const i = slots.indexOf(e.target.closest('.slot'));
    if (i < 0) return;
    if (i === current) onOpen(i); else choose(i);
  });
  el.addEventListener('keydown', (e) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (e.key === 'ArrowUp') { e.preventDefault(); if (e.repeat) return; onPlay(current, slots[current]); }
    if (!by) return;
    e.preventDefault();
    choose(current + by);
    slots[current].focus({ preventScroll: true });
  });

  measure();
  new ResizeObserver(() => { measure(); paint(); }).observe(el);
  if (dealing === 0) run();
  paint();
  return {
    slot: () => slots[current],
    /** The hand closes over the gap a played card left. `side` is where the next card comes from: 1 right, -1 left. */
    close(side) { if (!calm) { pos.x = pos.to - side * CLOSE; run(); paint(); } },
  };
}
