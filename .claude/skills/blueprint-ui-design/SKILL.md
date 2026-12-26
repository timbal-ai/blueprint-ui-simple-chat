---
name: blueprint-ui-design
description: Designs and reviews product screens in this blueprint, clean and with one thing leading. Use for UI briefs, new screens, screen changes, block selection and visual reviews.
---

# Blueprint UI design

**Less is more.** A screen is finished when there is nothing left to take out. Every step below serves that.

Read `AGENTS.md` and `DESIGN.md` first; for a new product or a core flow, [INDEX](../../../registry/INDEX.md) too. Hosted builds follow the [Composer contract](../../../registry/composer.md).

1. **Ask of every item in the brief: does this person have to do this, or see this?** What the product can know, it does not ask. What it can do, it does. What would not change the next act goes. A brief lists what the product holds, not what the screen shows.
2. **One thing leads, in the shape of the work.** Sketch three ways in. One of them is always the *attention stack*: boxes called "Urgent", "Today", "Next", each row with a badge, a line of facts and a button. **Rule it out**: it fits every product, so all of them look alike. Find the axis of this one: a place, a stretch of time, a pair to match, a limit to share, a thing being made.
3. **One block.** Open the sheet of that shape in `registry/look/` (pictures; no browser needed), read the block's contract (`stacks:show`) and mount it whole. Leave empty the slots you do not need.
4. **One primary act.** The others are quiet or in «…».
5. **Take out.** Look at the screen as someone who has never seen it. Remove the least useful thing, look again, and stop only when the next removal would hurt the decision.

Before you build, open the sheets in `registry/avoid/`: our own screens, wrong and then right.

## The mistakes that come back

| You are about to write | Write |
|---|---|
| `Select`, `DatePicker` or From and To above a table | a `fields` entry of the table; `kind: "date"` for a date. Its bar is typed into, and holds them all |
| `rows.map(…)` into cards or `<li>` with a badge and buttons | `TablePanel`; one row at a time to decide is a block (`one-case` sheet) |
| two or three badges in a cell | the one state that decides; another that matters is its own column |
| `<dl>` with the value at the far end of the page | `<Facts items />`: each label beside its value; `sum` for amounts that add up |
| a `TitleCell` description of three or four facts | the one that tells this row from the next, on one line |
| "€25,000 to collect of €43,000" in a cell | `<AmountCell value of />` in a `numeric` column |
| `tone: "warning"` for new, high, upcoming, in progress | `neutral` or `info`; priority is a plain word. Yellow only for what waits on this person now |
| three or four buttons at the end of a row | the one people press; the rest in the record |
| a form with every field the table has | what cannot be known or proposed; the rest is a `FieldAdder` |
| four figures above the list | nothing, or the one that changes what is done first |

## What to take out first

- A greeting, a question box, suggested questions, a band of counts, a summary of other screens.
- A subtitle or label that repeats what is above it; a second place that says the same state or number.
- An explanation. If it needs one, the screen is wrong; if it is a term, an `InfoTip`.
- A third line in a row, a filter nobody asked for, an icon beside a word, a card around what space already separates.
- Example data nobody needs to see the point: six good rows, not thirty.

## Where things come from

A block or a piece: `@/house/<job>/<piece>`. A small control: `@/stacks/ui/<slug>`. A glyph: `@/house/icons`. Columns: `Workspace`; cards: `Row` and `Cell`.
**A form**: `Fields`, `FieldRow`, `Field` (`@/house/controls/field`). A `Dialog` asks up to five things; more is a page.
**A map is a real map, always**: `RouteMap` or `OperationsMap`, with real coordinates and nothing drawn by hand.
Never install, never edit `src/stacks` by hand, never copy a gallery sample. If nothing fits, a small piece beside the page, in tokens, and one line in `DESIGN.md` saying why.

## Before you deliver: the last look

`bun run lint && bun run build && bun run test`, then each screen at 1280 and 375, light and dark, with `scripts/checks/crowded.mjs` and `clean.mjs` evaluated in the page; or hand the routes to the reviewer and say what was not seen.

1. **Beside the others.** Put your screens in a row and hide the words. If two look alike and decide different things, or the entry could be another product's, go back to step 2.
2. **Beside its block.** What did it lose? What does it have that the block did not need?
3. **From near.** Corners, the first row, the end of each list: one inset, headers on one line, nothing cut, nothing touching a line.
4. **In every state.** Empty, one row, many, a long name, a refused act, a button that is off; with the copilot open; by keyboard.
5. **Again.** Fix, take the picture again and compare. Stop when a whole pass changes nothing.
