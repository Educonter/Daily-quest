// Who a hero can be, in fifth edition terms: class features, species, backgrounds and skills.
// Names and levels come from the System Reference Document 5.2.1 (CC-BY-4.0). The jokes are ours.
// Nothing here touches the maths; what the app really changes is in rules.js.

/** Class features by the level the rules give them: [level, name, line]. */
export const FEATURES = {
  barbarian: [
    [1, 'Rage', 'You remember what the kitchen looked like this morning.'],
    [2, 'Reckless Attack', 'You start before finding the instructions.'],
    [3, 'Frenzy', 'One more job. Then one more. Someone should stop you.'],
    [5, 'Fast Movement', 'You are halfway to the bins already.'],
    [11, 'Relentless Rage', 'You get up off the sofa when nobody thought you would.'],
    [18, 'Indomitable Might', 'Jar lids open when you walk in.'],
    [20, 'Primal Champion', 'Mountains ask you to spot them.'],
  ],
  bard: [
    [1, 'Bardic Inspiration', 'Your playlist makes other people clean.'],
    [2, 'Jack of All Trades', 'You are a little good at everything. It counts.'],
    [3, 'Cutting Words', 'You tell the laundry exactly what you think of it.'],
    [5, 'Font of Inspiration', 'A short rest, and you have another chorus in you.'],
    [7, 'Countercharm', 'You hum, and the sofa loses its hold on people.'],
    [18, 'Superior Inspiration', 'You never start a chore without a tune ready.'],
    [20, 'Words of Creation', 'You say \u201Clet there be order\u201D. There is some.'],
  ],
  cleric: [
    [1, 'Divine Order', 'You choose how you serve. Somebody has to do the soup.'],
    [2, 'Channel Divinity', 'You hold up a clean plate, and the dirty ones flee.'],
    [3, 'Disciple of Life', 'Whatever you look after does a little better.'],
    [5, 'Sear Undead', 'You open the curtains.'],
    [7, 'Blessed Strikes', 'Even your dusting has a glow to it.'],
    [10, 'Divine Intervention', 'You ask for help, and help comes.'],
    [20, 'Greater Divine Intervention', 'You ask for a miracle. The oven is clean.'],
  ],
  druid: [
    [1, 'Druidic', 'You leave notes that only the houseplants can read.'],
    [2, 'Wild Shape', 'For one hour you are a bear, and bears do not have email.'],
    [3, 'Land\u2019s Aid', 'The garden takes your side.'],
    [5, 'Wild Resurgence', 'One deep breath of outside, and you can go again.'],
    [7, 'Elemental Fury', 'You air the whole house at once.'],
    [18, 'Beast Spells', 'You can now do the budget as a bear.'],
    [20, 'Archdruid', 'Time passes more gently for you. Weeds do too.'],
  ],
  fighter: [
    [1, 'Fighting Style', 'You have a way of holding the mop, and it is correct.'],
    [2, 'Action Surge', 'You do two things in the time meant for one.'],
    [3, 'Improved Critical', 'Your good days get better.'],
    [5, 'Extra Attack', 'While you are up, you do the other one as well.'],
    [9, 'Indomitable', 'You fail once, and decline to accept it.'],
    [18, 'Survivor', 'You are still standing after the family visit.'],
    [20, 'Three Extra Attacks', 'Four chores, one trip.'],
  ],
  monk: [
    [1, 'Martial Arts', 'Open hand, closed cupboard.'],
    [2, 'Monk\u2019s Focus', 'You sweep only the step you are standing on.'],
    [3, 'Deflect Attacks', 'You catch the falling glass without looking.'],
    [5, 'Stunning Strike', 'The alarm clock stops, and stays stopped.'],
    [7, 'Evasion', 'Two bags come at you. Neither spills.'],
    [10, 'Self-Restoration', 'You breathe out, and the bad mood goes with it.'],
    [20, 'Body and Mind', 'Both of them showed up today.'],
  ],
  paladin: [
    [1, 'Lay On Hands', 'You put a hand on a shoulder, and it helps.'],
    [2, 'Paladin\u2019s Smite', 'You bring the light down on the limescale.'],
    [3, 'Sacred Weapon', 'Your sponge shines. It is not the soap.'],
    [5, 'Faithful Steed', 'Your bicycle comes when you call.'],
    [6, 'Aura of Protection', 'People near you find their own courage.'],
    [11, 'Radiant Strikes', 'Every surface you touch catches the sun.'],
    [20, 'Holy Nimbus', 'You swore an oath to do the dishes. You are glowing.'],
  ],
  ranger: [
    [1, 'Favored Enemy', 'You know its habits. It is always behind the fridge.'],
    [2, 'Deft Explorer', 'You know where everything is kept, even the tape.'],
    [3, 'Hunter\u2019s Prey', 'You track the smell to its source.'],
    [6, 'Roving', 'You do the errands on foot, and enjoy them.'],
    [10, 'Tireless', 'You sit down for a minute, and it is only a minute.'],
    [14, 'Nature\u2019s Veil', 'Nobody sees you leave the party.'],
    [20, 'Foe Slayer', 'It will not be back.'],
  ],
  rogue: [
    [1, 'Sneak Attack', 'The chore never saw you coming.'],
    [2, 'Cunning Action', 'You did it while the kettle boiled.'],
    [3, 'Fast Hands', 'The washing is folded before it knows it is dry.'],
    [5, 'Uncanny Dodge', 'You sidestep the meeting that could be an email.'],
    [7, 'Reliable Talent', 'On your worst day you are still quite good.'],
    [18, 'Elusive', 'Boredom cannot find you.'],
    [20, 'Stroke of Luck', 'You planned it. You will say it was luck.'],
  ],
  sorcerer: [
    [1, 'Innate Sorcery', 'Nobody taught you. It was in there all along.'],
    [2, 'Metamagic', 'You do the usual spell, but twice as quietly.'],
    [3, 'Draconic Resilience', 'You reach into the oven a little too calmly.'],
    [5, 'Sorcerous Restoration', 'You have a second wind, and it crackles.'],
    [6, 'Elemental Affinity', 'The bath is always the right temperature.'],
    [14, 'Dragon Wings', 'You can dust the top of the wardrobe now.'],
    [20, 'Arcane Apotheosis', 'You are no longer casting it. It is just you.'],
  ],
  warlock: [
    [1, 'Pact Magic', 'You signed something. It mentioned the recycling.'],
    [2, 'Magical Cunning', 'You find the energy somewhere. Do not ask where.'],
    [3, 'Dark One\u2019s Blessing', 'Every finished chore warms you slightly.'],
    [6, 'Dark One\u2019s Own Luck', 'Someone below is rooting for you.'],
    [9, 'Contact Patron', 'You can ring it directly now. It wants to know about the bins.'],
    [11, 'Mystic Arcanum', 'You know one very large secret. It is about grout.'],
    [20, 'Eldritch Master', 'The pact is paid. You kept the mug.'],
  ],
  wizard: [
    [1, 'Arcane Recovery', 'You read for ten minutes, and feel better.'],
    [2, 'Scholar', 'You have looked up the best way to do this.'],
    [3, 'Potent Cantrip', 'Even your half-tries do something.'],
    [5, 'Memorize Spell', 'You can swap the plan without losing the day.'],
    [6, 'Sculpt Spells', 'You clean around the cat perfectly.'],
    [18, 'Spell Mastery', 'You could do this one asleep, and sometimes do.'],
    [20, 'Signature Spells', 'They have named a way of folding after you.'],
  ],
};

