import {
  ABILITIES, ABILITY_KEYS, CLASSES, DIFFICULTIES, MAX_SCORE, addDays, boost, canInspire, complete, doneEntry,
  editQuest, gameDay, guessAbility, inspiration, isDue, parseBackup, perksFor, reopen, sheet as derive, signed,
} from './rules.js';
import { empty, openStore } from './store.js';
import { defaultLook, faceOf, faces, portrait } from './hero.js';
import { ITEMS, SLOTS, bonusOf, hitFor, hoard, setsOffTrick, wear, wearing } from './hoard.js';
import { trickFor } from './tricks.js';
import { CHORES, hasChore } from './chores.js';
import { play, setSound, soundOn, wakeSound } from './sound.js';
import { epithet, finishedChapters, lineFor, pageFor, pages } from './tale.js';
import { rollDice } from './dice.js';
import { cardBack, describe, dragonFocus, dragonPicture, gearPicture, glyph, heroCard, petPicture, picture, prizeCard, questCard, spark, stamp, suitColor, suitStyle, titleClass } from './cards.js';
import { mountHand } from './hand.js';

const $ = (sel, root = document) => root.querySelector(sel);
const view = $('#view'), tabs = $('#tabs'), sheetEl = $('#sheet'), stage = $('#stage'), toastEl = $('#toast');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const today = () => gameDay(Date.now());
const dateOf = (day) => new Date(`${day}T12:00:00`);
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

