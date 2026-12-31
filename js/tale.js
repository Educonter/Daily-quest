// The tale. Pure functions over the saved log: no DOM, no clock, no storage.
// Each finished quest adds one line to the day's page: its ability is how the hero acts, its roll is
// how that goes. Nothing here is saved, so taking a card back takes its line back too.

import { ABILITY_KEYS } from './rules.js';

export const PAGES_PER_CHAPTER = 5;

// A scene: where the day finds you, one way to act per ability, and how the page closes.
const CHAPTERS = [
  {
    title: 'The Road Nobody Mends',
    scenes: [
      {
        title: 'The Gate at Low Hallow',
        open: 'The town gate has been stuck since spring. Everyone has got used to climbing over it.',
        str: 'You put your shoulder to the gate.',
        dex: 'You pick the rust out of the hinge with a hairpin.',
        con: 'You stand in the rain and work the gate back and forth, an inch at a time.',
        int: 'You sketch the hinge and find the part that was put on backwards.',
        wis: 'You sit and watch which way the gate wants to lean.',
        cha: 'You talk four neighbours into pushing at once.',
        good: 'By dusk the gate swings. A child opens and shuts it forty times.',
        rough: 'By dusk the gate opens far enough for a thin person. It is a start.',
      },
      {
        title: 'The Toll Bridge',
        open: 'A troll keeps the bridge. The sign says ONE COIN, OR SOMETHING INTERESTING.',
        str: 'You offer to carry the toll chest, troll and all.',
        dex: 'You walk the handrail from one bank to the other.',
        con: 'You agree to hold your breath for as long as the troll can.',
        int: 'You point out that the sign is missing a comma.',
        wis: 'You ask the troll how long it has been since anyone stayed to talk.',
        cha: 'You tell the one about the bishop and the goose.',
        good: 'The troll waves you over and gives you a coin instead.',
        rough: 'The troll lets you across so that you will stop. You are across.',
      },
      {
        title: 'Rain Without a Roof',
        open: 'The inn on the map turns out to be a drawing of an inn.',
        str: 'You drag fallen branches into something like a wall.',
        dex: 'You knot your cloak between two birches.',
        con: 'You walk through the wet until you are warm.',
        int: 'You work out where the old mill must have stood.',
        wis: 'You stop, and listen for the place the rain is not landing.',
        cha: 'You share your bread with a tinker who knows these woods.',
        good: 'You sleep dry. In the morning the real inn is just over the hill.',
        rough: 'You sleep damp, with your boots inside your shirt. Morning comes anyway.',
      },
      {
        title: 'The Unhelpful Signpost',
        open: 'Four roads meet here, and all four arms of the signpost say HOME.',
        str: 'You pull up the post to read the end that was buried.',
        dex: 'You climb it and look out from the top.',
        con: 'You try the longest road first, to be done with it.',
        int: 'You compare the moss on each arm.',
        wis: 'You ask yourself which one you were hoping for.',
        cha: 'You flag down the post rider and trade gossip for directions.',
        good: 'You take the right road, and scratch an arrow for whoever comes next.',
        rough: 'You take the wrong road, and it has better blackberries.',
      },
      {
        title: 'The Mender',
        open: 'At the end of the road an old woman is laying stones. She has been mending it alone for thirty years.',
        str: 'You lift the stones she has been saving for someone with a back.',
        dex: 'You fit the small pieces that fill the gaps.',
        con: 'You keep pace with her until the light goes.',
        int: 'You show her how to drain the ditch so the frost cannot lift the road.',
        wis: 'You ask why she started, and let the answer take its time.',
        cha: 'You walk back to the village and return with half of it.',
        good: 'She gives you her second-best hammer. The road is a mile longer than it was.',
        rough: 'She fixes your stones without a word, and saves you a seat at supper.',
      },
    ],
    endings: {
      str: 'They say a stranger came through and moved what would not move.',
      dex: 'They say a stranger came through, and small broken things stopped being broken.',
      con: 'They say a stranger came through and simply did not stop.',
      int: 'They say a stranger came through and left the ditches running the right way.',
      wis: 'They say a stranger came through and listened to the whole answer.',
      cha: 'They say a stranger came through, and nobody has mended that road alone since.',
    },
  },
  {
    title: 'The Dungeon Under the Bakery',
    scenes: [
      {
        title: 'A Job at the Tavern',
        open: 'A hooded figure in the corner of the tavern has a job for you. It is the baker. There is a dungeon in her cellar.',
        str: 'You move the flour sacks off the trapdoor.',
        dex: 'You pick the lock while she is still looking for the key.',
        con: 'You finish the stew first. Nobody should enter a dungeon hungry.',
        int: 'You ask for a map, a fee and the history of the building.',
        wis: 'You ask why she whispers when the tavern is empty.',
        cha: 'You talk the bard, the dwarf and the cook\u2019s cat into a party.',
        good: 'You go down at dusk with rope, torches and a warm loaf each.',
        rough: 'You go down at dusk with one torch. The cat goes first.',
      },
      {
        title: 'Ten Feet of Corridor',
        open: 'The corridor is ten feet wide and very clean. In a dungeon, clean is a warning.',
        str: 'You wedge the crushing walls open with a church pew.',
        dex: 'You cross on the edges of the tiles and touch nothing twice.',
        con: 'You take the dart in the arm and ask if there are any more.',
        int: 'You prod every stone with a ten-foot pole.',
        wis: 'You notice that the torches lean toward the left-hand wall.',
        cha: 'You ask the skeleton by the door what it would do differently.',
        good: 'Behind the left-hand wall is a stair, and on it a very lost goblin.',
        rough: 'You set off every trap there is. The corridor is now quite safe.',
      },
      {
        title: 'The Chest in the Empty Room',
        open: 'One room, one treasure chest, no dust on the lid. It appears to be breathing.',
        str: 'You sit on the lid until it is ready to talk.',
        dex: 'You toss a crust, and it snaps the crust out of the air.',
        con: 'You let it chew your boot, and wait for it to get bored.',
        int: 'You ask for its hinges in writing.',
        wis: 'You see that it is only hungry, and a little embarrassed.',
        cha: 'You tell it that it makes a wonderful chest.',
        good: 'The mimic joins the party. It carries everything, and asks for bread.',
        rough: 'The mimic keeps your left boot, and gives you a silver spoon for it.',
      },
      {
        title: 'Roll for Initiative',
        open: 'Three skeletons stand up at once. They have been down here so long that they apologise for the mess.',
        str: 'You swing the bench. It is not elegant, but it is a bench.',
        dex: 'You are behind them before the first one finds its sword.',
        con: 'You hold the doorway, and go on holding it.',
        int: 'You shout which bone goes where, and they stop to check.',
        wis: 'You hold up a light, and ask them who they were.',
        cha: 'You suggest that everybody sits down.',
        good: 'They were bakers. By midnight there is a rota.',
        rough: 'You take a short rest behind a barrel. So do they. It becomes a truce.',
      },
      {
        title: 'The Last Room',
        open: 'At the very bottom is a dragon, curled around an oven that has not been lit in two hundred years.',
        str: 'You haul the fallen stones out of the chimney.',
        dex: 'You take the thorn out from under its claw in one clean move.',
        con: 'You carry coal down all ninety-one steps.',
        int: 'You read the runes on the oven door. They are a recipe.',
        wis: 'You ask what it has been guarding, and it needs a moment.',
        cha: 'You introduce the dragon to the baker.',
        good: 'The dragon breathes, the oven roars, and the whole street wakes to the smell.',
        rough: 'The first loaves are charcoal. The dragon is so proud that you eat two.',
      },
    ],
    endings: {
      str: 'The chimney draws beautifully. Some of those stones are now a bench.',
      dex: 'The dragon still holds out its claw when you visit, just in case.',
      con: 'There are ninety-one steps. You are the only one who has counted twice.',
      int: 'The recipe is on the wall upstairs. You corrected the salt.',
      wis: 'It had been keeping the oven for someone. It says that you will do.',
      cha: 'The sign now says BAKER AND DRAGON, and the queue goes round the well.',
    },
  },
  {
    title: 'A Lamp in the Marsh',
    scenes: [
      {
        title: 'Wet Feet',
        open: 'Out in the marsh a single lamp is lit. No one in the village will say who lights it.',
        str: 'You haul a sunken punt out of the reeds.',
        dex: 'You go from tussock to tussock without wetting a heel.',
        con: 'You wade. It is cold, and then it is only wet.',
        int: 'You mark each safe step on the back of a letter.',
        wis: 'You wait for the herons to show you where it is shallow.',
        cha: 'You get the eel-catcher to admit that there is a path.',
        good: 'You make camp on dry ground, with the lamp a little nearer.',
        rough: 'You make camp on ground that is mostly ground. The lamp is a little nearer.',
      },
      {
        title: 'The Frog Court',
        open: 'You have walked into a trial. The frogs would like to know how you plead.',
        str: 'You lift the judge onto a taller log, where everyone can see her.',
        dex: 'You catch the evidence before it hops away.',
        con: 'You sit through the opening statement. All of it.',
        int: 'You cite a case from the Year of Two Ponds.',
        wis: 'You plead guilty to trespassing and nothing else.',
        cha: 'You compliment the jury on its singing.',
        good: 'You are found innocent, and also Duke of a small pond.',
        rough: 'You are sentenced to one fly. You manage it.',
      },
      {
        title: 'What the Fog Says',
        open: 'The fog talks in the voice of everything you have been putting off.',
        str: 'You pick one voice and walk straight through it.',
        dex: 'You tie a thread to a willow and let it out behind you.',
        con: 'You keep walking while it talks.',
        int: 'You write down what it says. It is a shorter list than it sounded.',
        wis: 'You let it finish.',
        cha: 'You talk back, politely, by name.',
        good: 'The fog runs out of things to say and goes home.',
        rough: 'The fog follows you, muttering, but it is behind you now.',
      },
      {
        title: 'The Sunken Bell',
        open: 'Under the black water something rings the hour, a little late.',
        str: 'You take the rope and pull.',
        dex: 'You dive, and feel for the knot in the dark.',
        con: 'You go down four times, and then once more.',
        int: 'You count the strokes and work out what is slowing it.',
        wis: 'You ask whether it wants to come up.',
        cha: 'You sing the hour back to it.',
        good: 'The bell comes up green and streaming, and strikes on time.',
        rough: 'The bell stays down, but it knows now that someone heard it.',
      },
      {
        title: 'The Lamplighter',
        open: 'The lamp is kept by a boy of nine, who took over when his grandfather got tired.',
        str: 'You split enough wood for a winter.',
        dex: 'You trim the wick and mend the cracked pane.',
        con: 'You take the night watch, so that he can sleep through one.',
        int: 'You teach him the trick with the mirror that doubles the light.',
        wis: 'You sit up with him, and do not tell him he is brave until he asks.',
        cha: 'You write to the village, and you do not leave out a word.',
        good: 'In the morning there are eleven people on the path, carrying oil.',
        rough: 'In the morning there is one person on the path. It is his aunt. It is enough.',
      },
    ],
    endings: {
      str: 'The woodpile lasted until May.',
      dex: 'The pane you mended is the only one that has never cracked again.',
      con: 'He slept eleven hours. He still talks about it.',
      int: 'Sailors have begun to put the lamp on their maps.',
      wis: 'He asked. You told him.',
      cha: 'The letter is pinned up in the village hall, and people straighten it when they pass.',
    },
  },
  {
    title: 'The Mountain\u2019s Good Side',
    scenes: [
      {
        title: 'Base Camp',
        open: 'The mountain has never let anyone up. It is said to be shy about its north face.',
        str: 'You take the heavy pack, and then the other heavy pack.',
        dex: 'You check every buckle and restitch the one that was lying.',
        con: 'You climb to the first ledge and back, just to tell your legs.',
        int: 'You read the only guidebook. Its last chapter is blank.',
        wis: 'You say good morning to the mountain and leave it at that.',
        cha: 'You persuade the goatherd to lend you the clever goat.',
        good: 'You turn in early. High up, a door-sized piece of cloud moves aside.',
        rough: 'You turn in late, and the goat has eaten the map. The goat seems to know the way.',
      },
      {
        title: 'The Stair of Excuses',
        open: 'Each step is carved with a reason to turn back. Some of them are quite good.',
        str: 'You take the steps two at a time.',
        dex: 'You go up the banister.',
        con: 'You take one step, and then one step.',
        int: 'You find the step where two reasons contradict each other.',
        wis: 'You read each reason, nod, and step on it.',
        cha: 'You read them aloud to the goat in a silly voice.',
        good: 'At the top the last step is blank. You leave it that way.',
        rough: 'You stop halfway. Halfway has a bench, and a view.',
      },
      {
        title: 'The Echo',
        open: 'You shout hello across the gorge. The echo says, \u201cWho\u2019s asking?\u201d',
        str: 'You roll a boulder in for a bridge.',
        dex: 'You throw the rope and it catches on the first pine.',
        con: 'You take the long way round, down and up again.',
        int: 'You ask it a question whose echo is also its answer.',
        wis: 'You tell it the truth. It takes a while.',
        cha: 'You ask how its day has been.',
        good: 'The echo walks with you to the far side, a step behind.',
        rough: 'The echo gets your name wrong, but fondly.',
      },
      {
        title: 'Snow in the Notebook',
        open: 'The storm comes in sideways. You have one dry match and a page of plans.',
        str: 'You dig.',
        dex: 'You cup the match and do not breathe.',
        con: 'You stamp out a circle and keep stamping.',
        int: 'You remember that snow is mostly air, and build with it.',
        wis: 'You put the plans away and look after your hands.',
        cha: 'You tell the goat your life story, to keep you both awake.',
        good: 'It clears at dawn. You were forty steps from the top.',
        rough: 'It clears at noon. You were forty steps from the top the whole time.',
      },
      {
        title: 'The North Face',
        open: 'So this is what the mountain was hiding: a garden. It was worried people would say it was small.',
        str: 'You carry up good soil from below the snow line.',
        dex: 'You prop the bent seedlings with hairpins.',
        con: 'You weed until you find the edges.',
        int: 'You learn the name of every single flower.',
        wis: 'You say nothing for an hour, and mean it.',
        cha: 'You tell the mountain exactly what you like about it.',
        good: 'The mountain goes pink, all the way up. You had put it down to the sunset.',
        rough: 'You step on one flower. The mountain says it has others.',
      },
    ],
    endings: {
      str: 'There is a new bed on the north face, in soil from somewhere warmer.',
      dex: 'The seedlings are straight now. No one can work out about the hairpins.',
      con: 'The garden has edges again.',
      int: 'You could still recite them all, if anyone asked. The goat has asked.',
      wis: 'The mountain has mentioned you, since, to other mountains.',
      cha: 'It lets people up on Sundays now.',
    },
  },
  {
    title: 'The King Who Lost Tuesday',
    scenes: [
      {
        title: 'A Royal Notice',
        open: 'MISSING, says the poster. ONE TUESDAY. LAST SEEN BEFORE WEDNESDAY. REWARD.',
        str: 'You push to the front of the crowd to read the small print.',
        dex: 'You slip in through the kitchens.',
        con: 'You queue with everyone else, all day.',
        int: 'You check the palace accounts and find six days a week.',
        wis: 'You ask the guard what he remembers about Mondays.',
        cha: 'You introduce yourself as the expert.',
        good: 'The king shakes your hand, and then checks what day it is.',
        rough: 'The king thinks you are the piano tuner. You are in, at any rate.',
      },
      {
        title: 'The Clock Room',
        open: 'There are nine hundred clocks, and every one of them is sure.',
        str: 'You move the tallest clock. There is a draught behind it.',
        dex: 'You open one up and ease out a single grey hair.',
        con: 'You wind all nine hundred.',
        int: 'You listen for the one that skips.',
        wis: 'You notice that nobody has ever sat in the chair by the window.',
        cha: 'You get the clockmaker talking about his mother.',
        good: 'Behind the ticking you find a small door with a 2 on it.',
        rough: 'Every cuckoo goes off at once. One of them drops a key.',
      },
      {
        title: 'The Garden of Later',
        open: 'Here is everything anyone meant to do, growing wild. The brambles are mostly letters.',
        str: 'You clear a path with your arms.',
        dex: 'You untangle one stem without snapping it.',
        con: 'You do one row. Then you do the next row.',
        int: 'You sort it: now, soon, never. Never is a relief.',
        wis: 'You find the one with your name on it, and read it.',
        cha: 'You call out, and three gardeners put down their excuses.',
        good: 'There is a bench under there. There was a bench all along.',
        rough: 'You come out scratched, holding one letter. You post it.',
      },
      {
        title: 'Wednesday Objects',
        open: 'Wednesday has got used to coming second, and is standing in the corridor with its arms folded.',
        str: 'You do not push. You do not budge, either.',
        dex: 'You are past it before it has finished folding its arms.',
        con: 'You wait it out. Wednesdays do end.',
        int: 'You explain, with a diagram, what it means to be the middle.',
        wis: 'You ask what it is afraid of.',
        cha: 'You tell Wednesday that it was always your favourite.',
        good: 'Wednesday steps aside, and holds the door.',
        rough: 'Wednesday sulks along behind you. It will come round by Thursday.',
      },
      {
        title: 'Tuesday',
        open: 'You find it in a back room with the curtains drawn. Nothing ever happened on it, it says. No one would mind.',
        str: 'You open the curtains, which have not been opened in years.',
        dex: 'You make it a paper crown out of the reward poster.',
        con: 'You stay the whole day, morning to night.',
        int: 'You read it a list of what has happened on Tuesdays. It is long.',
        wis: 'You tell it that most of a life is Tuesdays.',
        cha: 'You throw it a party, with whoever is in the corridor.',
        good: 'Tuesday comes home. The king cries, and then asks what is for lunch.',
        rough: 'Tuesday says it will think about it. The next morning, there it is.',
      },
    ],
    endings: {
      str: 'The curtains stay open now. It turns out the room faces east.',
      dex: 'Tuesday wears the crown, a little crooked, once a week.',
      con: 'You were there for all of it. Almost no one can say that about a Tuesday.',
      int: 'The list is kept in the royal library, and it is still being added to.',
      wis: 'The king had it carved over the door, and pretends that he said it.',
      cha: 'They hold the party every week. That is how weeks work.',
    },
  },
  {
    title: 'The Inn at the End of the Map',
    scenes: [
      {
        title: 'No Vacancies',
        open: 'The inn is full, says the innkeeper. There is nobody in it. She has been saying it for years.',
        str: 'You carry your own bed in from the barn.',
        dex: 'You unpick the knot she has tied around the room keys.',
        con: 'You wait on the step until she needs to sweep it.',
        int: 'You read the guest book, and find that the last page is wet.',
        wis: 'You ask who the good chair is being kept for.',
        cha: 'You order soup, and ask if she would like some too.',
        good: 'She gives you room four. It has the view.',
        rough: 'She gives you the broom cupboard, but with two blankets.',
      },
      {
        title: 'The Kitchen Ghost',
        open: 'Something in the kitchen washes one plate, all night, over and over.',
        str: 'You lift down the rest of the plates.',
        dex: 'You dry, and fall into the rhythm of it.',
        con: 'You stay up with it until the candles are gone.',
        int: 'You work out which dinner it is still tidying up after.',
        wis: 'You tell it that the plate is clean.',
        cha: 'You ask it for the recipe.',
        good: 'The plate goes on the shelf. In the morning there is bread.',
        rough: 'The washing goes on, but now there is humming.',
      },
      {
        title: 'Everyone Who Ever Left',
        open: 'The cellar is full of things that guests forgot: umbrellas, a tuba, one very patient dog.',
        str: 'You bring up the tuba.',
        dex: 'You untangle ninety umbrellas.',
        con: 'You go up and down the cellar steps all afternoon.',
        int: 'You match every label to a page in the guest book.',
        wis: 'You sit with the dog first.',
        cha: 'You write to the owners, and sign it from the dog.',
        good: 'By evening the road is dotted with people coming back for things.',
        rough: 'Nobody comes for the tuba. The dog has chosen you, though.',
      },
      {
        title: 'The Off-Season',
        open: 'The roof leaks in seven places, and each drip is a slightly different note.',
        str: 'You haul slates up the ladder.',
        dex: 'You step across the roof like a cat with a hammer.',
        con: 'You do it in the wind, because there is only wind.',
        int: 'You trace all seven leaks back to a single slate.',
        wis: 'You leave the drip that she likes.',
        cha: 'You get the dog, the ghost and the innkeeper passing nails.',
        good: 'It rains that night. Everyone sits and listens to it not come in.',
        rough: 'Six buckets are put away. The seventh was always the best note.',
      },
      {
        title: 'Vacancies',
        open: 'The sign outside needs changing. She has the paint. She has had the paint for a while.',
        str: 'You hold the ladder, and do not let it shake.',
        dex: 'You paint the letters that she cannot reach.',
        con: 'You scrape off eleven years of NO.',
        int: 'You remind her how to spell it.',
        wis: 'You stand beside her until she picks up the brush.',
        cha: 'You go and stand in the road, and wave the first cart in.',
        good: 'By nightfall there is somebody in every chair, and the good one is hers.',
        rough: 'One traveller stops, for one night. She makes far too much soup.',
      },
    ],
    endings: {
      str: 'Room four still has the bed that you carried in.',
      dex: 'The sign is so well lettered that people stop just to read it.',
      con: 'The step has never been so clean, or so often sat on.',
      int: 'There is a new guest book. You are on page one.',
      wis: 'She tells people that you were no trouble. It is her highest praise.',
      cha: 'The dog answers all the letters now.',
    },
  },
  {
    title: 'The Wizard Who Would Not Tidy',
    scenes: [
      {
        title: 'The Tower Leans',
        open: 'The tower leans because of what is in it. The wizard has not thrown out a scroll since the last age.',
        str: 'You set your back to the tower and tell it to stand up straight.',
        dex: 'You climb the ivy to the only window that is not full.',
        con: 'You knock for an hour and a half.',
        int: 'You answer the riddle on the door, and correct its grammar.',
        wis: 'You wait for the door to feel ready.',
        cha: 'You tell the door knocker about your journey. It loves a journey.',
        good: 'The door opens as far as the boxes allow.',
        rough: 'You arrive down the chimney. The wizard thanks you for sweeping it.',
      },
      {
        title: 'The Unseen Servant',
        open: 'An invisible servant has been dusting the same shelf for sixty years. Nobody told it to stop.',
        str: 'You lift the shelf away, and it finds the next one.',
        dex: 'You dust beside it until you can tell where it is.',
        con: 'You keep it company for the whole of the night shift.',
        int: 'You look up the spell. It should have lasted an hour.',
        wis: 'You say thank you to the empty air.',
        cha: 'You ask what it would like to be called.',
        good: 'It takes your hand, or something does, and shows you the back stairs.',
        rough: 'It dusts you, thoroughly, and moves on. It is progress.',
      },
      {
        title: 'Wild Magic on the Landing',
        open: 'Forty half-finished spells live on the landing. One of them has just turned your hat into a duck.',
        str: 'You put the lid on the biggest one and lean.',
        dex: 'You dodge the green one, the blue one and the duck.',
        con: 'You are a potted fern for one minute. You wait it out.',
        int: 'You finish the sentences, one spell at a time.',
        wis: 'You open the window and let the unhappy ones go.',
        cha: 'You tell the duck that it was always a good hat.',
        good: 'Thirty-nine fizzle out politely. The last becomes a night light.',
        rough: 'Everything on the landing is now slightly purple. So are you, until Friday.',
      },
      {
        title: 'The Familiar\u2019s Complaint',
        open: 'The wizard\u2019s owl has a list of grievances. It has been waiting for somebody with a pencil.',
        str: 'You carry out the forty cages it never wanted.',
        dex: 'You mend its perch without ruffling one feather.',
        con: 'You hear the whole list, including the appendix.',
        int: 'You sort it by year, and then by feather.',
        wis: 'You notice that every item is the same one, worded differently.',
        cha: 'You read it to the wizard, and do all the voices.',
        good: 'The wizard says sorry. The owl asks to have it in writing, and gets it.',
        rough: 'The owl strikes out one item. There are two hundred left. It is a start.',
      },
      {
        title: 'The Wish at the Bottom of the Box',
        open: 'Under the last box is a ring with one wish left in it. The wizard had been saving it for something important.',
        str: 'You hold the box steady while the wizard decides.',
        dex: 'You catch the ring as it rolls for the drain.',
        con: 'You sit up all night with the wizard and a pot of tea.',
        int: 'You read the wish for loopholes. There are nine.',
        wis: 'You ask what the wizard would do without one.',
        cha: 'You say that it can be a small wish. Most of the good ones are.',
        good: 'The wizard wishes for one clear table. You all have breakfast at it.',
        rough: 'The wizard puts the ring back in the box. But the box goes on a shelf.',
      },
    ],
    endings: {
      str: 'The tower stands straight. Visitors say that they miss the lean.',
      dex: 'The duck went back to being a hat, mostly.',
      con: 'The wizard still keeps your cup out, next to the good teapot.',
      int: 'All forty spells are finished. One of them is named after you.',
      wis: 'The servant has a name and Thursdays off.',
      cha: 'The door knocker tells everyone about your journey. It has added a dragon.',
    },
  },
  {
    title: 'The War of the Two Hedges',
    scenes: [
      {
        title: 'Hostilities',
        open: 'Two villages have been at war for a century, over a hedge. Both hedges are lovely.',
        str: 'You walk between them, carrying a table.',
        dex: 'You slip through the gap that the hedgehogs use.',
        con: 'You walk the whole border, all nine miles.',
        int: 'You find the first treaty. It is mostly about jam.',
        wis: 'You ask each side what they miss.',
        cha: 'You wave to both sides at once.',
        good: 'You are allowed to stay, by both sides, as a sort of weather.',
        rough: 'You are declared a spy, twice, and given lunch twice.',
      },
      {
        title: 'The Marrow Incident',
        open: 'Someone has rolled a giant marrow through enemy lines. It is ticking.',
        str: 'You pick it up. Somebody has to.',
        dex: 'You open it with a teaspoon.',
        con: 'You sit on it until everybody is clear.',
        int: 'You time the ticks. It is an egg timer.',
        wis: 'You notice the note tied to it before anyone else does.',
        cha: 'You announce, very calmly, that it is a gift.',
        good: 'It was a birthday cake, badly explained.',
        rough: 'It goes off. It was full of confetti, and you are finding it for days.',
      },
      {
        title: 'Peace Talks',
        open: 'Both mayors have agreed to meet, as long as neither has to arrive first.',
        str: 'You build a door that is wide enough for two.',
        dex: 'You wind both clocks to the very same minute.',
        con: 'You walk back and forth with messages until your boots give up.',
        int: 'You draft a sentence that both of them can say.',
        wis: 'You let the silence go on, because it is working.',
        cha: 'You tell each one that the other was asking after them.',
        good: 'They come through the door together, and get stuck, and laugh.',
        rough: 'They sit back to back. But they sit.',
      },
      {
        title: 'The Hedge Itself',
        open: 'Nobody has looked inside the hedge in a hundred years. Something in there is snoring.',
        str: 'You part the branches and hold them.',
        dex: 'You wriggle in without waking so much as a wren.',
        con: 'You crawl for most of a day.',
        int: 'You count the rings on the oldest stem.',
        wis: 'You go in slowly, saying hello.',
        cha: 'You sing something soft, and the snoring joins in.',
        good: 'In the middle is a bench with two names cut in it, one from each village.',
        rough: 'It is a badger. The badger has opinions, but points you to a bench.',
      },
      {
        title: 'The Gap',
        open: 'They will allow one gap in the hedge. Only one. They have asked you to cut it.',
        str: 'You take the big shears, and do not hesitate.',
        dex: 'You cut it so neatly that the birds do not leave.',
        con: 'You dig out every root, so that it stays open.',
        int: 'You put it where both of the paths already wanted to go.',
        wis: 'You hand the shears to two children, one from each side.',
        cha: 'You make a speech. It is four words long.',
        good: 'By autumn there is a gate, and the gate is never shut.',
        rough: 'They argue about who goes first. They are arguing side by side.',
      },
    ],
    endings: {
      str: 'The table is still there, exactly half in each village.',
      dex: 'The wrens have nested in the gate.',
      con: 'Nine miles of border, and there is a footpath all the way along it now.',
      int: 'Your sentence is taught in both schools.',
      wis: 'Those two children are both mayors now. They share an office.',
      cha: 'People still quote the speech. It was \u201cWell, come on then.\u201d',
    },
  },
  {
    title: 'The Library That Walks',
    scenes: [
      {
        title: 'Overdue',
        open: 'The library has stood up on its hundred legs and left. You have a book to return.',
        str: 'You catch hold of the back step and hang on.',
        dex: 'You jump, and land in Poetry.',
        con: 'You run after it for two counties.',
        int: 'You work out where it is going from the books it has shed.',
        wis: 'You stand still, holding the book, and let it come to you.',
        cha: 'You call out that you loved the ending.',
        good: 'It kneels, like a camel, and lets you in.',
        rough: 'You get in through the book drop. It is undignified, but you are in.',
      },
      {
        title: 'The Quiet Section',
        open: 'It is so quiet in here that your thoughts have begun to echo.',
        str: 'You push the great door open with no sound at all.',
        dex: 'You cross the squeaky floor and miss every squeak.',
        con: 'You hold in a sneeze for a hundred yards.',
        int: 'You follow the shelf numbers down to minus one.',
        wis: 'You find out that you rather like it.',
        cha: 'You make friends with the librarian, entirely in nods.',
        good: 'The librarian stamps your hand. You can come back whenever you want.',
        rough: 'You drop the book. Somewhere far away, a hundred legs stumble.',
      },
      {
        title: 'The Book About You',
        open: 'There is a book here with your name on it. It is thicker than you expected.',
        str: 'You lift it down. It is as heavy as it should be.',
        dex: 'You turn the pages without creasing one.',
        con: 'You read all of it, even the slow middle.',
        int: 'You correct a date.',
        wis: 'You close it before the last chapter.',
        cha: 'You read the funny parts aloud.',
        good: 'Most of it is ordinary days. They turn out to be the good part.',
        rough: 'There is a jam stain on page forty. You remember that jam.',
      },
      {
        title: 'Loose Leaves',
        open: 'A window blows open, and four hundred years of notes take off like geese.',
        str: 'You throw your whole weight against the window.',
        dex: 'You take them out of the air, two at a time.',
        con: 'You chase the last one across three fields.',
        int: 'You put them back in order by the handwriting.',
        wis: 'You let go of the ones that were only shopping lists.',
        cha: 'You get a whole school out of its lessons to help.',
        good: 'Every page comes home. One of them has been improved by a snail.',
        rough: 'You lose one page. Somewhere, a goose is very well informed.',
      },
      {
        title: 'Where It Was Going',
        open: 'The library stops in a village that has never had one, and folds up its legs.',
        str: 'You dig the first step into the hill.',
        dex: 'You hang the sign, and get it level.',
        con: 'You carry in chairs from every house that offers.',
        int: 'You teach the first reader the first letter.',
        wis: 'You choose the lowest shelf for the best books.',
        cha: 'You knock on every door and say what has arrived.',
        good: 'The first card is made out to a girl of six. She takes nine books.',
        rough: 'Nobody comes until it rains. Then everybody does.',
      },
    ],
    endings: {
      str: 'The step has worn into the shape of a great many feet.',
      dex: 'The sign is still level. People check.',
      con: 'None of the chairs match. Nobody would change one.',
      int: 'The first reader is the librarian now.',
      wis: 'The lowest shelf is always the emptiest, which is the point.',
      cha: 'You returned your book. The fine was a story, and you had plenty.',
    },
  },
  {
    title: 'The Last Hill Before Home',
    scenes: [
      {
        title: 'A Familiar Road',
        open: 'You know this road. It has been mended, all the way along, by several different hands.',
        str: 'You set one more stone, for luck.',
        dex: 'You mend a hinge as you go by, without breaking step.',
        con: 'You walk past the place where you used to stop.',
        int: 'You see the drains working, and are quietly delighted.',
        wis: 'You walk slowly, so that it lasts.',
        cha: 'You are greeted by name at every gate.',
        good: 'Somebody has scratched a second arrow next to yours.',
        rough: 'You trip on the one loose stone. You know who laid it. It was you.',
      },
      {
        title: 'Old Friends',
        open: 'There is a troll on the bridge, a goat on the wall and a lamp in the window.',
        str: 'You lift the troll clean off its feet. It has always wanted that.',
        dex: 'You catch the goat with your hat in its mouth.',
        con: 'You stay up later than all of them.',
        int: 'You settle a bet about a frog.',
        wis: 'You look around the table, and do not say anything yet.',
        cha: 'You tell the one about the bishop and the goose. By request.',
        good: 'Nobody goes home. It turns out everybody has brought a blanket.',
        rough: 'The goat eats the map again. No one here needs it.',
      },
      {
        title: 'The Thing at the Gate',
        open: 'Something enormous is lying across the way home. It has been there the whole time.',
        str: 'You push, as you did on the very first day.',
        dex: 'You find the one place where there is a way through.',
        con: 'You lean on it, and go on leaning.',
        int: 'You see that it is made of small things, and start with one.',
        wis: 'You ask it if it is tired as well.',
        cha: 'You call your friends, and this time you do it first.',
        good: 'It gets up, and stretches, and was only ever as big as it looked.',
        rough: 'It moves over by exactly one person. One is all you need.',
      },
      {
        title: 'Your Own Front Door',
        open: 'The key still fits. Inside there is a great deal of dust, and a note in your writing.',
        str: 'You drag open the shutters.',
        dex: 'You get the stove to catch on the first match.',
        con: 'You do every room, one after another.',
        int: 'You read the note. It says START ANYWHERE.',
        wis: 'You put the kettle on before anything else.',
        cha: 'You prop the door open, so that people will come in.',
        good: 'By dark, every window is lit.',
        rough: 'By dark, one window is lit, and it is yours.',
      },
      {
        title: 'A Knock',
        open: 'A stranger is on the step, soaked through. They heard that somebody here knows about gates.',
        str: 'You take their heavy bag.',
        dex: 'You have a towel over their shoulders before they can ask.',
        con: 'You give them the bed, and take the chair.',
        int: 'You draw them a map, and leave some of it blank.',
        wis: 'You let them tell it in their own time.',
        cha: 'You say come in, come in.',
        good: 'In the morning you walk with them as far as the bend, and then a little farther.',
        rough: 'In the morning they have gone, and your gate no longer squeaks.',
      },
    ],
    endings: {
      str: 'There is always somebody at the door with something heavy, and you always say yes.',
      dex: 'Your house is known for its hinges.',
      con: 'The lamp in your window has not been out since.',
      int: 'The blank part of the map has been filled in, in another hand.',
      wis: 'You keep a good chair by the fire. It is not for you.',
      cha: 'They say there is a house on the last hill where nobody has ever had to knock twice.',
    },
  },
];

