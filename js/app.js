import {
  ABILITIES, ABILITY_KEYS, CLASSES, DIFFICULTIES, MAX_SCORE, RANKS, addDays, boost, complete, dayKey, doneEntry,
  guessAbility, isDue, parseBackup, perksFor, reopen, sheet as derive, signed, streak,
} from './rules.js';
import { empty, openStore } from './store.js';
import { HAIRS, SKINS, STYLES, defaultLook, portrait } from './hero.js';
import { rollDice } from './dice.js';

const $ = (sel, root = document) => root.querySelector(sel);
const view = $('#view'), tabs = $('#tabs'), sheetEl = $('#sheet'), stage = $('#stage'), toastEl = $('#toast');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const today = () => dayKey(new Date());
const dateOf = (day) => new Date(`${day}T12:00:00`);
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

// Hue, saturation and lightness per ability; the die is tinted from the same values as the emblem.
const COLORS = { str: [4, 70, 40], dex: [150, 60, 27], con: [24, 85, 34], int: [217, 66, 42], wis: [276, 48, 44], cha: [316, 72, 34] };
const css = (k) => `hsl(${COLORS[k][0]} ${COLORS[k][1]}% ${COLORS[k][2]}%)`;

const GLYPHS = {
  str: '<path d="M4 5h11l3 3-3 3H4z"/><path d="M8 11h4v10H8z"/>',
  dex: '<path d="M21 3l-1.500 8-2.700-2.700L8.500 16.600 9 19l-3 3-1-3-3-1 3-3 2.400.5 8.300-8.300L13 4.500z"/>',
  con: '<path d="M12 21S3 15.500 3 9.200C3 6 5.300 4 7.800 4c1.800 0 3.300 1 4.200 2.600C12.900 5 14.400 4 16.200 4 18.700 4 21 6 21 9.200 21 15.500 12 21 12 21z"/>',
  int: '<path d="M2 5c4-1.500 7-1 9 1v14c-2-2-5-2.500-9-1zM22 5c-4-1.500-7-1-9 1v14c2-2 5-2.500 9-1z"/>',
  wis: '<path fill-rule="evenodd" d="M12 5c5 0 8.500 3.600 10.500 7-2 3.400-5.500 7-10.500 7S3.500 15.400 1.500 12C3.500 8.600 7 5 12 5zm0 2.500a4.500 4.500 0 100 9 4.500 4.500 0 000-9z"/><circle cx="12" cy="12" r="2.200"/>',
  cha: '<path d="M2 7l5 4 5-7 5 7 5-4-2 11H4zM4 19.500h16V22H4z"/>',
};
const icon = (body) => `<svg viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
const emblem = (k) => `<span class="emblem" style="--c:${css(k)}">${icon(GLYPHS[k])}</span>`;
const D20 = '<path class="hull" d="M22 2l17.500 10v20L22 42 4.500 32V12z"/><path class="edges" d="M22 2v9M4.500 12L22 11l17.500 1M4.500 12l6.500 19M39.500 12L33 31M22 11L11 31h22zM4.500 32l6.500-1L22 42l11-11 6.500 1"/>';
const die = (n) => `<svg class="d20" viewBox="0 0 44 44" aria-hidden="true">${n ? `<path class="hull" d="M22 2l17.500 10v20L22 42 4.500 32V12z"/><text x="22" y="24">${n}</text>` : D20}</svg>`;

let state = empty();
let store = null;
let tab = 'quests';
let shownDay = today();

// ---- Saving and messages

let toastTimer;
function toast(text, action, run) {
  clearTimeout(toastTimer);
  toastEl.innerHTML = `<div><span>${esc(text)}</span>${action ? `<button type="button">${esc(action)}</button>` : ''}</div>`;
  if (action) $('button', toastEl).onclick = () => { toastEl.innerHTML = ''; run(); };
  toastTimer = setTimeout(() => { toastEl.innerHTML = ''; }, action ? 6000 : 3500);
}

function commit(next) {
  state = next;
  render();
  save();
}
function save() {
  store.save(state).catch(() => toast('That change is not saved yet.', 'Try again', save));
}

// ---- Screens

const xpText = (s) => (s.next === null ? `${s.xp} XP, top level` : `${s.next - s.xp} XP to level ${s.level + 1}`);
const xpBar = (s) => `<div class="xp" role="progressbar" aria-label="Experience" aria-valuemin="${s.floor}" aria-valuemax="${s.next ?? s.xp}" aria-valuenow="${s.xp}"><i style="transform:scaleX(${s.progress})"></i></div>`;

function banner(s) {
  const { hero } = state;
  const n = streak(state, shownDay);
  return `<header class="banner">
    <div class="who">
      <p>${esc(new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(dateOf(shownDay)))}</p>
      <h1>${esc(hero.name)}</h1>
      <p>Level ${s.level} ${CLASSES[hero.cls].name}</p>
      <p class="streak">${n ? `${plural(n, 'day')} in a row` : 'Finish a quest to start a streak'}</p>
    </div>
    ${portrait({ cls: hero.cls, look: hero.look, tier: s.tier })}
    <div class="xprow">${xpBar(s)}<span>${xpText(s)}</span></div>
  </header>`;
}

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WEEK = [1, 2, 3, 4, 5, 6, 0];
function repeatText(q) {
  if (q.repeat === 'daily') return 'Every day';
  if (q.repeat === 'once') return 'Just once';
  return WEEK.filter((d) => q.days.includes(d)).map((d) => DAY_NAMES[d].slice(0, 3)).join(', ');
}

function questRow(q, due = true) {
  const e = doneEntry(state, q, shownDay);
  const d = DIFFICULTIES[q.difficulty];
  const meta = e
    ? `${{ crit: 'Critical!', success: 'Success!', done: 'Done' }[e.outcome]} +${e.xp} XP`
    : `${d.name}, ${d.xp} XP. ${repeatText(q)}`;
  const roll = !due ? '' : `<button type="button" class="roll" id="roll-${q.id}" data-act="${e ? 'reopen' : 'complete'}" data-id="${q.id}" aria-label="${e ? `Reopen ${esc(q.title)}, rolled ${e.die}` : `Complete ${esc(q.title)}`}">${die(e?.die)}</button>`;
  return `<li class="quest${e ? ' done' : ''}" style="--c:${css(q.ability)}">
    <button type="button" class="open" id="open-${q.id}" data-act="edit" data-id="${q.id}">
      ${emblem(q.ability)}<span class="sr">${ABILITIES[q.ability].name}.</span>
      <span class="text"><b>${esc(q.title)}</b><small>${meta}</small></span>
    </button>${roll}</li>`;
}

function questsView(s) {
  const due = state.quests.filter((q) => isDue(state, q, shownDay));
  const rest = state.quests.filter((q) => !due.includes(q)
    && !(q.repeat === 'once')); // finished one-offs live in the hero's recent deeds
  const open = due.filter((q) => !doneEntry(state, q, shownDay));
  const done = due.filter((q) => doneEntry(state, q, shownDay));
  let body;
  if (!due.length) {
    body = `<div class="empty"><h2>${state.quests.length ? 'Nothing due today' : 'Your quest log is empty'}</h2>
      <p>${state.quests.length ? 'Rest up, or take on something extra.' : 'Add one thing you want to get done today. Finishing it earns XP.'}</p>
      <button type="button" class="primary" data-act="new">Add a quest</button></div>`;
  } else {
    body = `<h2>${open.length ? `${plural(open.length, 'quest')} left today` : 'All quests done today'}</h2>
      ${open.length ? `<p class="tip">Finished one? Tap its die to roll for bonus XP.</p><ul>${open.map((q) => questRow(q)).join('')}</ul>` : `<p class="tip">Well fought, ${esc(state.hero.name)}. New quests at midnight.</p>`}
      ${done.length ? `<h3>Done</h3><ul>${done.map((q) => questRow(q)).join('')}</ul>` : ''}`;
  }
  return `${banner(s)}<section class="page">
    ${s.points ? `<button type="button" class="points" data-act="hero"><b>${plural(s.points, 'ability point')} to spend</b><span>Choose</span></button>` : ''}
    ${body}${rest.length ? `<h3>On other days</h3><ul>${rest.map((q) => questRow(q, false)).join('')}</ul>` : ''}</section>`;
}

function abilityGrid(s, canBoost) {
  const { skills } = CLASSES[state.hero.cls];
  return `<div class="abilities">${ABILITY_KEYS.map((k) => {
    const full = s.scores[k] >= MAX_SCORE;
    const inner = `${emblem(k)}<span class="aname">${ABILITIES[k].name}</span><strong>${s.scores[k]}</strong>
      <small>${signed(s.bonus[k])} to rolls</small><small class="trained">${skills.includes(k) ? 'Trained' : ''}</small>`;
    return canBoost && !full
      ? `<button type="button" class="ability can" id="boost-${k}" data-act="boost" data-id="${k}" aria-label="Raise ${ABILITIES[k].name} from ${s.scores[k]} to ${s.scores[k] + 1}">${inner}<span class="plus" aria-hidden="true">+1</span></button>`
      : `<div class="ability">${inner}</div>`;
  }).join('')}</div>`;
}

function heroView(s) {
  const { hero } = state;
  const deeds = state.log.filter((e) => !e.undone).slice().sort((a, b) => b.at - a.at).slice(0, 12);
  const when = (day) => (day === shownDay ? 'Today' : day === addDays(shownDay, -1) ? 'Yesterday'
    : new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(dateOf(day)));
  return `<header class="banner big">
      ${portrait({ cls: hero.cls, look: hero.look, tier: s.tier })}
      <h1>${esc(hero.name)}</h1><p>${RANKS[s.tier]} ${CLASSES[hero.cls].name}, level ${s.level}</p>
      <div class="xprow">${xpBar(s)}<span>${xpText(s)}</span></div>
    </header>
    <section class="page">
      <h2>${s.points ? `${plural(s.points, 'point')} to spend` : 'Abilities'}</h2>
      <p class="tip">${s.points ? 'Tap an ability to raise it. Every two points add +1 to its rolls.' : `You get a point each level. Training adds ${signed(s.prof)}.`}</p>
      ${abilityGrid(s, s.points > 0)}
      <h2>Class perks</h2>
      <ol class="perks">${perksFor(hero.cls).map((p) => `<li class="${s.level >= p.level ? 'got' : ''}"><span class="lv"><small>Level</small>${p.level}</span><div><b>${p.name}</b><p>${p.text}</p></div>${s.level >= p.level ? '<em>Active</em>' : ''}</li>`).join('')}</ol>
      <h2>Recent deeds</h2>
      ${deeds.length ? `<ul class="deeds">${deeds.map((e) => `<li><span>${esc(e.title)}<small>${when(e.day)}, rolled ${e.die}</small></span><b>+${e.xp} XP</b></li>`).join('')}</ul>` : '<p class="tip">Nothing yet. Your finished quests will be listed here.</p>'}
      <div class="row"><button type="button" class="secondary" data-act="edit-hero">Edit hero</button><button type="button" class="secondary" data-act="backup">Back up or restore</button></div>
    </section>`;
}

function render() {
  if (!state.hero) return;
  const focus = document.activeElement?.id;
  const s = derive(state);
  view.innerHTML = tab === 'quests' ? questsView(s) : heroView(s);
  tabs.hidden = false;
  tabs.innerHTML = `
    <button type="button" id="tab-quests" data-act="quests" ${tab === 'quests' ? 'aria-current="page"' : ''}>${icon('<path d="M5 2h14v20l-7-4-7 4zM8 6v2h8V6zm0 4v2h8v-2z" fill-rule="evenodd"/>')}Quests</button>
    <button type="button" id="tab-new" class="add" data-act="new" aria-label="Add a quest">${icon('<path d="M10.500 4h3v6.500H20v3h-6.500V20h-3v-6.500H4v-3h6.500z"/>')}</button>
    <button type="button" id="tab-hero" data-act="hero" ${tab === 'hero' ? 'aria-current="page"' : ''}>${icon('<path d="M12 2l9 3v7c0 5-4 8.500-9 10-5-1.500-9-5-9-10V5z"/>')}Hero</button>`;
  if (focus && document.activeElement === document.body) document.getElementById(focus)?.focus({ preventScroll: true });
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
  const form = openSheet(isNew ? 'New quest' : 'Edit quest', `
    <label class="field" for="q-title">What do you want to do?</label>
    <input id="q-title" name="title" type="text" maxlength="80" autocomplete="off" enterkeyhint="done" value="${esc(v.title)}" aria-describedby="q-error">
    <p class="error" id="q-error" role="alert"></p>
    <fieldset><legend>It trains</legend>${radios('ability', ABILITY_KEYS.map((k) => [k, `${emblem(k)}<b>${ABILITIES[k].name}</b><small>${ABILITIES[k].hint}</small>`]), v.ability, 'pick two')}</fieldset>
    <fieldset><legend>Difficulty</legend>${radios('difficulty', Object.entries(DIFFICULTIES).map(([k, d]) => [k, `<b>${d.name}</b><small>${d.xp} XP</small>`]), v.difficulty, 'pick seg')}</fieldset>
    <fieldset><legend>Repeats</legend>${radios('repeat', [['daily', '<b>Every day</b>'], ['days', '<b>Some days</b>'], ['once', '<b>Just once</b>']], v.repeat, 'pick seg')}
      <div class="pick days">${WEEK.map((d) => `<label><input type="checkbox" name="days" value="${d}" aria-label="${DAY_NAMES[d]}" ${v.days.includes(d) ? 'checked' : ''}><span>${DAY_NAMES[d].slice(0, 2)}</span></label>`).join('')}</div></fieldset>
    <button type="submit" class="primary">${isNew ? 'Add quest' : 'Save quest'}</button>
    ${isNew ? '' : `<button type="button" class="danger" data-act="delete" data-id="${q.id}">Delete quest</button>`}`);
  const title = $('#q-title', form), error = $('#q-error', form), days = $('.days', form);
  let picked = !isNew; // guess the ability from the words until the person chooses one
  const sync = () => { days.hidden = form.elements.repeat.value !== 'days'; };
  sync();
  form.addEventListener('change', (e) => { if (e.target.name === 'ability') picked = true; error.textContent = ''; sync(); });
  title.addEventListener('input', () => {
    error.textContent = '';
    const guess = !picked && guessAbility(title.value);
    if (guess) form.elements.ability.value = guess;
  });
  form.onsubmit = (e) => {
    e.preventDefault();
    const f = new FormData(form);
    const next = { ...(q ?? { id: newId() }), title: f.get('title').trim(), ability: f.get('ability'), difficulty: f.get('difficulty'), repeat: f.get('repeat'), days: f.getAll('days').map(Number) };
    if (!next.title) { error.textContent = 'Give the quest a name first.'; title.focus(); return; }
    if (next.repeat === 'days' && !next.days.length) { error.textContent = 'Pick at least one day.'; $('input', days).focus(); return; }
    closeSheet();
    tab = 'quests';
    commit({ ...state, quests: isNew ? [...state.quests, next] : state.quests.map((x) => (x.id === q.id ? next : x)) });
    if (isNew && !isDue(state, next, shownDay)) toast('Quest added for its own days.');
  };
  if (isNew) title.focus();
}

function removeQuest(id) {
  const index = state.quests.findIndex((q) => q.id === id);
  const q = state.quests[index];
  closeSheet();
  commit({ ...state, quests: state.quests.filter((x) => x.id !== id) });
  toast('Quest deleted. You keep its XP.', 'Undo', () => commit({ ...state, quests: state.quests.toSpliced(index, 0, q) }));
}

const swatches = (name, list, value, names) => radios(name, list.map((c, i) => [i, `<span class="sr">${names} ${i + 1}</span>`, `style="--c:${c}"`]), value, 'pick swatches');
function heroFields(h) {
  return `<label class="field" for="h-name">Name</label>
    <input id="h-name" name="name" type="text" maxlength="24" autocomplete="off" enterkeyhint="done" value="${esc(h.name)}" aria-describedby="h-error"><p class="error" id="h-error" role="alert"></p>
    <fieldset><legend>Class</legend>${radios('cls', Object.entries(CLASSES).map(([k, c]) => [k, `<b>${c.name}</b><small>${c.skills.map((a) => ABILITIES[a].name).join(' and ')}</small>`]), h.cls, 'pick two')}</fieldset>
    <fieldset><legend>Skin</legend>${swatches('skin', SKINS, h.look.skin, 'Skin tone')}</fieldset>
    <fieldset><legend>Hair</legend>${radios('style', Object.entries(STYLES).map(([k, n]) => [k, `<b>${n}</b>`]), h.look.style, 'pick seg')}${swatches('hair', HAIRS, h.look.hair, 'Hair colour')}</fieldset>`;
}
function readHero(form) {
  const f = new FormData(form);
  return { name: f.get('name').trim(), cls: f.get('cls'), look: { skin: +f.get('skin'), hair: +f.get('hair'), style: f.get('style') } };
}
/** Keeps the portrait beside the form in step with it, and hands over a valid hero. */
function bindHeroForm(form, box, tier, onDone) {
  const paint = () => {
    const h = readHero(form);
    box.innerHTML = `${portrait({ ...h, tier })}<p>${CLASSES[h.cls].line}</p>`;
  };
  paint();
  form.addEventListener('change', paint);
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
  bindHeroForm(form, $('.preview', form), derive(state).tier, (h) => { closeSheet(); commit({ ...state, hero: { ...state.hero, ...h } }); });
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
  view.innerHTML = `<form class="welcome" novalidate><header class="banner big"><h1>Create your hero</h1><div class="preview"></div></header>
    <section class="page">${heroFields({ name: '', cls: 'fighter', look: defaultLook })}
      <fieldset><legend>First quests, every day</legend><div class="pick starters">${STARTERS.map((q, i) => `<label><input type="checkbox" name="starter" value="${i}" ${i < 3 ? 'checked' : ''}><span>${emblem(q.ability)}<b>${q.title}</b></span></label>`).join('')}</div></fieldset>
      <button type="submit" class="primary">Start the adventure</button>
      <button type="button" class="quiet" data-act="backup">Restore a backup</button></section></form>`;
  const form = $('form', view);
  bindHeroForm(form, $('.preview', form), 1, (h, f) => {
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

async function completeQuest(id) {
  const q = state.quests.find((x) => x.id === id);
  const before = derive(state);
  const { state: next, entry, rerolled } = complete(state, q, shownDay);
  const after = derive(next);
  commit(next); // saved before the show, so closing the app mid-roll loses nothing
  if (!rerolled) { toast(`Quest done again. Your roll of ${entry.die} stands.`); return; }

  stage.innerHTML = `<div class="tray"><p class="qname">${esc(q.title)}</p><canvas></canvas>
    <div class="result" aria-live="polite"></div></div>`;
  stage.showModal();
  const roll = rollDice($('canvas', stage), entry.rolls, COLORS[q.ability], { still: calm.matches });
  stage.onclick = () => roll.skip();
  await roll.finished;
  stage.onclick = null;
  if (!stage.open) { if (after.level > before.level) levelUp(before, after); return; }

  const title = { crit: 'Critical success!', success: 'Success!', done: 'Quest complete' }[entry.outcome];
  const kept = entry.rolls.length > 1 ? `Rolled ${entry.rolls.join(' and ')}, kept ${entry.die}. ` : '';
  const why = entry.outcome === 'crit' ? 'Double XP.'
    : `${entry.die} ${entry.bonus < 0 ? '\u2212' : '+'} ${Math.abs(entry.bonus)} ${ABILITIES[q.ability].name} = ${entry.total}. ${entry.outcome === 'success' ? `Beats ${entry.dc}` : `Needed ${entry.dc} for a bonus`}.`;
  const up = after.level > before.level;
  $('.result', stage).innerHTML = `<h2 id="stage-title" class="${entry.outcome}">${title}</h2><p>${kept}${why}</p>
    <p class="gain">+${entry.xp} XP${entry.extra ? `<small>${entry.extra} bonus</small>` : ''}</p>
    <button type="button" class="primary" autofocus>${up ? 'Level up' : 'Continue'}</button>`;
  const button = $('button', stage);
  button.focus({ preventScroll: true });
  button.onclick = () => { if (up) levelUp(before, after); else stage.close(); };
}

function levelUp(before, after) {
  const { hero } = state;
  const perks = perksFor(hero.cls).filter((p) => p.level > before.level && p.level <= after.level);
  const paint = () => {
    const s = derive(state);
    stage.innerHTML = `<div class="tray level">${portrait({ cls: hero.cls, look: hero.look, tier: s.tier })}
      <h2 id="stage-title">Level ${s.level}</h2>
      ${perks.map((p) => `<p class="perk"><b>${p.name}</b> ${p.text}</p>`).join('')}
      <p>${s.points ? `${plural(s.points, 'ability point')} to spend. Tap one to raise it.` : 'Your hero grows stronger.'}</p>
      ${abilityGrid(s, s.points > 0)}
      <button type="button" class="${s.points ? 'quiet' : 'primary'}" data-act="close-stage">${s.points ? 'Decide later' : 'Back to my quests'}</button></div>`;
    stage.scrollTop = 0;
  };
  paint();
  if (!stage.open) stage.showModal();
  stage.repaint = paint;
}

function raise(k) {
  const before = state;
  commit(boost(state, k));
  if (stage.open) stage.repaint?.();
  else toast(`${ABILITIES[k].name} is now ${derive(state).scores[k]}.`, 'Undo', () => commit({ ...state, hero: { ...state.hero, boosts: before.hero.boosts } }));
}

function reopenQuest(id) {
  const q = state.quests.find((x) => x.id === id);
  const { xp } = doneEntry(state, q, shownDay);
  commit(reopen(state, q, shownDay));
  toast(`Quest reopened. ${xp} XP taken back.`, 'Undo', () => commit(complete(state, q, shownDay).state));
}

// ---- Wiring

const actions = {
  quests: () => go('quests'),
  hero: () => go('hero'),
  new: () => questSheet(),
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
start();
if ('serviceWorker' in navigator && !window.claude) navigator.serviceWorker.register('sw.js').catch(() => {});
