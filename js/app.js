import {
  ABILITIES, ABILITY_KEYS, BACKGROUNDS, CLASSES, DIFFICULTIES, MAX_SCORE, SKILLS, SPECIES, addDays, boost, canInspire, complete, doneEntry,
  editQuest, gameDay, guessAbility, inspiration, isDue, parseBackup, perksFor, reopen, sheet as derive, signed, skillFor,
} from './rules.js';
import { empty, openStore } from './store.js';
import { accent, classLine, defaultLook, dieColor, faceOf, faces, paintedAs, painting, portrait, speciesOf } from './hero.js';
import { ITEMS, MONSTERS, SLOTS, bonusOf, hitFor, hoard, setsOffTrick, wear, wearing } from './hoard.js';
import { trickFor } from './tricks.js';
import { CHORES, hasChore } from './chores.js';
import { play, setSound, soundOn, wakeSound } from './sound.js';
import { epithet, finishedChapters, lineFor, pageFor, pages } from './tale.js';
import { abilityPicture, beastPicture, gearPicture, petPicture } from './art.js';
import { rollDice } from './dice.js';
import { D20, hex, shield, spark, tablet } from './frames.js';

const $ = (sel, root = document) => root.querySelector(sel);
const view = $('#view'), tabs = $('#tabs'), sheetEl = $('#sheet'), stage = $('#stage'), toastEl = $('#toast');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const today = () => gameDay(Date.now());
const dateOf = (day) => new Date(`${day}T12:00:00`);
const shortDate = (day) => new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(dateOf(day));
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

