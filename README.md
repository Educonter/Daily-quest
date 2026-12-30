# Daily Quest

A daily quest app for iPhone. Your day is a hand of cards. Finish something, flick its card onto the table, and a d20 lands on it for bonus XP that levels up your hero.

It is a web app that installs to the Home Screen, opens full screen and works offline. There is no build step and there are no dependencies.

## Rules

- **Quests** train one of six abilities and repeat every day, on chosen weekdays, or not at all. Easy, medium and hard pay 20, 35 and 60 XP.
- **Finishing a quest rolls a d20** and adds your bonus for that ability. Beat 10, 13 or 16 for half as much XP again. A critical doubles it. A bad roll never costs anything.
- **The tale**: each finished quest writes one line of the day's page. Its ability is how the hero acts, its roll is how that goes. Five played days make a chapter, and the ability played most in it names the hero. Missed days cost no pages.
- **Inspiration**: a natural 1 earns it, one at a time. Spend it before a roll to throw two dice and keep the better one.
- **Reopening a quest** takes its XP back. Finishing it again that day keeps the first roll.
- **Levels** go from 1 to 20, at 100, 300, 600, 1,000 XP and so on. Each level gives one ability point, up to a score of 20.
- **Class perks** arrive at levels 3, 7, 11 and 15. The hero's gear changes at 5, 11 and 17.

## Put it on an iPhone

Host the folder on any HTTPS site. On GitHub: Settings, Pages, Deploy from a branch, pick this branch and `/ (root)`. Then open the address in Safari, tap Share, and tap Add to Home Screen.

Progress is saved on the phone. Hero, Back up or restore, copies it out as text.

## Develop

```
npm start   # http://localhost:8080
npm test    # game rules
```

`js/rules.js` holds all the game rules as pure functions, `js/tale.js` the story and its words, `js/app.js` the screens, `js/cards.js` the card faces, `js/hand.js` the fanned hand, `js/dice.js` the 3D die, `js/hero.js` the portrait and `js/store.js` saving. `DESIGN.md` has the visual rules. When you add a file, list it in `sw.js` so that it works offline.

The display font is Rakkas, under the SIL Open Font License (`fonts/LICENSE.txt`).
