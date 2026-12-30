// The hero portrait, drawn as layers: aura, cape, weapon, body, head, hair, headgear, trim.
export const SKINS = ['#f6d3b8', '#e5ae84', '#c68658', '#965c38', '#653a25', '#8fae7c'];
export const HAIRS = ['#2b1a18', '#6d3b1f', '#c4602a', '#e3b45a', '#d9d5d8', '#3d6f94'];
export const STYLES = { short: 'Short', long: 'Long', bald: 'None' };
export const defaultLook = { skin: 2, hair: 0, style: 'short' };

const INK = '#2a0a16';
const GOLD = '#f2b632';
const STEEL = '#c9d2da';
const STEEL_DARK = '#8997a5';

const OUTFIT = {
  fighter: ['#7f8d9b', '#5f6c79'],
  barbarian: ['#8a4b2a', '#6a361c'],
  rogue: ['#35424a', '#232d34'],
  wizard: ['#2d55a8', '#1f3d7e'],
  cleric: ['#f1ead9', '#d3c6a8'],
  bard: ['#b23a6b', '#882650'],
};

const WEAPON = {
  fighter: `<g transform="rotate(24 196 120)"><path d="M190 128V24l7-14 7 14v104z" fill="${STEEL}"/><path d="M197 10v118h-7V24z" fill="${STEEL_DARK}"/><path d="M176 126h42v9h-42z" fill="${GOLD}"/><path d="M192 135h10v30h-10z" fill="#6a361c"/></g>`,
  barbarian: `<g transform="rotate(20 194 130)"><path d="M190 30h9v180h-9z" fill="#6a361c"/><path d="M199 38c26-14 40 6 40 26s-14 40-40 26z" fill="${STEEL}"/><path d="M190 46c-14-8-24 4-24 18s10 26 24 18z" fill="${STEEL_DARK}"/></g>`,
  rogue: `<g transform="rotate(32 196 140)"><path d="M190 146V76l6-14 6 14v70z" fill="${STEEL}"/><path d="M196 62v84h-6V76z" fill="${STEEL_DARK}"/><path d="M180 144h32v7h-32z" fill="${GOLD}"/><path d="M192 151h8v24h-8z" fill="${INK}"/></g>`,
  wizard: `<path d="M201 62h9v180h-9z" fill="#6a361c"/><path d="M190 62c-6-20 4-36 16-38 12 2 22 18 16 38l-9 6h-14z" fill="#4c2714"/><circle cx="206" cy="44" r="13" fill="#6fd6e8"/><circle cx="202" cy="40" r="4" fill="#fff"/>`,
  cleric: `<path d="M201 70h8v172h-8z" fill="#6a361c"/><circle cx="205" cy="52" r="20" fill="none" stroke="${GOLD}" stroke-width="7"/><path d="M205 34v36M187 52h36" stroke="${GOLD}" stroke-width="6"/>`,
  bard: `<g transform="rotate(26 196 120)"><path d="M191 26h11v120h-11z" fill="#6a361c"/><path d="M186 14h21v18h-21z" fill="#4c2714"/><path d="M182 18h-6m6 8h-6m35-8h6m-6 8h6" stroke="${GOLD}" stroke-width="4" stroke-linecap="round"/><ellipse cx="196" cy="176" rx="34" ry="42" fill="#c98645"/></g>`,
};

const COLLAR = {
  fighter: `<path d="M88 152h64l-10 22H98z" fill="${STEEL}"/><path d="M120 174v68" stroke="#4f5b67" stroke-width="4"/>`,
  barbarian: `<path d="M62 168c4-16 16-22 28-18 4-8 14-8 18-2 6-6 18-6 24 0 6-6 16-4 20 2 12-4 24 4 26 18-6 14-20 12-26 6-6 10-18 10-24 2-6 6-12 6-18 0-6 8-18 8-22-2-8 6-20 8-26-6z" fill="#e7d9c4"/>`,
  rogue: `<path d="M80 154c20 16 60 16 80 0l-6 26c-18 12-50 12-68 0z" fill="#9c2231"/>`,
  wizard: `<path d="M92 150l28 40 28-40 10 6-38 58-38-58z" fill="${GOLD}"/>`,
  cleric: `<path d="M104 150h32v92h-32z" fill="${GOLD}"/><circle cx="120" cy="206" r="9" fill="#fff"/>`,
  bard: `<path d="M84 152c8 12 16 4 20 14 6-8 10 2 16 6 6-4 10-14 16-6 4-10 12-2 20-14l-12-6H96z" fill="#fff4dc"/>`,
};

function hairBack(style, color) {
  return style === 'long' ? `<path d="M78 92c-6 40-4 66-12 84 20 6 88 6 108 0-8-18-6-44-12-84z" fill="${color}"/>` : '';
}
function hairFront(style, color) {
  if (style === 'bald') return '';
  return `<path d="M82 98c-8-44 16-58 40-58 26 0 44 18 36 58-4-14-8-22-14-28-14 8-36 10-50 4-6 6-10 14-12 24z" fill="${color}"/>`;
}

