// The fanned hand. Swipe sideways to browse, flick up to play, tap to bring a card forward or open it.

const STIFF = 260, DAMP = 28;
const FLICK = 0.55; // px per ms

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

  function measure() { step = (slots[0]?.offsetWidth || 240) * 0.5; }
  function paint() {
    const front = Math.round(pos.x);
    slots.forEach((slot, i) => {
      const d = i - pos.x;
      const near = Math.min(1, Math.abs(d));
      const side = Math.sign(d) * near * step * 0.32; // open a gap around the front card
      const raised = i === current ? lift.x : 0;
      slot.style.transform = `translate(${d * step + side}px, ${Math.abs(d) ** 1.6 * step * 0.13 - raised}px) rotate(${d * 7 * (1 - Math.min(1, raised / 120))}deg) scale(${1 - near * 0.12})`;
      slot.style.zIndex = 50 - Math.abs(i - front);
      slot.style.visibility = Math.abs(d) > 4 ? 'hidden' : '';
    });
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
    if (!drag) for (let i = 0; i < 2; i++) moving = [spring(pos, dt / 2), spring(lift, dt / 2)].some(Boolean);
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
      el.setPointerCapture(drag.id); // only once it is a drag, so that taps still reach the card
    }
    const dt = Math.max(1, e.timeStamp - drag.t);
    drag.vx = drag.vx * 0.4 + ((e.clientX - drag.px) / dt) * 0.6;
    drag.vy = drag.vy * 0.4 + ((e.clientY - drag.py) / dt) * 0.6;
    Object.assign(drag, { px: e.clientX, py: e.clientY, t: e.timeStamp });
    if (drag.axis === 'x') {
      const raw = drag.from - dx / step;
      pos.x = raw < 0 ? raw * 0.35 : raw > last ? last + (raw - last) * 0.35 : raw; // rubber band at the ends
    } else {
      lift.x = dy < 0 ? -dy : -dy * 0.2;
      el.classList.toggle('ready', lift.x > 90);
    }
    paint();
  });
  function release(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    el.classList.remove('ready');
    if (d.axis === 'x') {
      pos.v = -d.vx * 1000 / step;
      choose(Math.round(pos.x - (d.vx * 130) / step));
    } else if (d.axis === 'y') {
      const played = e.type === 'pointerup' && (lift.x > 90 || (d.vy < -FLICK && lift.x > 24));
      if (played) onPlay(current, slots[current]);
      else { lift.v = 0; run(); }
    }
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
    if (e.key === 'ArrowUp') { e.preventDefault(); onPlay(current, slots[current]); }
    if (!by) return;
    e.preventDefault();
    choose(current + by);
    slots[current].focus({ preventScroll: true });
  });

  measure();
  new ResizeObserver(() => { measure(); paint(); }).observe(el);
  if (deal && !calm) { lift.x = -260; pos.x = Math.max(0, pos.to - 0.6); run(); }
  paint();
  return { slot: () => slots[current] };
}
