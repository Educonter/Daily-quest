// Game rules. Pure functions: no DOM, no clock, no storage, so they can be tested in Node.

import { gearBonus } from './hoard.js';
import { BACKGROUNDS, FEATURES, SPECIES } from './lore.js';

export { BACKGROUNDS, SKILLS, SPECIES, skillFor } from './lore.js';

export const ABILITIES = {
  str: { name: 'Strength', hint: 'Workouts, lifting, chores' },
  dex: { name: 'Dexterity', hint: 'Practice, craft, tidying' },
  con: { name: 'Constitution', hint: 'Sleep, water, food, cardio' },
  int: { name: 'Intelligence', hint: 'Study, reading, deep work' },
  wis: { name: 'Wisdom', hint: 'Rest, journaling, planning' },
  cha: { name: 'Charisma', hint: 'Friends, family, reaching out' },
};
export const ABILITY_KEYS = Object.keys(ABILITIES);

export const DIFFICULTIES = {
  easy: { name: 'Easy', xp: 20, dc: 10 },
  medium: { name: 'Medium', xp: 35, dc: 13 },
  hard: { name: 'Hard', xp: 60, dc: 16 },
};

// Starting scores are the classic 15, 14, 13, 12, 10, 8 spread, arranged per class.
// `skills` are the two proficient abilities; the first is the class's main one.
// They are the class's saving throws in the SRD 5.2.1, and hit dice and subclasses come from there too.
// `hitDie` and `subclass` are for the character sheet only.
export const CLASSES = {
  fighter: { name: 'Fighter', hitDie: 10, subclass: 'Champion', skills: ['str', 'con'], scores: { str: 15, con: 14, dex: 13, wis: 12, cha: 10, int: 8 }, line: 'Trains hard and hits harder.' },
  barbarian: { name: 'Barbarian', hitDie: 12, subclass: 'Path of the Berserker', skills: ['con', 'str'], scores: { con: 15, str: 14, dex: 13, wis: 12, cha: 10, int: 8 }, line: 'Runs on stamina and stubbornness.' },
  rogue: { name: 'Rogue', hitDie: 8, subclass: 'Thief', skills: ['dex', 'int'], scores: { dex: 15, int: 14, cha: 13, con: 12, wis: 10, str: 8 }, line: 'Quick hands, quicker plans.' },
  wizard: { name: 'Wizard', hitDie: 6, subclass: 'Evoker', skills: ['int', 'wis'], scores: { int: 15, wis: 14, con: 13, dex: 12, cha: 10, str: 8 }, line: 'Reads the whole library.' },
  cleric: { name: 'Cleric', hitDie: 8, subclass: 'Life Domain', skills: ['wis', 'cha'], scores: { wis: 15, cha: 14, con: 13, str: 12, int: 10, dex: 8 }, line: 'Calm, steady, looks after people.' },
  bard: { name: 'Bard', hitDie: 8, subclass: 'College of Lore', skills: ['cha', 'dex'], scores: { cha: 15, dex: 14, wis: 13, int: 12, con: 10, str: 8 }, line: 'Knows everyone in the tavern.' },
  druid: { name: 'Druid', hitDie: 8, subclass: 'Circle of the Land', skills: ['wis', 'int'], scores: { wis: 15, con: 14, int: 13, dex: 12, cha: 10, str: 8 }, line: 'Talks to the houseplants. They answer.' },
  monk: { name: 'Monk', hitDie: 8, subclass: 'Warrior of the Open Hand', skills: ['dex', 'str'], scores: { dex: 15, wis: 14, con: 13, str: 12, int: 10, cha: 8 }, line: 'One thing at a time, done completely.' },
  paladin: { name: 'Paladin', hitDie: 10, subclass: 'Oath of Devotion', skills: ['cha', 'wis'], scores: { cha: 15, str: 14, wis: 13, con: 12, int: 10, dex: 8 }, line: 'Made a promise, and is keeping it.' },
  ranger: { name: 'Ranger', hitDie: 10, subclass: 'Hunter', skills: ['dex', 'str'], scores: { dex: 15, str: 14, wis: 13, con: 12, int: 10, cha: 8 }, line: 'Would rather be outside, and usually is.' },
  sorcerer: { name: 'Sorcerer', hitDie: 6, subclass: 'Draconic Sorcery', skills: ['cha', 'con'], scores: { cha: 15, con: 14, dex: 13, int: 12, wis: 10, str: 8 }, line: 'Never studied. Sparks anyway.' },
  warlock: { name: 'Warlock', hitDie: 8, subclass: 'Fiend Patron', skills: ['cha', 'wis'], scores: { cha: 15, wis: 14, con: 13, dex: 12, int: 10, str: 8 }, line: 'Has an arrangement with something.' },
};

