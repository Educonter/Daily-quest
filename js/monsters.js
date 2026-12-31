// The twenty foes of the road, in the order they are met. Each is a creature from the System Reference
// Document 5.2.1 (CC-BY-4.0) with its real type, Challenge Rating and Armor Class, and a chore it stands for.
// `traits` keep the names the rules use, retold in our own words. `id` is also the name of its picture.
// The first twelve hold their place, weakness and item for good: saved games are replayed against them.

export const MONSTERS = [
  {
    id: 'goblin', name: 'Goblin Warrior', kind: 'Small Fey (Goblinoid), Chaotic Neutral', cr: '1/4', ac: 15, weak: 'dex', item: 'duster',
    line: 'Lives in the dust under the bed. Has done well there.',
    lore: 'Goblins are small, quick and fond of other people\u2019s things. This one has eleven of your socks and a system.',
    traits: [{ name: 'Nimble Escape', text: 'It slips away or hides in a blink. You sweep left, it is already right.' }, { name: 'Redirect Attack', text: 'It swaps places with a friend just before you hit. The friend is a dust ball.' }],
  },
  {
    id: 'cube', name: 'Gelatinous Cube', kind: 'Large Ooze, Unaligned', cr: '2', ac: 6, weak: 'con', item: 'saucepan',
    line: 'Says the dishes are soaking. They have been in there since Sunday.',
    lore: 'A ten-foot block of clear jelly that slides down corridors and keeps whatever it swallows. You can see the forks.',
    traits: [{ name: 'Transparent', text: 'In plain sight, and still easy to miss. Much like the sink.' }, { name: 'Engulf', text: 'It rolls over things and slowly dissolves them. It has not managed the lasagne dish.' }],
  },
  {
    id: 'mimic', name: 'Mimic', kind: 'Medium Monstrosity, Neutral', cr: '2', ac: 12, weak: 'str', item: 'teatowel',
    line: 'Looks like a chair with laundry on it. You know the chair.',
    lore: 'A shapeshifter that poses as furniture and waits to be touched. Most choose a treasure chest. This one knows you.',
    traits: [{ name: 'Adhesive', text: 'Whatever touches it stays stuck. That is why the pile only grows.' }, { name: 'Shape-Shift', text: 'It can become any object of its size. Tomorrow it may be the exercise bike.' }],
  },
  {
    id: 'wyrmling', name: 'White Dragon Wyrmling', kind: 'Medium Dragon (Chromatic), Chaotic Evil', cr: '2', ac: 16, weak: 'int', item: 'clipboard',
    line: 'Nests in the inbox, where everything has gone cold.',
    lore: 'White dragons love ice and never forget a slight. The young ones start small, with unread mail from March.',
    traits: [{ name: 'Ice Walk', text: 'Ice never slows it down. It crosses frozen conversations with ease.' }, { name: 'Cold Breath', text: 'A blast of frost. It smells faintly of \u201Cper my last email\u201D.' }],
  },
  {
    id: 'owlbear', name: 'Owlbear', kind: 'Large Monstrosity, Unaligned', cr: '3', ac: 13, weak: 'con', item: 'duvet',
    line: 'Asks for nine more minutes, every nine minutes.',
    lore: 'Half owl, half bear, and in a bad mood in both halves. Nobody knows who thought of it. It is not a morning creature.',
    traits: [{ name: 'Multiattack', text: 'Two swipes in one go, usually at the alarm clock.' }, { name: 'Rend', text: 'Claws like garden rakes. The duvet did not survive the winter.' }],
  },
  {
    id: 'hydra', name: 'Hydra', kind: 'Huge Monstrosity, Unaligned', cr: '8', ac: 15, weak: 'cha', item: 'plunger',
    line: 'Each head is a message you meant to get back to.',
    lore: 'A many-headed swamp beast. Cut off one head and two grow in its place, unless there is fire. Or a quick reply.',
    traits: [{ name: 'Multiple Heads', text: 'Answer one and two more start typing.' }, { name: 'Reactive Heads', text: 'Every spare head gets a chance to react. Mostly with a thumbs up.' }],
  },
  {
    id: 'basilisk', name: 'Basilisk', kind: 'Medium Monstrosity, Unaligned', cr: '3', ac: 15, weak: 'wis', item: 'showercap',
    line: 'It lives in the feed. Do not meet its gaze.',
    lore: 'An eight-legged lizard whose stare turns the living to stone. Its victims are found on sofas, thumbs still moving.',
    traits: [{ name: 'Petrifying Gaze', text: 'First you slow down. Then you are stone, and it is one in the morning.' }, { name: 'Bite', text: 'Poisonous, they say. Nobody has looked up for long enough to find out.' }],
  },
  {
    id: 'otyugh', name: 'Otyugh', kind: 'Large Aberration, Neutral', cr: '5', ac: 14, weak: 'str', item: 'binlid',
    line: 'Comes on bin night, and always at bedtime.',
    lore: 'Three legs, two tentacles, and a mouth that lives for rubbish. Old castles kept one on purpose. You did not.',
    traits: [{ name: 'Telepathy', text: 'It speaks straight into your mind. It says \u201Cis it recycling this week?\u201D' }, { name: 'Tentacle Slam', text: 'It knocks together whatever it is holding. Tonight, the bottles.' }],
  },
  {
    id: 'sphinx', name: 'Sphinx of Lore', kind: 'Large Celestial, Lawful Neutral', cr: '11', ac: 17, weak: 'int', item: 'colander',
    line: 'Has a riddle for you. It is form 27B.',
    lore: 'A winged guardian of secrets who lets no one past without an answer. It accepts black ink only.',
    traits: [{ name: 'Inscrutable', text: 'Nobody can tell what it wants from you. The guidance notes do not help.' }, { name: 'Weight of Years', text: 'You feel older after every page.' }],
  },
  {
    id: 'pudding', name: 'Black Pudding', kind: 'Large Ooze, Unaligned', cr: '4', ac: 7, weak: 'dex', item: 'mop',
    line: 'It has become one with the couch. So might you.',
    lore: 'A heap of black ooze that eats metal, wood and evenings. Slicing it only makes two of them.',
    traits: [{ name: 'Amorphous', text: 'It can squeeze through a one-inch gap. Check between the cushions.' }, { name: 'Split', text: 'Cut it and it becomes two puddings. One of them wants another episode.' }],
  },
  {
    id: 'ghost', name: 'Ghost', kind: 'Medium Undead, Neutral', cr: '4', ac: 11, weak: 'wis', item: 'bathrobe',
    line: 'Would like to go over that thing you said in 2014.',
    lore: 'A soul held here by unfinished business. Settle the business and it leaves. It has brought a list.',
    traits: [{ name: 'Incorporeal Movement', text: 'Walls do not stop it. Neither does turning over.' }, { name: 'Possession', text: 'It borrows your head for a while. Around three in the morning, usually.' }],
  },
  {
    id: 'vampire', name: 'Vampire', kind: 'Medium or Small Undead, Lawful Evil', cr: '13', ac: 16, weak: 'cha', item: 'mitt',
    line: 'Lives on small talk. It has to be invited in.',
    lore: 'Charming, ageless, and very interested in your week. It cannot cross your threshold until you say \u201Ccome in\u201D.',
    traits: [{ name: 'Forbiddance', text: 'It may not enter a home uninvited. It will stand there and mention the weather.' }, { name: 'Charm', text: 'You agree to a brunch. You do not remember agreeing to a brunch.' }],
  },
  {
    id: 'greendragon', name: 'Young Green Dragon', kind: 'Large Dragon (Chromatic), Lawful Evil', cr: '8', ac: 18, weak: 'wis', item: 'bagofholding',
    line: 'Owns the garden now. Is very reasonable about it, which is worse.',
    lore: 'Green dragons hold forests by cunning more than force. This one began as a patch of ivy you meant to deal with.',
    traits: [{ name: 'Amphibious', text: 'It breathes air and water. It has plans for the pond.' }, { name: 'Poison Breath', text: 'A cloud of something green. Hold your nose near the compost.' }],
  },
  {
    id: 'chimera', name: 'Chimera', kind: 'Large Monstrosity, Chaotic Evil', cr: '6', ac: 14, weak: 'dex', item: 'elvencloak',
    line: 'Lion, goat and dragon. Three jobs, all of them half done.',
    lore: 'Three heads on one body, and they have never agreed on anything. Each is sure that its job comes first.',
    traits: [{ name: 'Multiattack', text: 'It bites, butts and claws at once. Finish one thing and it loses its rhythm.' }, { name: 'Fire Breath', text: 'The dragon head handles this. The goat was told not to try.' }],
  },
  {
    id: 'golem', name: 'Stone Golem', kind: 'Large Construct, Unaligned', cr: '10', ac: 18, weak: 'str', item: 'wingedboots',
    line: 'It is the heavy thing nobody has moved since you moved in.',
    lore: 'Carved to guard one spot for ever. The wizard who gave the order is gone. The wardrobe remains.',
    traits: [{ name: 'Immutable Form', text: 'No spell can change its shape. It will not fit up the stairs either.' }, { name: 'Slow', text: 'Near it, time drags. Every tape measure goes missing.' }],
  },
  {
    id: 'lich', name: 'Lich', kind: 'Medium Undead (Wizard), Neutral Evil', cr: '21', ac: 20, weak: 'int', item: 'flametongue',
    line: 'You cancelled it in spring. It has renewed itself.',
    lore: 'A wizard who refused to end, and hid its soul where nobody would look. Page nine of the terms, for instance.',
    traits: [{ name: 'Spirit Jar', text: 'Destroy it and it is back in 1d10 days, unless you find the jar. Try account settings.' }, { name: 'Legendary Resistance', text: 'It chooses not to be cancelled. It can do that four times a day.' }],
  },
  {
    id: 'bluedragon', name: 'Adult Blue Dragon', kind: 'Huge Dragon (Chromatic), Lawful Evil', cr: '16', ac: 19, weak: 'cha', item: 'staffoffire',
    line: 'Keeps the lights on, and sends the bill.',
    lore: 'Blue dragons are vain, orderly desert lords who breathe lightning. This one puts you on hold, and there is music.',
    traits: [{ name: 'Lightning Breath', text: 'A line of lightning ninety feet long, charged at the evening rate.' }, { name: 'Legendary Resistance', text: 'It shrugs off your complaint. You are welcome to call again.' }],
  },
  {
    id: 'kraken', name: 'Kraken', kind: 'Gargantuan Monstrosity (Titan), Chaotic Evil', cr: '23', ac: 18, weak: 'con', item: 'ringofprotection',
    line: 'Something is in the drain. It has ten tentacles and most of your hair.',
    lore: 'A titan from the deepest water that drags whole ships under. It came up through the pipes, looking for quiet.',
    traits: [{ name: 'Siege Monster', text: 'It does double damage to buildings. Ask about the downstairs ceiling.' }, { name: 'Toxic Ink', text: 'The water goes black. Do not ask what it was before.' }],
  },
  {
    id: 'reddragon', name: 'Ancient Red Dragon', kind: 'Gargantuan Dragon (Chromatic), Chaotic Evil', cr: '24', ac: 22, weak: 'str', item: 'dwarvenplate',
    line: 'Sleeps on the hoard in the garage. Has never thrown anything away.',
    lore: 'The proudest and greediest of dragons. It knows every coin in its hoard, and every cable, and what they might be for.',
    traits: [{ name: 'Fire Breath', text: 'Ninety feet of flame. It is careful to miss the boxes marked MISC.' }, { name: 'Legendary Resistance', text: '\u201CWe might need that,\u201D it says, and the skip leaves empty.' }],
  },
  {
    id: 'tarrasque', name: 'Tarrasque', kind: 'Gargantuan Monstrosity (Titan), Unaligned', cr: '30', ac: 25, weak: 'con', item: 'vorpalsword',
    line: 'It wakes rarely, and wants everything. Its other name is Spring Cleaning.',
    lore: 'The most dreaded monster in the book. It sleeps under the world for years, then eats kingdoms. Start with one drawer.',
    traits: [{ name: 'Reflective Carapace', text: 'Spells bounce off its shell. So do good intentions.' }, { name: 'Thunderous Bellow', text: 'The windows shake. Now they need cleaning too.' }],
  },
];

/** After the twentieth they come back older. 'Ancient Red Dragon' would be an elder twice over, so ages are dropped. */
export const elderName = (name) => `Elder ${name.replace(/^(Young|Adult|Ancient) /, '').replace(/ Wyrmling$/, '')}`;