const icon = (body) => `<svg viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
const ICONS = {
  today: '<path d="M14.500 2L22 2v7.500L11.200 18.700l-2.300-2.300L17.800 6.200 7.600 15.100l-2.300-2.300zM3.600 13.800l6.600 6.600-1.700 1.700-2-2L3.800 22.700 1.300 20.200l2.600-2.700-2-2z"/>',
  sheet: '<path fill-rule="evenodd" d="M4 1.500h16v21H4zM12 5a3.300 3.300 0 100 6.600A3.300 3.300 0 0012 5zM7 17.500h10c0-3-2-4.700-5-4.700s-5 1.700-5 4.700zm0 1.500v1.500h10V19z"/>',
  add: '<path d="M10.400 4h3.200v6.400H20v3.200h-6.400V20h-3.200v-6.400H4v-3.200h6.400z"/>',
  beasts: '<path d="M12 11.500c3.300 0 6.300 3.300 6.300 6.700 0 2.300-1.600 3.300-3.400 3.300-1.200 0-1.900-.6-2.900-.6s-1.700.6-2.900.6c-1.800 0-3.400-1-3.400-3.300 0-3.400 3-6.700 6.300-6.700zM8.600 2.500c1.500 0 2.600 1.700 2.600 3.800s-1.100 3.800-2.600 3.800S6 8.400 6 6.300s1.100-3.800 2.600-3.800zm6.800 0c1.500 0 2.600 1.700 2.600 3.800s-1.100 3.800-2.600 3.800-2.600-1.700-2.600-3.800 1.100-3.800 2.600-3.800zM3.600 8.200c1.400 0 2.500 1.500 2.500 3.400S5 15 3.600 15 1.100 13.500 1.100 11.600s1.100-3.400 2.500-3.400zm16.800 0c1.400 0 2.500 1.500 2.500 3.400S21.800 15 20.400 15s-2.500-1.500-2.500-3.400 1.100-3.400 2.500-3.400z"/>',
  tale: '<path d="M2 5c3.600-1.300 6.700-.9 9 .8V20c-2.300-1.700-5.400-2.100-9-.8zM22 5c-3.600-1.300-6.700-.9-9 .8V20c2.300-1.700 5.400-2.100 9-.8z"/>',
  gear: '<path fill-rule="evenodd" d="M10 1.500h4l.6 3 1.900.8 2.600-1.700 2.800 2.800-1.700 2.600.8 1.900 3 .6v4l-3 .6-.8 1.900 1.700 2.600-2.800 2.800-2.600-1.700-1.900.8-.6 3h-4l-.6-3-1.900-.8-2.600 1.700-2.800-2.800 1.700-2.600-.8-1.900-3-.6v-4l3-.6.8-1.900-1.700-2.600L4.900 3.600l2.600 1.700 1.900-.8zM12 8a4 4 0 100 8 4 4 0 000-8z"/>',
};

let state = empty();
let store = null;
let tab = 'quests';
let part = 'abilities'; // the open part of the character sheet
let shownDay = today();
let armed = false; // Inspiration is laid on the next roll
let shownPages = 12;
function recall(key) { try { return localStorage.getItem(key); } catch { return null; } }

// ---- Saving and messages

let toastTimer;
function toast(text, action, run) {
  clearTimeout(toastTimer);
  toastEl.innerHTML = `<div><span>${esc(text)}</span>${action ? `<button type="button">${esc(action)}</button>` : ''}</div>`;
  if (action) $('button', toastEl).onclick = () => { toastEl.innerHTML = ''; run(); refocus(); };
  toastTimer = setTimeout(() => { toastEl.innerHTML = ''; }, action ? 6000 : 3500);
}

function commit(next) {
  state = next;
  render();
  save();
}
let unsaved = false;
const warnUnsaved = () => toast('That change is not saved yet.', 'Try again', save);
function save() {
  store.save(state).then(() => { unsaved = false; }, () => { unsaved = true; warnUnsaved(); });
}

// ---- Focus. Screens are rebuilt as HTML, so the focused control is found again by name.

let lastFocus = null; // the control last focused outside a dialog; stays null for touch-only use
document.addEventListener('focusin', (e) => {
  if (!e.target.closest('dialog, #toast')) lastFocus = { id: e.target.id, act: e.target.dataset.act };
});
/** If focus fell to the page, put it back on the same control, or on the nearest thing that took its place. */
function refocus() {
  const held = document.activeElement;
  if (!lastFocus || (held && held !== document.body && !held.closest('dialog:not([open])'))) return; // a dialog that just closed may still hold it
  const { id, act } = lastFocus;
  const next = (id && document.getElementById(id))
    || (!id && act && $(`[data-act="${act}"]`))
    || $('.roll', view) || $('[data-act=new]', view) || $('[aria-current=page]', tabs);
  next?.focus({ preventScroll: true });
}

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WEEK = [1, 2, 3, 4, 5, 6, 0];
function repeatText(q) {
  if (q.repeat === 'daily') return 'Every day';
  if (q.repeat === 'once') return 'Just once';
  return WEEK.filter((d) => q.days.includes(d)).map((d) => DAY_NAMES[d].slice(0, 3)).join(', ');
}

// ---- Words

/** What the rules would call this roll. A skill may be used with another ability: Constitution (Survival). */
function checkName(q) {
  const skill = SKILLS[skillFor(q)], ability = ABILITIES[q.ability].name;
  return !skill ? `${ability} save` : skill.ability === q.ability ? skill.name : `${ability} (${skill.name})`;
}
const xpText = (s) => (s.next === null ? `${s.xp} XP, top level` : `${s.next - s.xp} XP to level ${s.level + 1}`);
const origin = (hero) => SPECIES[speciesOf(hero)].name;
const itemKind = (item) => `${item.kind}, ${item.rarity}`;

// ---- Screens

const xpBar = (s) => `<div class="xp" role="progressbar" aria-label="Experience" aria-valuemin="${s.floor}" aria-valuemax="${s.next ?? s.xp}" aria-valuenow="${s.xp}"><i style="transform:scaleX(${s.progress})"></i></div>`;
const hpBar = (d, from = d.left) => `<div class="hp"><span><i style="transform:scaleX(${d.left / d.max});--from:${from / d.max}"></i></span><b>${d.left}<small>/${d.max}</small></b></div>`;

function topBar(s) {
  const { hero } = state;
  return `<header class="top"><button type="button" class="me" data-act="hero" aria-label="Open the character sheet of ${esc(hero.name)}">${portrait(hero)}${hex(s.level, 'hex level')}</button>
    <div class="who"><h1>${esc(hero.name)}</h1><p>${origin(hero)} <i>${classLine(hero, s.level)}</i></p>
      <div class="xprow">${xpBar(s)}${s.points ? `<button type="button" class="link" data-act="points">Spend ${plural(s.points, 'point')}</button>` : `<small>${xpText(s)}</small>`}</div></div>${token()}</header>`;
}

/** Heroic Inspiration, shown only while the hero holds it. */
const token = () => (inspiration(state) ? `<button type="button" class="token" id="token" data-act="inspire" aria-pressed="${armed}">${D20}<small>${armed ? 'Next roll' : 'Inspired'}</small></button>` : '');

function todayQuests() {
  const due = state.quests.filter((q) => isDue(state, q, shownDay));
  return {
    open: due.filter((q) => !doneEntry(state, q, shownDay)),
    done: due.filter((q) => doneEntry(state, q, shownDay)).sort((a, b) => doneEntry(state, b, shownDay).at - doneEntry(state, a, shownDay).at),
    rest: state.quests.filter((q) => !due.includes(q) && q.repeat !== 'once'), // finished one-offs live in the log
  };
}

const OUTCOMES = { crit: 'Critical success', success: 'Success', done: 'Done' };
function questRow(q, s, due = true) {
  const e = doneEntry(state, q, shownDay);
  const sets = due && !e && setsOffTrick(state, q.ability, shownDay);
  const two = due && !e && (s.advantage.includes(q.ability) || (armed && canInspire(state, q, shownDay)));
  const end = !due ? '' : e
    ? `<button type="button" class="undo" id="roll-${q.id}" data-act="reopen" data-id="${q.id}" aria-label="Take back ${esc(q.title)}, rolled ${e.die}">${hex(e.die, 'hex rolled')}</button>`
    : `<span class="dc"><span class="sr">DC </span>${DIFFICULTIES[q.difficulty].dc}</span><button type="button" class="roll" id="roll-${q.id}" data-act="complete" data-id="${q.id}" aria-label="Done, roll for ${esc(q.title)}: ${signed(s.bonus[q.ability])}${two ? ', two dice' : ''}"><b>${signed(s.bonus[q.ability])}</b>${two ? '<small>2 dice</small>' : ''}</button>`;
  return `<li class="quest${e ? ' done' : ''}"><button type="button" class="open" id="open-${q.id}" data-act="edit" data-id="${q.id}">
      <img src="${abilityPicture(q.ability)}" alt=""><span class="text"><b>${esc(q.title)}</b>
      <small>${e ? `${OUTCOMES[e.outcome]}. +${e.xp} XP` : `<i>${checkName(q)}</i> ${repeatText(q)}`}</small>${sets ? `<small class="setsoff">${spark}Sets off the trick</small>` : ''}</span></button>${end}</li>`;
}

/** The creature being fought. Finished quests hit it; it never hits back. */
function encounter() {
  const { dragon } = hoard(state), trick = trickFor(shownDay);
  return `<section class="encounter" aria-label="${esc(dragon.name)}, ${dragon.left} of ${dragon.max} hit points, vulnerable to ${ABILITIES[dragon.weak].name}">
    <button type="button" class="foe" id="foe" data-act="beast" data-id="${dragon.id}" aria-label="Read about ${esc(dragon.name)}"><img src="${beastPicture(dragon.id)}" alt="">${shield(dragon.ac)}
      <span class="name"><b>${dragon.name}</b><i>${dragon.line}</i></span></button>
    <div class="stats">${hpBar(dragon)}<p class="weak"><b>Vulnerable</b> to ${ABILITIES[dragon.weak].name}. ${trick ? `${spark}<b>${trick.name}</b> ${trick.line}` : ''}</p></div></section>`;
}

function questsView(s) {
  const { open, done, rest } = todayQuests();
  const earned = done.reduce((sum, q) => sum + doneEntry(state, q, shownDay).xp, 0);
  return `${topBar(s)}${encounter()}<section class="page">
    <div class="head"><h2>Quests</h2>${open.length ? '<span class="lbl col">DC</span><span class="lbl col wide">Roll</span>' : ''}</div>
    ${open.length ? `<ul>${open.map((q) => questRow(q, s)).join('')}</ul>` : done.length
      ? `<div class="over frame"><h3>A long rest</h3><p>${pageFor(state, shownDay).close ?? ''}</p><p class="tip">${earned} XP today. New quests at 4 am.</p><button type="button" class="link" data-act="new">Take on one more</button></div>`
      : `<div class="over frame"><h3>${rest.length ? 'Nothing due today' : 'Your quest log is empty'}</h3><p>${rest.length ? `${plural(rest.length, 'quest')} waiting for other days.` : 'Every hero starts with one small thing.'}</p><button type="button" class="primary" data-act="new">Add a quest</button></div>`}
    ${done.length ? `<h3 class="lbl line">Completed</h3><ul>${done.map((q) => questRow(q, s)).join('')}</ul>` : ''}
    ${rest.length && (open.length || done.length) ? `<h3 class="lbl line">Other days</h3><ul>${rest.map((q) => questRow(q, s, false)).join('')}</ul>` : ''}</section>`;
}

// ---- The character sheet

function abilityTiles(s, canBoost) {
  return `<div class="tiles">${ABILITY_KEYS.map((k) => {
    const inner = `${tablet}<small>${ABILITIES[k].name}</small><b>${signed(s.bonus[k])}</b><strong>${s.scores[k]}</strong>`;
    return canBoost && s.scores[k] < MAX_SCORE
      ? `<button type="button" class="tile can" id="boost-${k}" data-act="boost" data-id="${k}" aria-label="Raise ${ABILITIES[k].name} from ${s.scores[k]} to ${s.scores[k] + 1}">${inner}<em>+1</em></button>`
      : `<div class="tile" role="img" aria-label="${ABILITIES[k].name} ${s.scores[k]}, ${signed(s.bonus[k])} to rolls">${inner}</div>`;
  }).join('')}</div>`;
}

function abilitiesPart(s) {
  const trained = CLASSES[state.hero.cls].skills, taught = BACKGROUNDS[state.hero.background]?.skills ?? [];
  const used = {};
  for (const e of state.log) if (!e.undone) { const k = skillFor(e); used[k] = (used[k] ?? 0) + 1; }
  return `<p class="tip">${s.points ? `<b>${plural(s.points, 'point')} to spend.</b> Tap an ability to raise it. Every two points add +1.` : 'Big numbers are what you add to a roll. You get a point each level.'}</p>
    ${abilityTiles(s, s.points > 0)}
    <h2>Skills</h2><p class="tip">Filled: your class adds its proficiency. Outlined: from your background, for color. A quest rolls with its own ability, so its bonus can differ from the one here. The count is how often you used it.</p>
    <ul class="skills">${Object.entries(SKILLS).map(([k, sk]) => `<li><i class="${trained.includes(sk.ability) ? 'on' : taught.includes(k) ? 'half' : ''}"></i><small>${sk.ability}</small><span>${sk.name}</span>${used[k] ? `<small>${used[k]}\u00d7</small>` : ''}<b>${signed(s.bonus[sk.ability])}</b></li>`).join('')}</ul>`;
}

const slotTile = (name, on) => `<li><button type="button" data-act="gear" data-id="${on[name]}" id="slot-${name}"><img src="${gearPicture(on[name])}" alt=""><span><small>${SLOTS[name]}</small>${ITEMS[on[name]].name}</span></button></li>`;
function inventoryPart(s, won) {
  const on = wearing(state), all = Object.keys(ITEMS);
  const full = Object.keys(SLOTS).filter((n) => on[n]), free = Object.keys(SLOTS).filter((n) => !on[n]);
  return `<h2>Equipped</h2>${full.length ? `<ul class="slots">${full.map((n) => slotTile(n, on)).join('')}</ul>` : ''}${free.length ? `<p class="tip"><b>Empty:</b> ${free.map((n) => SLOTS[n].toLowerCase()).join(', ')}.</p>` : ''}
    ${petView(won.pet)}
    <div class="head"><h2>Treasure</h2><small>${won.items.length} of ${all.length}</small></div>
    ${won.items.length ? `<ul class="items">${won.items.map((id) => `<li><button type="button" id="gear-${id}" data-act="gear" data-id="${id}"><img src="${gearPicture(id)}" alt=""><span class="text"><b>${ITEMS[id].name}</b><small><i>${itemKind(ITEMS[id])}</i></small></span><span class="bonus">+${bonusOf(state, id)}<small>${ITEMS[id].ability}</small></span>${on[ITEMS[id].slot] === id ? '<em>Worn</em>' : ''}</button></li>`).join('')}</ul>` : '<p class="tip">Every monster guards something. Beat the first one to start your hoard.</p>'}
    <p class="tip">${won.nextFind ? `Your next golden find comes with natural 20 number ${won.nextFind}. You have rolled ${won.twenties}.` : `You have rolled ${plural(won.twenties, 'natural 20')}.`}</p>`;
}

const STAGE_NAMES = { egg: 'Dragon egg', hatchling: 'Hatchling', drake: 'Drake', dragon: 'Dragon' };
const petName = (pet) => pet.name || STAGE_NAMES[pet.stage];
function petView(pet) {
  if (!pet) return '';
  return `<article class="petbox frame"><img src="${petPicture(pet.stage)}" alt=""><div><small class="lbl">Companion</small><h3>${esc(petName(pet))}</h3>
    <p>${pet.name ? `${STAGE_NAMES[pet.stage]}. ` : ''}${pet.help ? `Adds ${pet.help} damage to every hit.` : 'Warm to the touch.'}</p>
    ${pet.next ? `<p>${pet.quests} of ${pet.next} quests until it ${pet.stage === 'egg' ? 'hatches' : 'grows'}</p><div class="xp" aria-hidden="true"><i style="transform:scaleX(${pet.quests / pet.next})"></i></div>` : '<p>Fully grown.</p>'}
    <button type="button" class="link" id="name-pet" data-act="name-pet">${pet.name ? 'Rename' : 'Give it a name'}</button></div></article>`;
}

function featuresPart(s) {
  const { hero } = state, cls = CLASSES[hero.cls], species = SPECIES[speciesOf(hero)], past = BACKGROUNDS[hero.background];
  return `<h2>${cls.name} features</h2><p class="tip">${cls.line} Subclass: ${cls.subclass}. Hit die: d${cls.hitDie}. Features marked <em>In play</em> change your rolls; the rest are who you are.</p>
    <ol class="perks">${perksFor(hero.cls).map((p) => `<li class="${s.level >= p.level ? 'got' : ''} ${p.type}">${hex(p.level, 'hex')}<div><b>${p.name}</b>${p.type !== 'perk' ? '' : s.level >= p.level ? '<em>In play</em>' : `<em class="later">At level ${p.level}</em>`}<p>${p.text}</p></div></li>`).join('')}</ol>
    <h2>${species.name}</h2><p><b>${species.trait}.</b> ${species.line}</p>
    ${past ? `<h2>${past.name}</h2><p><b>${past.trait}.</b> ${past.line}</p>` : '<h2>Background</h2><p class="tip">What did you do before the chores?</p><button type="button" class="secondary" data-act="edit-hero">Choose a background</button>'}`;
}

function logPart() {
  const log = state.log.filter((e) => !e.undone).sort((a, b) => b.at - a.at).slice(0, 30);
  if (!log.length) return '<h2>Game log</h2><p class="tip">Nothing yet. Every roll you make is kept here.</p>';
  let day = null;
  return `<h2>Game log</h2>${log.map((e) => {
    const turn = e.day !== day;
    day = e.day;
    return `${turn ? `<h3 class="lbl line">${day === shownDay ? 'Today' : day === addDays(shownDay, -1) ? 'Yesterday' : shortDate(day)}</h3>` : ''}${rollCard(e)}`;
  }).join('')}`;
}
/** One roll as the log shows it: what was rolled, the sum and the total. */
const sum = (e) => `<b>${e.die}</b> ${e.bonus < 0 ? '\u2212' : '+'} ${Math.abs(e.bonus)}`;
const rollCard = (e) => `<article class="rolled ${e.outcome}"><p><span>${esc(e.title)}</span><small>${checkName(e)}: <i>${OUTCOMES[e.outcome]}</i></small></p><p class="sum">${D20}<span>${sum(e)}</span></p><strong>${e.total}</strong></article>`;

const PARTS = { abilities: 'Abilities', inventory: 'Inventory', features: 'Features', log: 'Log' };
function heroView(s) {
  const { hero } = state, won = hoard(state), known = epithet(state, shownDay);
  const crit = s.critAt === 20 ? '20' : `${s.critAt}\u201320`;
  const done = state.log.filter((e) => !e.undone).length;
  return `<header class="herohead"><img class="back" src="${painting(hero)}" alt=""><button type="button" class="cog" data-act="settings" aria-label="Settings">${icon(ICONS.gear)}</button>
      <h1>${esc(hero.name)}${known ? ` <small>${known}</small>` : ''}</h1><p>${origin(hero)} <i>${classLine(hero, s.level)}</i></p>
      <div class="xprow">${xpBar(s)}<small>${xpText(s)}</small></div>
      <dl class="vitals"><div><dt>Proficiency</dt><dd>${signed(s.prof)}</dd></div><div><dt>Critical on</dt><dd>${crit}</dd></div><div><dt>Quests done</dt><dd>${done}</dd></div><div><dt>Inspiration</dt><dd class="${inspiration(state) ? 'on' : ''}">${inspiration(state) ? D20 : '<span class="sr">None</span>\u2013'}</dd></div></dl></header>
    <nav class="parts" aria-label="Character sheet">${Object.entries(PARTS).map(([k, n]) => `<button type="button" id="part-${k}" data-act="part" data-id="${k}" ${part === k ? 'aria-current="true"' : ''}>${n}</button>`).join('')}</nav>
    <section class="page">${part === 'inventory' ? inventoryPart(s, won) : part === 'features' ? featuresPart(s) : part === 'log' ? logPart() : abilitiesPart(s)}</section>`;
}

// ---- The bestiary

function beastsView() {
  const { slain, dragon } = hoard(state);
  const now = dragon.id;
  const seen = Object.groupBy(slain, (d) => d.id);
  const met = MONSTERS.filter((m) => seen[m.id] || m.id === now).length;
  return `<header class="plain"><h1>Bestiary</h1><p>${met} of ${MONSTERS.length} creatures met, ${plural(slain.length, 'victory', 'victories')}</p></header>
    <section class="page"><ul class="beasts">${MONSTERS.map((m, i) => {
      const beaten = seen[m.id], here = m.id === now;
      if (!beaten && !here) return `<li class="unknown"><div><img src="${beastPicture(m.id)}" alt="" loading="lazy"><span class="text"><b>Not met yet</b><small>Number ${i + 1} on the road. CR ${m.cr}</small></span></div></li>`;
      return `<li><button type="button" id="beast-${m.id}" data-act="beast" data-id="${m.id}"><img src="${beastPicture(m.id)}" alt="" loading="lazy"><span class="text"><b>${m.name}</b><small>AC ${m.ac}<i></i>CR ${m.cr}</small><small>${here ? '<em>Fighting it now</em>' : `Beaten ${shortDate(beaten.at(-1).day)}${beaten.length > 1 ? `, ${beaten.length} times` : ''}`}</small></span></button></li>`;
    }).join('')}</ul></section>`;
}

function beastSheet(id) {
  const m = MONSTERS.find((x) => x.id === id), { dragon } = hoard(state), here = dragon.id === id;
  const item = here ? dragon.item : null, name = here ? dragon.name : m.name;
  openSheet(name, `<img class="plateart" src="${beastPicture(id)}" alt=""><article class="statblock"><h3>${name}</h3><p><i>${m.kind}</i></p>
    <hr><p><b>AC</b> ${m.ac} <b>CR</b> ${m.cr}</p>${here ? `<p><b>HP</b> ${dragon.left} of ${dragon.max}</p>` : ''}<p><b>Vulnerable to</b> ${ABILITIES[m.weak].name}</p>${item ? `<p><b>Guards</b> ${ITEMS[item].name}</p>` : ''}${here && dragon.polish ? `<p><b>Improves</b> ${ITEMS[dragon.polish].name}</p>` : ''}
    <hr>${m.traits.map((t) => `<p><b><i>${t.name}.</i></b> ${t.text}</p>`).join('')}<h4>Lore</h4><p>${m.lore}</p><p><i>${m.line}</i></p></article>`, 'Close');
}

// ---- The tale, set as a rulebook page

function pageView(page, over) {
  return `<article class="leaf"><h3>${page.title}</h3><p class="no">Page ${page.number}, ${page.day === shownDay ? 'today' : shortDate(page.day)}</p>${page.rest ? `<p><i>${page.rest}</i></p>` : ''}<p class="open">${page.open}</p>
    ${page.lines.map((l) => `<p class="line"><small>${esc(l.quest)}</small>${l.act} <em class="${l.turn}">${l.result}</em></p>`).join('')}
    ${over && page.close ? `<p>${page.close}</p>` : ''}</article>`;
}

function taleView() {
  const now = pageFor(state, shownDay), all = pages(state).filter((p) => p.day < shownDay).reverse();
  const ends = new Map(finishedChapters(state, shownDay).map((c) => [c.number, c]));
  const list = [now, ...all].slice(0, shownPages);
  let chapter = 0;
  return `<section class="book"><h1><small>The tale of</small>${esc(state.hero.name)}</h1>${list.map((p) => {
      const turn = p.chapter.number !== chapter, end = ends.get(p.chapter.number);
      chapter = p.chapter.number;
      return `${turn ? `<h2><small>Chapter ${p.chapter.number}</small>${p.chapter.title}</h2>${end ? `<p class="ending">${end.ending} They called you ${esc(state.hero.name)} ${end.epithet}.</p>` : ''}` : ''}${pageView(p, p.day < shownDay || !todayQuests().open.length)}`;
    }).join('')}
    ${all.length + 1 > shownPages ? '<button type="button" class="secondary" data-act="earlier">Show earlier pages</button>' : ''}</section>`;
}

const VIEWS = { quests: questsView, hero: heroView, beasts: beastsView, tale: taleView };
const TABS = [['quests', 'Quests', 'today'], ['hero', 'Character', 'sheet'], ['new', 'Add', 'add'], ['beasts', 'Bestiary', 'beasts'], ['tale', 'Journal', 'tale']];
/** The hero's class colours the whole app. */
const theme = (cls) => document.documentElement.style.setProperty('--you', accent(cls));
function render() {
  if (!state.hero) return;
  const focused = document.activeElement !== document.body;
  theme(state.hero.cls);
  view.innerHTML = VIEWS[tab](derive(state));
  document.body.className = `on-${tab}`;
  tabs.hidden = false;
  tabs.innerHTML = TABS.map(([k, name, i]) => `<button type="button" id="tab-${k}" data-act="${k}" ${k === 'new' ? 'class="add"' : ''} ${tab === k ? 'aria-current="page"' : ''}>${icon(ICONS[i])}<span>${name}</span></button>`).join('');
  if (focused) refocus();
}

function go(next) {
  tab = next;
  render();
  scrollTo(0, 0);
}

// ---- Sheets

function openSheet(title, html, close = 'Cancel') {
  sheetEl.innerHTML = `<form novalidate><div class="bar"><h2 id="sheet-title">${title}</h2><button type="button" class="close" data-act="close">${close}</button></div>${html}</form>`;
  if (!sheetEl.open) sheetEl.showModal();
  sheetEl.scrollTop = 0;
  return $('form', sheetEl);
}
const closeSheet = () => sheetEl.close();

/** On a phone, Enter in a form with choices below it only puts the keyboard away. */
function enterCloses(input) {
  input.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.isComposing) return;
    e.preventDefault();
    input.blur();
  });
}

const radios = (name, options, value, cls) => `<div class="${cls}">${options.map(([v, label, attrs = '']) =>
  `<label ${attrs}><input type="radio" name="${name}" value="${v}" ${String(v) === String(value) ? 'checked' : ''}><span>${label}</span></label>`).join('')}</div>`;

/** Ready-made chores. A tap adds one; a second tap takes back only what was added while this list was open. */
function choreSheet() {
  const added = new Map(); // chore -> quest id
  const all = CHORES.flatMap((r) => r.chores);
  const s = derive(state);
  const form = openSheet('Quest board', `<button type="button" class="secondary" data-act="own">Write your own</button>
    ${CHORES.map((r) => `<h3 class="lbl line">${r.room}</h3><ul class="chores">${r.chores.map((c) => {
      const has = hasChore(state, c);
      return `<li><button type="button" data-chore="${all.indexOf(c)}" aria-pressed="${has}" ${has ? 'aria-disabled="true"' : ''}><img src="${abilityPicture(c.ability)}" alt="">
        <span class="text"><b>${c.title}</b><small>${has ? 'Already yours' : `<i>${checkName(c)}</i> DC ${DIFFICULTIES[c.difficulty].dc}, ${repeatText(c)}`}</small></span><i class="tick"></i></button></li>`;
    }).join('')}</ul>`).join('')}`, 'Done');
  form.onsubmit = (e) => e.preventDefault();
  form.addEventListener('click', (e) => {
    const button = e.target.closest('[data-chore]');
    if (!button || button.ariaDisabled === 'true') return;
    const chore = all[button.dataset.chore], had = added.get(chore);
    if (had) {
      added.delete(chore);
      commit({ ...state, quests: state.quests.filter((q) => q.id !== had) });
    } else {
      const id = newId();
      added.set(chore, id);
      tab = 'quests';
      commit({ ...state, quests: [...state.quests, { ...chore, id }] });
    }
    button.setAttribute('aria-pressed', !had);
  });
}

function questSheet(q) {
  const isNew = !q;
  const v = q ?? { title: '', ability: 'str', difficulty: 'medium', repeat: 'daily', days: [1, 2, 3, 4, 5] };
  const s = derive(state);
  const form = openSheet(isNew ? 'New quest' : 'Edit quest', `
    <label class="field" for="q-title">What do you want to do?</label>
    <input id="q-title" name="title" type="text" maxlength="80" autocomplete="off" enterkeyhint="done" value="${esc(v.title)}" aria-describedby="q-error">
    <p class="error" id="q-error" role="alert"></p>
    <fieldset><legend>Ability check</legend>${radios('ability', ABILITY_KEYS.map((k) => [k, `<img src="${abilityPicture(k)}" alt=""><b>${ABILITIES[k].name}</b><small>${signed(s.bonus[k])}</small>`]), v.ability, 'pick arts')}<p class="tip hint"></p></fieldset>
    <fieldset><legend>Difficulty class</legend>${radios('difficulty', Object.entries(DIFFICULTIES).map(([k, d]) => [k, `<b>${d.name}</b><small>DC ${d.dc}, ${d.xp} XP</small>`]), v.difficulty, 'pick seg')}</fieldset>
    <fieldset><legend>Repeats</legend>${radios('repeat', [['daily', '<b>Every day</b>'], ['days', '<b>Some days</b>'], ['once', '<b>Just once</b>']], v.repeat, 'pick seg')}
      <div class="pick days">${WEEK.map((d) => `<label><input type="checkbox" name="days" value="${d}" aria-label="${DAY_NAMES[d]}" ${v.days.includes(d) ? 'checked' : ''}><span>${DAY_NAMES[d].slice(0, 2)}</span></label>`).join('')}</div></fieldset>
    <button type="submit" class="primary">${isNew ? 'Add quest' : 'Save quest'}</button>
    ${isNew ? '' : `<button type="button" class="danger" data-act="delete" data-id="${q.id}">Delete quest</button>`}`);
  const title = $('#q-title', form), error = $('#q-error', form), days = $('.days', form);
  enterCloses(title);
  let chosen = !isNew; // guess the ability from the words until the person chooses one
  const read = () => {
    const f = new FormData(form);
    return { ...(q ?? { id: '' }), title: f.get('title').trim(), ability: f.get('ability'), difficulty: f.get('difficulty'), repeat: f.get('repeat'), days: f.getAll('days').map(Number) };
  };
  const sync = () => {
    const now = read();
    days.hidden = now.repeat !== 'days';
    $('.hint', form).textContent = now.title ? `Rolls ${checkName(now)}.` : `Good for: ${ABILITIES[now.ability].hint.toLowerCase()}`;
  };
  sync();
  form.addEventListener('change', (e) => { if (e.target.name === 'ability') chosen = true; error.textContent = ''; sync(); });
  title.addEventListener('input', () => {
    error.textContent = '';
    const guess = !chosen && guessAbility(title.value);
    if (guess) form.elements.ability.value = guess;
    sync();
  });
  form.onsubmit = (e) => {
    e.preventDefault();
    const next = { ...read(), id: q?.id ?? newId() };
    if (!next.title) { error.textContent = 'Give the quest a name first.'; title.focus(); return; }
    if (next.repeat === 'days' && !next.days.length) { error.textContent = 'Pick at least one day.'; $('input', days).focus(); return; }
    closeSheet();
    const moved = tab !== 'quests';
    tab = 'quests';
    commit(isNew ? { ...state, quests: [...state.quests, next] } : editQuest(state, next, shownDay, newId()).state);
    if (moved) scrollTo(0, 0);
    if (isNew && !isDue(state, next, shownDay)) toast('Quest added for its own days.');
  };
  if (isNew) title.focus();
}

function gearSheet(id) {
  const item = ITEMS[id], on = wearing(state)[item.slot] === id;
  const form = openSheet(item.name, `<img class="plateart item" src="${gearPicture(id)}" alt=""><article class="statblock"><h3>${item.name}</h3><p><i>${itemKind(item)}</i></p><hr>
    <p><b>Slot</b> ${SLOTS[item.slot]}</p><p><b>While worn</b> +${bonusOf(state, id)} to ${ABILITIES[item.ability].name} rolls</p><hr><p>${item.line}</p></article>
    <button type="submit" class="primary">${on ? 'Take it off' : 'Wear it'}</button>`);
  form.onsubmit = (e) => { e.preventDefault(); closeSheet(); commit(wear(state, id)); };
}

function petSheet() {
  const { pet } = hoard(state);
  const form = openSheet('Name your dragon', `<label class="field" for="p-name">Name</label>
    <input id="p-name" name="name" type="text" maxlength="20" autocomplete="off" enterkeyhint="done" value="${esc(pet.name)}">
    <button type="submit" class="primary">Save name</button>`);
  form.onsubmit = (e) => { e.preventDefault(); closeSheet(); commit({ ...state, hero: { ...state.hero, petName: $('#p-name', form).value.trim() } }); };
  $('#p-name', form).focus();
}

// The credit wording is the one the System Reference Document asks for.
function settingsSheet() {
  openSheet('Settings', `<button type="button" class="toggle" id="sound" role="switch" aria-checked="${soundOn()}" data-act="sound">Dice sounds<i></i></button>
    <button type="button" class="secondary" data-act="edit-hero">Edit character</button><button type="button" class="secondary" data-act="backup">Back up or restore</button>
    <h3 class="lbl line">Credits</h3><p class="fine">This work includes material from the System Reference Document 5.2.1 (\u201cSRD 5.2.1\u201d) by Wizards of the Coast LLC, available at <a href="https://www.dndbeyond.com/srd" target="_blank" rel="noopener">https://www.dndbeyond.com/srd</a>. The SRD 5.2.1 is licensed under the Creative Commons Attribution 4.0 International License, available at <a href="https://creativecommons.org/licenses/by/4.0/legalcode" target="_blank" rel="noopener">https://creativecommons.org/licenses/by/4.0/legalcode</a>.</p>
    <p class="fine">Road to Twenty adapts that material: rules are simplified and creatures and items are retold for chores. Compatible with fifth edition.</p>`, 'Done');
}

// ---- Making a hero

const facePicks = (h) => `<legend>Portrait</legend>${radios('face', faces(h.cls).map((i) => [i, `${portrait({ cls: h.cls, look: { face: i } })}<span class="sr">Portrait ${i + 1}</span>`]), faceOf(h), 'pick faces')}`;
const options = (table, value) => Object.entries(table).map(([k, v]) => `<option value="${k}" ${k === value ? 'selected' : ''}>${v.name}</option>`).join('');
const classField = (h) => `<fieldset><legend>Class</legend>${radios('cls', Object.entries(CLASSES).map(([k, c]) => [k, `${portrait({ cls: k, look: k === h.cls ? h.look : defaultLook })}<b>${c.name}</b>`, `style="--you:${accent(k)}"`]), h.cls, 'pick classes')}</fieldset>`;
const originFields = (h) => `<label class="field" for="h-name">Name</label>
    <input id="h-name" name="name" type="text" maxlength="24" autocomplete="off" enterkeyhint="done" value="${esc(h.name)}" aria-describedby="h-error"><p class="error" id="h-error" role="alert"></p>
    <fieldset id="h-faces">${facePicks(h)}</fieldset>
    <label class="field" for="h-species">Species</label><select id="h-species" name="species">${options(SPECIES, speciesOf(h))}</select><p class="tip" id="h-trait"></p>
    <label class="field" for="h-past">Background</label><select id="h-past" name="background">${h.background ? '' : '<option value="">Not chosen</option>'}${options(BACKGROUNDS, h.background)}</select><p class="tip" id="h-story"></p>`;
function readHero(form, look) {
  const f = new FormData(form);
  return { name: f.get('name').trim(), cls: f.get('cls'), look: { ...look, face: +(f.get('face') ?? 0) }, species: f.get('species'), ...(f.get('background') && { background: f.get('background') }) };
}
/** Keeps the portrait beside the form in step with it, and hands over a valid hero. */
function bindHeroForm(form, level, look, onDone) {
  let own = speciesOf(readHero(form, look)) !== paintedAs(readHero(form, look)); // a species picked by hand is kept when the portrait changes
  const paint = () => {
    const h = readHero(form, look), c = CLASSES[h.cls];
    document.documentElement.style.setProperty('--you', accent(h.cls));
    $('.preview', form).innerHTML = `<img src="${painting(h)}" alt=""><div><h2>${esc(h.name || c.name)}</h2><p>${origin(h)} <i>${classLine(h, level)}</i></p><p class="tip">${c.line} Best at ${c.skills.map((a) => ABILITIES[a].name).join(' and ')}.</p></div>`;
    const species = SPECIES[h.species], past = BACKGROUNDS[h.background];
    $('#h-trait', form).innerHTML = `<b>${species.trait}.</b> ${species.line}`;
    $('#h-story', form).innerHTML = past ? `<b>${past.trait}.</b> ${past.line}` : '';
    $('.classes input:checked + span .portrait', form).outerHTML = portrait(h);
  };
  paint();
  enterCloses($('#h-name', form));
  form.addEventListener('change', (e) => {
    if (e.target.name === 'species') own = true;
    if (e.target.name === 'cls') {
      const cls = e.target.value;
      $('#h-faces', form).innerHTML = facePicks({ cls, look: defaultLook });
      form.querySelectorAll('.classes label').forEach((l) => { $('.portrait', l).outerHTML = portrait({ cls: $('input', l).value }); });
    }
    if (!own && /cls|face/.test(e.target.name)) $('#h-species', form).value = paintedAs(readHero(form, look));
    paint();
  });
  form.addEventListener('input', (e) => { if (e.target.id === 'h-name') { $('#h-error').textContent = ''; $('.preview h2', form).textContent = e.target.value.trim() || CLASSES[readHero(form, look).cls].name; } });
  form.onsubmit = (e) => {
    e.preventDefault();
    const h = readHero(form, look);
    if (!h.name) { $('#h-error').textContent = 'Give your hero a name first.'; $('#h-name').focus(); return; }
    onDone(h, new FormData(form));
  };
}

function editHero() {
  const h = state.hero;
  const form = openSheet('Edit character', `<div class="preview"></div>${originFields(h)}${classField(h)}<button type="submit" class="primary">Save character</button>`);
  bindHeroForm(form, derive(state).level, h.look, (next) => { closeSheet(); commit({ ...state, hero: { ...h, ...next } }); });
}

const STARTERS = [
  { title: 'Make the bed', ability: 'dex', difficulty: 'easy' },
  { title: 'Wash the dishes', ability: 'con', difficulty: 'medium' },
  { title: 'Take out the bins', ability: 'str', difficulty: 'easy' },
  { title: 'Sort one pile of paper', ability: 'int', difficulty: 'easy' },
  { title: 'Plan tomorrow', ability: 'wis', difficulty: 'easy' },
  { title: 'Message a friend', ability: 'cha', difficulty: 'easy' },
];
const STEPS = ['Choose your class', 'Who are you?', 'Accept your first quests'];
function welcome() {
  tabs.hidden = true;
  document.body.className = 'on-welcome';
  const blank = { name: '', cls: 'fighter', look: defaultLook };
  view.innerHTML = `<form class="welcome" novalidate><header class="plain"><p class="lbl"></p><h1 tabindex="-1"></h1></header><div class="preview"></div>
    <section class="page step">${classField(blank)}</section><section class="page step">${originFields({ ...blank, background: 'soldier' in BACKGROUNDS ? 'soldier' : Object.keys(BACKGROUNDS)[0] })}</section>
    <section class="page step"><fieldset><legend>Each comes back every day</legend><div class="starters">${STARTERS.map((q, i) => `<label><input type="checkbox" name="starter" value="${i}" ${i < 3 ? 'checked' : ''}><span><img src="${abilityPicture(q.ability)}" alt=""><span class="text"><b>${q.title}</b><small><i>${checkName(q)}</i> DC ${DIFFICULTIES[q.difficulty].dc}</small></span><i class="tick"></i></span></label>`).join('')}</div></fieldset></section>
    <footer><button type="button" class="quiet" data-step="-1">Back</button><button type="button" class="primary" data-step="1">Next</button></footer></form>`;
  const form = $('form', view), steps = form.querySelectorAll('.step');
  let at = 0;
  const show = (n) => {
    at = n;
    steps.forEach((el, i) => { el.hidden = i !== n; });
    $('header .lbl', form).textContent = `Step ${n + 1} of ${STEPS.length}`;
    $('h1', form).textContent = STEPS[n];
    const [back, next] = form.querySelectorAll('footer button');
    back.textContent = n ? 'Back' : 'Restore a backup';
    next.textContent = n === 2 ? 'Begin the adventure' : 'Next';
    scrollTo(0, 0);
  };
  bindHeroForm(form, 1, defaultLook, (h, f) => {
    const quests = f.getAll('starter').map((i) => ({ ...STARTERS[i], id: newId(), repeat: 'daily', days: [] }));
    tab = 'quests';
    commit({ ...state, hero: { ...h, boosts: {} }, quests });
    scrollTo(0, 0);
  });
  const step = (by) => {
    if (at === 0 && by < 0) return backupSheet();
    if (at === 1 && by > 0 && !$('#h-name').value.trim()) { $('#h-error').textContent = 'Give your hero a name first.'; return $('#h-name').focus(); }
    if (at === 2 && by > 0) return form.requestSubmit();
    show(at + by);
    return $('h1', form).focus({ preventScroll: true });
  };
  form.addEventListener('click', (e) => { const b = e.target.closest('[data-step]'); if (b) step(+b.dataset.step); });
  show(0);
}

function removeQuest(id) {
  const index = state.quests.findIndex((q) => q.id === id);
  const q = state.quests[index];
  closeSheet();
  if (!q) return; // already deleted on another device
  commit({ ...state, quests: state.quests.filter((x) => x.id !== id) });
  toast('Quest deleted. You keep its XP.', 'Undo', () => commit({ ...state, quests: state.quests.toSpliced(index, 0, q) }));
}

function backupSheet() {
  const form = openSheet('Backup', `
    ${state.hero ? `<p>${store.kind === 'db' ? 'Your game is saved privately to your account.' : 'Your game is saved on this phone only. Save a backup somewhere safe now and then.'}</p>
    <button type="button" class="secondary" data-act="share">Save a backup file</button>
    <button type="button" class="quiet" data-act="copy">Copy it as text</button>` : ''}
    <label class="field" for="b-file">Restore from a file</label>
    <input id="b-file" type="file" accept=".txt,.json,text/plain,application/json">
    <label class="field" for="b-text">Or paste the copied text</label>
    <textarea id="b-text" name="text" rows="5" autocapitalize="off" spellcheck="false" aria-describedby="b-error"></textarea>
    <p class="error" id="b-error" role="alert"></p>
    <button type="submit" class="primary">${state.hero ? 'Replace this game' : 'Restore game'}</button>`);
  $('#b-file', form).onchange = async (e) => {
    const file = e.target.files[0];
    if (file) $('#b-text', form).value = await file.text();
    $('#b-error', form).textContent = '';
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    const next = parseBackup($('#b-text', form).value);
    if (!next) { $('#b-error', form).textContent = 'That is not a Road to Twenty backup. Choose the backup file, or paste the whole copied text.'; return; }
    const before = state;
    closeSheet();
    commit(next);
    toast('Game restored.', before.hero ? 'Undo' : null, () => commit(before));
  };
}
async function shareBackup() {
  const file = new File([JSON.stringify(state)], `road-to-twenty-${shownDay}.txt`, { type: 'text/plain' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); } catch (err) { if (err.name !== 'AbortError') toast('The backup was not saved.', 'Copy it instead', backupSheet); }
    return;
  }
  const link = Object.assign(document.createElement('a'), { href: URL.createObjectURL(file), download: file.name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}

// An iPhone keeps the Home Screen app's saves apart from Safari's, so a hero made in the browser would be left behind.
const inBrowserOnPhone = () => !window.claude && /iPhone|iPad|iPod/.test(navigator.userAgent)
  && !navigator.standalone && !matchMedia('(display-mode: standalone)').matches;
function installFirst() {
  tabs.hidden = true;
  document.body.className = 'on-welcome';
  const { hero } = state;
  view.innerHTML = `<section class="install"><img src="icons/icon-192.png" alt=""><h1>${hero ? `Take ${esc(hero.name)} with you` : 'Add it to your Home Screen first'}</h1>
    <p>${hero ? 'The Home Screen app keeps its own saves, so bring your hero across with a backup.' : 'The Home Screen app keeps its own saves. A hero you make here would not be in it.'}</p>
    ${hero ? '<button type="button" class="primary" data-act="share">Save a backup file</button>' : ''}
    <ol><li>Tap Share. On newer iPhones it is in the \u2022\u2022\u2022 menu.</li><li>Tap Add to Home Screen.</li><li>Open Road to Twenty from there${hero ? ' and tap Restore a backup' : ''}.</li></ol>
    <button type="button" class="quiet" data-act="stay">${hero ? 'Keep playing here' : 'Play in the browser instead'}</button></section>`;
}

/** The saved text cannot be read. It is kept aside, and the player can restore a backup or begin again. */
function damaged(raw) {
  view.innerHTML = `<div class="empty boot"><h2>Your saved game is damaged</h2><p>It could not be read on this phone. Restore a backup, or start again. The damaged copy is kept.</p>
    <button type="button" class="primary" data-act="backup">Restore a backup</button><button type="button" class="quiet" data-act="fresh">Start a new hero</button><button type="button" class="quiet" data-act="copy-damaged">Copy the damaged save</button></div>`;
  actions['copy-damaged'] = () => navigator.clipboard.writeText(raw).then(() => toast('Copied.'), () => toast('Copying is blocked here.'));
}

async function copyBackup() {
  const text = JSON.stringify(state);
  try {
    await navigator.clipboard.writeText(text);
    $('[data-act=copy]', sheetEl).textContent = 'Copied. Paste it into Notes';
  } catch {
    const box = $('#b-text', sheetEl);
    box.value = text;
    box.select();
    $('#b-error', sheetEl).textContent = 'Copying is blocked here. The text is selected above, so copy it by hand.';
  }
}

// ---- The roll

async function completeQuest(id) {
  const q = state.quests.find((x) => x.id === id);
  if (!q) return;
  const before = derive(state);
  const { state: next, entry, rerolled } = complete(state, q, shownDay, undefined, undefined, armed);
  const lucky = inspiration(next) && !inspiration(state);
  if (entry.inspired) armed = false;
  const after = derive(next);
  const foe = hoard(state).dragon, hit = hitFor(next, entry), foeAfter = hoard(next).dragon;
  if (!rerolled) { commit(next); toast(`Done again. Your roll of ${entry.die} stands.`); return; }

  state = next; // saved before the show, so closing the app mid-roll loses nothing; the screen behind catches up when it ends
  save();
  const up = after.level > before.level;
  const wins = [...prizes(hit), ...(up ? [() => levelUp(before, after)] : [])];
  const kept = entry.rolls.length > 1 ? `Rolled ${entry.rolls.join(' and ')}, kept ${entry.die}. ` : '';
  stage.className = 'rolling';
  stage.innerHTML = `<canvas></canvas><section class="dock frame"><div class="ask"><h2 id="stage-title">${esc(q.title)}</h2><p><i>${checkName(q)}</i> DC ${entry.dc}${entry.rolls.length > 1 ? `. ${entry.inspired ? 'Heroic Inspiration' : 'Advantage'}: two dice` : ''}</p></div><div class="result" aria-live="polite"></div></section>`;
  stage.showModal();
  play('flick');
  const dock = $('.dock', stage);
  const roll = rollDice($('canvas', stage), entry.rolls, dieColor(state.hero.cls), {
    still: calm.matches,
    onImpact: (force) => {
      play('knock', force);
      dock.animate([{ transform: 'none', easing: 'ease-out' }, { transform: `translateY(${7 * force}px)`, offset: 0.15 }, { transform: `translateY(${-2 * force}px)`, offset: 0.5 }, { transform: 'none' }], { duration: 320 });
    },
  });
  stage.onclick = () => roll.skip();
  await roll.finished;
  stage.onclick = null;
  if (!dock.isConnected) return; // closed mid-roll, and another roll is already on the stage
  if (!stage.open) { showWins(wins); return; }
  if (entry.outcome === 'crit') play('crit'); else if (entry.die === 1) play('fumble'); else if (entry.outcome === 'success') play('success');

  const told = lineFor(next, entry);
  const title = entry.die === 20 ? 'Natural 20!' : { crit: 'Critical success!', success: 'Success!', done: 'Quest done' }[entry.outcome];
  const extras = [hit.weak && 'Vulnerable, doubled', hit.trick > 0 && `+${hit.trick} ${trickFor(entry.day).name}`, hit.help > 0 && `+${hit.help} companion`].filter(Boolean);
  $('.result', stage).innerHTML = `<div class="math">${D20}<span>${sum(entry)} <small>${q.ability}</small></span><span class="eq">=</span><strong>${entry.total}</strong></div>
    <h3 class="${entry.outcome}">${title}<span>+${entry.xp} XP</span></h3>
    <p class="story">${told.act} <em>${told.result}</em></p>
    <div class="blow"><img src="${beastPicture(foe.id)}" alt=""><div><p><b>${hit.damage} damage</b> ${hit.slain.length ? `and ${foe.name} falls!` : `to ${foe.name}`}</p>${extras.length ? `<small>${extras.join(', ')}</small>` : ''}${hpBar(hit.slain.length ? { max: foe.max, left: 0 } : foeAfter, foe.left)}</div></div>
    ${kept || lucky ? `<p class="tip">${kept}${lucky ? 'A natural 1 earns you Heroic Inspiration.' : ''}</p>` : ''}
    <button type="button" class="primary">${hit.slain.length || hit.items.length || hit.pet ? 'Claim your reward' : up ? 'Level up' : 'Continue'}</button>`;
  const button = $('.result button', stage);
  button.focus({ preventScroll: true });
  button.onclick = () => showWins(wins);
}

const reveal = (src, cls = '') => `<div class="reveal ${cls}${calm.matches ? '' : ' in'}"><img src="${src}" alt=""></div>`;
/** The moments that follow a roll, one screen each: a beaten monster, found treasure, the pet growing. */
function prizes(hit) {
  const won = hoard(state), slain = [...hit.slain], list = [];
  const beast = (name) => { const d = won.slain.findLast((x) => x.name === name); return d; };
  const card = (id, bonus) => `<p class="kind">${itemKind(ITEMS[id])}</p><p><b>+${bonus} to ${ABILITIES[ITEMS[id].ability].name} rolls</b></p>`;
  for (const id of hit.items) {
    const item = ITEMS[id], foe = item.gold ? null : slain.shift();
    if (foe) list.push({ art: beastPicture(beast(foe).id), slain: true, over: 'Victory', title: `${foe} is beaten`, text: `<p>It drops something as it falls.</p>` });
    list.push({ id, art: gearPicture(id), cls: 'item', over: foe ? 'Treasure' : 'Golden find', title: item.name, text: `${card(id, bonusOf(state, id))}<p class="story">${item.line}</p>` });
  }
  for (const id of hit.polished) {
    const item = ITEMS[id], bonus = bonusOf(state, id), foe = slain.shift();
    list.push({ id: wearing(state)[item.slot] === id ? null : id, art: gearPicture(id), cls: 'item', slain: true, over: `${foe} is beaten`, title: `${item.name}, now +${bonus}`, text: `${card(id, bonus)}<p class="story">The elder\u2019s magic made it better.</p>` });
  }
  for (const name of slain) list.push({ art: beastPicture(beast(name).id), slain: true, over: 'Victory', title: `${name} is beaten`, text: '<p>It had nothing left to drop.</p>' });
  if (hit.pet) list.push({
    art: petPicture(hit.pet), over: won.pet.name || 'Companion',
    title: { egg: 'It guarded an egg', hatchling: 'The egg hatches', drake: 'It has grown', dragon: 'Fully grown' }[hit.pet],
    text: `<p>${hit.pet === 'egg' ? 'Finish quests to hatch it.' : `It now adds ${won.pet.help} damage to every hit.`}</p>`,
  });
  return list.map((p) => () => {
    if (p.slain) play('slain');
    stage.className = 'full';
    stage.innerHTML = `<div class="tray">${reveal(p.art, p.cls)}<p class="lbl">${p.over}</p><h2 id="stage-title">${esc(p.title)}</h2>${p.text}
      ${p.id ? '<button type="button" class="primary" data-act="won-wear">Wear it</button><button type="button" class="quiet" data-act="won-next">Put it in the pack</button>' : '<button type="button" class="primary" data-act="won-next">Continue</button>'}</div>`;
    stage.repaint = null;
    stage.won = p.id;
    if (!stage.open) stage.showModal();
    stage.scrollTop = 0;
    $('button', stage).focus({ preventScroll: true });
  });
}
let winsLeft = [];
function showWins(list) {
  const [first, ...rest] = list;
  winsLeft = rest;
  if (first) first(); else stage.close();
}

function levelUp(before, after) {
  const { hero } = state;
  const perks = perksFor(hero.cls).filter((p) => p.level > before.level && p.level <= after.level);
  let first = true;
  play('level');
  const paint = () => {
    const s = derive(state);
    stage.className = 'full';
    stage.innerHTML = `<div class="tray"><div class="ascend${first && !calm.matches ? ' in' : ''}"><img src="${painting(hero)}" alt="">${hex(s.level)}</div>
      <p class="lbl">Level up</p><h2 id="stage-title">${esc(hero.name)} reaches level ${s.level}</h2>
      ${perks.map((p) => `<p class="perk"><b>${p.name}.</b> ${p.text}${p.type === 'perk' ? ' <em>In play</em>' : ''}</p>`).join('')}
      <p>${s.points ? `${plural(s.points, 'ability point')} to spend. Tap one to raise it.` : 'Your legend grows.'}</p>
      ${abilityTiles(s, s.points > 0)}
      <button type="button" class="${s.points ? 'quiet' : 'primary'}" data-act="close-stage">${s.points ? 'Decide later' : 'Continue'}</button></div>`;
    if (first) stage.scrollTop = 0;
    first = false;
  };
  paint();
  if (!stage.open) stage.showModal();
  stage.repaint = paint;
}

/** A finished chapter names the hero. Told once, the next time the app opens. */
function chapterEnd() {
  const done = finishedChapters(state, shownDay).at(-1);
  if (!done || done.number <= (state.hero.told ?? 0)) return;
  commit({ ...state, hero: { ...state.hero, told: done.number } });
  stage.className = 'full';
  stage.innerHTML = `<div class="tray">${reveal(painting(state.hero), 'tall')}<p class="lbl">Chapter ${done.number} ends</p><h2 id="stage-title">${done.title}</h2><p class="story">${done.ending}</p>
    <p class="perk">They call you <b>${esc(state.hero.name)} ${done.epithet}</b>.</p>
    <button type="button" class="primary" data-act="close-stage">Turn the page</button>${store.kind === 'local' ? '<button type="button" class="quiet" data-act="share">Save a backup file</button>' : ''}</div>`;
  stage.repaint = null;
  stage.showModal();
}

function raise(k) {
  const before = state;
  commit(boost(state, k));
  if (stage.open) {
    stage.repaint?.();
    ($(`#boost-${k}`, stage) ?? $('.tile.can', stage) ?? $('[data-act=close-stage]', stage))?.focus({ preventScroll: true });
  } else toast(`${ABILITIES[k].name} is now ${derive(state).scores[k]}.`, 'Undo', () => commit({ ...state, hero: { ...state.hero, boosts: before.hero.boosts } }));
}