/** `trait` is what the rules call it, `line` is what it means at home. */
export const SPECIES = {
  human: { name: 'Human', trait: 'Resourceful', line: 'Wakes up inspired, now and then before coffee.' },
  elf: { name: 'Elf', trait: 'Trance', line: 'Rests for four hours, and is insufferable about it.' },
  dwarf: { name: 'Dwarf', trait: 'Dwarven Toughness', line: 'A little harder to wear down with every level.' },
  halfling: { name: 'Halfling', trait: 'Luck', line: 'Even a 1 is not the end of the story.' },
  dragonborn: { name: 'Dragonborn', trait: 'Breath Weapon', line: 'Lights the stove without looking for matches.' },
  gnome: { name: 'Gnome', trait: 'Gnomish Cunning', line: 'Has built a small device for this.' },
  goliath: { name: 'Goliath', trait: 'Powerful Build', line: 'Brings in all the shopping in one trip.' },
  orc: { name: 'Orc', trait: 'Relentless Endurance', line: 'Knocked down to nothing, and still gets up.' },
  tiefling: { name: 'Tiefling', trait: 'Otherworldly Presence', line: 'Enters a room, and the candles notice.' },
};

/** `trait` is the feat a background gives, `skills` the two it trains. */
export const BACKGROUNDS = {
  acolyte: { name: 'Acolyte', trait: 'Magic Initiate (Cleric)', skills: ['insight', 'religion'], line: 'You kept the temple candles. All four hundred.' },
  criminal: { name: 'Criminal', trait: 'Alert', skills: ['sleight', 'stealth'], line: 'You know which stair creaks in any house.' },
  sage: { name: 'Sage', trait: 'Magic Initiate (Wizard)', skills: ['arcana', 'history'], line: 'You were raised by a library, more or less.' },
  soldier: { name: 'Soldier', trait: 'Savage Attacker', skills: ['athletics', 'intimidation'], line: 'You can make a bed that a coin bounces off.' },
};

