// Drawings for js/hoard.js, in the portrait's own coordinates (viewBox -10 -4 260 246, face centred on 120 90).
// `back` goes behind the body. `head` and `hand` take the place of the class headgear and weapon. `off` goes last.
const INK = '#1d0d26', GOLD = '#f2b632', GOLD_DARK = '#b67a10', STEEL = '#c9d2da', STEEL_DARK = '#8997a5', WOOD = '#6a361c', STOCK = '#fff1f8';
const dots = (list, r, fill) => list.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`).join('');
const cape = (fill, shade, more = '') => `<path d="M74 152C36 168 14 206 8 244h224c-6-38-28-76-66-92z" fill="${fill}"/><path d="M166 152c38 16 60 54 66 92h-42z" fill="${shade}"/>${more}`;

export const GEAR_ART = {
  saucepan: `<path d="M158 58h58c8 0 8 13 0 13h-58z" fill="${WOOD}"/><path d="M78 78V46c0-10 8-16 18-16h48c10 0 18 6 18 16v32z" fill="${STEEL}"/><path d="M134 30h10c10 0 18 6 18 16v32h-28z" fill="${STEEL_DARK}"/><path d="M72 74h96v9H72z" fill="${INK}"/>`,
  colander: `<path d="M74 80c0-34 18-52 46-52s46 18 46 52z" fill="#d9483b"/><path d="M130 29c22 4 36 22 36 51h-26c2-20 0-38-10-51z" fill="#a83229"/>${dots([[96, 62], [112, 62], [128, 62], [144, 62], [104, 48], [120, 48], [136, 48], [120, 36]], 3.6, INK)}<path d="M68 76h104v8H68z" fill="#d9483b"/><path d="M56 72h14v12H56zM170 72h14v12h-14z" fill="#a83229"/>`,
  showercap: `<path d="M76 82c-14-34 12-58 44-58s58 24 44 58c-30-10-58-10-88 0z" fill="#8fd8ea"/>${dots([[96, 58], [120, 42], [146, 56], [112, 66], [134, 68]], 5, STOCK)}<path d="M74 84c4-10 10-2 15-8 5 4 10-4 15 0 5-5 11-5 16 0 5-5 11-5 16 0 5-4 10 4 15 0 5 6 11-2 15 8-30-9-62-9-92 0z" fill="${STOCK}"/>`,
  crown: `<path d="M78 80V36l20 20 22-30 22 30 20-20v44c-26-8-58-8-84 0z" fill="${GOLD}"/><path d="M78 80c26-8 58-8 84 0v-10c-26-8-58-8-84 0z" fill="${GOLD_DARK}"/>${dots([[78, 34], [120, 24], [162, 34]], 6, STOCK)}<circle cx="120" cy="58" r="7" fill="#ff9ddb"/>`,

  mop: `<g transform="translate(-8 0) rotate(6 206 130)"><path d="M202 60h8v184h-8z" fill="${WOOD}"/><path d="M190 48h32v16h-32z" fill="#cf331d"/><path d="M190 50c-14-4-22-22-14-40 4 6 8 6 10-2 5 6 10 4 12-4 4 6 10 6 14 0 2 8 8 10 12 4 2 8 6 8 10 2 8 18 0 36-14 40z" fill="${STOCK}"/><path d="M194 44V20m12 24V16m12 28V20" stroke="#d3b6dd" stroke-width="3" stroke-linecap="round"/></g>`,
  plunger: `<g transform="rotate(14 206 130)"><path d="M202 60h9v184h-9z" fill="${WOOD}"/><path d="M182 24c0-10 48-10 48 0v18c0 14-12 22-24 22s-24-8-24-22z" fill="#cf331d"/><path d="M212 17c12 1 18 3 18 7v18c0 12-8 19-18 21z" fill="#94182a"/><ellipse cx="206" cy="24" rx="24" ry="7" fill="${INK}"/></g>`,
  duster: `<g transform="translate(-10 0) rotate(8 206 130)"><path d="M202 84h8v160h-8z" fill="${WOOD}"/><path d="M206 88c-26 0-34-14-28-26-10-8-6-22 4-26-4-14 8-26 24-28 16 2 28 14 24 28 10 4 14 18 4 26 6 12-2 26-28 26z" fill="#b79df5"/><path d="M206 80V24m0 46l-14-12m14-4l-12-10m12 26l14-12m-14-4l12-10" stroke="#7d5fc4" stroke-width="4" stroke-linecap="round"/></g>`,
  spatula: `<g transform="rotate(12 206 130)"><path d="M202 72h9v172h-9z" fill="${GOLD_DARK}"/><path d="M184 6h45v60c0 6-4 10-10 10h-25c-6 0-10-4-10-10z" fill="${GOLD}"/><path d="M193 16v44m13-44v44m13-44v44" stroke="${GOLD_DARK}" stroke-width="5" stroke-linecap="round"/></g>`,

  binlid: `<circle cx="46" cy="196" r="44" fill="${STEEL_DARK}"/><circle cx="46" cy="196" r="36" fill="${STEEL}"/><circle cx="46" cy="196" r="22" fill="none" stroke="${STEEL_DARK}" stroke-width="4"/><path d="M30 190h32v12H30z" fill="${INK}"/>`,
  mitt: `<path d="M22 238v-54c0-34 46-34 46 0v8c4-12 22-10 20 4-2 14-10 22-20 26v16z" fill="#f6c22b"/><path d="M20 222h50v18H20z" fill="${STOCK}"/><path d="M34 204s-9-6-9-12c0-8 9-8 10-1 1-7 10-7 10 1 0 6-11 12-11 12z" fill="#cf331d" transform="translate(8 0)"/>`,
  clipboard: `<g transform="rotate(-8 46 196)"><path d="M12 150h68v92H12z" fill="${WOOD}"/><path d="M19 160h54v78H19z" fill="${STOCK}"/><path d="M32 143h28v15H32z" fill="${STEEL}"/><path d="M26 178l5 5 8-10M26 198l5 5 8-10M26 218l5 5 8-10" fill="none" stroke="#22a673" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M46 178h20M46 198h20M46 218h20" stroke="#d3b6dd" stroke-width="5" stroke-linecap="round"/></g>`,
  mug: `<path d="M24 178c-22-4-24 38 2 36" fill="none" stroke="${GOLD}" stroke-width="9"/><path d="M20 164h58v58c0 10-6 16-16 16H36c-10 0-16-6-16-16z" fill="${GOLD}"/><path d="M62 164h16v58c0 10-6 16-16 16z" fill="${GOLD_DARK}"/><ellipse cx="49" cy="164" rx="29" ry="7" fill="${INK}"/><path d="M40 150c-6-8 6-12 0-20m18 20c-6-8 6-12 0-20" fill="none" stroke="${STOCK}" stroke-width="4" stroke-linecap="round"/>`,

  teatowel: cape(STOCK, '#e2c9dc', '<path d="M46 172c-18 18-28 44-32 72h12c4-28 14-52 32-72zM194 172c18 18 28 44 32 72h-12c-4-28-14-52-32-72zM12 226h216v8H12z" fill="#cf331d"/>'),
  duvet: `<path d="M70 146C20 150-2 196-4 244h248c-2-48-24-94-74-98-20-14-80-14-100 0z" fill="#8fb4f0"/><path d="M170 146c50 4 72 50 74 98h-46z" fill="#5f86cc"/><path d="M34 172l-20 46m30 26l16-60m146-12l20 46m-30 26l-16-60" stroke="${STOCK}" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 11"/><path d="M66 148c-10 8-10 22 4 28 20-16 80-16 100 0 14-6 14-20 4-28-20-14-88-14-108 0z" fill="${STOCK}"/>`,
  bathrobe: `<path d="M74 146C32 156 6 200 2 244h236c-4-44-30-88-72-98z" fill="#b79df5"/><path d="M166 146c42 10 68 54 72 98h-46z" fill="#8a6bd1"/><path d="M76 142C54 150 44 172 40 196c16-8 30-24 48-34zM164 142c22 8 32 30 36 54-16-8-30-24-48-34z" fill="${STOCK}"/>`,
  laundry: cape('#ff9ddb', '#d870b2', `<path d="M10 236h220v8H10zM17 214h206v9H17zM28 192h184v9H28z" fill="${GOLD}"/>`),
};

