// Ready-made chores, by where they happen. One tap adds one, with its ability, difficulty and days already set.
// Each row: title, ability, difficulty, and days when it is not every day (0 is Sunday).

const ROOMS = [
  ['Kitchen', [
    ['Wash the dishes', 'con', 'medium'],
    ['Wipe the counters', 'dex', 'easy'],
    ['Cook dinner', 'dex', 'medium'],
    ['Pack tomorrow\u2019s lunch', 'wis', 'easy'],
    ['Sweep the kitchen floor', 'str', 'easy'],
    ['Clear out the fridge', 'int', 'medium', [6]],
    ['Do the food shop', 'str', 'medium', [6]],
  ]],
  ['Laundry', [
    ['Put a wash on', 'str', 'easy', [1, 4]],
    ['Fold the laundry', 'dex', 'medium', [2, 5]],
    ['Put the clothes away', 'con', 'easy', [2, 5]],
    ['Change the sheets', 'str', 'medium', [0]],
    ['Clear the chair', 'wis', 'easy'],
  ]],
  ['Bathroom', [
    ['Wipe the sink', 'dex', 'easy'],
    ['Clean the toilet', 'con', 'medium', [6]],
    ['Scrub the shower', 'str', 'hard', [6]],
    ['Swap the towels', 'dex', 'easy', [0]],
  ]],
  ['Around the home', [
    ['Make the bed', 'dex', 'easy'],
    ['Tidy for ten minutes', 'dex', 'easy'],
    ['Vacuum', 'str', 'medium', [3, 6]],
    ['Dust the shelves', 'dex', 'easy', [6]],
    ['Take out the bins', 'str', 'easy', [2]],
    ['Water the plants', 'wis', 'easy', [1, 4]],
    ['Mop the floors', 'str', 'hard', [0]],
  ]],
  ['Pets and garden', [
    ['Walk the dog', 'con', 'medium'],
    ['Feed the pets', 'cha', 'easy'],
    ['Clean the litter tray', 'con', 'easy'],
    ['Brush the pet', 'cha', 'easy', [0]],
    ['Mow the lawn', 'str', 'hard', [6]],
    ['Pull some weeds', 'con', 'medium', [0]],
  ]],
  ['Paperwork', [
    ['Clear the inbox', 'int', 'medium', [1, 2, 3, 4, 5]],
    ['Sort one pile of paper', 'int', 'easy'],
    ['Pay the bills', 'int', 'medium', [5]],
    ['Check the budget', 'int', 'medium', [0]],
    ['Plan tomorrow', 'wis', 'easy'],
    ['Make that phone call', 'cha', 'hard', [1]],
  ]],
  ['You', [
    ['Drink enough water', 'con', 'easy'],
    ['Go for a walk', 'con', 'medium'],
    ['Work out', 'str', 'hard', [1, 3, 5]],
    ['Read ten pages', 'int', 'easy'],
    ['Phone down by ten', 'wis', 'hard'],
    ['Message a friend', 'cha', 'easy'],
    ['Call family', 'cha', 'medium', [0]],
  ]],
];

export const CHORES = ROOMS.map(([room, rows]) => ({
  room,
  chores: rows.map(([title, ability, difficulty, days]) => ({ title, ability, difficulty, repeat: days ? 'days' : 'daily', days: days ?? [] })),
}));

const plain = (title) => title.trim().toLowerCase();
/** Whether the player already has this chore, however they typed it. */
export const hasChore = (state, chore) => state.quests.some((q) => plain(q.title) === plain(chore.title));