function reopenQuest(id) {
  const q = state.quests.find((x) => x.id === id);
  const day = shownDay; // Undo belongs to this day, even just past 4 am
  const { xp } = doneEntry(state, q, day);
  commit(reopen(state, q, day));
  toast(`Taken back. ${xp} XP returned.`, 'Undo', () => commit(complete(state, q, day).state));
}

// ---- Wiring

const actions = {
  quests: () => go('quests'),
  hero: () => go('hero'),
  beasts: () => go('beasts'),
  points: () => { part = 'abilities'; go('hero'); },
  part: (id) => { part = id; const y = scrollY; render(); scrollTo(0, Math.min(y, $('.parts').offsetTop)); },
  beast: beastSheet,
  gear: gearSheet,
  settings: settingsSheet,
  'name-pet': petSheet,
  'won-next': () => showWins(winsLeft),
  'won-wear': () => { commit(wear(state, stage.won)); showWins(winsLeft); },
  tale: () => { shownPages = 12; go('tale'); },
  earlier: () => { shownPages += 20; render(); },
  inspire: () => {
    const { open } = todayQuests();
    if (!armed && !open.some((q) => canInspire(state, q, shownDay))) { toast('No quest left today can use it.'); return; }
    armed = !armed;
    render();
    if (armed) toast('Your next roll uses two dice.');
  },
  new: choreSheet,
  own: () => questSheet(),
  sound: () => { setSound(!soundOn()); $('#sound').setAttribute('aria-checked', soundOn()); if (soundOn()) setTimeout(() => play('knock'), 120); },
  edit: (id) => questSheet(state.quests.find((q) => q.id === id)),
  complete: completeQuest,
  reopen: reopenQuest,
  delete: removeQuest,
  boost: raise,
  close: closeSheet,
  'close-stage': () => stage.close(),
  'edit-hero': editHero,
  backup: backupSheet,
  copy: copyBackup,
  share: shareBackup,
  stay: () => {
    try { localStorage.setItem('daily-quest-browser', 'yes'); } catch { /* it asks again next time */ }
    open();
  },
  fresh: () => welcome(),
  retry: () => location.reload(),
};
for (const type of ['pointerup', 'keydown']) document.addEventListener(type, wakeSound, true); // a browser only allows sound after a touch
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (el) actions[el.dataset.act](el.dataset.id);
  else if (e.target === sheetEl) closeSheet();
});