export const MAX_LEVEL = 20;
export const MAX_SCORE = 20;

/** Total XP needed to reach a level: 0, 75, 300, 600, 1000... The three starter quests alone reach level 2. */
export const xpForLevel = (level) => (level === 2 ? 75 : 50 * level * (level - 1));

export function levelFor(xp) {
  let level = 1;
  while (level < MAX_LEVEL && xp >= xpForLevel(level + 1)) level++;
  return level;
}

export const modifier = (score) => Math.floor((score - 10) / 2);
export const proficiency = (level) => 2 + Math.floor((level - 1) / 4);
export const signed = (n) => (n < 0 ? `\u2212${-n}` : `+${n}`);

/** Look and title change at these levels. */
export const tierFor = (level) => (level >= 17 ? 4 : level >= 11 ? 3 : level >= 5 ? 2 : 1);
export const RANKS = { 1: 'Novice', 2: 'Seasoned', 3: 'Renowned', 4: 'Legendary' };

/**
 * What each level brings, in order. A `perk` changes how the app plays and says how.
 * A `feature` is what the rules call that level of the class: a name and a line of colour, no effect.
 */
export function perksFor(cls) {
  const [main, second] = CLASSES[cls].skills.map((k) => ABILITIES[k].name);
  const perks = [
    { level: 3, name: `${main} advantage`, text: `Roll two dice on ${main} quests and keep the better one.` },
    { level: 5, name: 'Seasoned gear', text: 'A silver frame for your hero.' },
    { level: 7, name: 'Keen edge', text: 'A 19 now counts as a critical, like a 20.' },
    { level: 11, name: `${second} advantage`, text: `Roll two dice on ${second} quests too, and earn a gold frame.` },
    { level: 15, name: 'Deadly edge', text: 'An 18 now counts as a critical too.' },
    { level: 17, name: 'Legendary aura', text: 'Your hero glows. Everyone notices.' },
  ].map((p) => ({ ...p, type: 'perk' }));
  const features = FEATURES[cls].map(([level, name, text]) => ({ level, name, text, type: 'feature' }));
  return [...features, ...perks].sort((a, b) => a.level - b.level);
}

export const totalXp = (state) => state.log.reduce((sum, e) => sum + (e.undone ? 0 : e.xp), 0);

/** Everything the character sheet shows, derived from the saved state. */
export function sheet(state) {
  const { hero } = state;
  const cls = CLASSES[hero.cls];
  const xp = totalXp(state);
  const level = levelFor(xp);
  const prof = proficiency(level);
  const scores = {};
  const bonus = {};
  const gear = gearBonus(state);
  for (const k of ABILITY_KEYS) {
    scores[k] = Math.min(MAX_SCORE, cls.scores[k] + (hero.boosts?.[k] || 0));
    bonus[k] = modifier(scores[k]) + (cls.skills.includes(k) ? prof : 0) + (gear[k] || 0);
  }
  const spent = ABILITY_KEYS.reduce((n, k) => n + (hero.boosts?.[k] || 0), 0);
  const floor = xpForLevel(level);
  const next = level < MAX_LEVEL ? xpForLevel(level + 1) : null;
  return {
    xp, level, prof, scores, bonus, gear, floor, next,
    progress: next === null ? 1 : (xp - floor) / (next - floor),
    points: Math.max(0, level - 1 - spent),
    tier: tierFor(level),
    critAt: level >= 15 ? 18 : level >= 7 ? 19 : 20,
    advantage: cls.skills.filter((_, i) => level >= (i === 0 ? 3 : 11)),
  };
}