// Used when an ability comes up again on the same page.
const AGAIN = {
  str: ['You put your back into it.', 'You take the heavy end.', 'You roll up your sleeves and lean.', 'You lift, and mean it.'],
  dex: ['You find the small, careful way.', 'You let your hands think.', 'You move quickly, and then very slowly.', 'You try it from an odd angle.'],
  con: ['You keep going.', 'You breathe, and carry on.', 'You do it the long way, on purpose.', 'You outlast it.'],
  int: ['You stop and work it out on paper.', 'You remember something you read once.', 'You ask a better question.', 'You take it apart in your head first.'],
  wis: ['You wait a moment longer than is comfortable.', 'You notice what is not being said.', 'You choose the quiet way.', 'You look again, properly this time.'],
  cha: ['You ask for help, and mean it.', 'You make somebody laugh.', 'You say the kind thing out loud.', 'You bring someone with you.'],
};

const TURNS = {
  fumble: [
    'It goes wrong in a way people will ask you to tell again.',
    'Something falls. Then something else falls. Then a pause, and a hat.',
    'You will leave this part out when you tell it. No, you will not.',
    'It could not have gone worse, and you are strangely cheerful.',
  ],
  done: [
    'It takes three tries.',
    'It is not elegant. It is done.',
    'It nearly goes sideways, and then it does not.',
    'It costs you a button and some dignity.',
    'It half works. Half is more than there was.',
    'Nobody would call it graceful. Nobody was looking.',
    'It is slower than you hoped, and it holds.',
  ],
  success: [
    'It works.',
    'It goes better than you had planned for.',
    'You make it look easy.',
    'Something gives, in the good way.',
    'It is exactly the right thing to do.',
    'Someone, somewhere, nods.',
    'You allow yourself a small smile.',
  ],
  crit: [
    'They will sing about this. Badly, but they will sing.',
    'For one moment the whole world lines up behind you.',
    'It goes so well that you look round to see who did it.',
    'Even the crows stop to watch.',
  ],
};

