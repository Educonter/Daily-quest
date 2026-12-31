// The hero's painted portraits, and the class colour that themes the whole app.
import { CLASSES } from './rules.js';

// Two faces are painted for each class. The painting sets the species until the player picks another.
const PAINTED = {
  barbarian: ['orc', 'human'], bard: ['tiefling', 'halfling'], cleric: ['dwarf', 'human'], druid: ['elf', 'halfling'],
  fighter: ['human', 'dragonborn'], monk: ['dragonborn', 'human'], paladin: ['dwarf', 'goliath'], ranger: ['orc', 'elf'],
  rogue: ['human', 'human'], sorcerer: ['tiefling', 'human'], warlock: ['gnome', 'tiefling'], wizard: ['gnome', 'elf'],
};
// Hue, saturation, lightness. All are light enough to read on the dark ground and to carry dark ink.
const COLORS = {
  barbarian: [22, 86, 62], bard: [314, 56, 72], cleric: [48, 42, 80], druid: [100, 44, 60], fighter: [2, 80, 67], monk: [186, 56, 58],
  paladin: [42, 78, 60], ranger: [152, 46, 56], rogue: [62, 44, 62], sorcerer: [342, 78, 69], warlock: [272, 66, 76], wizard: [214, 84, 70],
};
export const defaultLook = { face: 0 };
export const dieColor = (cls) => COLORS[cls];
export const accent = (cls) => `hsl(${COLORS[cls][0]} ${COLORS[cls][1]}% ${COLORS[cls][2]}%)`;

export const faces = (cls) => PAINTED[cls].map((_, i) => i);
/** Saves from before the portraits have no face. */
export const faceOf = ({ cls, look }) => (look?.face < PAINTED[cls].length ? look.face : 0);
export const paintedAs = (hero) => PAINTED[hero.cls][faceOf(hero)];
export const speciesOf = (hero) => hero.species ?? paintedAs(hero);
export const painting = (hero) => `art/heroes/${hero.cls}-${faceOf(hero) + 1}.webp`;
export const portrait = (hero) => `<img class="portrait" src="art/heroes/${hero.cls}-${faceOf(hero) + 1}-face.webp" alt="" draggable="false">`;
export const classLine = (hero, level) => `${CLASSES[hero.cls].name} ${level}`;