const YOU = [321, 100, 81]; // the player's pink, as the die needs it: hue, saturation, lightness
const icon = (body) => `<svg viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
const ICONS = {
  hand: '<path d="M8.500 4.500l8-2.200 4.300 15.500-8 2.200z"/><path d="M6.800 5.500L3 7.200l5.200 13.300 2.300-1z"/>',
  list: '<path d="M3 5h4v4H3zm7 .500h11v3H10zM3 15h4v4H3zm7 .500h11v3H10z"/>',
  add: '<path d="M10.200 4h3.600v6.200H20v3.600h-6.200V20h-3.600v-6.200H4v-3.600h6.200z"/>',
  tale: '<path d="M2 5c3.600-1.300 6.700-.9 9 .8V20c-2.300-1.700-5.400-2.100-9-.8zM22 5c-3.600-1.300-6.700-.9-9 .8V20c2.300-1.700 5.400-2.100 9-.8z"/>',
  hero: '<path fill-rule="evenodd" d="M5 1.500h14v21H5zM12 5a3.500 3.500 0 100 7 3.500 3.500 0 000-7zm-5 14h10c0-3.500-2-5.500-5-5.500S7 15.500 7 19z"/>',
};

let state = empty();
let store = null;
let tab = 'quests';
let shownDay = today();
let mode = recall('daily-quest-view') === 'list' ? 'list' : 'hand';
let picked = null; // id of the card at the front of the hand
let dealt = false;
let hand = null;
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
    || (/^(slot|back)-/.test(id) && document.getElementById(`slot-${picked}`))
    || (!id && act && $(`[data-act="${act}"]`))
    || $('#play') || $('[data-act=new]', view) || $('[aria-current=page]', tabs);
  next?.focus({ preventScroll: true });
}

// ---- Screens

const xpText = (s) => (s.next === null ? `${s.xp} XP, top level` : `${s.next - s.xp} XP to level ${s.level + 1}`);
const xpBar = (s) => `<div class="xp" role="progressbar" aria-label="Experience" aria-valuemin="${s.floor}" aria-valuemax="${s.next ?? s.xp}" aria-valuenow="${s.xp}"><i style="transform:scaleX(${s.progress})"></i></div>`;

function topBar(s) {
  const { hero } = state;
  return `<header class="top"><button type="button" class="me" data-act="hero" aria-label="Open ${esc(hero.name)}, your hero">${portrait(hero)}</button>
    <div class="who"><h1>${esc(hero.name)}</h1><p>Level ${s.level} ${CLASSES[hero.cls].name}</p></div>
    <button type="button" class="pageno" data-act="tale" aria-label="Page ${pageFor(state, shownDay).number} of your tale"><small>Page</small><b>${pageFor(state, shownDay).number}</b></button>
    <div class="xprow">${xpBar(s)}${s.points ? `<button type="button" class="spend" data-act="hero">Spend ${plural(s.points, 'point')}</button>` : `<span>${xpText(s)}</span>`}</div></header>`;
}

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WEEK = [1, 2, 3, 4, 5, 6, 0];
function repeatText(q) {
  if (q.repeat === 'daily') return 'Every day';
  if (q.repeat === 'once') return 'Just once';
  return WEEK.filter((d) => q.days.includes(d)).map((d) => DAY_NAMES[d].slice(0, 3)).join(', ');
}

const noteFor = (q) => `${DIFFICULTIES[q.difficulty].name}. ${repeatText(q)}`;

function questRow(q, due = true) {
  const e = doneEntry(state, q, shownDay);
  const meta = e
    ? `${{ crit: 'Critical!', success: 'Success!', done: 'Done' }[e.outcome]} +${e.xp} XP`
    : `${DIFFICULTIES[q.difficulty].name}, ${DIFFICULTIES[q.difficulty].xp} XP. ${repeatText(q)}`;
  const sets = due && !e && setsOffTrick(state, q.ability, shownDay);
  const roll = !due ? '' : e
    ? `<button type="button" class="again" id="roll-${q.id}" data-act="reopen" data-id="${q.id}" aria-label="Take back ${esc(q.title)}, rolled ${e.die}">${stamp(e.die)}</button>`
    : `<button type="button" class="play" id="roll-${q.id}" data-act="complete" data-id="${q.id}" aria-label="Play ${esc(q.title)}">Play</button>`;
  return `<li class="quest${e ? ' done' : ''}">
    <button type="button" class="open" id="open-${q.id}" data-act="edit" data-id="${q.id}">
      <span class="chip" style="${suitStyle(q.ability)}">${glyph(q.ability)}</span><span class="sr">${ABILITIES[q.ability].name}.</span>
      <span class="text"><b>${esc(q.title)}</b><small>${meta}</small>${sets ? `<small class="setsoff">${spark}Sets off the trick</small>` : ''}</span>
    </button>${roll}</li>`;
}

const todayCards = () => {
  const due = state.quests.filter((q) => isDue(state, q, shownDay));
  return {
    open: due.filter((q) => !doneEntry(state, q, shownDay)),
    done: due.filter((q) => doneEntry(state, q, shownDay)).sort((a, b) => doneEntry(state, a, shownDay).at - doneEntry(state, b, shownDay).at),
    rest: state.quests.filter((q) => !due.includes(q) && q.repeat !== 'once'), // finished one-offs live in recent deeds
  };
};

const viewSwitch = () => `<button type="button" class="switch" id="switch" data-act="switch" aria-label="${mode === 'hand' ? 'Show as a list' : 'Show as cards'}">${icon(mode === 'hand' ? ICONS.list : ICONS.hand)}</button>`;

/** The dragon being fought. It is what the cards are thrown at, so the played ones lie in front of it. */
function fight(inner = '') {
  const { dragon } = hoard(state);
  return `<section class="fight" style="${suitStyle(dragon.weak)}" aria-label="${esc(dragon.name)}, ${dragon.left} of ${dragon.max} health, weak to ${ABILITIES[dragon.weak].name}"><img src="${dragonPicture(dragon.number)}" style="${dragonFocus(dragon.number)}" alt="" draggable="false">
    <p class="foe${dragon.name.length > 17 ? ' long' : ''}"><b>${dragon.name}</b><span>Weak to <i>${ABILITIES[dragon.weak].name}</i>${glyph(dragon.weak)}</span></p>${inner}${health(dragon)}</section>`;
}
const health = (d, from = d.left) => `<div class="hp" aria-hidden="true"><span><i style="transform:scaleX(${d.left / d.max});--from:${from / d.max}"></i></span><b>${d.left}</b></div>`;

const D20 = '<svg class="d20" viewBox="0 0 44 44" aria-hidden="true"><path class="body" d="M22 1.500l18 10.300v20.400L22 42.500 4 32.200V11.800z"/><path class="edge" d="M22 1.500v9M4 11.800l18-1.300 18 1.300M22 10.500L11 29h22zM4 11.800L11 29M40 11.800L33 29M4 32.200L11 29l11 13.500L33 29l7 3.200"/></svg>';
const token = () => (inspiration(state) ? `<button type="button" class="token" id="token" data-act="inspire" aria-pressed="${armed}" aria-label="Inspiration: roll two dice, keep the better">${D20}</button>` : '');

function listView(s) {
  const { open, done, rest } = todayCards();
  const group = (title, list, due) => (list.length ? `<h3>${title}</h3><ul>${list.map((q) => questRow(q, due)).join('')}</ul>` : '');
  return `${topBar(s)}<section class="page">${fight(trickFor(shownDay) ? `<p class="drop">${trickLine(trickFor(shownDay))}</p>` : '')}<div class="head"><h2>${open.length ? `${plural(open.length, 'card')} to play` : 'Nothing left to play'}</h2>${open.length ? token() : ''}${viewSwitch()}</div>
    ${open.length ? `<ul>${open.map((q) => questRow(q)).join('')}</ul>` : `<p class="tip">${done.length ? 'New cards at 4 am.' : 'Add a quest to start your hand.'}</p>`}
    ${group('On the table', done, true)}${group('On other days', rest, false)}</section>`;
}

const trickLine = (trick) => `<b>${trick.name}</b> ${trick.line}`;
function tableView(open, done) {
  const trick = trickFor(shownDay);
  if (!done.length) {
    const words = state.log.length < 3 ? 'Done one? Flick its card at the dragon'
      : trick ? trickLine(trick) : pageFor(state, shownDay).rest ?? hoard(state).dragon.line;
    return `<div class="table"><p class="drop">${open.length ? words : ''}</p></div>`;
  }
  return `<div class="table">${trick && open.length ? `<button type="button" class="trick" id="trick" data-act="trick" aria-label="Today\u2019s trick: ${trick.name}">${spark}<span>${trick.name}</span></button>` : ''}<ul class="played${open.length ? '' : ' full'}" aria-label="On the table" style="--n:${done.length}">${done.map((q, i) => {
    const e = doneEntry(state, q, shownDay);
    return `<li style="--tilt:${((i * 47) % 13) - 6}deg"><button type="button" id="back-${q.id}" data-act="reopen" data-id="${q.id}" aria-label="Take back ${esc(q.title)}, rolled ${e.die}, ${e.xp} XP">${questCard(q, '', e.die)}</button></li>`;
  }).join('')}</ul></div>`;
}

function handView(s) {
  const { open, done, rest } = todayCards();
  let low;
  if (open.length) {
    const front = open.find((q) => q.id === picked) ?? open[0];
    picked = front.id;
    const sets = (q) => setsOffTrick(state, q.ability, shownDay);
    low = `<div class="hand" role="group" aria-label="Your hand">${open.map((q) => `<button type="button" class="slot" id="slot-${q.id}" aria-label="${esc(describe(q))}${sets(q) ? '. Sets off today\u2019s trick' : ''}">${questCard(q, noteFor(q), 0, sets(q))}</button>`).join('')}</div>
      <div class="acts"><span class="lead">${token()}<span class="count${inspiration(state) ? ' sr' : ''}" aria-live="polite"></span></span><button type="button" class="primary" id="play" data-act="play">Play card</button>${viewSwitch()}</div>`;
  } else {
    const earned = done.reduce((sum, q) => sum + doneEntry(state, q, shownDay).xp, 0);
    low = done.length
      ? `<div class="over"><h2>Hand played out</h2><p class="story">${pageFor(state, shownDay).close ?? ''}</p><p>${earned} XP today. New cards at 4 am.</p><div class="foot"><button type="button" class="quiet" data-act="new">Take on one more</button>${viewSwitch()}</div></div>`
      : `<div class="over">${cardBack()}<h2>${rest.length ? 'No cards today' : 'Your hand is empty'}</h2><p>${rest.length ? `${plural(rest.length, 'quest')} waiting for other days.` : 'Add one thing you want to get done.'}</p><button type="button" class="primary" data-act="new">Make a card</button>${rest.length ? viewSwitch() : ''}</div>`;
  }
  return `<div class="game">${topBar(s)}${fight(tableView(open, done))}${low}</div>`;
}

function showFront() {
  const { open } = todayCards();
  const i = Math.max(0, open.findIndex((q) => q.id === picked));
  const count = $('.count', view);
  if (!count) return;
  count.textContent = `${i + 1} of ${open.length}`;
  const can = canInspire(state, open[i], shownDay), using = armed && can;
  $('#play').textContent = using ? 'Roll two dice' : 'Play card';
  $('#play').setAttribute('aria-label', `Play ${open[i].title}${using ? ' with two dice' : ''}`);
  const coin = $('#token');
  if (coin) { coin.setAttribute('aria-pressed', using); coin.setAttribute('aria-disabled', !can); }
  $('.game', view).style.setProperty('--glow', suitColor(open[i].ability));
  view.querySelectorAll('.slot').forEach((slot, n) => { if (n === i) slot.setAttribute('aria-current', 'true'); else slot.removeAttribute('aria-current'); });
}

function wireHand() {
  const el = $('.hand', view);
  hand = null;
  if (!el) return;
  const { open } = todayCards();
  hand = mountHand(el, {
    index: open.findIndex((q) => q.id === picked),
    calm: calm.matches,
    deal: !dealt,
    onIndex: (i) => { picked = open[i].id; showFront(); },
    onPlay: (i, slot) => completeQuest(open[i].id, slot),
    onOpen: (i) => questSheet(open[i]),
  });
  dealt = true;
  showFront();
}

function abilityList(s, canBoost) {
  const { skills } = CLASSES[state.hero.cls];
  return `<div class="abilities">${ABILITY_KEYS.map((k) => {
    const inner = `<span class="chip">${glyph(k)}</span><span class="aname">${ABILITIES[k].name}${skills.includes(k) ? '<small>Trained</small>' : ''}${s.gear[k] ? `<small>Gear +${s.gear[k]}</small>` : ''}</span>
      <strong>${s.scores[k]}</strong><span class="mod">${signed(s.bonus[k])}<span class="sr"> to rolls</span></span><span class="track" style="--p:${s.scores[k] / 20}"></span>`;
    return canBoost && s.scores[k] < MAX_SCORE
      ? `<button type="button" class="ability can" style="${suitStyle(k)}" id="boost-${k}" data-act="boost" data-id="${k}" aria-label="Raise ${ABILITIES[k].name} from ${s.scores[k]} to ${s.scores[k] + 1}">${inner}</button>`
      : `<div class="ability" style="${suitStyle(k)}">${inner}</div>`;
  }).join('')}</div>`;
}

function heroView(s) {
  const { hero } = state;
  const known = epithet(state, shownDay);
  const won = hoard(state), on = wearing(state);
  const deeds = state.log.filter((e) => !e.undone).slice().sort((a, b) => b.at - a.at).slice(0, 12);
  const when = (day) => (day === shownDay ? 'Today' : day === addDays(shownDay, -1) ? 'Yesterday'
    : new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(dateOf(day)));
  return `<header class="herohead"><div class="doll">${slot('head', on)}${slot('hand', on)}${heroCard(hero, s.level, s.tier)}${slot('back', on)}${slot('off', on)}</div><h1${known ? '' : ' class="sr"'}><span class="sr">${esc(hero.name)}</span> ${known ?? ''}</h1><p>Level ${s.level} ${CLASSES[hero.cls].name}</p>
      <div class="xprow">${xpBar(s)}<span>${xpText(s)}</span></div></header>
    <section class="page">
      ${petView(won.pet)}
      <h2>Gear</h2>
      <p class="tip">${won.items.length} of ${Object.keys(ITEMS).length} found. ${won.items.length ? 'Tap a piece to look at it or wear it.' : 'Each dragon you beat drops a piece.'}</p>
      <ul class="bag">${Object.keys(ITEMS).map((id) => (won.items.includes(id)
        ? `<li><button type="button" id="gear-${id}" data-act="gear" data-id="${id}" class="${on[ITEMS[id].slot] === id ? 'worn' : ''}" aria-label="${ITEMS[id].name}, +${bonusOf(state, id)}${on[ITEMS[id].slot] === id ? ', worn' : ''}"><img src="${gearPicture(id)}" alt="">${won.polish[id] ? `<b>+${bonusOf(state, id)}</b>` : ''}</button></li>`
        : `<li class="unknown"><img src="${gearPicture(id)}" alt="Not found yet"></li>`)).join('')}</ul>
      ${won.slain.length ? `<h2>${plural(won.slain.length, 'dragon')} beaten</h2><ul class="trophies">${trophies(won.slain)}</ul>` : ''}
      <h2>${s.points ? `${plural(s.points, 'point')} to spend` : 'Abilities'}</h2>
      <p class="tip">${s.points ? 'Tap an ability to raise it. Every two points add +1 to its rolls.' : `You get a point each level. Training adds ${signed(s.prof)}.`}</p>
      ${abilityList(s, s.points > 0)}
      <h2>Class perks</h2>
      <ol class="perks">${perksFor(hero.cls).map((p) => `<li class="${s.level >= p.level ? 'got' : ''}"><span class="lv"><small>Level</small>${p.level}</span><div><b>${p.name}</b><p>${p.text}</p></div>${s.level >= p.level ? '<em>Active</em>' : ''}</li>`).join('')}</ol>
      <h2>Recent deeds</h2>
      ${deeds.length ? `<ul class="deeds">${deeds.map((e) => `<li><span class="chip" style="${suitStyle(e.ability)}">${glyph(e.ability)}</span><span class="what">${esc(e.title)}<small>${when(e.day)}, rolled ${e.die}</small></span><b>+${e.xp} XP</b></li>`).join('')}</ul>` : '<p class="tip">Nothing yet. Your finished quests will be listed here.</p>'}
      <button type="button" class="toggle" id="sound" role="switch" aria-checked="${soundOn()}" data-act="sound">Dice and card sounds<i></i></button>
      <div class="row"><button type="button" class="secondary" data-act="edit-hero">Edit hero</button><button type="button" class="secondary" data-act="backup">Back up or restore</button></div>
    </section>`;
}

const slot = (name, on) => (on[name]
  ? `<button type="button" class="gearslot" style="grid-area:${name}" data-act="gear" data-id="${on[name]}" id="slot-${name}" aria-label="${SLOTS[name]}: ${ITEMS[on[name]].name}"><img src="${gearPicture(on[name])}" alt=""></button>`
  : `<span class="gearslot" style="grid-area:${name}">${SLOTS[name]}</span>`);

const STAGE_NAMES = { egg: 'Dragon egg', hatchling: 'Hatchling', drake: 'Drake', dragon: 'Dragon' };
const petName = (pet) => pet.name || STAGE_NAMES[pet.stage];
function petView(pet) {
  if (!pet) return '';
  return `<article class="petbox"><img src="${petPicture(pet.stage)}" alt=""><div><h2>${esc(petName(pet))}</h2>
    <p>${pet.name ? `${STAGE_NAMES[pet.stage]}. ` : ''}${pet.help ? `Adds ${pet.help} damage to every hit.` : 'Warm to the touch.'}</p>
    ${pet.next ? `<p>${pet.quests} of ${pet.next} quests until it ${pet.stage === 'egg' ? 'hatches' : 'grows'}</p><div class="xp" aria-hidden="true"><i style="transform:scaleX(${pet.quests / pet.next})"></i></div>` : '<p>Fully grown.</p>'}
    <button type="button" class="link" id="name-pet" data-act="name-pet">${pet.name ? 'Rename' : 'Give it a name'}</button></div></article>`;
}

/** One tile for each kind of dragon, latest first, with how many times it was beaten. */
function trophies(slain) {
  const kinds = new Map();
  for (const d of slain) {
    const kind = dragonPicture(d.number), n = (kinds.get(kind)?.n ?? 0) + 1;
    kinds.delete(kind);
    kinds.set(kind, { n, name: d.name });
  }
  return [...kinds].reverse().map(([src, { n, name }]) => `<li><img src="${src}" alt=""><small>${name}${n > 1 ? `, ${n} times` : ''}</small></li>`).join('');
}

function gearSheet(id) {
  const item = ITEMS[id], on = wearing(state)[item.slot] === id;
  const form = openSheet(item.name, `<div class="gearbig"><img src="${gearPicture(id)}" alt=""></div><p class="story">${item.line}</p>
    <p class="tip">${SLOTS[item.slot]}. +${bonusOf(state, id)} to ${ABILITIES[item.ability].name} rolls while worn.</p>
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

