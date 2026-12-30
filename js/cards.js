// Card faces. A suit is an ability; the number of suit marks under the rank is its difficulty.
import { ABILITIES, CLASSES, DIFFICULTIES } from './rules.js';
import { portrait } from './hero.js';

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
export const suitStyle = (k) => `--suit:${SUITS[k].color};--on:${SUITS[k].on}`;

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const titleClass = (t) => `title${t.length > 52 ? ' tiny' : t.length > 26 ? ' small' : ''}`;

export const stamp = (n) => `<svg class="stamp" viewBox="0 0 44 44" aria-hidden="true"><path d="M22 1l18.500 10.500v21L22 43 3.500 32.500v-21z"/><text x="22" y="23.500">${n}</text></svg>`;

export function questCard(q, note = '', die = 0) {
  return `<span class="card" style="${suitStyle(q.ability)}"><span class="art"><img src="${picture(q.ability)}" alt="" draggable="false">
    <span class="rank"><b>${DIFFICULTIES[q.difficulty].xp}</b>${range(PIPS[q.difficulty], () => glyph(q.ability))}</span>${die ? stamp(die) : ''}</span>
    <span class="plate"><b class="${titleClass(q.title)}">${esc(q.title)}</b><small>${esc(note)}</small></span></span>`;
}

export function courtCard(hero, level, tier) {
  const [main] = CLASSES[hero.cls].skills;
  const half = portrait({ cls: hero.cls, look: hero.look, tier });
  const rank = `<b>${level}</b>${glyph(main)}`;
  return `<span class="card court tier${tier}" aria-hidden="true"><span class="art"><span class="half">${half}</span><span class="half under">${half}</span>
    <span class="rank">${rank}</span><span class="rank under">${rank}</span></span></span>`;
}

export const cardBack = () => `<span class="card back" aria-hidden="true"><svg viewBox="0 0 150 210"><path fill="#ff9ddb" d="M8 8h134v194H8z"/><g fill="#e377bd">${range(8, (r) => range(5, (c) => `<path d="M${c * 34 + (r % 2) * 17 + 7} ${r * 27 - 6}l14 13.500-14 13.500-14-13.500z"/>`))}</g><path fill="${INK}" d="M75 60l39 22.500v45L75 150l-39-22.500v-45z"/><path fill="none" stroke="#ff9ddb" stroke-width="3" stroke-linejoin="round" d="M75 60v22M36 82.500L75 82l39 .5M75 82l-24 40h48zM36 82.500L51 122M114 82.500L99 122M36 127.500l15-5.500 24 28 24-28 15 5.500"/></svg></span>`;

export const describe = (q) => `${q.title}. ${ABILITIES[q.ability].name}, ${DIFFICULTIES[q.difficulty].name}, ${DIFFICULTIES[q.difficulty].xp} XP`;