// A natural or widened critical shows what the hero's class can do. The powers are the ones the rules give that class.
const SIGNATURES = {
  fighter: ['Action Surge: you do it once more before anyone has blinked.', 'You find the perfect stance, and the world politely moves aside.', 'Second Wind. You grin, and finish the job.'],
  barbarian: ['You Rage. Briefly, and at exactly the right thing.', 'You roar, and it does as it is told.', 'You throw caution at it. Caution lands beautifully.'],
  rogue: ['Sneak Attack. It never knew you were there.', 'Cunning Action: it is done, and you are back in your chair.', 'You do it with one hand. The other is picking a lock, for fun.'],
  wizard: ['Mage Hand holds one end, and you hold the other. Flawless.', 'You cast Prestidigitation, and everything smells of lemons.', 'You cast Magic Missile. It cannot miss, and it does not.'],
  cleric: ['You cast Guidance on yourself. It turns out that you knew the way.', 'A warm light comes down. It seems to approve.', 'You cast Bless, and even the furniture stands taller.'],
  bard: ['Vicious Mockery. It is so ashamed that it does itself.', 'You inspire everybody in earshot, and one passing horse.', 'You hit a high note, and the whole thing falls into place.'],
  druid: ['Wild Shape. A bear does it, and does it well.', 'You cast Druidcraft, and it blooms.', 'The roots come up to help. They were only waiting to be asked.'],
  monk: ['Flurry of Blows. It is over in one breath.', 'You do it so calmly that it apologises.', 'You step on the wind, and are finished before you land.'],
  paladin: ['Divine Smite. There is a bell, and light, and then it is done.', 'You renew your oath, out loud, and it gives way.', 'Your armour gleams. Somebody faints a little.'],
  ranger: ['Hunter\u2019s Mark. It had nowhere left to hide.', 'You read the tracks, and are waiting for it when it arrives.', 'One arrow, one try. You do not even look.'],
  sorcerer: ['You cast it by accident, and it is magnificent.', 'Chromatic Orb. You let it choose the colour.', 'Something old and draconic wakes up in you, and helps.'],
  warlock: ['Eldritch Blast. It was perhaps too much. It worked, though.', 'Your patron sends a small round of applause.', 'You say the word you were told never to say. It is \u201Cplease\u201D.'],
};
const SIGNED_FROM = '2027-01-01'; // pages written before then keep their words

