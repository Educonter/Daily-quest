import test from 'node:test';
import assert from 'node:assert/strict';
import { addDays } from '../js/rules.js';
import { hitFor, setsOffTrick } from '../js/hoard.js';
import { _tricks, trickFor } from '../js/tricks.js';

const dayOf = (id) => Array.from({ length: 7 }, (_, i) => addDays('2027-01-04', i)).find((d) => trickFor(d).id === id);
// Hits are [ability, die]. The first dragon is weak to dex, so other abilities keep the sums plain.
const play = (id, hits, day = dayOf(id)) => {
  const log = hits.map(([ability, die], i) => ({ id: `e${i}`, quest: `e${i}`, ability, die, total: die, outcome: 'done', day, at: i, rolls: [die], xp: 1 }));
  const state = { hero: {}, log };
  return { state, day, extra: log.map((e) => hitFor(state, e).trick) };
};

test('each trick comes up once in any week, and none before it existed', () => {
  for (const start of ['2026-12-31', '2027-02-26']) assert.equal(new Set(_tricks.map((_, i) => trickFor(addDays(start, i)).id)).size, 7);
  assert.equal(trickFor('2026-12-30'), null);
  assert.deepEqual(play('pair', [['str', 4], ['str', 4]], '2026-12-30').extra, [0, 0]);
});
test('what each trick adds', () => {
  const same = [['str', 4], ['str', 4], ['int', 4], ['int', 16]];
  assert.deepEqual(play('third', same).extra, [0, 0, 4, 0]);
  assert.deepEqual(play('variety', same).extra, [0, 0, 6, 0]);
  assert.deepEqual(play('pair', same).extra, [0, 4, 0, 16]);
  assert.deepEqual(play('clumsy', same).extra, [15, 15, 15, 0]);
  assert.deepEqual(play('opening', [['str', 4], ['dex', 4], ['int', 4], ['int', 4]]).extra, [0, 0, 4, 0]);
  assert.deepEqual(play('momentum', same).extra, [0, 3, 6, 9]);
  assert.deepEqual(play('high', same).extra, [0, 0, 0, 10]);
});
test('a card shows when it would set the trick off', () => {
  const { state, day } = play('variety', [['str', 4]]);
  assert.deepEqual([setsOffTrick(state, 'str', day), setsOffTrick(state, 'int', day)], [false, true]);
  assert.equal(setsOffTrick(state, 'int', addDays(day, 7)), false); // yesterday's hits do not count
  assert.equal(setsOffTrick(state, 'int', dayOf('clumsy')), false);
});
test('no trick ever takes damage away', () => {
  for (const { id } of _tricks) assert.ok(play(id, [['dex', 1], ['dex', 20], ['str', 1], ['wis', 10]]).extra.every((n) => n >= 0));
});
