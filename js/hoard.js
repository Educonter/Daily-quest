// What the hero wins: chore dragons to beat, gear to wear and a small dragon to raise.
// Pure functions over the saved log. Only the player's choices are saved (hero.worn, hero.petName),
// so taking a card back takes back its damage and anything that damage won.

import { afterHit, newDay, trickFor } from './tricks.js';

export const SLOTS = { head: 'Head', hand: 'Main hand', off: 'Off hand', back: 'Back' };

// Every piece adds to the roll for one ability while it is worn.
export const ITEMS = {
  saucepan: { slot: 'head', name: 'Saucepan Helm', ability: 'con', bonus: 1, line: 'Dented by use. Rings when you are right.' },
  colander: { slot: 'head', name: 'Colander of Clarity', ability: 'int', bonus: 1, line: 'Lets the good thoughts stay in.' },
  showercap: { slot: 'head', name: 'Shower Cap of Calm', ability: 'wis', bonus: 1, line: 'Nothing gets through. Nothing.' },
  mop: { slot: 'hand', name: 'Mop of Reach', ability: 'str', bonus: 1, line: 'Ten feet, if you lean.' },
  plunger: { slot: 'hand', name: 'Plunger of Authority', ability: 'cha', bonus: 1, line: 'People listen to whoever is holding it.' },
  duster: { slot: 'hand', name: 'Duster of Finesse', ability: 'dex', bonus: 1, line: 'One touch, and it is gone.' },
  binlid: { slot: 'off', name: 'Bin Lid Shield', ability: 'str', bonus: 1, line: 'Has stopped worse than dragons.' },
  mitt: { slot: 'off', name: 'Oven Mitt of Warding', ability: 'cha', bonus: 1, line: 'Fireproof, and good for waving.' },
  clipboard: { slot: 'off', name: 'Clipboard of Truth', ability: 'int', bonus: 1, line: 'Every box on it is ticked.' },
  teatowel: { slot: 'back', name: 'Tea Towel Cape', ability: 'dex', bonus: 1, line: 'Snaps in the wind. Snaps at siblings.' },
  duvet: { slot: 'back', name: 'Duvet Mantle', ability: 'con', bonus: 1, line: 'Leaving it was the first victory.' },
  bathrobe: { slot: 'back', name: 'Robe of Sunday', ability: 'wis', bonus: 1, line: 'It has pockets. They have biscuits.' },
  crown: { slot: 'head', name: 'Crown of the Clean Kitchen', ability: 'cha', bonus: 2, gold: true, line: 'Worn until somebody makes toast.' },
  spatula: { slot: 'hand', name: 'The Golden Spatula', ability: 'dex', bonus: 2, gold: true, line: 'Nothing has ever stuck to it.' },
  mug: { slot: 'off', name: 'The Last Clean Mug', ability: 'wis', bonus: 2, gold: true, line: 'There was one all along.' },
  laundry: { slot: 'back', name: 'Cape of Folded Laundry', ability: 'str', bonus: 2, gold: true, line: 'Folded. And put away. Legends say.' },
};

// Fought one after another. There is no deadline, and they never hit back.
const DRAGONS = [
  { name: 'Dust Dragon', weak: 'dex', item: 'duster', line: 'Lives under the bed. Has done well there.' },
  { name: 'Dish Drake', weak: 'con', item: 'saucepan', line: 'Says it is soaking. It has been soaking since Sunday.' },
  { name: 'Laundry Dragon', weak: 'str', item: 'teatowel', line: 'Sleeps on the chair. You know the chair.' },
  { name: 'Inbox Wyrm', weak: 'int', item: 'clipboard', line: 'Cut off one head and it replies to all.' },
  { name: 'Snooze Serpent', weak: 'con', item: 'duvet', line: 'Asks for nine more minutes, every nine minutes.' },
  { name: 'Unanswered Hydra', weak: 'cha', item: 'plunger', line: 'Each head is a message you meant to get back to.' },
  { name: 'Scroll Serpent', weak: 'wis', item: 'showercap', line: 'It has no end. People have checked.' },
  { name: 'Bin Night Beast', weak: 'str', item: 'binlid', line: 'Comes once a week, always at bedtime.' },
  { name: 'Paperwork Wyvern', weak: 'int', item: 'colander', line: 'Wants its form in triplicate, and in blood.' },
  { name: 'Couch Dragon', weak: 'dex', item: 'mop', line: 'Very comfortable. That is how it gets you.' },
  { name: 'The Overthinker', weak: 'wis', item: 'bathrobe', line: 'Would like to go over that thing from 2014.' },
  { name: 'Small Talk Basilisk', weak: 'cha', item: 'mitt', line: 'Meet its eye and you will discuss the weather.' },
];
const FINDS = [[1, 'crown'], [3, 'spatula'], [6, 'mug'], [10, 'laundry']]; // nth natural 20 -> golden gear

/** The first can fall on day one. Health grows, then levels off at about a week of steady play. */
export const dragonHealth = (index) => Math.min(40 + 40 * index, 400);
const MAX_POLISH = 2; // times one piece can be improved
function dragonAt(index) {
  const round = Math.floor(index / DRAGONS.length);
  const d = DRAGONS[index % DRAGONS.length];
  return { ...d, number: index + 1, name: round ? `Elder ${d.name.replace(/^The /, '')}` : d.name, item: round ? null : d.item, polish: round && round <= MAX_POLISH ? d.item : null, health: dragonHealth(index) };
}

