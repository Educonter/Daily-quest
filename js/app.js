import {
  ABILITIES, ABILITY_KEYS, CLASSES, DIFFICULTIES, MAX_SCORE, RANKS, addDays, boost, complete, dayKey, doneEntry,
  editQuest, guessAbility, isDue, parseBackup, perksFor, reopen, sheet as derive, signed, streak,
} from './rules.js';
import { empty, openStore } from './store.js';
import { HAIRS, SKINS, STYLES, defaultLook, portrait } from './hero.js';
import { rollDice } from './dice.js';
import { cardBack, courtCard, describe, glyph, picture, questCard, stamp, suitStyle, titleClass } from './cards.js';
import { mountHand } from './hand.js';

const $ = (sel, root = document) => root.querySelector(sel);
const view = $('#view'), tabs = $('#tabs'), sheetEl = $('#sheet'), stage = $('#stage'), toastEl = $('#toast');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const today = () => dayKey(new Date());
const dateOf = (day) => new Date(`${day}T12:00:00`);
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

const YOU = [321, 100, 81]; // the player's pink, as the die needs it: hue, saturation, lightness
const icon = (body) => `<svg viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
const ICONS = {
  hand: '<path d="M8.500 4.500l8-2.200 4.300 15.500-8 2.200z"/><path d="M6.800 5.500L3 7.200l5.200 13.300 2.300-1z"/>',
  list: '<path d="M3 5h4v4H3zm7 .500h11v3H10zM3 15h4v4H3zm7 .500h11v3H10z"/>',
  add: '<path d="M10.200 4h3.600v6.200H20v3.600h-6.200V20h-3.600v-6.200H4v-3.600h6.200z"/>',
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
  const n = streak(state, shownDay);
  return `<header class="top"><button type="button" class="me" data-act="hero" aria-label="Open ${esc(hero.name)}, your hero">${portrait({ cls: hero.cls, look: hero.look, tier: s.tier })}</button>
    <div class="who"><h1>${esc(hero.name)}</h1><p>Level ${s.level} ${CLASSES[hero.cls].name}</p></div>
    <p class="streak"><b>${n}</b> day streak</p>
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
  const roll = !due ? '' : e
    ? `<button type="button" class="again" id="roll-${q.id}" data-act="reopen" data-id="${q.id}" aria-label="Take back ${esc(q.title)}, rolled ${e.die}">${stamp(e.die)}</button>`
    : `<button type="button" class="play" id="roll-${q.id}" data-act="complete" data-id="${q.id}" aria-label="Play ${esc(q.title)}">Play</button>`;
  return `<li class="quest${e ? ' done' : ''}">
    <button type="button" class="open" id="open-${q.id}" data-act="edit" data-id="${q.id}">
      <span class="chip" style="${suitStyle(q.ability)}">${glyph(q.ability)}</span><span class="sr">${ABILITIES[q.ability].name}.</span>
      <span class="text"><b>${esc(q.title)}</b><small>${meta}</small></span>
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

function listView(s) {
  const { open, done, rest } = todayCards();
  const group = (title, list, due) => (list.length ? `<h3>${title}</h3><ul>${list.map((q) => questRow(q, due)).join('')}</ul>` : '');
  return `${topBar(s)}<section class="page"><div class="head"><h2>${open.length ? `${plural(open.length, 'card')} to play` : 'Nothing left to play'}</h2>${viewSwitch()}</div>
    ${open.length ? `<ul>${open.map((q) => questRow(q)).join('')}</ul>` : `<p class="tip">${done.length ? 'New cards at midnight.' : 'Add a quest to start your hand.'}</p>`}
    ${group('On the table', done, true)}${group('On other days', rest, false)}</section>`;
}

function tableView(open, done) {
  if (!done.length) return `<div class="table"><p class="drop">${open.length ? 'Done one? Flick its card up here' : ''}</p></div>`;
  return `<div class="table"><ul class="played${open.length ? '' : ' full'}" aria-label="On the table" style="--n:${done.length}">${done.map((q, i) => {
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
    low = `<div class="hand" role="group" aria-label="Your hand">${open.map((q) => `<button type="button" class="slot" id="slot-${q.id}" aria-label="${esc(describe(q))}">${questCard(q, noteFor(q))}</button>`).join('')}</div>
      <div class="acts"><span class="count" aria-live="polite"></span><button type="button" class="primary" id="play" data-act="play">Play card</button>${viewSwitch()}</div>`;
  } else {
    const earned = done.reduce((sum, q) => sum + doneEntry(state, q, shownDay).xp, 0);
    low = done.length
      ? `<div class="over"><h2>Hand played out</h2><p>${earned} XP today. New cards at midnight.</p><button type="button" class="secondary" data-act="new">Take on one more</button>${viewSwitch()}</div>`
      : `<div class="over">${cardBack()}<h2>${rest.length ? 'No cards today' : 'Your hand is empty'}</h2><p>${rest.length ? `${plural(rest.length, 'quest')} waiting for other days.` : 'Add one thing you want to get done.'}</p><button type="button" class="primary" data-act="new">Make a card</button>${rest.length ? viewSwitch() : ''}</div>`;
  }
  return `<div class="game">${topBar(s)}${tableView(open, done)}${low}</div>`;
}

function showFront() {
  const { open } = todayCards();
  const i = Math.max(0, open.findIndex((q) => q.id === picked));
  const count = $('.count', view);
  if (!count) return;
  count.textContent = `${i + 1} of ${open.length}`;
  $('#play').setAttribute('aria-label', `Play ${open[i].title}`);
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
    const inner = `<span class="chip">${glyph(k)}</span><span class="aname">${ABILITIES[k].name}${skills.includes(k) ? '<small>Trained</small>' : ''}</span>
      <strong>${s.scores[k]}</strong><span class="mod">${signed(s.bonus[k])}<span class="sr"> to rolls</span></span><span class="track" style="--p:${s.scores[k] / 20}"></span>`;
    return canBoost && s.scores[k] < MAX_SCORE
      ? `<button type="button" class="ability can" style="${suitStyle(k)}" id="boost-${k}" data-act="boost" data-id="${k}" aria-label="Raise ${ABILITIES[k].name} from ${s.scores[k]} to ${s.scores[k] + 1}">${inner}</button>`
      : `<div class="ability" style="${suitStyle(k)}">${inner}</div>`;
  }).join('')}</div>`;
}

function heroView(s) {
  const { hero } = state;
  const deeds = state.log.filter((e) => !e.undone).slice().sort((a, b) => b.at - a.at).slice(0, 12);
  const when = (day) => (day === shownDay ? 'Today' : day === addDays(shownDay, -1) ? 'Yesterday'
    : new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(dateOf(day)));
  return `<header class="herohead">${courtCard(hero, s.level, s.tier)}<h1>${esc(hero.name)}</h1><p>${RANKS[s.tier]} ${CLASSES[hero.cls].name}, level ${s.level}</p>
      <div class="xprow">${xpBar(s)}<span>${xpText(s)}</span></div></header>
    <section class="page">
      <h2>${s.points ? `${plural(s.points, 'point')} to spend` : 'Abilities'}</h2>
      <p class="tip">${s.points ? 'Tap an ability to raise it. Every two points add +1 to its rolls.' : `You get a point each level. Training adds ${signed(s.prof)}.`}</p>
      ${abilityList(s, s.points > 0)}
      <h2>Class perks</h2>
      <ol class="perks">${perksFor(hero.cls).map((p) => `<li class="${s.level >= p.level ? 'got' : ''}"><span class="lv"><small>Level</small>${p.level}</span><div><b>${p.name}</b><p>${p.text}</p></div>${s.level >= p.level ? '<em>Active</em>' : ''}</li>`).join('')}</ol>
      <h2>Recent deeds</h2>
      ${deeds.length ? `<ul class="deeds">${deeds.map((e) => `<li><span class="chip" style="${suitStyle(e.ability)}">${glyph(e.ability)}</span><span class="what">${esc(e.title)}<small>${when(e.day)}, rolled ${e.die}</small></span><b>+${e.xp} XP</b></li>`).join('')}</ul>` : '<p class="tip">Nothing yet. Your finished quests will be listed here.</p>'}
      <div class="row"><button type="button" class="secondary" data-act="edit-hero">Edit hero</button><button type="button" class="secondary" data-act="backup">Back up or restore</button></div>
    </section>`;
}

function render() {
  if (!state.hero) return;
  const focused = document.activeElement !== document.body;
  const s = derive(state);
  view.innerHTML = tab === 'hero' ? heroView(s) : mode === 'hand' ? handView(s) : listView(s);
  document.body.classList.toggle('fixed', tab === 'quests' && mode === 'hand');
  wireHand();
  tabs.hidden = false;
  tabs.innerHTML = `
    <button type="button" id="tab-quests" data-act="quests" ${tab === 'quests' ? 'aria-current="page"' : ''}>${icon(ICONS.hand)}Today</button>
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

