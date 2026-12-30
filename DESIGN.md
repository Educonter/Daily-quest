---
name: Daily Quest
colors:
  ground: "#261232"
  raised: "#3a2049"
  line: "#573769"
  text: "#fff1f8"
  text-soft: "#d3b6dd"
  stock: "#fff1f8"
  ink: "#1d0d26"
  you: "#ff9ddb"
  strength: "#cf331d"
  dexterity: "#22a673"
  constitution: "#55c5ea"
  intelligence: "#3153cf"
  wisdom: "#b79df5"
  charisma: "#f6c22b"
typography:
  display: { fontFamily: Rakkas, fontWeight: 400, lineHeight: 1 }
  body: { fontFamily: system-ui, fontSize: 17px, lineHeight: 1.4 }
rounded: { control: 14px, card: 1em }
---

# Daily Quest

## Overview
A hand of illustrated cards on a dark silk table. Density 5, Variance 7, Motion 6. One dark palette in every system theme, because the table is the world.

## Colors
Each suit colour means one ability and nothing else. Pink means the player: the court card, the die, the main button, the focus ring. Text on Strength and Intelligence is stock; on the other suits it is ink. Suit colours are never the only signal: each suit has its own picture, its own mark and its name in text.

## Typography
Rakkas for names, card titles, ranks and numbers, at 1.2rem and up. The system face for everything that is read as a sentence. Nothing under 12px. Sizes follow the phone's text setting.

## Layout
The hand screen fits one viewport and does not scroll. The thumb zone holds the hand, Play and the tabs. Every other screen scrolls. Content stays within 640px.

## Elevation
Cards are paper: one short hard shadow. Nothing else casts one.

## Components
**Card.** 15em by 21em, sized by font-size alone. Pale border, suit-colour picture, title plate. The rank is the quest's XP; one suit mark under it is easy, two medium, three hard. Pictures are flat screen-print illustrations in the suit's colour, made with Gemini, 720px wide, top-left corner kept clear for the rank.
**Court card.** The hero, mirrored like a king or queen. The rank is the level.
**Table.** Played cards, each stamped with its roll. Tap one to take it back.
**Ability track.** Twenty notches, filled to the score.

## Motion
| beat | what moves | timing |
|---|---|---|
| browse | the fan turns with the finger, then settles | spring 260/28 |
| lift | the card follows the finger up and straightens | direct |
| play | the card flies to the table | 280ms, starting at the flick's speed |
| strike | the die drops, the card jolts on impact | rest at 1090ms, or 1150ms with two dice |
| result | the number, then the XP | 300ms, 50ms stagger |
| next | the card drops onto the table, the die becomes its stamp, the hand closes up | 280ms |
| level | a card back turns to show the new court card | 700ms |

A tap skips the throw. Reduced motion shows each end state at once.

## Do and don't
Do keep Play as a button: the flick is never the only way. Do put new art in a suit's own colour. Don't add gradients, glass, texture or a second accent.
