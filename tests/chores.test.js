import test from 'node:test';
import assert from 'node:assert/strict';
import { ABILITIES, ABILITY_KEYS, DIFFICULTIES } from '../js/rules.js';
import { CHORES, hasChore } from '../js/chores.js';

test('every chore is a valid quest, named once, and all six abilities get plenty', () => {
  const all = CHORES.flatMap((r) => r.chores);
  assert.equal(new Set(all.map((c) => c.title.toLowerCase())).size, all.length);
  for (const c of all) {
    assert.ok(ABILITIES[c.ability] && DIFFICULTIES[c.difficulty] && c.title.length <= 30, c.title);
    assert.equal(c.repeat === 'days', c.days.length > 0);
    assert.ok(c.days.every((d) => d >= 0 && d <= 6));
  }
  for (const k of ABILITY_KEYS) assert.ok(all.filter((c) => c.ability === k).length >= 5, k);
});
test('a chore the player already has is recognised', () => {
  assert.equal(hasChore({ quests: [{ title: ' wash the Dishes' }] }, { title: 'Wash the dishes' }), true);
  assert.equal(hasChore({ quests: [] }, { title: 'Wash the dishes' }), false);
});