function openSheet(title, html) {
  sheetEl.innerHTML = `<form novalidate><div class="bar"><h2 id="sheet-title">${title}</h2><button type="button" class="close" data-act="close">Cancel</button></div>${html}</form>`;
  if (!sheetEl.open) sheetEl.showModal();
  sheetEl.scrollTop = 0;
  return $('form', sheetEl);
}
const closeSheet = () => sheetEl.close();

const radios = (name, options, value, cls) => `<div class="${cls}">${options.map(([v, label, attrs = '']) =>
  `<label ${attrs}><input type="radio" name="${name}" value="${v}" ${String(v) === String(value) ? 'checked' : ''}><span>${label}</span></label>`).join('')}</div>`;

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

const swatches = (name, list, value, names) => radios(name, list.map((c, i) => [i, `<span class="sr">${names} ${i + 1}</span>`, `style="--c:${c}"`]), value, 'pick swatches');
function heroFields(h) {
  return `<label class="field" for="h-name">Name</label>
    <input id="h-name" name="name" type="text" maxlength="24" autocomplete="off" enterkeyhint="done" value="${esc(h.name)}" aria-describedby="h-error"><p class="error" id="h-error" role="alert"></p>
    <fieldset><legend>Class</legend>${radios('cls', Object.entries(CLASSES).map(([k, c]) => [k, `${portrait({ cls: k, look: h.look })}<b>${c.name}</b>`]), h.cls, 'pick classes')}</fieldset>
    <fieldset><legend>Skin</legend>${swatches('skin', SKINS, h.look.skin, 'Skin tone')}</fieldset>
    <fieldset><legend>Hair</legend>${radios('style', Object.entries(STYLES).map(([k, n]) => [k, `<b>${n}</b>`]), h.look.style, 'pick seg')}${swatches('hair', HAIRS, h.look.hair, 'Hair colour')}</fieldset>`;
}
function readHero(form) {
  const f = new FormData(form);
  return { name: f.get('name').trim(), cls: f.get('cls'), look: { skin: +f.get('skin'), hair: +f.get('hair'), style: f.get('style') } };
}
/** Keeps the portrait beside the form in step with it, and hands over a valid hero. */
function bindHeroForm(form, box, { level, tier }, onDone) {
  const paint = () => {
    const h = readHero(form);
    box.innerHTML = `${courtCard(h, level, tier)}<p>${CLASSES[h.cls].line} Trained in ${CLASSES[h.cls].skills.map((a) => ABILITIES[a].name).join(' and ')}.</p>`;
    form.querySelectorAll('.classes label').forEach((l) => { $('svg', l).outerHTML = portrait({ cls: $('input', l).value, look: h.look }); });
  };
  paint();
  form.addEventListener('change', (e) => { if (e.target.name !== 'name') paint(); });
  form.addEventListener('input', () => { $('#h-error').textContent = ''; });
  form.onsubmit = (e) => {
    e.preventDefault();
    const h = readHero(form);
    if (!h.name) { $('#h-error').textContent = 'Give your hero a name first.'; $('#h-name').focus(); return; }
    onDone(h, new FormData(form));
  };
}

