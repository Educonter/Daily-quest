import test from 'node:test';
import assert from 'node:assert/strict';
import * as r from '../js/rules.js';
import * as h from '../js/hoard.js';
import { elderName } from '../js/monsters.js';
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

// Waiting for their pictures. Empty this list when they are painted.
const UNPAINTED = ['bagofholding', 'elvencloak', 'wingedboots', 'flametongue', 'staffoffire', 'ringofprotection', 'dwarvenplate', 'vorpalsword'];

test('every item is painted and won exactly once', () => {
  const won = [...h.MONSTERS.map((d) => d.item), 'crown', 'spatula', 'mug', 'laundry'];
  assert.deepEqual([...won].sort(), Object.keys(h.ITEMS).sort());
  for (const [id, i] of Object.entries(h.ITEMS)) assert.ok(h.SLOTS[i.slot] && r.ABILITIES[i.ability] && i.kind && i.rarity && (UNPAINTED.includes(id) || painted(gearPicture(id))), id);
  h.MONSTERS.forEach((d, i) => assert.ok(r.ABILITIES[d.weak] && painted(dragonPicture(i + 1))));
  for (const stage of ['egg', 'hatchling', 'drake', 'dragon']) assert.ok(painted(petPicture(stage)));
});
test('twenty monsters, each with a full stat block', () => {
  assert.equal(new Set(h.MONSTERS.map((m) => m.id)).size, 20);
  for (const m of h.MONSTERS) {
    assert.ok(m.name && m.line.length <= 80 && m.lore.length <= 125 && m.ac > 0 && /^(1\/4|\d+)$/.test(m.cr) && m.traits.length === 2, m.id);
    assert.match(m.kind, /^(Small|Medium|Large|Huge|Gargantuan).*, /);
    for (const t of m.traits) assert.ok(t.name && t.text.length <= 100, `${m.id} ${t.name}`);
  }
  const { id, kind, cr, ac, lore, traits } = h.hoard(empty()).dragon;
  assert.deepEqual({ id, kind, cr, ac, lore, traits }, (({ id, kind, cr, ac, lore, traits }) => ({ id, kind, cr, ac, lore, traits }))(h.MONSTERS[0]));
});
test('games saved against the twelve dragons keep their gear and damage', () => {
  // Weakness and drop of the first twelve, as they were when those games were played.
  const before = 'dex duster, con saucepan, str teatowel, int clipboard, con duvet, cha plunger, wis showercap, str binlid, int colander, dex mop, wis bathrobe, cha mitt';
  assert.equal(h.MONSTERS.slice(0, 12).map((m) => `${m.weak} ${m.item}`).join(', '), before);
  assert.deepEqual([0, 5, 9, 11].map(h.dragonHealth), [40, 240, 400, 400]);
});
test('rolls are damage, doubled by a critical and by a weakness', () => {
  let g = add(empty(), {});
  assert.deepEqual([h.hoard(g).dragon.name, h.hoard(g).dragon.left, h.hoard(g).dragon.max], ['Goblin Warrior', 30, 40]);
  g = add(g, { ability: 'dex' });
  assert.equal(h.hitFor(g, g.log[1]).damage, 20);
  g = add(g, { ability: 'dex', outcome: 'crit' });
  assert.equal(h.hitFor(g, g.log[2]).damage, 40);
  g = add(g, { total: -1 });
  assert.equal(h.hitFor(g, g.log[3]).damage, 1);
});
test('a beaten monster leaves gear and an egg, and spare damage carries over', () => {
  const g = times(empty(), 4, { total: 12 });
  const s = h.hoard(g);
  assert.deepEqual([s.slain.length, s.items, s.pet.stage, s.dragon.name, s.dragon.left], [1, ['duster'], 'egg', 'Gelatinous Cube', 72]);
  assert.deepEqual(h.hitFor(g, g.log[3]).slain, ['Goblin Warrior']);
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
test('after the twentieth monster the elders come', () => {
  const s = h.hoard(times(empty(), 72, { total: 100 }));
  assert.ok(s.slain.length >= 20);
  assert.match(s.dragon.name, /^Elder /);
  assert.equal(s.items.length, 20);
  assert.equal(elderName('Ancient Red Dragon'), 'Elder Red Dragon');
});
test('elders improve the gear their younger selves dropped, twice at most', () => {
  let g = h.wear(times(empty(), 70, { total: 92 }), 'duster');
  assert.deepEqual([h.hoard(g).polish, h.bonusOf(g, 'duster'), h.gearBonus(g)], [{ duster: 1, saucepan: 1 }, 2, { dex: 2 }]);
  assert.deepEqual(g.log.flatMap((e) => h.hitFor(g, e).polished), ['duster', 'saucepan']);
  g = times(g, 400, { total: 100 });
  assert.equal(Object.keys(h.hoard(g).polish).length, 20);
  assert.ok(Object.values(h.hoard(g).polish).every((n) => n === 2));
});
