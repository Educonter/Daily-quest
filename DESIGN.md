---
name: Road to Twenty
colors:
  ground: "#0f1519"
  raised: "#1a242b"
  high: "#243139"
  line: "#34444e"
  text: "#eef3f4"
  text-soft: "#a8b8c0"
  blood: "#d9483b"
  page: "#f1e6d0"
  print: "#2b1d14"
  rubric: "#7c2013"
  gilt: "#b98a45"
  spark: "#ffd98a"
  you: "one per class, in js/hero.js"
typography:
  display: { fontFamily: Alegreya SC, fontWeight: 700 }
  book: { fontFamily: Alegreya, fontWeight: 400 }
  body: { fontFamily: Sofia Sans Semi Condensed, fontSize: 17px }
rounded: { control: 0, card: 0 }
---

# Road to Twenty

## Overview
A living character sheet for a hero who does chores. The structure follows D&D Beyond: portrait header, armour shield, ability tiles, a table of checks with a DC and a roll button, dice thrown over the sheet, a game log, a monster listing and printed rulebook pages. The frames, icons, paintings and colours are our own. One dark palette in every system theme.

## What may be used
Only the SRD 5.2.1 (CC-BY-4.0): its classes, species, monsters, spells, conditions and items. The credit text in Settings and README is required, word for word. Nothing else owned by Wizards: no beholder, mind flayer, Strahd, Tiamat or named worlds, no logos, and no "D&D" in the app. "Compatible with fifth edition" is allowed.

## Illustration
Epic fantasy oil painting: dramatic light, visible brushwork, real materials, one figure in action. Household things are painted as seriously as treasure; that is the joke. All characters are original and resemble no real person. No text inside a picture. Ability and hero art is 3:4 at 720px; hero faces are 240px. Monsters are 720px, pets 560px, gear 360px on `--gearbg`. Made with Gemini.

## Colors
`--you` is the hero's class colour. It marks the level, the die, the roll buttons, the open tab and the main button, and nothing else. Red is hit points. Pale gold is the monster's trick of the day. Rulebook pages (stat blocks and the journal) are parchment with red headings.

## Typography
Alegreya SC for names and headings. Alegreya for anything the book says: story, stat blocks, flavour. Sofia Sans for controls, labels and numbers. Sizes follow the phone's text setting.

## Shape
Square controls with cut corners, from the outline of a d20. The double-ruled frame marks what matters most on a screen: a roll result, the companion, a prize. Numbers that name a level or a roll sit in a hexagon.

## Screens
**Quests.** Hero strip, the monster with its AC, hit points, weakness and trick, then the checks. The roll button shows the bonus.
**Character.** Portrait and four figures, then Abilities, Inventory, Features and Log.
**Add.** The quest board of ready-made chores, or write your own.
**Bestiary.** Twenty monsters. Unmet ones are dim shapes. A met one opens its stat block.
**Journal.** The story on parchment.
**Welcome.** Class, who you are, first quests.

## Motion
| beat | what moves | timing |
|---|---|---|
| roll | the die drops over the sheet | rest at 1090ms, or 1150ms with two dice |
| result | the sum, the story line, the XP, then the monster's hit points drop | 300ms, 50ms stagger; hit points 700ms |

A tap skips the throw. Reduced motion shows each end state at once.

## Do and don't
Do show the rule behind a number: the ability, the DC, the sum. Don't punish: a bad roll or a missed day costs nothing. Don't mix flat drawings with the paintings, and don't add rounded cards, glass or a second accent.
