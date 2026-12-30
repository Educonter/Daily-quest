// The hero's painted portraits. A look is one of the faces painted for the class.
const FACES = { fighter: 2, barbarian: 2, rogue: 2, wizard: 2, cleric: 2, bard: 2 };
export const defaultLook = { face: 0 };

export const faces = (cls) => Array.from({ length: FACES[cls] }, (_, i) => i);
/** Saves from before the portraits have no face, and a class may have fewer faces than the one before it. */
export const faceOf = ({ cls, look }) => (look?.face < FACES[cls] ? look.face : 0);
export const painting = (hero) => `art/heroes/${hero.cls}-${faceOf(hero) + 1}.webp`;
export const portrait = (hero) => `<img class="portrait" src="art/heroes/${hero.cls}-${faceOf(hero) + 1}-face.webp" alt="" draggable="false">`;
