import test from 'node:test';
import assert from 'node:assert/strict';
import * as r from '../js/rules.js';

const q = (over) => ({ id: 'a', title: 'Gym', ability: 'str', difficulty: 'medium', repeat: 'daily', days: [], ...over });
const game = (over) => ({ v: 1, hero: { name: 'Bram', cls: 'fighter', boosts: {} }, quests: [q()], log: [], ...over });
const withXp = (xp) => game({ log: [{ id: 'x', quest: 'x', title: 'x', ability: 'int', day: '2020-01-01', at: 0, rolls: [1], die: 1, xp }] });
const die = (...n) => () => (n.shift() - 1) / 20;
const DAY = '2026-12-30'; // a Wednesday

test('levels start at the right XP and stop at 20', () => {
  assert.deepEqual([0, 99, 100, 299, 300, 18999, 19000, 999999].map(r.levelFor), [1, 1, 2, 2, 3, 19, 20, 20]);
  assert.equal(r.sheet(withXp(999999)).next, null);
});
test('modifiers and proficiency follow the tabletop tables', () => {
  assert.deepEqual([8, 9, 10, 11, 15, 20].map(r.modifier), [-1, -1, 0, 0, 2, 5]);
  assert.deepEqual([1, 4, 5, 9, 13, 17, 20].map(r.proficiency), [2, 2, 3, 4, 5, 6, 6]);
});
test('every class covers a different main ability', () => {
  const mains = Object.values(r.CLASSES).map((c) => c.skills[0]);
  assert.equal(new Set(mains).size, 6);
  for (const c of Object.values(r.CLASSES)) assert.deepEqual(Object.values(c.scores).sort((a, b) => b - a), [15, 14, 13, 12, 10, 8]);
});
test('a roll never costs XP', () => {
  assert.deepEqual([r.judge([1], 0, 'medium', 20).xp, r.judge([13], 0, 'medium', 20).xp, r.judge([20], -5, 'medium', 20).xp], [35, 53, 70]);
});
test('complete, reopen and complete again keeps the roll and counts XP once', () => {
  const g = game();
  const a = r.complete(g, g.quests[0], DAY, die(20));
  assert.equal(r.totalXp(a.state), 70);
  assert.equal(r.complete(a.state, g.quests[0], DAY, die(1)).state, a.state);
  const undone = r.reopen(a.state, g.quests[0], DAY);
  assert.equal(r.totalXp(undone), 0);
  const b = r.complete(undone, g.quests[0], DAY, die(2));
  assert.equal(b.entry.die, 20);
  assert.equal(b.rerolled, false);
  assert.equal(b.state.log.length, 1);
});
test('advantage arrives at level 3 for the main ability only', () => {
  const g = withXp(300);
  assert.deepEqual(r.complete(g, q(), DAY, die(4, 17)).entry.rolls, [4, 17]);
  assert.equal(r.complete(g, q({ ability: 'con' }), DAY, die(4, 17)).entry.rolls.length, 1);
  assert.equal(r.complete(withXp(299), q(), DAY, die(4, 17)).entry.rolls.length, 1);
});
test('critical range widens at 7 and 15', () => {
  assert.deepEqual([6, 7, 14, 15].map((l) => r.sheet(withXp(r.xpForLevel(l))).critAt), [20, 19, 19, 18]);
});
test('one ability point per level, never past 20, never negative', () => {
  let g = withXp(300);
  g = r.boost(r.boost(r.boost(g, 'str'), 'str'), 'str');
  assert.equal(r.sheet(g).scores.str, 17);
  assert.equal(r.sheet(g).points, 0);
  assert.equal(r.sheet({ ...g, log: [] }).points, 0);
  let top = withXp(999999);
  for (let i = 0; i < 9; i++) top = r.boost(top, 'str');
  assert.equal(r.sheet(top).scores.str, 20);
  assert.equal(r.sheet(top).points, 14);
});
test('due days', () => {
  const g = game();
  assert.equal(r.isDue(g, q({ repeat: 'days', days: [3] }), DAY), true);
  assert.equal(r.isDue(g, q({ repeat: 'days', days: [4] }), DAY), false);
  const once = q({ repeat: 'once' });
  const done = r.complete(g, once, DAY, die(5)).state;
  assert.equal(r.isDue(done, once, DAY), true);
  assert.equal(r.isDue(done, once, r.addDays(DAY, 1)), false);
  assert.equal(r.doneEntry(done, once, r.addDays(DAY, 1)), null);
});
test('a repeating quest turned into a one-off can still be played', () => {
  const g = r.complete(game(), q(), '2026-12-29', die(5)).state;
  const once = q({ repeat: 'once', title: 'Gym, last time' });
  const e = r.editQuest(g, once, DAY, 'b');
  assert.equal(e.id, 'b');
  assert.equal(r.isDue(e.state, e.state.quests[0], DAY), true);
  assert.equal(r.totalXp(e.state), r.totalXp(g));
  const played = r.complete(g, q(), DAY, die(5)).state; // played today: it stays on the table under its own id
  assert.equal(r.editQuest(played, once, DAY, 'b').id, 'a');
  assert.equal(r.editQuest(g, q({ title: 'Swim' }), DAY, 'b').state.quests[0].title, 'Swim');
});
test('ability guesses match whole words from their start', () => {
  const guess = { 'Breathing exercises': 'wis', 'Eat breakfast': 'con', 'Great update': null, 'Buy bread': null, 'Work out': 'str', 'Push-ups': 'str', 'Lift weights': 'str', 'Read 10 pages': 'int', 'Call mum': 'cha', 'Practise guitar': 'dex' };
  for (const [title, ability] of Object.entries(guess)) assert.equal(r.guessAbility(title), ability, title);
});
test('streaks survive an unfinished today and break on a gap', () => {
  let g = game();
  for (const d of ['2026-12-26', '2026-12-28', '2026-12-29']) g = r.complete(g, q(), d, die(5)).state;
  assert.equal(r.streak(g, DAY), 2);
  assert.equal(r.streak(r.complete(g, q(), DAY, die(5)).state, DAY), 3);
  assert.equal(r.streak(g, '2026-12-31'), 0);
  assert.equal(r.addDays('2026-12-31', 1), '2027-01-01');
});
test('backups round-trip and junk is refused', () => {
  const g = r.complete(game(), q(), DAY, die(9)).state;
  g.hero.look = { skin: 1, hair: 3, style: 'long' };
  assert.deepEqual(r.parseBackup(JSON.stringify(g)), g);
  for (const bad of ['', '{}', 'null', '{"v":1}', JSON.stringify({ ...g, quests: [{ id: '"><img>' }] })]) assert.equal(r.parseBackup(bad), null);
});
