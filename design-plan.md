# Design plan

Mode: redesign-overhaul of an existing game app. Rules, saved data and copy meaning stay. Archetype: bold-maximal. Dials: Density 5, Variance 7, Motion 6.

## SPINES

1. **The dice tray.** The app is one felt-lined tray; quests are real dice lying in it. Replayable moment: you pick a die up and throw it.
2. **The notice board.** Quests are bills pinned up outside a tavern. Replayable moment: you tear a finished one down.
3. **The painted miniature.** Your hero starts as bare pewter. Replayable moment: each finished quest lays down a stroke of paint.
4. **The dungeon map.** The day is a run of rooms on graph paper. Replayable moment: finishing a quest opens a door and your hero walks through.
5. **The pencilled sheet.** The app is one printed character sheet. Replayable moment: numbers are rubbed out and rewritten in your hand.
6. **The dealt hand.** The day is dealt as illustrated cards. Replayable moment: you play a card to the table and the die lands on it.

## SEED

`direction_roll.py 6 --from fd24d228 --scope direction --archetype bold-maximal` assigned spine 6. Challengers: spatial-organic, immersive-cinematic.

- Spatial-organic (cards as floating glass panes): loses on clarity, since printed faces carry the information.
- Immersive-cinematic (a 3D tavern table with a camera): loses on speed. This is opened many times a day for ten seconds.

`anchor.py --from 8b124c57 --brief-class default` drew aniline-dyed silk: ground oklch(0.23 0.055 315), accent oklch(0.82 0.15 340).

## Reflexes refused

First: parchment with gold, blackletter, a leather or felt tray. Second, what avoiding those reaches next: pixel art, or neon on navy. The old version had the wine-and-gold and the blackletter, so both go.

## Contract

**THESIS** Your day is a hand of cards and you play it. Refuses the habit tracker's checklist.
**OWN-WORLD** Aubergine silk table; pale printed card stock; six suits, each one flat colour with its own picture. The number of suit marks is the difficulty. Pink belongs to you: your court card, your die, your main button.
**STORY** Here is today's hand. Play one. The die lands. Your court card climbs a rank.
**FIRST-VIEWPORT** Name and XP on top, the table with played cards below it, the fanned hand filling the lower half, and Play under the thumb.
**FORM+SEED** Spine 6, key fd24d228.
**SIGNATURE** Play, by flicking a card up. The card follows the finger, crosses to the table, and a 3D d20 strikes it and leaves its number. Every quest replays it with a new card and a new roll.
**FINISH** The direction ends with DESIGN.md and the ladder; the build ends with the review's verdict.

Medium decision: cards are DOM and SVG so that text stays selectable by screen readers and scales; the die stays canvas 3D because it is the one object that tumbles.

## Concept check (same context, not independent)

- Predictable from the category? A checklist with badges, or parchment. Neither is here.
- Would the signature sit unchanged on a rival? Card swiping is common; a suit card whose marks show its difficulty, struck by the die that decides its reward, belongs to this game.
- Props a real product would not ship? Cut: wood grain, candles, a shuffling intro.
- Speed risk: twenty cards are slow to browse. Binding fix: a list view of the same quests, one tap away and remembered.

## LADDER

| chunk | surface | state |
|---|---|---|
| shell | tokens, type, card component, suit art | done |
| hero | hand, table, flick, play button, list view | done |
| roll | card to stage, die strike, result | done |
| level | court card flip, ability tracks | done |
| hero page | court card, abilities, perks, deeds | done |
| forms | live card preview, suit picker, onboarding | done |
| loader, cursor, footer, sound | declared out: a phone app that opens at once has no use for them | out |
| review | see Verdict | done |

## Verdict

REVIEWED-SAME-CONTEXT: verdict not independent. The scanner reports 0 failures. The four review hits were judged: the one overshoot curve is the card landing on the table and matches the settle in the motion table; the hidden card face is the level-up flip; text fields replace the outline with a pink border; the stale support table was not used.

Seen working in Chromium at 320x568, 375x667 and 390x844. Open: real iPhone touch, keyboard, safe areas and frame rate; VoiceOver; the claude.ai database; twenty or more cards in one hand.