// The pet comes as an egg from the first dragon and grows with quests, never with time.
const STAGES = [
  { stage: 'egg', at: 0, help: 0 },
  { stage: 'hatchling', at: 5, help: 2 },
  { stage: 'drake', at: 25, help: 4 },
  { stage: 'dragon', at: 80, help: 8 },
];
const stageAt = (quests) => STAGES.findLastIndex((s) => quests >= s.at);
const most = (list) => list.reduce((best, k) => (list.filter((x) => x === k).length > list.filter((x) => x === best).length ? k : best), list[0]);

function walk(state) {
  const log = state.log.filter((e) => !e.undone).sort((a, b) => (a.first ?? a.at) - (b.first ?? b.at));
  const slain = [], items = [], polish = {}, hits = new Map(), raised = [];
  let so = newDay(null); // today's hits so far, for the dragon's trick
  let index = 0, hurt = 0, twenties = 0, hatched = false;
  for (const e of log) {
    const target = dragonAt(index);
    const weak = target.weak === e.ability;
    const before = hatched ? stageAt(raised.length) : 0;
    const help = STAGES[before].help;
    if (so.day !== e.day) so = newDay(e.day);
    const plain = Math.max(1, e.total ?? e.die) * (e.outcome === 'crit' ? 2 : 1) * (weak ? 2 : 1);
    const trick = trickFor(e.day)?.extra(plain, e, so) ?? 0;
    so = afterHit(so, e.ability, weak);
    const damage = plain + trick + help;
    const hit = { target: target.name, damage, weak, trick, help, slain: [], items: [], polished: [], pet: null };
    if (hatched) {
      raised.push(e.ability);
      if (stageAt(raised.length) > before) hit.pet = STAGES[stageAt(raised.length)].stage;
    }
    hurt += damage;
    // Damage left over carries on to the next dragon.
    for (let d = target; hurt >= d.health; d = dragonAt(index)) {
      hurt -= d.health;
      index++;
      slain.push({ number: d.number, name: d.name, day: e.day, item: d.item });
      hit.slain.push(d.name);
      if (d.item) hit.items.push(d.item);
      if (d.polish) { hit.polished.push(d.polish); polish[d.polish] = (polish[d.polish] || 0) + 1; }
      if (!hatched) { hatched = true; hit.pet = 'egg'; }
    }
    if (e.die === 20) {
      const find = FINDS.find(([n]) => n === twenties + 1);
      twenties++;
      if (find) hit.items.push(find[1]);
    }
    items.push(...hit.items);
    hits.set(e.id, hit);
  }
  return { index, hurt, slain, items, polish, hits, twenties, raised, hatched, so };
}

/** Everything won so far, and what is next. */
export function hoard(state) {
  const w = walk(state);
  const { health, ...dragon } = dragonAt(w.index);
  const s = stageAt(w.raised.length);
  const name = state.hero?.petName;
  return {
    dragon: { ...dragon, max: health, left: health - w.hurt },
    slain: w.slain,
    items: w.items,
    polish: w.polish,
    twenties: w.twenties,
    nextFind: FINDS.find(([n]) => n > w.twenties)?.[0] ?? null,
    pet: w.hatched ? {
      stage: STAGES[s].stage,
      help: STAGES[s].help,
      quests: w.raised.length,
      next: STAGES[s + 1]?.at ?? null,
      ability: s > 0 ? most(w.raised.slice(0, STAGES[1].at)) : null, // set for good by the quests that hatched it
      name: typeof name === 'string' ? name.slice(0, 20) : '',
    } : null,
  };
}

/** What one finished quest did: { target, damage, weak, trick, help, slain, items, polished, pet }, or null once it is taken back. */
export const hitFor = (state, entry) => walk(state).hits.get(entry.id) ?? null;

/** Whether playing a card of this ability next would set off today's trick. False when that is up to the die. */
export function setsOffTrick(state, ability, day) {
  const { so } = walk(state);
  return trickFor(day)?.cards?.(ability, so.day === day ? so : newDay(day)) ?? false;
}

/** What the hero has on, by slot. Anything not owned, or no longer owned, is left out. */
export function wearing(state) {
  const worn = state.hero?.worn;
  if (!worn) return {};
  const owned = walk(state).items;
  return Object.fromEntries(Object.keys(SLOTS)
    .filter((slot) => owned.includes(worn[slot]) && ITEMS[worn[slot]].slot === slot)
    .map((slot) => [slot, worn[slot]]));
}

/** What a piece adds now. Elder dragons improve the piece their younger self dropped. */
export const bonusOf = (state, id) => ITEMS[id].bonus + (walk(state).polish[id] || 0);

/** What worn gear adds to rolls, by ability. */
export function gearBonus(state) {
  const { polish } = walk(state);
  const sum = {};
  for (const id of Object.values(wearing(state))) sum[ITEMS[id].ability] = (sum[ITEMS[id].ability] || 0) + ITEMS[id].bonus + (polish[id] || 0);
  return sum;
}

/** Put a piece on, or take it off if it is on. */
export function wear(state, id) {
  if (!Object.hasOwn(ITEMS, id) || !walk(state).items.includes(id)) return state;
  const { [ITEMS[id].slot]: on, ...rest } = wearing(state);
  return { ...state, hero: { ...state.hero, worn: on === id ? rest : { ...rest, [ITEMS[id].slot]: id } } };
}

export const _dragons = DRAGONS;
