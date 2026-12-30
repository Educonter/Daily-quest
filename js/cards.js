// Card faces. A suit is an ability; the number of objects on a card is its difficulty.
import { ABILITIES, CLASSES, DIFFICULTIES } from './rules.js';
import { portrait } from './hero.js';

const INK = '#1d0d26', STOCK = '#fff1f8';
export const SUITS = {
  str: { color: '#cf331d', shade: '#a52212', on: STOCK },
  dex: { color: '#22a673', shade: '#178a5d', on: INK },
  con: { color: '#55c5ea', shade: '#33a9d2', on: INK },
  int: { color: '#3153cf', shade: '#2440aa', on: STOCK },
  wis: { color: '#b79df5', shade: '#9c7fe4', on: INK },
  cha: { color: '#f6c22b', shade: '#e2a40f', on: INK },
};
const PIPS = { easy: 1, medium: 2, hard: 3 };

// Objects are drawn around 0,0 in a box of about 100 units.
const OBJECT = {
  str: `<g transform="rotate(-28)"><path d="M-7-20H7V52q-7 6-14 0z" fill="#f6b84a"/><path d="M1-20h6V52q-3 3-6 3z" fill="#d98a1f"/><path d="M-9 34H9v7H-9zM-9 22H9v6H-9z" fill="${INK}"/><path d="M-40-46h62l16 10v16l-16 10h-62z" fill="#e9dfee"/><path d="M-40-28h78v8l-16 10h-62z" fill="#b9a9c6"/><path d="M-24-46h10v36h-10zM10-46h8v36h-8z" fill="${INK}"/></g>`,
  dex: `<g transform="rotate(45)"><path d="M-3.500-34h7V34h-7z" fill="#f7dfb0"/><path d="M0-58l17 30L0-36l-17 8z" fill="${STOCK}"/><path d="M0-58v22l-17 8z" fill="#cdbad8"/><path d="M0 16l15-10v26L0 44l-15-12V6z" fill="#cf331d"/><path d="M0 16v28l-15-12V6z" fill="#f05a3f"/><path d="M0 32l15-10v24L0 58l-15-12V22z" fill="#a52212"/><path d="M0 32v26l-15-12V22z" fill="#cf331d"/></g>`,
  con: `<path d="M0 48C-30 28-50 6-50-16c0-18 13-30 27-30 11 0 19 6 23 15 4-9 12-15 23-15 14 0 27 12 27 30C50 6 30 28 0 48z" fill="#cf331d"/><path d="M0 48V-31c4-9 12-15 23-15 14 0 27 12 27 30C50 6 30 28 0 48z" fill="#a52212"/><path d="M-38-14c0-10 6-19 15-20" fill="none" stroke="#ffb3a4" stroke-width="7" stroke-linecap="round"/><path d="M-30 8h18l8-18L8 22l7-14h15" fill="none" stroke="${STOCK}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
  int: `<path d="M-52-30q26-12 52 2 26-14 52-2v66q-26-10-52 4-26-14-52-4z" fill="#f6c22b"/><path d="M-46-36q24-12 46 4V32q-22-14-46-4z" fill="${STOCK}"/><path d="M46-36Q22-48 0-32V32q22-14 46-4z" fill="#dccbe6"/><path d="M-37-22q14-5 28 2m-28 12q14-5 28 2m-28 12q14-5 28 2" fill="none" stroke="#8b74a0" stroke-width="4" stroke-linecap="round"/><path d="M23-26l4 11 11 4-11 4-4 11-4-11-11-4 11-4z" fill="#cf331d"/>`,
  wis: `<path d="M0-50v14M-26-44l6 13M26-44l-6 13M-47-29l10 10M47-29l-10 10" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M-54 6Q0-54 54 6 0 58-54 6z" fill="${STOCK}"/><path d="M-54 6Q0-54 54 6 0-26-54 6z" fill="${INK}"/><circle cy="7" r="21" fill="#22a673"/><circle cy="7" r="11" fill="${INK}"/><circle cx="6" cy="0" r="5" fill="${STOCK}"/>`,
  cha: `<path d="M-46 26L-54-26l28 22L0-46 26-4l28-22-8 52z" fill="#cf331d"/><path d="M0-46L26-4l28-22-8 52H0z" fill="#a52212"/><path d="M-46 24h92v18h-92z" fill="${INK}"/><circle cx="-54" cy="-28" r="7" fill="${STOCK}"/><circle cy="-48" r="8" fill="${STOCK}"/><circle cx="54" cy="-28" r="7" fill="${STOCK}"/><path d="M0 26l8 7-8 7-8-7z" fill="#55c5ea"/><circle cx="-27" cy="33" r="5" fill="#ff9ddb"/><circle cx="27" cy="33" r="5" fill="#ff9ddb"/>`,
};