const HEADGEAR = {
  fighter: () => `<path d="M120 34c-4-26 22-34 44-22-10 2-14 10-22 26z" fill="#c4263a"/><path d="M78 124V84c0-32 20-50 42-50s42 18 42 50v40l-15 10V92h-20l-7 22-7-22H93v42z" fill="${STEEL}"/><path d="M120 34c22 0 42 18 42 50v40l-15 10V92h-20l-7 22z" fill="${STEEL_DARK}"/><path d="M78 84h84v8H78z" fill="${GOLD}"/>`,
  barbarian: () => `<path d="M80 78h80v10H80z" fill="#c4263a"/><path d="M80 82C58 78 50 58 56 38c6 16 16 22 30 24zM160 82c22-4 30-24 24-44-6 16-16 22-30 24z" fill="#f1ead9"/>`,
  rogue: () => `<path fill-rule="evenodd" d="M120 24c-38 0-56 34-54 72 1 26 8 46 16 60h76c8-14 15-34 16-60 2-38-16-72-54-72zm0 32c22 0 34 16 34 40 0 26-14 46-34 46s-34-20-34-46c0-24 12-40 34-40z" fill="#35424a"/><path d="M87 106c20 8 46 8 66 0-2 22-15 38-33 38s-31-16-33-38z" fill="#9c2231"/>`,
  wizard: () => `<path d="M52 78c20-14 116-14 136 0 4 10-10 14-18 12-30-8-70-8-100 0-8 2-22-2-18-12z" fill="#1f3d7e"/><path d="M80 74c8-30 22-56 52-72 4 10 0 14 8 24 10 14 16 30 20 48-24-6-56-6-80 0z" fill="#2d55a8"/><path d="M80 74c24-6 56-6 80 0l-2-12c-22-5-52-5-74 0z" fill="${GOLD}"/>`,
  cleric: () => `<path d="M80 80c22-12 58-12 80 0l-1 10c-24-10-54-10-78 0z" fill="${GOLD}"/><circle cx="120" cy="74" r="8" fill="#fff"/>`,
  bard: () => `<path d="M150 50C168 14 200 6 214 16c-6 22-32 38-58 42z" fill="${GOLD}"/><path d="M66 72c4-32 34-42 62-38 24 4 40 18 46 34-34-6-74-4-108 4z" fill="#882650"/><path d="M66 72c34-8 74-10 108-4l2 10c-36-6-76-4-108 4z" fill="#5f1737"/>`,
};

function aura() {
  const rays = Array.from({ length: 16 }, (_, i) => `<path d="M114 96L108-40h24L126 96z" transform="rotate(${i * 22.5} 120 96)"/>`).join('');
  return `<g fill="${GOLD}" opacity=".55">${rays}</g><circle cx="120" cy="96" r="74" fill="${GOLD}"/>`;
}

export function portrait({ cls, look = defaultLook, tier = 1 }) {
  const skin = SKINS[look.skin] ?? SKINS[2];
  const hair = HAIRS[look.hair] ?? HAIRS[0];
  const style = STYLES[look.style] ? look.style : 'short';
  const [main, shade] = OUTFIT[cls];
  const cape = tier >= 3 ? `<path d="M74 152C36 168 14 206 8 244h224c-6-38-28-76-66-92z" fill="#c4263a"/><path d="M166 152c38 16 60 54 66 92h-42z" fill="#94182a"/>` : '';
  const pads = tier >= 2 ? `<path d="M34 214c-2-34 14-56 44-60 6 16 2 40-8 52-12 2-24 4-36 8zM206 214c2-34-14-56-44-60-6 16-2 40 8 52 12 2 24 4 36 8z" fill="${GOLD}"/><path d="M42 200c2-20 12-34 30-38m126 38c-2-20-12-34-30-38" fill="none" stroke="#b67a10" stroke-width="4" stroke-linecap="round"/>` : '';
  const gem = tier >= 3 ? `<path d="M120 158l13 13-13 15-13-15z" fill="#6fd6e8" stroke="${GOLD}" stroke-width="4"/>` : '';
  const paint = cls === 'barbarian' ? '<path d="M94 112l16 5m-16 4l14 4m38-13l-16 5m16 4l-14 4" stroke="#c4263a" stroke-width="4" stroke-linecap="round"/>' : '';
  return `<svg class="portrait" viewBox="-10 -4 260 246" aria-hidden="true">
    ${tier >= 4 ? aura() : ''}${cape}${WEAPON[cls]}${hairBack(style, hair)}
    <path d="M36 244c2-60 26-86 66-94h36c40 8 64 34 66 94z" fill="${main}"/><path d="M138 150c40 8 64 34 66 94h-50z" fill="${shade}"/>
    <path d="M104 126h32v26c-8 12-24 12-32 0z" fill="${skin}"/><path d="M104 132c10 12 22 12 32 4v12c-12 4-24 0-32-8z" fill="${INK}" opacity=".22"/>
    ${COLLAR[cls]}
    <path d="M84 86c0-26 14-40 36-40s36 14 36 40c0 32-14 58-36 58S84 118 84 86z" fill="${skin}"/>
    <path d="M99 91c4-4 11-4 15-1m12 1c4-4 11-4 15-1" transform="translate(0 -3)" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <circle cx="107" cy="100" r="4" fill="${INK}"/><circle cx="133" cy="100" r="4" fill="${INK}"/>
    <path d="M120 102l-4 13h7" fill="none" stroke="${INK}" stroke-opacity=".45" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M110 126c6 5 14 5 20-1" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    ${paint}${hairFront(style, hair)}${HEADGEAR[cls]()}${pads}${gem}
  </svg>`;
}