export const SKILLS = {
  acrobatics: { name: 'Acrobatics', ability: 'dex' },
  animal: { name: 'Animal Handling', ability: 'wis' },
  arcana: { name: 'Arcana', ability: 'int' },
  athletics: { name: 'Athletics', ability: 'str' },
  deception: { name: 'Deception', ability: 'cha' },
  history: { name: 'History', ability: 'int' },
  insight: { name: 'Insight', ability: 'wis' },
  intimidation: { name: 'Intimidation', ability: 'cha' },
  investigation: { name: 'Investigation', ability: 'int' },
  medicine: { name: 'Medicine', ability: 'wis' },
  nature: { name: 'Nature', ability: 'int' },
  perception: { name: 'Perception', ability: 'wis' },
  performance: { name: 'Performance', ability: 'cha' },
  persuasion: { name: 'Persuasion', ability: 'cha' },
  religion: { name: 'Religion', ability: 'int' },
  sleight: { name: 'Sleight of Hand', ability: 'dex' },
  stealth: { name: 'Stealth', ability: 'dex' },
  survival: { name: 'Survival', ability: 'wis' },
};

// First match wins, so the narrow words come before the broad ones.
const SIGNS = [
  ['animal', /\b(dogs?|cats?|pets?|puppy|kitten|litter|horses?|fish tank|hamster|rabbit)\b/i],
  ['nature', /\b(plants?|garden|weeds?|weeding|lawn|mow|compost|flowers?|leaves)\b/i],
  ['performance', /\b(sing|singing|piano|guitar|violin|drums|choir|present|presentation|speech|rehears\w*|danc\w*)\b/i],
  ['deception', /\b(surprise|gift|present for|birthday|costume)\b/i],
  ['intimidation', /\b(complain\w*|negotiat\w*|landlord|refund|cancel)\b/i],
  ['persuasion', /\b(call|text|message|friends?|family|mum|mom|dad|invite|thank|date|meet)\b/i],
  ['religion', /\b(pray\w*|church|mass|mosque|temple|synagogue|gratitude|meditat\w*)\b/i],
  ['medicine', /\b(vitamins?|medicine|meds|pills?|teeth|floss|doctor|dentist|drink|physio|skin ?care)\b/i],
  ['survival', /\b(cook\w*|dinner|lunch|breakfast|food|groceries|grocery|meal|walk|hike|camp\w*|eat)\b/i],
  ['stealth', /\b(phone down|sleep|asleep|bed by|early night|no phone|screens?)\b/i],
  ['acrobatics', /\b(yoga|stretch\w*|pilates|balance|dust|climb\w*)\b/i],
  ['athletics', /\b(gym|work ?out|run|running|jog\w*|swim\w*|bike|cycl\w*|lift\w*|push.?ups?|pull.?ups?|squats?|vacuum|mop|scrub|bins|trash)\b/i],
  ['arcana', /\b(code|coding|computer|laptop|backup|back up|wifi|password\w*|website)\b/i],
  ['insight', /\b(plan|planning|journal\w*|therapy|reflect\w*|breath\w*)\b/i],
  ['history', /\b(read|reading|study|studying|histor\w*|photos?|diary|learn\w*|language|homework)\b/i],
  ['investigation', /\b(inbox|email\w*|sort|find|fridge|budget|bills?|paper\w*|tax\w*|receipts?|research)\b/i],
];
const USUAL = { str: 'athletics', dex: 'sleight', int: 'investigation', wis: 'perception', cha: 'persuasion' };

/**
 * The skill a quest looks like, as a key of SKILLS, for show only: the roll still follows the ability.
 * A skill may sit under another ability than its own, which the rules allow: Constitution (Survival) for a long walk.
 * Null for a Constitution quest with no telling word, because Constitution has no skill of its own.
 */
export function skillFor({ title, ability }) {
  const seen = SIGNS.filter(([, re]) => re.test(title)).map(([k]) => k);
  return seen.find((k) => SKILLS[k].ability === ability) ?? seen[0] ?? USUAL[ability] ?? null;
}