// The hero's name for a finished chapter, by the ability played most. It grows with each win.
const EPITHETS = {
  str: ['the Stubborn', 'the Unbudging', 'Gatebreaker', 'the Mountain'],
  dex: ['Quickhand', 'the Deft', 'Threadneedle', 'the Uncatchable'],
  con: ['the Unhurried', 'the Tireless', 'Longroad', 'the Everlasting'],
  int: ['the Curious', 'Inkfinger', 'the Well-Read', 'the Lantern'],
  wis: ['the Listening', 'the Patient', 'Stillwater', 'the Quiet Bell'],
  cha: ['the Welcome', 'Silvertongue', 'the Beloved', 'Hearthkeeper'],
};

/** What the roll means in the story. A bare 1 is a fumble even when the bonus carries it. */
export const turnOf = (entry) => (entry.outcome === 'crit' ? 'crit' : entry.die === 1 ? 'fumble' : entry.outcome === 'success' ? 'success' : 'done');

// Same text for the same entry every time, on every device.
function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}
function pick(list, seed, used) {
  const start = hash(seed) % list.length;
  for (let i = 0; i < list.length; i++) {
    const text = list[(start + i) % list.length];
    if (!used.has(text)) { used.add(text); return text; }
  }
  return list[start];
}

const live = (state) => state.log.filter((e) => !e.undone);
const daysBetween = (a, b) => Math.round((Date.parse(`${b}T00:00Z`) - Date.parse(`${a}T00:00Z`)) / 864e5);