function editHero() {
  const form = openSheet('Edit hero', `<div class="preview"></div>${heroFields(state.hero)}<button type="submit" class="primary">Save hero</button>`);
  bindHeroForm(form, $('.preview', form), derive(state), (h) => { closeSheet(); commit({ ...state, hero: { ...state.hero, ...h } }); });
}

const STARTERS = [
  { title: 'Drink 8 glasses of water', ability: 'con', difficulty: 'easy' },
  { title: 'Move for 30 minutes', ability: 'str', difficulty: 'medium' },
  { title: 'Read 10 pages', ability: 'int', difficulty: 'easy' },
  { title: 'Plan tomorrow', ability: 'wis', difficulty: 'easy' },
  { title: 'Message a friend', ability: 'cha', difficulty: 'easy' },
  { title: 'Practise a skill for 20 minutes', ability: 'dex', difficulty: 'medium' },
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
  bindHeroForm(form, $('.preview', form), { level: 1, tier: 1 }, (h, f) => {
    const quests = f.getAll('starter').map((i) => ({ ...STARTERS[i], id: newId(), repeat: 'daily', days: [] }));
    tab = 'quests';
    commit({ ...state, hero: { ...h, boosts: {} }, quests });
    scrollTo(0, 0);
  });
}

function backupSheet() {
  const form = openSheet('Backup', `
    ${state.hero ? `<p>${store.kind === 'db' ? 'Your game is saved privately to your account.' : 'Your game is saved on this phone only. Copy it somewhere safe now and then.'}</p>
    <button type="button" class="secondary" data-act="copy">Copy my game</button>` : ''}
    <label class="field" for="b-text">Restore from a copy</label>
    <textarea id="b-text" name="text" rows="5" autocapitalize="off" spellcheck="false" aria-describedby="b-error"></textarea>
    <p class="error" id="b-error" role="alert"></p>
    <button type="submit" class="primary">${state.hero ? 'Replace this game' : 'Restore game'}</button>`);
  form.onsubmit = (e) => {
    e.preventDefault();
    const next = parseBackup($('#b-text', form).value);
    if (!next) { $('#b-error', form).textContent = 'That is not a Daily Quest backup. Paste the whole copied text.'; return; }
    const before = state;
    closeSheet();
    commit(next);
    toast('Game restored.', before.hero ? 'Undo' : null, () => commit(before));
  };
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
  const { state: next, entry, rerolled } = complete(state, q, shownDay);
  const after = derive(next);
  commit(next); // saved before the show, so closing the app mid-roll loses nothing
  if (!rerolled) {
    toast(`Played again. Your roll of ${entry.die} stands.`);
    if (from) { landCard(id, from); hand?.close(side); }
    return;
  }

  stage.innerHTML = `<div class="tray"><h2 class="sr" id="stage-title">Rolling for ${esc(q.title)}</h2><div class="felt"><div class="thrown">${questCard(q, noteFor(q))}</div><canvas></canvas></div>
    <div class="result" aria-live="polite"></div></div>`;
  stage.showModal();
  const card = $('.thrown', stage);
  if (from && !calm.matches) {
    const to = card.getBoundingClientRect();
    const off = { x: from.x + from.width / 2 - to.x - to.width / 2, y: from.y + from.height / 2 - to.y - to.height / 2 };
    card.animate(flight(off, from.width / to.width, slot.flick), { duration: FLIGHT });
  }
  const roll = rollDice($('canvas', stage), entry.rolls, YOU, {
    still: calm.matches,
    // Down within two frames, then a slower recoil. Added to the flight, in case a tap brings the die down early.
    onImpact: (force, way) => card.animate([
      { transform: 'none', easing: 'ease-out' },
      { transform: `translateY(${12 * force}px) rotate(${3 * force * way}deg) scale(${1 - 0.045 * force})`, offset: 0.1, easing: 'ease-in-out' },
      { transform: `translateY(${-4 * force}px) rotate(${-1.2 * force * way}deg) scale(${1 + 0.008 * force})`, offset: 0.5, easing: 'ease-in-out' },
      { transform: 'none' },
    ], { duration: 380, composite: 'add' }),
  });
  stage.onclick = () => roll.skip();
  await roll.finished;
  stage.onclick = null;
  if (!card.isConnected) return; // closed mid-roll, and another card is already on the stage
  if (!stage.open) { if (after.level > before.level) levelUp(before, after); return; }
  $('#stage-title', stage).remove();

  const title = { crit: 'Critical success!', success: 'Success!', done: 'Quest done' }[entry.outcome];
  const kept = entry.rolls.length > 1 ? `Rolled ${entry.rolls.join(' and ')}, kept ${entry.die}. ` : '';
  const why = entry.outcome === 'crit' ? 'Double XP.'
    : `${entry.die} ${entry.bonus < 0 ? '\u2212' : '+'} ${Math.abs(entry.bonus)} ${ABILITIES[q.ability].name} = ${entry.total}. ${entry.outcome === 'success' ? `Beats ${entry.dc}` : `Needed ${entry.dc} for a bonus`}.`;
  const up = after.level > before.level;
  $('.result', stage).innerHTML = `<h2 id="stage-title" class="${entry.outcome}">${title}</h2><p>${kept}${why}</p>
    <p class="gain">+${entry.xp} XP${entry.extra ? `<small>${entry.extra} bonus</small>` : ''}</p>
    <button type="button" class="primary" autofocus>${up ? 'Level up' : 'Next card'}</button>`;
  const button = $('.result button', stage);
  if (!up && !todayCards().open.length) button.textContent = 'Finish';
  button.focus({ preventScroll: true });
  button.onclick = () => {
    if (up) { levelUp(before, after); return; }
    const last = card.getBoundingClientRect();
    stage.close();
    landCard(id, last, roll.rest);
    hand?.close(side);
  };
}