const PET = {
  str: ['#cf331d', '#94182a'], dex: ['#22a673', '#12665c'], con: ['#55c5ea', '#2b8db3'],
  int: ['#3153cf', '#1f3580'], wis: ['#b79df5', '#7d5fc4'], cha: ['#f6c22b', '#b67a10'],
};
const eye = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r + 3}" fill="${STOCK}"/><circle cx="${x + 1.5}" cy="${y}" r="${r}" fill="${INK}"/>`;

const PET_ART = {
  egg: () => `<path d="M60 14c24 0 38 34 38 58 0 22-16 36-38 36S22 94 22 72c0-24 14-58 38-58z" fill="${STOCK}"/><path d="M72 17c16 10 26 36 26 55 0 22-16 36-38 36 30-14 30-60 12-91z" fill="#e2c9dc"/><path d="M34 56l9-7 9 7 9-7 9 7 9-7 9 7v11l-9-7-9 7-9-7-9 7-9-7-9 7z" fill="#ff9ddb"/>`,
  hatchling: (a, b) => `<path d="M34 88c-4-26 8-40 26-40s32 14 28 40z" fill="${a}"/><path d="M28 48c0-20 14-32 32-32s32 12 32 32-14 30-32 30-32-10-32-30z" fill="${a}"/><path d="M40 20l-6-14 16 8zM80 20l6-14-16 8z" fill="${b}"/>${eye(48, 46, 6)}${eye(72, 46, 6)}<path d="M52 63c5 4 11 4 16 0" fill="none" stroke="${INK}" stroke-width="3.500" stroke-linecap="round"/><path d="M20 82l10 8 10-9 10 9 10-9 10 9 10-9 10 9 10-8c2 18-16 28-40 28S18 100 20 82z" fill="${STOCK}"/>`,
  drake: (a, b) => `<path d="M44 74C22 72 10 54 8 34c12 2 16 8 20 10 0-8 4-12 8-16 8 10 16 24 18 40z" fill="${b}"/><path d="M84 98c18 4 28-6 26-20l8-2-10-12-10 12 6 1c0 6-6 8-14 6z" fill="${b}"/><path d="M36 108c-2-24 6-46 28-46s30 22 28 46z" fill="${a}"/><path d="M52 108c-2-16 2-28 12-28s14 12 12 28z" fill="${STOCK}"/><path d="M46 44c0-18 12-28 26-28 12 0 18 6 22 14l14 6c4 12-4 20-16 20-6 8-14 10-22 10-16 0-24-8-24-22z" fill="${a}"/><path d="M54 24L44 8l18 10zM68 17l4-14 8 14z" fill="${b}"/>${eye(76, 36)}<circle cx="103" cy="42" r="2" fill="${INK}"/>`,
  dragon: (a, b) => `<path d="M46 62C26 56 10 36 2 6c18 2 24 8 30 14 2-8 4-10 8-14 14 12 24 32 24 52z" fill="${b}"/><path d="M82 60c4-16 12-28 26-38 2 6 2 10 2 14 4-2 6-2 10-2-2 18-14 34-32 38z" fill="${b}" opacity=".8"/><path d="M86 104c22 6 34-8 28-26l6-4-14-8-6 14 6-1c2 10-6 14-18 8z" fill="${b}"/><path d="M28 112c-4-28 10-54 34-54s34 26 32 54z" fill="${a}"/><path d="M46 112c-2-20 4-36 16-36s20 16 18 36z" fill="${GOLD}"/><path d="M48 90h28m-30 11h34" stroke="${GOLD_DARK}" stroke-width="3"/><path d="M42 40c0-16 12-26 26-26 12 0 18 6 22 12l18 6c4 14-4 20-18 20-6 8-14 12-24 12-16 0-24-10-24-24z" fill="${a}"/><path d="M50 22C42 16 38 8 40 0c6 6 12 10 20 14zM66 14c-2-6 0-12 6-16 0 8 4 12 8 18z" fill="${GOLD}"/>${eye(74, 32)}<circle cx="103" cy="38" r="2.200" fill="${INK}"/><path d="M84 47c8 2 16 2 22-3" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
};

/** The pet at its stage, coloured by the suit that hatched it. */
export const petPicture = ({ stage, ability }) => `<svg class="pet" viewBox="0 -4 122 122" aria-hidden="true">${PET_ART[stage](...(PET[ability] ?? PET.cha))}</svg>`;

/** One piece on its own, for the gear list. */
const BOX = { head: '48 0 178 100', hand: '158 -8 96 120', off: '-2 124 98 122', back: '-8 130 256 118' };
export const gearPicture = (id, slot) => `<svg class="gear" viewBox="${BOX[slot]}" aria-hidden="true">${GEAR_ART[id]}</svg>`;