/** At 4 am, or when the app comes back to the front, move on to the new day. */
function checkDay() {
  if (document.hidden || shownDay === today() || stage.open || sheetEl.open) return;
  shownDay = today();
  render();
  if (state.hero) chapterEnd();
}
document.addEventListener('visibilitychange', checkDay);
setInterval(checkDay, 30000);
for (const el of [sheetEl, stage]) el.addEventListener('close', () => {
  if (state.hero && !$('.install, .welcome', view)) render(); // a roll changes the game behind it
  checkDay(); // the day may have turned while it was open
  refocus();
  if (unsaved) warnUnsaved(); // a message under a dialog cannot be seen
});

function open() {
  if (inBrowserOnPhone() && !recall('daily-quest-browser')) installFirst();
  else if (state.hero) { render(); chapterEnd(); } else welcome();
}
const takeIn = (remote) => {
  state = remote;
  if (state.hero && !$('.install', view)) render();
};

async function start() {
  try {
    store = await openStore();
    state = await store.load(takeIn);
  } catch (err) {
    if (err.damaged) { store.watch(takeIn); damaged(err.damaged); return; }
    view.innerHTML = `<div class="empty boot"><h2>Your game did not load</h2><p>Nothing is lost. Check your connection and that you are signed in, then try again.</p><button type="button" class="primary" data-act="retry">Try again</button></div>`;
    return;
  }
  open();
}
for (const k of ABILITY_KEYS) new Image().src = abilityPicture(k); // so that a new row never shows blank
start();
if ('serviceWorker' in navigator && !window.claude) {
  // A new version waits until every file is in, then takes over while the app is out of sight.
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) reg.update().catch(() => {});
      else if (reg.waiting && !stage.open && !sheetEl.open && state.hero) reg.waiting.postMessage('switch');
    });
  }).catch(() => {});
  const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && document.hidden) location.reload(); });
}