function levelUp(before, after) {
  const { hero } = state;
  const perks = perksFor(hero.cls).filter((p) => p.level > before.level && p.level <= after.level);
  let first = true;
  const paint = () => {
    const s = derive(state);
    stage.innerHTML = `<div class="tray level"><div class="flip${first && !calm.matches ? ' turning' : ''}">${courtCard(hero, s.level, s.tier)}${cardBack()}</div>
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
  const day = shownDay; // Undo belongs to this day, even just past midnight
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
  new: () => questSheet(),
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
  retry: () => location.reload(),
};
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (el) actions[el.dataset.act](el.dataset.id);
  else if (e.target === sheetEl) closeSheet();
});

/** At midnight, or when the app comes back to the front, move on to the new day. */
function checkDay() {
  if (document.hidden || shownDay === today() || stage.open || sheetEl.open) return;
  shownDay = today();
  render();
}
document.addEventListener('visibilitychange', checkDay);
setInterval(checkDay, 30000);
for (const el of [sheetEl, stage]) el.addEventListener('close', () => {
  checkDay(); // the day may have turned while it was open
  refocus();
  if (unsaved) warnUnsaved(); // a message under a dialog cannot be seen
});

async function start() {
  try {
    store = await openStore();
    state = await store.load((remote) => {
      state = remote;
      if (state.hero) render();
    });
  } catch {
    view.innerHTML = `<div class="empty boot"><h2>Your game did not load</h2><p>Nothing is lost. Check your connection and that you are signed in, then try again.</p><button type="button" class="primary" data-act="retry">Try again</button></div>`;
    return;
  }
  if (state.hero) render(); else welcome();
}
for (const k of ABILITY_KEYS) new Image().src = picture(k); // so that a new card never shows blank
start();
if ('serviceWorker' in navigator && !window.claude) navigator.serviceWorker.register('sw.js').catch(() => {});
