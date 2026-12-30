// Card faces. A suit is an ability; the number of suit marks under the rank is its difficulty.
import { ABILITIES, CLASSES, DIFFICULTIES, RANKS } from './rules.js';
import { painting } from './hero.js';

const INK = '#1d0d26', STOCK = '#fff1f8';
const SUITS = {
  str: { color: '#cf331d', on: STOCK },
  dex: { color: '#22a673', on: INK },
  con: { color: '#55c5ea', on: INK },
  int: { color: '#3153cf', on: STOCK },
  wis: { color: '#b79df5', on: INK },
  cha: { color: '#f6c22b', on: INK },
};
const PIPS = { easy: 1, medium: 2, hard: 3 };

const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
export const picture = (ability) => `art/${ability}.webp`;

const GLYPHS = {
  str: '<path d="M3 4h13l5 3.500L16 11H3z"/><path d="M8 11h4.500v11H8z"/>',
  dex: '<path d="M22 2l-2.500 10-3-3-8 8 .5 3.500L6 23l-1-4-4-1 2.500-3 3.500.5 8-8-3-3z"/>',
  con: '<path d="M12 21.500S2.500 15.500 2.500 9C2.500 5.700 5 3.500 7.600 3.500c1.900 0 3.500 1 4.400 2.700.9-1.700 2.500-2.700 4.400-2.700 2.600 0 5.100 2.200 5.100 5.500 0 6.500-9.500 12.500-9.500 12.500z"/>',
  int: '<path d="M1.500 5c4-1.600 7.300-1.100 9.700.9V20c-2.400-2-5.700-2.500-9.700-.9zM22.500 5c-4-1.600-7.300-1.100-9.700.9V20c2.400-2 5.700-2.500 9.700-.9z"/>',
  wis: '<path fill-rule="evenodd" d="M12 4.500c5 0 9 3.800 11 7.500-2 3.700-6 7.500-11 7.500S3 15.700 1 12c2-3.700 6-7.500 11-7.500zM12 7a5 5 0 100 10 5 5 0 000-10z"/><circle cx="12" cy="12" r="2.400"/>',
  cha: '<path d="M1.500 6l5.500 5 5-8 5 8 5.500-5-2.500 12h-16zM4 20h16v2.500H4z"/>',
};
export const glyph = (k) => `<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true">${GLYPHS[k]}</svg>`;
export const suitColor = (k) => SUITS[k].color;
export const suitStyle = (k) => `--suit:${SUITS[k].color};--on:${SUITS[k].on}`;

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const titleClass = (t) => `title${t.length > 52 ? ' tiny' : t.length > 26 ? ' small' : ''}`;

export const stamp = (n) => `<svg class="stamp" viewBox="0 0 44 44" aria-hidden="true"><path d="M22 1l18.500 10.500v21L22 43 3.500 32.500v-21z"/><text x="22" y="23.500">${n}</text></svg>`;

// The picture sits in its own frame, so a stamp can hang over the edge of the art without uncovering it.
const face = (src, rank, title, note, mark = '') => `<span class="art"><span class="pic"><img src="${src}" alt="" draggable="false"></span>
    <span class="rank">${rank}</span>${mark}</span>
    <span class="plate"><b class="${titleClass(title)}">${esc(title)}</b><small>${esc(note)}</small></span>`;

/** The mark on a card that would set off the dragon's trick. */
export const spark = '<svg class="spark" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1l2.600 6.600L21 4.500l-2.700 6.300L24 13l-5.900 2 1.900 6.500-5.900-3.400L12 24l-2.100-5.900L4 21.500 5.900 15 0 13l5.700-2.200L3 4.500l6.400 3.100z"/></svg>';

export function questCard(q, note = '', die = 0, trick = false) {
  const rank = `<b>${DIFFICULTIES[q.difficulty].xp}</b>${range(PIPS[q.difficulty], () => glyph(q.ability))}`;
  return `<span class="card" style="${suitStyle(q.ability)}">${face(picture(q.ability), rank, q.title, note, die ? stamp(die) : trick ? `<span class="sets">${spark}</span>` : '')}</span>`;
}

/** A won thing shown as a card: gear, a beaten dragon or the pet. */
export const prizeCard = (src, ability, title, note) => `<span class="card prize" style="${suitStyle(ability)}" aria-hidden="true">${face(src, glyph(ability), title, note)}</span>`;
export const dragonPicture = (number) => `art/dragons/${((number - 1) % 12) + 1}.webp`;
const HEADS = [45, 24, 20, 22, 72, 14, 20, 30, 22, 42, 40, 26]; // how far down each dragon's face is, in percent
export const dragonFocus = (number) => `object-position:50% ${HEADS[(number - 1) % 12]}%`;
export const gearPicture = (id) => `art/gear/${id}.webp`;
export const petPicture = (stage) => `art/pet/${stage}.webp`;

export function heroCard(hero, level, tier) {
  const { name, skills } = CLASSES[hero.cls];
  return `<span class="card hero tier${tier}" aria-hidden="true">${face(painting(hero), `<b>${level}</b>${glyph(skills[0])}`, hero.name || 'Your hero', `${RANKS[tier]} ${name}`)}</span>`;
}

export const cardBack = () => `<span class="card back" aria-hidden="true"><svg viewBox="0 0 150 210"><defs><radialGradient id="back-a" cy=".5" r=".75"><stop stop-color="#7a3a72"/><stop offset=".55" stop-color="#3f1d4b"/><stop offset="1" stop-color="#180a21"/></radialGradient><linearGradient id="back-b" x2=".6" y2="1"><stop stop-color="#ffe3f4"/><stop offset=".45" stop-color="#ff9ddb"/><stop offset="1" stop-color="#8f3f7c"/></linearGradient></defs>
  <path fill="url(#back-a)" d="M0 0h150v210H0z"/><g fill="none" stroke="url(#back-b)" stroke-linejoin="round"><path stroke-width="2.500" d="M20 9h110l11 11v170l-11 11H20L9 190V20z"/><path stroke-width="1" d="M23 15h104l8 8v164l-8 8H23l-8-8V23z"/>
  <g opacity=".5" stroke-width="1.200">${range(24, (i) => `<path d="M75 ${i % 2 ? 40 : 28}V52" transform="rotate(${i * 15} 75 105)"/>`)}</g></g>
  <path fill="#1d0d26" stroke="url(#back-b)" stroke-width="3" stroke-linejoin="round" d="M75 60l39 22.500v45L75 150l-39-22.500v-45z"/><path fill="url(#back-b)" d="M75 82l24 40H51z"/><path fill="none" stroke="url(#back-b)" stroke-width="2" stroke-linejoin="round" d="M75 60v22M36 82.500L75 82l39 .5M36 82.500L51 122M114 82.500L99 122M36 127.500l15-5.500 24 28 24-28 15 5.500"/></svg></span>`;

export const describe = (q) => `${q.title}. ${ABILITIES[q.ability].name}, ${DIFFICULTIES[q.difficulty].name}, ${DIFFICULTIES[q.difficulty].xp} XP`;
