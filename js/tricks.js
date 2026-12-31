// The monster's trick of the day: one small rule that makes the order of your chores matter.
// A trick only ever adds damage, so ignoring it costs nothing.
// The names are conditions, spells and actions from the SRD 5.2.1; what they do here is our own.

/**
 * `extra` returns the damage a hit gains. It gets the plain damage, the finished quest, and the day so far:
 * { count, last, cracked }, meaning hits already landed, the last hit's ability, and whether that hit found the weak spot.
 * `cards` says whether a card in hand would set it off. Tricks that depend on the die leave it out.
 */
const TRICKS = [
  { id: 'third', name: 'Legendary Resistance', line: 'Your first two hits wear it down. The third counts double.', extra: (d, e, day) => (day.count === 2 ? d : 0), cards: (k, day) => day.count === 2 },
  { id: 'variety', name: 'Confusion', line: 'Switch to a different ability each time for 6 extra damage.', extra: (d, e, day) => (day.last && day.last !== e.ability ? 6 : 0), cards: (k, day) => !!day.last && day.last !== k },
  { id: 'pair', name: 'Vulnerability', line: 'Use the same ability twice in a row to double the second hit.', extra: (d, e, day) => (day.last === e.ability ? d : 0), cards: (k, day) => day.last === k },
  { id: 'clumsy', name: 'Hideous Laughter', line: 'It laughs at rolls of 5 or less, so they deal 15 extra.', extra: (d, e) => (e.die <= 5 ? 15 : 0) },
  { id: 'opening', name: 'Opportunity Attack', line: 'After you hit its weak spot, your next hit counts double.', extra: (d, e, day) => (day.cracked ? d : 0), cards: (k, day) => day.cracked },
  { id: 'momentum', name: 'Exhaustion', line: 'It is tiring. Every hit today deals 3 more than the one before.', extra: (d, e, day) => 3 * day.count, cards: (k, day) => day.count > 0 },
  { id: 'high', name: 'Sneak Attack', line: 'Rolls of 15 or more slip past its guard for 10 extra.', extra: (d, e) => (e.die >= 15 ? 10 : 0) },
];

// Damage from days before tricks existed stays as it was.
const FIRST_DAY = '2026-12-31';

/** The trick for a day, the same on every device. All seven come up once in any seven days in a row. */
export function trickFor(day) {
  if (day < FIRST_DAY) return null;
  return TRICKS[Math.round(Date.parse(`${day}T00:00Z`) / 864e5) % TRICKS.length];
}

export const newDay = (day) => ({ day, count: 0, last: null, cracked: false });
export const afterHit = (so, ability, weak) => ({ ...so, count: so.count + 1, last: ability, cracked: weak });
export const _tricks = TRICKS;