// ---- Days. A day is a local 'YYYY-MM-DD' string.

export function dayKey(date) {
  const p = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}
export const DAY_STARTS = 4; // hours after midnight, so that a late evening still counts as the same day
export function gameDay(date) {
  const d = new Date(date);
  if (d.getHours() < DAY_STARTS) d.setDate(d.getDate() - 1);
  return dayKey(d);
}
const noon = (day) => new Date(`${day}T12:00:00`);
export const weekday = (day) => noon(day).getDay();
export function addDays(day, n) {
  const d = noon(day);
  d.setDate(d.getDate() + n);
  return dayKey(d);
}

// ---- Quests

export const entryFor = (state, questId, day) => state.log.find((e) => e.quest === questId && e.day === day);
export function doneEntry(state, quest, day) {
  const e = entryFor(state, quest.id, day);
  return e && !e.undone ? e : null;
}

export function isDue(state, quest, day) {
  if (doneEntry(state, quest, day)) return true;
  if (quest.repeat === 'daily') return true;
  if (quest.repeat === 'days') return quest.days.includes(weekday(day));
  return !state.log.some((e) => e.quest === quest.id && !e.undone); // one-off: until it is done
}

export function streak(state, day) {
  const days = new Set(state.log.filter((e) => !e.undone).map((e) => e.day));
  let d = days.has(day) ? day : addDays(day, -1); // today still counts as open
  let n = 0;
  while (days.has(d)) { n++; d = addDays(d, -1); }
  return n;
}

/** Turn dice into a result. A quest always pays its full XP; the roll can only add to it. */
export function judge(rolls, bonus, difficulty, critAt) {
  const die = Math.max(...rolls);
  const { xp, dc } = DIFFICULTIES[difficulty];
  const total = die + bonus;
  const outcome = die >= critAt ? 'crit' : total >= dc ? 'success' : 'done';
  const extra = outcome === 'crit' ? xp : outcome === 'success' ? Math.round(xp / 2) : 0;
  return { die, bonus, total, dc, outcome, xp: xp + extra, extra };
}

/**
 * Whether the hero holds Inspiration. A natural 1 earns it, one at a time; an inspired roll spends it.
 * It follows the dice, not the quest: a card taken back keeps its roll, so it keeps what that roll
 * earned or spent, and playing it again neither earns nor spends twice.
 */
export function inspiration(state) {
  let held = false;
  const when = (e) => e.first ?? e.at;
  for (const e of [...state.log].sort((a, b) => when(a) - when(b))) {
    if (e.inspired) held = false;
    if (e.die === 1) held = true;
  }
  return held;
}

/** Inspiration gives a second die, so it does nothing for a quest that already rolls two or was already rolled today. */
export const canInspire = (state, quest, day) => inspiration(state)
  && !sheet(state).advantage.includes(quest.ability) && !entryFor(state, quest.id, day);

/**
 * Complete a quest. Returns { state, entry, rerolled }.
 * Reopening and completing again on the same day keeps the first roll, so there is no fishing for a 20.
 * `inspire` spends Inspiration on this roll; it is ignored when canInspire says no.
 */
export function complete(state, quest, day, rng = Math.random, now = Date.now(), inspire = false) {
  const old = entryFor(state, quest.id, day);
  if (old && !old.undone) return { state, entry: old, rerolled: false };
  const s = sheet(state);
  const roll = () => 1 + Math.floor(rng() * 20);
  const inspired = old ? !!old.inspired : inspire && canInspire(state, quest, day);
  const rolls = old ? old.rolls : inspired || s.advantage.includes(quest.ability) ? [roll(), roll()] : [roll()];
  const entry = {
    id: old ? old.id : `${day}-${quest.id}`,
    quest: quest.id, title: quest.title, ability: quest.ability, difficulty: quest.difficulty,
    day, at: now, rolls, undone: false,
    ...(old && { first: old.first ?? old.at }), // when the dice really fell
    ...(inspired && { inspired }),
    ...judge(rolls, s.bonus[quest.ability], quest.difficulty, s.critAt),
  };
  const log = old ? state.log.map((e) => (e === old ? entry : e)) : [...state.log, entry];
  return { state: { ...state, log }, entry, rerolled: !old };
}