function pageView(page, over) {
  return `<article class="leaf"><p class="no">Page ${page.number}</p><h3>${page.title}</h3>${page.rest ? `<p class="rest">${page.rest}</p>` : ''}<p>${page.open}</p>
    ${page.lines.map((l) => `<p class="line"><span class="chip" style="${suitStyle(l.ability)}">${glyph(l.ability)}</span><span><small>${esc(l.quest)}</small>${l.act} <em class="${l.turn}">${l.result}</em></span></p>`).join('')}
    ${over && page.close ? `<p>${page.close}</p>` : ''}</article>`;
}

function taleView() {
  const now = pageFor(state, shownDay), all = pages(state).filter((p) => p.day < shownDay).reverse();
  const ends = new Map(finishedChapters(state, shownDay).map((c) => [c.number, c]));
  const list = [now, ...all].slice(0, shownPages);
  const last = now.lines.at(-1) ?? all[0]?.lines.at(-1);
  let chapter = 0;
  return `<header class="talehead"><img src="${picture(last?.ability ?? CLASSES[state.hero.cls].skills[0])}" alt=""><h1>The tale of ${esc(state.hero.name)}</h1></header>
    <section class="page tale">${list.map((p) => {
      const turn = p.chapter.number !== chapter, end = ends.get(p.chapter.number);
      chapter = p.chapter.number;
      return `${turn ? `<h2><small>Chapter ${p.chapter.number}</small>${p.chapter.title}</h2>${end ? `<p class="ending">${end.ending} They called you ${esc(state.hero.name)} ${end.epithet}.</p>` : ''}` : ''}${pageView(p, p.day < shownDay || !todayCards().open.length)}`;
    }).join('')}
    ${all.length + 1 > shownPages ? '<button type="button" class="secondary" data-act="earlier">Show earlier pages</button>' : ''}</section>`;
}

