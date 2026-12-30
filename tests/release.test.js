import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stamped } from '../tools/release.mjs';
import { gameDay, parseBackup } from '../js/rules.js';

test('sw.js lists every file as it is now (if not, run npm run release)', () => {
  assert.equal(readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), stamped());
});
test('the day starts at 4 am, also across a month', () => {
  assert.equal(gameDay(new Date(2027, 0, 1, 3, 59)), '2026-12-31');
  assert.equal(gameDay(new Date(2027, 0, 1, 4, 0)), '2027-01-01');
  assert.equal(gameDay(new Date(2026, 11, 30, 23, 30)), '2026-12-30');
});
test('a backup with a class or ability that only looks known is refused', () => {
  const game = (cls, ability) => JSON.stringify({ v: 1, hero: { name: 'Bram', cls }, quests: [{ id: 'a', title: 'x', ability, difficulty: 'easy', repeat: 'daily', days: [] }], log: [] });
  assert.ok(parseBackup(game('bard', 'cha')));
  assert.equal(parseBackup(game('constructor', 'cha')), null);
  assert.equal(parseBackup(game('bard', 'toString')), null);
});