const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
// One flat backdrop per suit, in the suit's own darker shade.
const BACKDROP = {
  str: range(12, (i) => `<path d="M100 125L80-120h40z" transform="rotate(${i * 30} 100 125)"/>`),
  dex: range(9, (i) => `<path d="M${-190 + i * 50} 250L${60 + i * 50} 0h22L${-168 + i * 50} 250z"/>`),
  con: range(6, (i) => `<path d="M-20 ${70 + i * 34}q30-26 60 0t60 0 60 0 60 0v14q-30 26-60 0t-60 0-60 0-60 0z"/>`),
  int: range(5, (r) => range(5, (c) => `<path d="M${c * 50 + (r % 2) * 25 - 6} ${r * 56 + 4}l4 11 11 4-11 4-4 11-4-11-11-4 11-4z"/>`)),
  wis: range(4, (i) => `<circle cx="100" cy="125" r="${34 + i * 36}" fill="none" stroke="${SUITS.wis.shade}" stroke-width="13"/>`),
  cha: range(7, (r) => range(5, (c) => `<path d="M${c * 50 + (r % 2) * 25 - 25} ${r * 40}a25 25 0 0050 0z"/>`)),
};
const PLACES = {
  1: [[106, 144, 1.3, 0]],
  2: [[128, 84, 0.86, 8], [72, 172, 0.86, -8]],
  3: [[134, 62, 0.72, 8], [54, 142, 0.72, -10], [140, 194, 0.72, 6]],
};

export const art = (ability, difficulty) => `<svg viewBox="0 0 200 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="${SUITS[ability].shade}">${BACKDROP[ability]}</g>${PLACES[PIPS[difficulty]]
  .map(([x, y, s, r]) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${OBJECT[ability]}</g>`).join('')}</svg>`;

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
const fit = (t) => (t.length > 52 ? ' tiny' : t.length > 26 ? ' small' : '');

export const stamp = (n) => `<svg class="stamp" viewBox="0 0 44 44" aria-hidden="true"><path d="M22 1l18.500 10.500v21L22 43 3.500 32.500v-21z"/><text x="22" y="23.500">${n}</text></svg>`;

export function questCard(q, note = '', die = 0) {
  return `<span class="card" style="${suitStyle(q.ability)}"><span class="art">${art(q.ability, q.difficulty)}
    <span class="rank"><b>${DIFFICULTIES[q.difficulty].xp}</b>${glyph(q.ability)}</span>${die ? stamp(die) : ''}</span>
    <span class="plate"><b class="title${fit(q.title)}">${esc(q.title)}</b><small>${esc(note)}</small></span></span>`;
}

export function courtCard(hero, level, tier) {
  const [main] = CLASSES[hero.cls].skills;
  const half = portrait({ cls: hero.cls, look: hero.look, tier });
  const rank = `<b>${level}</b>${glyph(main)}`;
  return `<span class="card court tier${tier}"><span class="art"><span class="half">${half}</span><span class="half under">${half}</span>
    <span class="rank">${rank}</span><span class="rank under">${rank}</span></span></span>`;
}

export const cardBack = () => `<span class="card back" aria-hidden="true"><svg viewBox="0 0 150 210"><path fill="#ff9ddb" d="M8 8h134v194H8z"/><g fill="#e377bd">${range(8, (r) => range(5, (c) => `<path d="M${c * 34 + (r % 2) * 17 + 7} ${r * 27 - 6}l14 13.500-14 13.500-14-13.500z"/>`))}</g><path fill="${INK}" d="M75 60l39 22.500v45L75 150l-39-22.500v-45z"/><path fill="none" stroke="#ff9ddb" stroke-width="3" stroke-linejoin="round" d="M75 60v22M36 82.500L75 82l39 .5M75 82l-24 40h48zM36 82.500L51 122M114 82.500L99 122M36 127.500l15-5.500 24 28 24-28 15 5.500"/></svg></span>`;

export const describe = (q) => `${q.title}. ${ABILITIES[q.ability].name}, ${DIFFICULTIES[q.difficulty].name}, ${DIFFICULTIES[q.difficulty].xp} XP`;
