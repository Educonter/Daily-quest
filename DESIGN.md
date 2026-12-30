---
name: Road to Twenty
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

# Road to Twenty

## Overview
A hand of painted fantasy cards thrown at a dragon made of chores. Density 5, Variance 7, Motion 6. One dark palette in every system theme, because the paintings need the dark.

## Illustration
Epic fantasy oil painting: dramatic light, visible brushwork, real materials, near-black plum shadows, one figure in action. Household things are painted as seriously as treasure; that is the joke. All characters are original and resemble no real person. No text inside a picture. Quest and hero art is 3:4 at 720px with a dark bottom quarter and a plain top-left corner. Dragons and the pet are square, 560px. Gear sits alone on `--gearbg`, 360px. Quest art is lit in its suit's colour; heroes stand against a violet dusk. Made with Gemini.

## Colors
Each suit colour means one ability and nothing else. Pink means the player: the hero's banner, the die, the main button, the focus ring. Text on Strength and Intelligence is stock; on the other suits it is ink. Suit colours are never the only signal: each suit has its own picture, its own mark and its name in text. Behind the hand, the table glows in the front card's colour.

## Typography
Rakkas for names, card titles, ranks and numbers, at 1.2rem and up. The system face for everything that is read as a sentence. Nothing under 12px. Sizes follow the phone's text setting.

## Layout
The hand screen fits one viewport and does not scroll. The thumb zone holds the hand, Play and the tabs. Every other screen scrolls. Content stays within 640px.

## Elevation
Cards lift off the table with one soft shadow. Nothing else casts one.

## Components
**Card.** 15em by 21em, sized by font-size alone. An enamel rim in the suit's colour, the painting, and a dark nameplate under a line and a diamond stud. A swallow-tailed banner hangs from the top left with the quest's XP; one suit mark on it is easy, two medium, three hard.
**Hero card.** The same card with a metal rim: iron, then silver at level 5, gold at 11, gold with a glow at 17. The banner shows the level.
**Dragon.** Fills the space above the hand. Its health bar takes the colour of the ability that hurts it most. Played cards lie in front of it, each stamped with its roll. Tap one to take it back.
**Trick.** A pale gold spark (#ffd98a) means the dragon's trick of the day: beside its name, on cards that would set it off, and on the result.
**Gear.** Four slots around the hero card, and a bag of sixteen tiles. Pieces not found yet show as dim shapes.
**Prize.** One screen for each thing won, on a card that turns over.
**Ability track.** Twenty notches, filled to the score.

## Motion
| beat | what moves | timing |
|---|---|---|
| browse | the fan turns with the finger, then settles | spring 260/28 |
| lift | the card follows the finger up and straightens | direct |
| play | the card flies to the table | 280ms, starting at the flick's speed |
| strike | the die drops, the card jolts on impact | rest at 1090ms, or 1150ms with two dice |
| result | the number, the story line, the XP, then the dragon's health drops | 300ms, 50ms stagger; health 700ms |
| next | the card drops onto the table, the die becomes its stamp, the hand closes up | 280ms |
| level or prize | a card back turns to show the card | 700ms |

A tap skips the throw. Reduced motion shows each end state at once.

## Do and don't
Do keep Play as a button: the flick is never the only way. Do light new quest art in its suit's own colour. Don't copy another game's characters, logos or card frames. Don't mix flat drawings with the paintings, and don't add glass or a second accent.
