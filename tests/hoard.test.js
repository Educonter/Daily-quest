import test from 'node:test';
import assert from 'node:assert/strict';
import * as r from '../js/rules.js';
import * as h from '../js/hoard.js';
import { existsSync } from 'node:fs';
import { dragonPicture, gearPicture, petPicture } from '../js/cards.js';

const painted = (path) => existsSync(new URL(`../${path}`, import.meta.url));

const DAY = '2026-12-30';
let clock = 0;
const q = (id, ability) => ({ id, title: id, ability, difficulty: 'easy', repeat: 'daily', days: [] });
const empty = () => ({ v: 1, hero: { name: 'Bram', cls: 'fighter', boosts: {} }, quests: [], log: [] });
// A finished quest with a known total, to keep the sums readable.
const add = (g, over) => ({ ...g, log: [...g.log, { id: `e${++clock}`, quest: `e${clock}`, title: 't', ability: 'int', day: DAY, at: clock, rolls: [10], die: 10, total: 10, outcome: 'success', xp: 1, ...over }] });
const times = (g, n, over) => { for (let i = 0; i < n; i++) g = add(g, over); return g; };

test('every item is painted and won exactly once', () => {
  const won = [...h._dragons.map((d) => d.item), 'crown', 'spatula', 'mug', 'laundry'];
  assert.deepEqual([...won].sort(), Object.keys(h.ITEMS).sort());
  for (const [id, i] of Object.entries(h.ITEMS)) assert.ok(h.SLOTS[i.slot] && r.ABILITIES[i.ability] && painted(gearPicture(id)));
  h._dragons.forEach((d, i) => assert.ok(r.ABILITIES[d.weak] && painted(dragonPicture(i + 1))));
  for (const stage of ['egg', 'hatchling', 'drake', 'dragon']) assert.ok(painted(petPicture(stage)));
});
test('rolls are damage, doubled by a critical and by a weakness', () => {
  let g = add(empty(), {});
  assert.deepEqual([h.hoard(g).dragon.name, h.hoard(g).dragon.left, h.hoard(g).dragon.max], ['Dust Dragon', 30, 40]);
  g = add(g, { ability: 'dex' });
  assert.equal(h.hitFor(g, g.log[1]).damage, 20);
  g = add(g, { ability: 'dex', outcome: 'crit' });
  assert.equal(h.hitFor(g, g.log[2]).damage, 40);
  g = add(g, { total: -1 });
  assert.equal(h.hitFor(g, g.log[3]).damage, 1);
});
test('a beaten dragon leaves gear and an egg, and spare damage carries over', () => {
  const g = times(empty(), 4, { total: 12 });
  const s = h.hoard(g);
  assert.deepEqual([s.slain.length, s.items, s.pet.stage, s.dragon.name, s.dragon.left], [1, ['duster'], 'egg', 'Dish Drake', 72]);
  assert.deepEqual(h.hitFor(g, g.log[3]).slain, ['Dust Dragon']);
  assert.equal(h.hitFor(g, g.log[3]).pet, 'egg');
});
test('the pet grows with quests, helps, and keeps the colour it hatched in', () => {
  let g = times(empty(), 4, {});
  g = times(g, 4, { ability: 'wis' });
  assert.equal(h.hoard(g).pet.ability, null);
  g = times(g, 1, { ability: 'wis' });
  assert.deepEqual([h.hoard(g).pet.stage, h.hoard(g).pet.ability, h.hitFor(g, g.log.at(-1)).pet], ['hatchling', 'wis', 'hatchling']);
  g = times(g, 20, {});
  assert.equal(h.hitFor(g, g.log[13]).help, 2);
  assert.deepEqual([h.hoard(g).pet.stage, h.hoard(g).pet.ability], ['drake', 'wis']);
  g = times(g, 55, {});
  assert.deepEqual([h.hoard(g).pet.stage, h.hoard(g).pet.next], ['dragon', null]);
});
test('natural 20s find golden gear, a widened critical does not', () => {
  let g = add(empty(), { die: 19, outcome: 'crit' });
  assert.deepEqual(h.hoard(g).items, []);
  g = add(g, { die: 20 });
  assert.deepEqual([h.hoard(g).items, h.hoard(g).nextFind], [['crown'], 3]);
});
test('gear is worn one per slot, adds to rolls, and must be owned', () => {
  let g = add(empty(), { die: 20 });
  assert.equal(h.wear(g, 'mop'), g);
  assert.equal(h.wear(g, 'toString'), g);
  const plain = r.sheet(g).bonus.cha;
  g = h.wear(g, 'crown');
  assert.equal(r.sheet(g).bonus.cha, plain + 2);
  assert.deepEqual(h.wearing({ ...g, log: [] }), {});
  assert.deepEqual(h.wearing({ ...g, hero: { ...g.hero, worn: { hand: 'crown', head: 5 } } }), {});
  assert.deepEqual(h.wearing(h.wear(g, 'crown')), {});
  assert.deepEqual(h.wearing(r.parseBackup(JSON.stringify(g))), { head: 'crown' });
});
test('taking a card back takes its damage and prize, playing it again returns them', () => {
  const card = q('gym', 'str');
  const g = r.complete(times(empty(), 3, {}), card, DAY, () => 14 / 20, ++clock).state;
  assert.equal(h.hoard(g).slain.length, 1);
  const back = r.reopen(g, card, DAY);
  assert.deepEqual([h.hoard(back).slain.length, h.hoard(back).pet], [0, null]);
  assert.equal(h.hitFor(back, back.log.at(-1)), null);
  assert.deepEqual(h.hoard(r.complete(back, card, DAY, () => 0, ++clock).state), h.hoard(g));
});
test('after the twelfth dragon the elders come', () => {
  const s = h.hoard(times(empty(), 40, { total: 100 }));
  assert.ok(s.slain.length >= 12);
  assert.match(s.dragon.name, /^Elder /);
  assert.equal(s.items.length, 12);
});
test('elders improve the gear their younger selves dropped, twice at most', () => {
  let g = h.wear(times(empty(), 40, { total: 92 }), 'duster');
  assert.deepEqual([h.hoard(g).polish, h.bonusOf(g, 'duster'), h.gearBonus(g)], [{ duster: 1, saucepan: 1 }, 2, { dex: 2 }]);
  assert.deepEqual(g.log.flatMap((e) => h.hitFor(g, e).polished), ['duster', 'saucepan']);
  g = times(g, 200, { total: 100 });
  assert.equal(Object.keys(h.hoard(g).polish).length, 12);
  assert.ok(Object.values(h.hoard(g).polish).every((n) => n === 2));
});
