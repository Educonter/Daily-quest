// Drawn parts of the character sheet: ability tiles, the armour shield, the level badge and small marks.
// The twenty-sided die is the motif: every number the hero owns sits in its outline.
const HEX = 'M22 1.500l18 10.300v20.400L22 42.500 4 32.200V11.800z';
const EDGES = 'M22 1.500v9M4 11.800l18-1.300 18 1.300M22 10.500L11 29h22zM4 11.800L11 29M40 11.800L33 29M4 32.200L11 29l11 13.500L33 29l7 3.200';
const svg = (box, body, cls = '') => `<svg class="${cls}" viewBox="0 0 ${box}" aria-hidden="true">${body}</svg>`;

export const D20 = svg('44 44', `<path class="body" d="${HEX}"/><path class="edge" d="${EDGES}"/>`, 'd20');
export const hex = (n, cls = 'hex') => svg('44 44', `<path d="${HEX}"/><text x="22" y="23.500">${n}</text>`, cls);
export const shield = (n) => `<span class="ac"><small>AC</small>${svg('44 50', '<path d="M22 2c5 3.500 11 5.200 19 5.500V24c0 11.500-7 19-19 24C10 43 3 35.500 3 24V7.500C11 7.200 17 5.500 22 2z"/><path class="in" d="M22 6.500c4.500 2.700 9.500 4.200 15 4.700V24c0 9-5.300 15-15 19.500C12.300 39 7 33 7 24V11.200c5.500-.5 10.500-2 15-4.700z"/>')}<b>${n}</b></span>`;
export const spark = svg('24 24', '<path d="M12 1l2.600 6.600L21 4.500l-2.700 6.300L24 13l-5.900 2 1.900 6.500-5.900-3.400L12 24l-2.100-5.900L4 21.500 5.900 15 0 13l5.700-2.200L3 4.500l6.400 3.100z"/>', 'spark');

/** The tablet behind an ability: a cut-corner plate with the die outline set into its foot. */
export const tablet = svg('100 122', `<path class="plate" d="M15 2h70l13 13v76l-13 13H15L2 91V15z"/><path class="in" d="M18 7h64l11 11v70l-11 11H66M34 99H18L7 88V18L18 7"/>
  <path class="stud" d="M50-2l5 5-5 5-5-5zM2 48l3.500 5L2 58l-3.500-5zM98 48l3.500 5-3.500 5-3.500-5z"/><path class="foot" d="M50 80l18 10.400v20.700L50 121.500 32 111.100V90.400z"/>`, 'tablet');
