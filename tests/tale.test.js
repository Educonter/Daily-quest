import test from 'node:test';
import assert from 'node:assert/strict';
import * as r from '../js/rules.js';
import * as t from '../js/tale.js';

const q = (id, ability = 'str') => ({ id, title: id, ability, difficulty: 'medium', repeat: 'daily', days: [] });
const empty = () => ({ v: 1, hero: { name: 'Bram', cls: 'fighter', boosts: {} }, quests: [], log: [] });
const die = (...n) => () => (n.shift() - 1) / 20;
let clock = 0;
const play = (g, id, ability, day, rolls = [10], inspire = false) => r.complete(g, q(id, ability), day, die(...rolls), ++clock, inspire).state;
const D = (n) => r.addDays('2026-12-01', n);
const { CHAPTERS, AGAIN, TURNS, SIGNATURES } = t._content;

test('every scene is complete, and every line is short enough for a phone', () => {
  for (const c of CHAPTERS) {
    assert.equal(c.scenes.length, t.PAGES_PER_CHAPTER);
    for (const k of r.ABILITY_KEYS) assert.ok(c.endings[k]);
    for (const s of c.scenes) for (const k of [...r.ABILITY_KEYS, 'open', 'good', 'rough']) assert.ok(s[k] && s[k].length <= 125, `${s.title} ${k}`);
  }
  const acts = [...CHAPTERS.flatMap((c) => c.scenes.flatMap((s) => r.ABILITY_KEYS.map((k) => s[k]))), ...Object.values(AGAIN).flat()];
  for (const a of [...acts, ...Object.values(TURNS).flat(), ...Object.values(SIGNATURES).flat()]) assert.ok(a.length <= 90, a);
  assert.equal(new Set(acts).size, acts.length);
});
test('a page opens before its first line and gains one line per quest', () => {
  let g = empty();
  assert.equal(t.pageFor(g, D(0)).number, 1);
  assert.equal(t.pageFor(g, D(0)).close, null);
  assert.deepEqual(t.pages(g), []);
  g = play(g, 'a', 'str', D(0), [1]);
  g = play(g, 'b', 'str', D(0), [20]);
  g = play(g, 'c', 'wis', D(0), [2]);
  const page = t.pageFor(g, D(0));
  assert.deepEqual(page.lines.map((l) => l.turn), ['fumble', 'crit', 'done']);
  assert.equal(page.lines[0].act, CHAPTERS[0].scenes[0].str);
  assert.ok(AGAIN.str.includes(page.lines[1].act));
  assert.equal(page.close, CHAPTERS[0].scenes[0].rough);
  assert.deepEqual(t.lineFor(g, g.log[1]), page.lines[1]);
});
test('a busy day does not repeat itself until the lines run out', () => {
  let g = empty();
  for (let i = 0; i < 5; i++) g = play(g, `q${i}`, 'con', D(0), [2]);
  const { lines } = t.pageFor(g, D(0));
  assert.equal(new Set(lines.map((l) => l.act)).size, 5);
  assert.equal(new Set(lines.map((l) => l.result)).size, 5);
  for (let i = 5; i < 12; i++) g = play(g, `q${i}`, 'con', D(0), [2]);
  assert.ok(t.pageFor(g, D(0)).lines.every((l) => l.act && l.result));
});
test('taking a card back takes its line back, and playing it again returns it', () => {
  const g = play(empty(), 'a', 'int', D(0), [20]);
  const back = r.reopen(g, q('a', 'int'), D(0));
  assert.equal(t.lineFor(back, back.log[0]), null);
  assert.equal(t.pages(back).length, 0);
  assert.deepEqual(t.pages(play(back, 'a', 'int', D(0), [3])), t.pages(g));
});
test('missed days cost no pages, they become rest', () => {
  let g = play(empty(), 'a', 'str', D(0));
  assert.equal(t.pageFor(g, D(1)).rest, null);
  assert.match(t.pageFor(g, D(2)).rest, /rested a day/);
  g = play(g, 'a', 'str', D(10));
  assert.equal(t.pageFor(g, D(10)).number, 2);
  assert.match(t.pageFor(g, D(10)).rest, /rested 9 days/);
});
test('five pages finish a chapter and name the hero after what they did most', () => {
  let g = empty();
  for (let i = 0; i < 5; i++) { g = play(g, 'a', 'wis', D(i)); if (i < 2) g = play(g, 'b', 'str', D(i)); }
  assert.equal(t.epithet(g), 'the Listening');
  assert.equal(t.epithet(g, D(4)), null); // the last page can still change today
  assert.equal(t.epithet(g, D(5)), 'the Listening');
  for (let i = 5; i < 10; i++) g = play(g, 'a', 'wis', D(i));
  assert.equal(t.epithet(g), 'the Patient');
  assert.equal(t.pageFor(g, D(10)).chapter.number, 3);
});
test('after the last chapter the road starts again', () => {
  let g = empty();
  for (let i = 0; i < CHAPTERS.length * 5 + 6; i++) g = play(g, 'a', 'cha', D(i));
  assert.equal(t.pages(g)[CHAPTERS.length * 5].title, t.pages(g)[0].title);
  assert.equal(t.pages(g)[CHAPTERS.length * 5].chapter.number, CHAPTERS.length + 1);
  assert.equal(t.finishedChapters(g).length, CHAPTERS.length + 1);
});
test('a natural 1 earns Inspiration, and it buys one second die', () => {
  let g = play(empty(), 'a', 'int', D(0), [1]);
  assert.equal(r.inspiration(g), true);
  assert.equal(r.canInspire(g, q('b', 'int'), D(0)), true);
  assert.equal(r.canInspire(g, q('a', 'int'), D(0)), false);
  g = play(g, 'b', 'int', D(0), [3, 15], true);
  assert.deepEqual([g.log[1].rolls, g.log[1].die, r.inspiration(g)], [[3, 15], 15, false]);
  g = play(g, 'c', 'int', D(0), [3, 15], true);
  assert.deepEqual(g.log[2].rolls, [3]);
  assert.equal('inspired' in g.log[2], false);
});
test('taking cards back neither earns nor refunds Inspiration, also after a reload', () => {
  const reload = (g) => ({ ...g, log: [...g.log].sort((a, b) => a.at - b.at) });
  let g = play(empty(), 'a', 'int', D(0), [1]);
  g = play(g, 'b', 'int', D(0), [3, 15], true);
  for (const [id, n] of [['a', 1], ['b', 2], ['a', 3]]) {
    g = reload(r.reopen(g, q(id, 'int'), D(0)));
    assert.equal(r.inspiration(g), false, `back ${n}`);
    g = reload(play(g, id, 'int', D(0), [1]));
    assert.equal(r.inspiration(g), false, `again ${n}`);
  }
  assert.equal(r.inspiration(play(g, 'c', 'int', D(0), [1])), true);
});
test('Inspiration waits when the class already rolls two dice', () => {
  let g = { ...empty(), log: [{ id: 'x', quest: 'x', title: 'x', ability: 'int', day: '2020-01-01', at: 0, rolls: [1], die: 1, xp: 300 }] };
  assert.equal(r.canInspire(g, q('a', 'str'), D(0)), false);
  g = play(g, 'a', 'str', D(0), [4, 9], true);
  assert.equal(r.inspiration(g), true);
});
test('a critical shows what the class can do, and older pages keep their words', () => {
  assert.deepEqual(Object.keys(SIGNATURES).sort(), Object.keys(r.CLASSES).sort());
  const crits = (day) => { let g = empty(); for (const id of ['a', 'b', 'c', 'd']) g = play(g, id, 'int', day, [20]); return t.pageFor(g, day).lines.map((l) => l.result); };
  const now = crits('2027-01-01');
  assert.ok(now.slice(0, 3).every((x) => SIGNATURES.fighter.includes(x)) && TURNS.crit.includes(now[3]));
  assert.equal(new Set(now).size, 4);
  assert.ok(crits('2026-12-31').every((x) => TURNS.crit.includes(x)));
});