function byDay(state) {
  const days = new Map();
  for (const e of [...live(state)].sort((a, b) => a.at - b.at)) days.set(e.day, [...(days.get(e.day) || []), e]);
  return new Map([...days].sort(([a], [b]) => (a < b ? -1 : 1)));
}

function buildPage(day, index, entries, previousDay, cls) {
  const chapterIndex = Math.floor(index / PAGES_PER_CHAPTER);
  const chapter = CHAPTERS[chapterIndex % CHAPTERS.length];
  const scene = chapter.scenes[index % PAGES_PER_CHAPTER];
  const used = new Set();
  const seen = new Set();
  const lines = entries.map((e) => {
    const act = seen.has(e.ability) ? pick(AGAIN[e.ability], e.id, used) : scene[e.ability];
    seen.add(e.ability);
    const turn = turnOf(e);
    const own = turn === 'crit' && day >= SIGNED_FROM && SIGNATURES[cls]?.some((t) => !used.has(t));
    return { id: e.id, quest: e.title, ability: e.ability, turn, act, result: pick(own ? SIGNATURES[cls] : TURNS[turn], `${e.id}${e.die}`, used) };
  });
  const good = lines.filter((l) => l.turn === 'success' || l.turn === 'crit').length;
  const away = previousDay ? daysBetween(previousDay, day) - 1 : 0;
  return {
    day,
    number: index + 1,
    chapter: { number: chapterIndex + 1, title: chapter.title },
    title: scene.title,
    rest: away < 1 ? null : away === 1 ? 'You rested a day by the fire. The road waited.' : `You rested ${away} days by the fire. The road waited.`,
    open: scene.open,
    lines,
    close: lines.length === 0 ? null : good * 2 >= lines.length ? scene.good : scene.rough,
  };
}

