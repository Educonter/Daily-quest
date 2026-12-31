# Road to Twenty

Do your chores. Level up your hero. An iPhone app that is a living character sheet: each chore is an ability check, a d20 decides the damage and the XP, and a monster takes the hit.

It is a web app that installs to the Home Screen, opens full screen and works offline. There is no build step and there are no dependencies.

## Rules

- **Quests** train one of six abilities and repeat every day, on chosen weekdays, or not at all. Easy, medium and hard pay 20, 35 and 60 XP.
- **Finishing a quest rolls a d20** and adds your bonus for that ability. Beat 10, 13 or 16 for half as much XP again. A critical doubles it. A bad roll never costs anything.
- **The tale**: each finished quest writes one line of the day's page. Its ability is how the hero acts, its roll is how that goes. Five played days make a chapter, and the ability played most in it names the hero. Missed days cost no pages.
- **Inspiration**: a natural 1 earns it, one at a time. Spend it before a roll to throw two dice and keep the better one.
- **Monsters**: every roll also hits the current monster, twice as hard with a critical and again with its weakness. There is no deadline and it never hits back. There are twenty, from a Goblin Warrior to the Tarrasque, and each leaves a piece of gear. After them come their elders, which improve that piece by 1, up to twice.
- **Tricks**: each day the monster has one of seven tricks that adds damage, such as a third hit that counts double. Quests that would set it off carry a spark.
- **Gear** is worn in seven slots and adds 1 to 3 to rolls for one ability, by rarity. The 1st, 3rd, 6th and 10th natural 20 find golden gear, which adds 2.
- **The pet** is an egg from the first monster. It hatches after 5 quests, grows at 25 and 80 and joins the fight.
- **Reopening a quest** takes its XP back. Finishing it again that day keeps the first roll.
- **Levels** go from 1 to 20, at 75, 300, 600, 1,000 XP and so on. Each level gives one ability point, up to a score of 20.
- **Class perks** arrive at levels 3, 7, 11 and 15.

## Put it on an iPhone

Host the folder on any HTTPS site. On GitHub: Settings, Pages, Deploy from a branch, pick this branch and `/ (root)`. Then open the address in Safari, tap Share, and tap Add to Home Screen.

Progress is saved on the phone. Character, Settings, Back up or restore, saves it as a file or text.

## Develop

```
npm start   # http://localhost:8080
npm test    # game rules
```

`js/rules.js` holds all the game rules as pure functions, `js/tale.js` the story and its words, `js/hoard.js` fights, gear and the pet, `js/monsters.js` the monsters, `js/lore.js` class features, species, backgrounds and skills, `js/tricks.js` the daily tricks, `js/chores.js` the ready-made chores, `js/sound.js` the sounds, `js/app.js` the screens, `js/frames.js` the drawn frames and shields, `js/art.js` the pictures, `js/dice.js` the 3D die, `js/hero.js` the portrait and `js/store.js` saving. `DESIGN.md` has the visual rules. After any change, run `npm run release`: it stamps `sw.js` with the files and their checksums, which is how phones notice an update.

The paintings in `art/` were made with Gemini. The fonts are Alegreya, Alegreya SC and Sofia Sans Semi Condensed, under the SIL Open Font License (`fonts/LICENSE.txt`).

## Credits

This work includes material from the System Reference Document 5.2.1 (“SRD 5.2.1”) by Wizards of the Coast LLC, available at https://www.dndbeyond.com/srd. The SRD 5.2.1 is licensed under the Creative Commons Attribution 4.0 International License, available at https://creativecommons.org/licenses/by/4.0/legalcode.