export function reopen(state, quest, day) {
  return { ...state, log: state.log.map((e) => (e.quest === quest.id && e.day === day ? { ...e, undone: true } : e)) };
}

/**
 * Save an edited quest. Returns { state, id }.
 * A repeating quest with history that becomes a one-off starts over under a new id: a one-off
 * counts as finished once its log has any entry, so the old id would hide it for good.
 */
export function editQuest(state, quest, day, freshId) {
  const old = state.quests.find((q) => q.id === quest.id);
  const restart = quest.repeat === 'once' && old?.repeat !== 'once' && !isDue(state, quest, day);
  const next = restart ? { ...quest, id: freshId } : quest;
  // If another device deleted it meanwhile, saving brings it back.
  return { state: { ...state, quests: old ? state.quests.map((q) => (q === old ? next : q)) : [...state.quests, next] }, id: next.id };
}

export function boost(state, ability) {
  const s = sheet(state);
  if (s.points < 1 || s.scores[ability] >= MAX_SCORE) return state;
  const boosts = { ...state.hero.boosts, [ability]: (state.hero.boosts?.[ability] || 0) + 1 };
  return { ...state, hero: { ...state.hero, boosts } };
}

const GUESSES = [
  ['str', /\b(gym|work(ing)? ?out|lift|weight|push.?up|pull.?up|squat|clean|laundry|trash|vacuum)/i],
  ['con', /\b(water|sleep|bed|run\b|running|walk|jog|bike|swim|eat|vegetable|breakfast|vitamin|stretch|teeth)/i],
  ['int', /\b(read|study|learn|homework|code|write|lesson|course|language|work on)/i],
  ['wis', /\b(meditat|journal|plan|budget|pray|breath|therapy|reflect|screen)/i],
  ['cha', /\b(call|text|friend|mum|mom|dad|family|email|meet|date|thank)/i],
  ['dex', /\b(practi[cs]e|guitar|piano|draw|paint|cook|tidy|dish|craft|animat|yoga)/i],
];
export const guessAbility = (title) => GUESSES.find(([, re]) => re.test(title))?.[0] ?? null;

/** Accept only a well-formed save, so that a bad paste cannot break the app. */
const known = (table, key) => typeof key === 'string' && Object.hasOwn(table, key);
/** Species and background are optional, and heroes from before them have none. One we do not know is dropped, not fatal. */
function origins({ species, background, ...hero }) {
  return { ...hero, ...(known(SPECIES, species) && { species }), ...(known(BACKGROUNDS, background) && { background }) };
}
export function parseBackup(text) {
  let s;
  try { s = JSON.parse(text); } catch { return null; }
  const ok = s && s.v === 1 && s.hero && typeof s.hero.name === 'string' && known(CLASSES, s.hero.cls)
    && Array.isArray(s.quests) && Array.isArray(s.log)
    && s.quests.every((q) => q && /^[\w-]+$/.test(q.id) && typeof q.title === 'string' && known(ABILITIES, q.ability) && known(DIFFICULTIES, q.difficulty)
      && ['daily', 'days', 'once'].includes(q.repeat) && Array.isArray(q.days))
    && s.log.every((e) => e && /^[\w-]+$/.test(e.id) && typeof e.title === 'string' && Number.isFinite(e.xp) && Number.isFinite(e.die)
      && Array.isArray(e.rolls) && e.rolls.length > 0 && e.rolls.every(Number.isFinite) && known(ABILITIES, e.ability) && /^\d{4}-\d\d-\d\d$/.test(e.day));
  return ok ? { v: 1, hero: { ...origins(s.hero), look: { skin: 2, hair: 0, style: 'short', ...s.hero.look }, boosts: { ...s.hero.boosts } }, quests: s.quests, log: s.log } : null;
}