/** Every page written so far, oldest first. A day with nothing finished has no page. */
export function pages(state) {
  let previous = null;
  return [...byDay(state)].map(([day, entries], i) => {
    const page = buildPage(day, i, entries, previous, state.hero?.cls);
    previous = day;
    return page;
  });
}

/** The page for one day, also before its first line is written. `close` is for when the day is over. */
export function pageFor(state, day) {
  const written = pages(state);
  const found = written.find((p) => p.day === day);
  if (found) return found;
  const earlier = written.filter((p) => p.day < day);
  return buildPage(day, earlier.length, [], earlier.at(-1)?.day ?? null, state.hero?.cls);
}

/** The line a finished quest wrote, or null once it is taken back. */
export const lineFor = (state, entry) => pageFor(state, entry.day).lines.find((l) => l.id === entry.id) ?? null;

/**
 * Chapters whose last page is written, oldest first, each with the name it gave the hero.
 * Pass today to leave out a chapter whose last page can still change.
 */
export function finishedChapters(state, today = null) {
  const all = pages(state);
  const wins = Object.fromEntries(ABILITY_KEYS.map((k) => [k, 0]));
  const done = [];
  for (let i = 0; i + PAGES_PER_CHAPTER <= all.length; i += PAGES_PER_CHAPTER) {
    const own = all.slice(i, i + PAGES_PER_CHAPTER);
    if (today && own.at(-1).day >= today) break;
    const played = own.flatMap((p) => p.lines.map((l) => l.ability));
    const count = (k) => played.filter((a) => a === k).length;
    // On a tie, the ability played last wins.
    const top = ABILITY_KEYS.reduce((best, k) => (count(k) > count(best) || (count(k) === count(best) && played.lastIndexOf(k) > played.lastIndexOf(best)) ? k : best));
    const names = EPITHETS[top];
    done.push({
      ...own[0].chapter,
      ability: top,
      epithet: names[Math.min(wins[top]++, names.length - 1)],
      ending: CHAPTERS[(i / PAGES_PER_CHAPTER) % CHAPTERS.length].endings[top],
    });
  }
  return done;
}

/** The name the hero goes by now, such as 'the Stubborn', or null before the first chapter ends. */
export const epithet = (state, today = null) => finishedChapters(state, today).at(-1)?.epithet ?? null;

export const _content = { CHAPTERS, AGAIN, TURNS, EPITHETS, SIGNATURES };