function render() {
  if (!state.hero) return;
  const focused = document.activeElement !== document.body;
  const s = derive(state);
  view.innerHTML = tab === 'hero' ? heroView(s) : tab === 'tale' ? taleView() : mode === 'hand' ? handView(s) : listView(s);
  document.body.classList.toggle('fixed', tab === 'quests' && mode === 'hand');
  wireHand();
  tabs.hidden = false;
  tabs.innerHTML = `
    <button type="button" id="tab-quests" data-act="quests" ${tab === 'quests' ? 'aria-current="page"' : ''}>${icon(ICONS.hand)}Today</button>
    <button type="button" id="tab-tale" data-act="tale" ${tab === 'tale' ? 'aria-current="page"' : ''}>${icon(ICONS.tale)}Tale</button>
    <button type="button" id="tab-new" class="add" data-act="new">${icon(ICONS.add)}New quest</button>
    <button type="button" id="tab-hero" data-act="hero" ${tab === 'hero' ? 'aria-current="page"' : ''}>${icon(ICONS.hero)}Hero</button>`;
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
  const form = openSheet('Add chores', `<button type="button" class="secondary" data-act="own">Write your own</button>
    ${CHORES.map((r) => `<h3>${r.room}</h3><ul class="chores">${r.chores.map((c) => {
      const has = hasChore(state, c);
      return `<li><button type="button" data-chore="${all.indexOf(c)}" aria-pressed="${has}" ${has ? 'aria-disabled="true"' : ''}><span class="chip" style="${suitStyle(c.ability)}">${glyph(c.ability)}</span>
        <span class="text"><b>${c.title}</b><small>${has ? 'Already yours' : `${DIFFICULTIES[c.difficulty].name}, ${DIFFICULTIES[c.difficulty].xp} XP. ${repeatText(c)}`}</small></span><i></i></button></li>`;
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
      if (added.size === 1) picked = id;
      tab = 'quests';
      commit({ ...state, quests: [...state.quests, { ...chore, id }] });
    }
    button.setAttribute('aria-pressed', !had);
  });
}

function questSheet(q) {
  const isNew = !q;
  const v = q ?? { title: '', ability: 'str', difficulty: 'medium', repeat: 'daily', days: [1, 2, 3, 4, 5] };
  const form = openSheet(isNew ? 'New quest' : 'Edit quest', `<div class="making" aria-hidden="true"></div>
    <label class="field" for="q-title">What do you want to do?</label>
    <input id="q-title" name="title" type="text" maxlength="80" autocomplete="off" enterkeyhint="done" value="${esc(v.title)}" aria-describedby="q-error">
    <p class="error" id="q-error" role="alert"></p>
    <fieldset><legend>It trains</legend>${radios('ability', ABILITY_KEYS.map((k) => [k, `${glyph(k)}<b>${ABILITIES[k].name}</b>`, `style="${suitStyle(k)}"`]), v.ability, 'pick suits')}<p class="tip hint"></p></fieldset>
    <fieldset><legend>Difficulty</legend>${radios('difficulty', Object.entries(DIFFICULTIES).map(([k, d]) => [k, `<b>${d.name}</b><small>${d.xp} XP</small>`]), v.difficulty, 'pick seg')}</fieldset>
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
  let face = '';
  const sync = () => {
    const now = read();
    const shown = now.title || 'Your quest';
    const next = [now.ability, now.difficulty, noteFor(now)].join();
    if (next === face) { // only the words changed: leave the picture alone
      const words = $('.making .title', form);
      words.textContent = shown;
      words.className = titleClass(shown);
      return;
    }
    face = next;
    days.hidden = now.repeat !== 'days';
    $('.hint', form).textContent = `Good for: ${ABILITIES[now.ability].hint.toLowerCase()}`;
    $('.making', form).innerHTML = questCard({ ...now, title: shown }, noteFor(now));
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
    const due = isDue(state, next, shownDay);
    if (isNew && due) picked = next.id;
    if (isNew) commit({ ...state, quests: [...state.quests, next] });
    else {
      const edited = editQuest(state, next, shownDay, newId());
      if (picked === q.id) picked = edited.id;
      commit(edited.state);
    }
    if (moved) scrollTo(0, 0);
    if (isNew && !due) toast('Quest added for its own days.');
  };
  if (isNew) title.focus();
}

function removeQuest(id) {
  const index = state.quests.findIndex((q) => q.id === id);
  const q = state.quests[index];
  closeSheet();
  if (!q) return; // already deleted on another device
  commit({ ...state, quests: state.quests.filter((x) => x.id !== id) });
  toast('Quest deleted. You keep its XP.', 'Undo', () => commit({ ...state, quests: state.quests.toSpliced(index, 0, q) }));
}

const facePicks = (h) => (faces(h.cls).length < 2 ? '' : `<legend>Portrait</legend>${radios('face', faces(h.cls).map((i) => [i, `${portrait({ cls: h.cls, look: { face: i } })}<span class="sr">Portrait ${i + 1}</span>`]), faceOf(h), 'pick faces')}`);
function heroFields(h) {
  return `<label class="field" for="h-name">Name</label>
    <input id="h-name" name="name" type="text" maxlength="24" autocomplete="off" enterkeyhint="done" value="${esc(h.name)}" aria-describedby="h-error"><p class="error" id="h-error" role="alert"></p>
    <fieldset><legend>Class</legend>${radios('cls', Object.entries(CLASSES).map(([k, c]) => [k, `${portrait({ cls: k, look: k === h.cls ? h.look : defaultLook })}<b>${c.name}</b>`]), h.cls, 'pick classes')}</fieldset>
    <fieldset id="h-faces">${facePicks(h)}</fieldset>`;
}
function readHero(form, look) {
  const f = new FormData(form);
  return { name: f.get('name').trim(), cls: f.get('cls'), look: { ...look, face: +(f.get('face') ?? 0) } };
}
/** Keeps the portrait beside the form in step with it, and hands over a valid hero. */
function bindHeroForm(form, box, { level, tier }, look, onDone) {
  const paint = () => {
    const h = readHero(form, look);
    box.innerHTML = `${heroCard(h, level, tier)}<p>${CLASSES[h.cls].line} Trained in ${CLASSES[h.cls].skills.map((a) => ABILITIES[a].name).join(' and ')}.</p>`;
    $('.classes input:checked + span .portrait', form).outerHTML = portrait(h);
  };
  paint();
  enterCloses($('#h-name', form));
  form.addEventListener('change', (e) => {
    if (e.target.name === 'cls') {
      const cls = e.target.value;
      $('#h-faces', form).innerHTML = facePicks({ cls, look: defaultLook });
      form.querySelectorAll('.classes label').forEach((l) => { $('.portrait', l).outerHTML = portrait({ cls: $('input', l).value }); });
    }
    paint();
  });
  form.addEventListener('input', () => { $('#h-error').textContent = ''; });
  form.onsubmit = (e) => {
    e.preventDefault();
    const h = readHero(form, look);
    if (!h.name) { $('#h-error').textContent = 'Give your hero a name first.'; $('#h-name').focus(); return; }
    onDone(h, new FormData(form));
  };
}

function editHero() {
  const form = openSheet('Edit hero', `<div class="preview"></div>${heroFields(state.hero)}<button type="submit" class="primary">Save hero</button>`);
  bindHeroForm(form, $('.preview', form), derive(state), state.hero.look, (h) => { closeSheet(); commit({ ...state, hero: { ...state.hero, ...h } }); });
}

const STARTERS = [
  { title: 'Make the bed', ability: 'dex', difficulty: 'easy' },
  { title: 'Wash the dishes', ability: 'con', difficulty: 'medium' },
  { title: 'Take out the bins', ability: 'str', difficulty: 'easy' },
  { title: 'Sort one pile of paper', ability: 'int', difficulty: 'easy' },
  { title: 'Plan tomorrow', ability: 'wis', difficulty: 'easy' },
  { title: 'Message a friend', ability: 'cha', difficulty: 'easy' },
];
function welcome() {
  tabs.hidden = true;
  document.body.classList.remove('fixed');
  view.innerHTML = `<form class="welcome" novalidate><header><h1>Who are you playing?</h1><div class="preview"></div></header>
    <section class="page">${heroFields({ name: '', cls: 'fighter', look: defaultLook })}
      <fieldset><legend>Your first cards, every day</legend><div class="pick starters">${STARTERS.map((q, i) => `<label><input type="checkbox" name="starter" value="${i}" ${i < 3 ? 'checked' : ''}><span><span class="chip" style="${suitStyle(q.ability)}">${glyph(q.ability)}</span><b>${q.title}</b></span></label>`).join('')}</div></fieldset>
      <button type="submit" class="primary">Deal me in</button>
      <button type="button" class="quiet" data-act="backup">Restore a backup</button></section></form>`;
  const form = $('form', view);
  bindHeroForm(form, $('.preview', form), { level: 1, tier: 1 }, defaultLook, (h, f) => {
    const quests = f.getAll('starter').map((i) => ({ ...STARTERS[i], id: newId(), repeat: 'daily', days: [] }));
    tab = 'quests';
    commit({ ...state, hero: { ...h, boosts: {} }, quests });
    scrollTo(0, 0);
  });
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
  document.body.classList.remove('fixed');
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

const FLIGHT = 280; // ms

/** Keyframes for a card travelling home from `off` pixels away, starting at the speed `v` (px/s) it was thrown with. */
function flight(off, scale, v = { x: 0, y: 0 }, tilt = 0) {
  const T = FLIGHT / 1000, STEPS = 14;
  const pull = (d, speed, w, t) => (d + (speed + w * d) * t) * Math.exp(-w * t);
  const home = (d, speed, w, t) => pull(d, speed, w, t) - pull(d, speed, w, T) * (t / T);
  return Array.from({ length: STEPS + 1 }, (_, i) => {
    const t = (i / STEPS) * T;
    // Up leads and sideways follows, which bends the path into an arc; a sideways throw makes the card lean.
    return { transform: `translate(${home(off.x, v.x, 20, t)}px, ${home(off.y, v.y, 26, t)}px) rotate(${tilt + home(-tilt, v.x * 0.2, 20, t)}deg) scale(${1 + home(scale - 1, 0, 22, t)})` };
  });
}

/** The played card drops from where it was onto its place on the table; the die that struck it becomes its stamp. */
function landCard(id, from, die) {
  const card = document.getElementById(`back-${id}`)?.querySelector('.card');
  if (!card || calm.matches) return;
  const li = card.closest('li'), mark = $('.stamp', card);
  const c = card.getBoundingClientRect(), m = mark.getBoundingClientRect();
  const x = c.x + c.width / 2, y = c.y + c.height / 2;
  const scale = from.width / card.offsetWidth;
  // The table card has no title plate, so match the tops: the picture then stays in register.
  const off = { x: from.x + from.width / 2 - x, y: from.y + (card.offsetHeight * scale) / 2 - y };
  li.style.zIndex = 60;
  li.animate(flight(off, scale, undefined, parseFloat(li.style.getPropertyValue('--tilt'))), { duration: FLIGHT }).onfinish = () => { li.style.zIndex = ''; };
  if (!die) return;
  const art = mark.parentElement;
  art.style.overflow = 'visible'; // the die hung over the edge of the picture, so its stamp starts there too
  art.firstElementChild.style.borderRadius = 'inherit';
  const dx = (die.x - x - off.x) / scale - (m.x + m.width / 2 - x), dy = (die.y - y - off.y) / scale - (m.y + m.height / 2 - y);
  mark.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${die.r / (mark.clientWidth * 0.477 * scale)})` }, { transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.4,1.25,.6,1)' }).onfinish = () => { art.style.overflow = ''; };
}

async function completeQuest(id, slot) {
  const q = state.quests.find((x) => x.id === id);
  const before = derive(state);
  const from = slot?.isConnected ? slot.getBoundingClientRect() : null;
  const { open } = todayCards();
  const at = open.findIndex((x) => x.id === id);
  picked = (open[at + 1] ?? open[at - 1])?.id ?? null;
  const side = open[at + 1] ? 1 : -1;
  const { state: next, entry, rerolled } = complete(state, q, shownDay, undefined, undefined, armed);
  const lucky = inspiration(next) && !inspiration(state);
  if (entry.inspired) armed = false;
  const after = derive(next);
  const foe = hoard(state).dragon, hit = hitFor(next, entry), foeAfter = hoard(next).dragon;
  commit(next); // saved before the show, so closing the app mid-roll loses nothing
  if (!rerolled) {
    toast(`Played again. Your roll of ${entry.die} stands.`);
    if (from) { landCard(id, from); hand?.close(side); }
    return;
  }

  const wins = [...prizes(hit), ...(after.level > before.level ? [() => levelUp(before, after)] : [])];
  stage.innerHTML = `<div class="tray"><h2 class="sr" id="stage-title">Rolling for ${esc(q.title)}</h2><div class="felt"><div class="thrown">${questCard(q, noteFor(q))}</div><canvas></canvas></div>
    <div class="result" aria-live="polite"></div></div>`;
  stage.showModal();
  play('flick');
  const card = $('.thrown', stage);
  if (from && !calm.matches) {
    const to = card.getBoundingClientRect();
    const off = { x: from.x + from.width / 2 - to.x - to.width / 2, y: from.y + from.height / 2 - to.y - to.height / 2 };
    card.animate(flight(off, from.width / to.width, slot.flick), { duration: FLIGHT });
  }
  const roll = rollDice($('canvas', stage), entry.rolls, YOU, {
    still: calm.matches,
    // Down within two frames, then a slower recoil. Added to the flight, in case a tap brings the die down early.
    onImpact: (force, way) => { play('knock', force); card.animate([
      { transform: 'none', easing: 'ease-out' },
      { transform: `translateY(${12 * force}px) rotate(${3 * force * way}deg) scale(${1 - 0.045 * force})`, offset: 0.1, easing: 'ease-in-out' },
      { transform: `translateY(${-4 * force}px) rotate(${-1.2 * force * way}deg) scale(${1 + 0.008 * force})`, offset: 0.5, easing: 'ease-in-out' },
      { transform: 'none' },
    ], { duration: 380, composite: 'add' }); },
  });
  stage.onclick = () => roll.skip();
  await roll.finished;
  stage.onclick = null;
  if (!card.isConnected) return; // closed mid-roll, and another card is already on the stage
  if (!stage.open) { showWins(wins); return; }
  $('#stage-title', stage).remove();
  if (entry.outcome === 'crit') play('crit'); else if (entry.die === 1) play('fumble'); else if (entry.outcome === 'success') play('success');

  const told = lineFor(next, entry);
  const title = { crit: 'Critical success!', success: 'Success!', done: 'Quest done' }[entry.outcome];
  const kept = entry.rolls.length > 1 ? `Rolled ${entry.rolls.join(' and ')}, kept ${entry.die}. ` : '';
  const why = entry.outcome === 'crit' ? 'Double XP.'
    : `${entry.die} ${entry.bonus < 0 ? '\u2212' : '+'} ${Math.abs(entry.bonus)} ${ABILITIES[q.ability].name} = ${entry.total}. ${entry.outcome === 'success' ? `Beats ${entry.dc}` : `Needed ${entry.dc} for a bonus`}.`;
  const up = after.level > before.level;
  $('.result', stage).innerHTML = `<h2 id="stage-title" class="${entry.outcome}">${title}</h2><p class="story">${told.act} <em>${told.result}</em></p>
    <p class="gain">+${entry.xp} XP</p>
    <div class="blow" style="${suitStyle(foe.weak)}"><img src="${dragonPicture(foe.number)}" alt=""><div><p><b>${hit.damage} damage</b>${hit.weak ? ' <em>Weak spot!</em>' : ''}${hit.trick > 0 ? ` <em class="bonus">+${hit.trick} ${trickFor(entry.day).name}</em>` : ''}</p>${health(hit.slain.length ? { max: foe.max, left: 0 } : foeAfter, foe.left)}<small>${foe.name}${hit.slain.length ? ' is beaten!' : ''}</small></div></div>
    <p class="sum">${kept}${why}</p>${lucky ? `<p class="lucky">${D20}You gain Inspiration</p>` : ''}
    <button type="button" class="primary" autofocus>${hit.slain.length || hit.items.length || hit.pet ? 'See what you won' : up ? 'Level up' : 'Next card'}</button>`;
  const button = $('.result button', stage);
  if (!wins.length && !todayCards().open.length) button.textContent = 'Finish';
  button.focus({ preventScroll: true });
  button.onclick = () => {
    if (wins.length) { showWins(wins); return; }
    const last = card.getBoundingClientRect();
    stage.close();
    landCard(id, last, roll.rest);
    hand?.close(side);
  };
}

/** The moments that follow a roll, one screen each: a beaten dragon, found gear, the pet growing. */
function prizes(hit) {
  const { pet } = hoard(state);
  const slain = [...hit.slain];
  const list = hit.items.map((id) => {
    const item = ITEMS[id], foe = item.gold ? null : slain.shift();
    return { id, art: prizeCard(gearPicture(id), item.ability, item.name, `+${bonusOf(state, id)} ${ABILITIES[item.ability].name}`), slain: !!foe, title: foe ? `${foe} beaten!` : 'You found gold!', text: item.line };
  });
  for (const id of hit.polished) {
    const item = ITEMS[id], bonus = bonusOf(state, id);
    list.push({
      id: wearing(state)[item.slot] === id ? null : id,
      art: prizeCard(gearPicture(id), item.ability, `${item.name} +${bonus}`, `+${bonus} ${ABILITIES[item.ability].name}`),
      slain: true, title: `${slain.shift()} beaten!`, text: 'The elder\u2019s fire made it better.',
    });
  }
  const { slain: all } = hoard(state);
  for (const name of slain) {
    const d = all.findLast((x) => x.name === name);
    list.push({ art: prizeCard(dragonPicture(d.number), 'str', name, 'Beaten'), slain: true, title: `${name} beaten!`, text: 'It had nothing left to drop.' });
  }
  if (hit.pet) list.push({
    art: prizeCard(petPicture(hit.pet), pet.ability ?? 'cha', petName({ ...pet, stage: hit.pet }), pet.name ? STAGE_NAMES[hit.pet] : 'Your pet'),
    title: { egg: 'It left an egg', hatchling: 'The egg hatched!', drake: 'It has grown!', dragon: 'Fully grown!' }[hit.pet],
    text: hit.pet === 'egg' ? 'Finish quests to hatch it.' : `It now adds ${pet.help} damage to every hit.`,
  });
  return list.map((p) => () => {
    if (p.slain) play('slain');
    stage.innerHTML = `<div class="tray level won"><div class="flip${calm.matches ? '' : ' turning'}">${p.art}${cardBack()}</div><h2 id="stage-title">${esc(p.title)}</h2><p class="story">${p.text}</p>
      ${p.id ? '<button type="button" class="primary" data-act="won-wear">Wear it</button><button type="button" class="quiet" data-act="won-next">Keep it in the bag</button>' : '<button type="button" class="primary" data-act="won-next">Continue</button>'}</div>`;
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
    stage.innerHTML = `<div class="tray level"><div class="flip${first && !calm.matches ? ' turning' : ''}">${heroCard(hero, s.level, s.tier)}${cardBack()}</div>
      <h2 id="stage-title">Level ${s.level}</h2>
      ${perks.map((p) => `<p class="perk"><b>${p.name}</b> ${p.text}</p>`).join('')}
      <p>${s.points ? `${plural(s.points, 'ability point')} to spend. Tap one to raise it.` : 'Your hero grows stronger.'}</p>
      ${abilityList(s, s.points > 0)}
      <button type="button" class="${s.points ? 'quiet' : 'primary'}" data-act="close-stage">${s.points ? 'Decide later' : 'Back to my hand'}</button></div>`;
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
  const s = derive(state);
  stage.innerHTML = `<div class="tray level"><div class="flip${calm.matches ? '' : ' turning'}">${heroCard(state.hero, s.level, s.tier)}${cardBack()}</div>
    <h2 id="stage-title"><small>Chapter ${done.number} ends</small>${done.title}</h2><p class="story">${done.ending}</p>
    <p class="named">They call you ${esc(state.hero.name)} ${done.epithet}.</p>
    <button type="button" class="primary" data-act="close-stage">Turn the page</button>${store.kind === 'local' ? '<button type="button" class="quiet" data-act="share">Save a backup file</button>' : ''}</div>`;
  stage.repaint = null;
  stage.showModal();
}

function raise(k) {
  const before = state;
  commit(boost(state, k));
  if (stage.open) {
    stage.repaint?.();
    ($(`#boost-${k}`, stage) ?? $('.ability.can', stage) ?? $('[data-act=close-stage]', stage))?.focus({ preventScroll: true });
  } else toast(`${ABILITIES[k].name} is now ${derive(state).scores[k]}.`, 'Undo', () => commit({ ...state, hero: { ...state.hero, boosts: before.hero.boosts } }));
}

function reopenQuest(id) {
  const q = state.quests.find((x) => x.id === id);
  const day = shownDay; // Undo belongs to this day, even just past 4 am
  const { xp } = doneEntry(state, q, day);
  const next = reopen(state, q, day);
  const due = isDue(next, q, day); // its days may have been edited since it was played
  if (due) picked = id;
  commit(next);
  toast(`${due ? 'Back in your hand' : 'Taken back'}. ${xp} XP returned.`, 'Undo', () => commit(complete(state, q, day).state));
}

// ---- Wiring

const actions = {
  quests: () => go('quests'),
  hero: () => go('hero'),
  gear: gearSheet,
  'name-pet': petSheet,
  'won-next': () => showWins(winsLeft),
  'won-wear': () => { commit(wear(state, stage.won)); showWins(winsLeft); },
  tale: () => { shownPages = 12; go('tale'); },
  earlier: () => { shownPages += 20; render(); },
  inspire: () => {
    const front = mode === 'hand' && state.quests.find((q) => q.id === picked);
    if (front && !canInspire(state, front, shownDay)) {
      toast(derive(state).advantage.includes(front.ability) ? 'Already rolls two dice.' : 'This card keeps the roll it had today.');
      return;
    }
    armed = !armed;
    if (front) showFront(); else $('#token').setAttribute('aria-pressed', armed);
    if (armed && !front) toast('Inspiration is on your next card.');
  },
  new: choreSheet,
  own: () => questSheet(),
  trick: () => toast(trickFor(shownDay).line),
  sound: () => { setSound(!soundOn()); $('#sound').setAttribute('aria-checked', soundOn()); if (soundOn()) setTimeout(() => play('knock'), 120); },
  edit: (id) => questSheet(state.quests.find((q) => q.id === id)),
  complete: (id) => completeQuest(id),
  play: () => completeQuest(picked, hand?.slot()),
  switch: () => {
    mode = mode === 'hand' ? 'list' : 'hand';
    try { localStorage.setItem('daily-quest-view', mode); } catch { /* the choice just is not remembered */ }
    go('quests');
  },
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
for (const k of ABILITY_KEYS) new Image().src = picture(k); // so that a new card never shows blank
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
