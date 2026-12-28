---
name: blueprint-ui-design
description: Designs and reviews product screens in this blueprint, clean and with one thing leading. Use for UI briefs, new screens, screen changes, block selection and visual reviews.
---

# Blueprint UI design

**Less is more.** A screen is finished when there is nothing left to take out. Every step below serves that.

Read `AGENTS.md` and `DESIGN.md` first; for a new product or a core flow, [INDEX](../../../registry/INDEX.md) too. Hosted builds follow the [Composer contract](../../../registry/composer.md).

1. **Ask of every item in the brief: does this person have to do this, or see this?** What the product can know, it does not ask. What it can do, it does. What would not change the next act goes. A brief lists what the product holds, not what the screen shows.
2. **One thing leads, in the shape of the work.** Sketch three ways in. One of them is always the *attention stack*: boxes called "Urgent", "Today", "Next", each row with a badge, a line of facts and a button. **Rule it out**: it fits every product, so all of them look alike. Find the axis of this one: a place, a stretch of time, a pair to match, a limit to share, a thing being made.
3. **A new product gets its own direction.** Run the draw (`bun run design:direction "<product>"`) before sketching: it orders the openings, accents, menus, grounds and corners for this product, because habit always gives the same ones. Take the first that fits each time and set `look` in `src/app/config.ts`. Then follow [starts.md](../../../registry/starts.md): `/` is `StartPage`, warm (a greeting, one sentence of today) and shaped by the work. The nine [examples](../../../registry/look/starts.jpg) lend one idea each, never a page.
4. **One block** on every other screen. Open the sheet of that shape in `registry/look/` (pictures; no browser needed), read the block's contract (`stacks:show`) and mount it whole. Leave empty the slots you do not need.
5. **One primary act, and only the width it needs.** The other acts are quiet or in «…». Each page writes its `width`: `form`, `reading` or `column` for what is read close together; `full` for time, a map, a board, many columns. Pages all as wide as the window were not designed.
6. **Take out.** Look at the screen as someone who has never seen it. Remove the least useful thing, look again, and stop only when the next removal would hurt the decision.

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
| a list, a bar, a timeline or a person's card in `<div>`s | the piece: `bun run ux:find <what it says>`. There are over three hundred; one that answers no question is one too many |
| a list of three to five columns in a `full` page | `width="column"`: the name and its figure within one glance |
| four figures above the list | nothing, or the one that changes what is done first |

## What to take out first

- A greeting or a question box anywhere but the start; suggested questions, a band of counts, a summary of other screens.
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

1. **Beside the others.** Put your screens in a row and hide the words. Are they all the same width? If two look alike and decide different things, or `bun run design:variety` finds the entry in an example, go back to step 2.
2. **Beside its block.** What did it lose? What does it have that the block did not need?
3. **From near.** Corners, the first row, the end of each list: one inset, headers on one line, nothing cut, nothing touching a line.
4. **In every state.** Empty, one row, many, a long name, a refused act, a button that is off; with the copilot open; by keyboard.
5. **Again.** Fix, take the picture again and compare. Stop when a whole pass changes nothing.
