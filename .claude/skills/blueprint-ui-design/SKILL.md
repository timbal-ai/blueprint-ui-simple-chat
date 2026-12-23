---
name: blueprint-ui-design
description: Designs and reviews product screens in this blueprint, clean and with one thing leading. Use for UI briefs, new screens, screen changes, block selection and visual reviews.
---

# Blueprint UI design

**Less is more. Everything clean.** A screen is finished when there is nothing left to take out. Every step below serves that.

Read `AGENTS.md` and `DESIGN.md` first; for a new product or a core flow, [INDEX](../../../registry/INDEX.md) too. Hosted builds follow the [Composer contract](../../../registry/composer.md).

1. **One question.** Write what the person decides on this screen, and with what evidence. What does not change the answer is not on it.
2. **One thing leads.** Sketch three ways in, each led by a different object. Keep the one a newcomer reads in three seconds.
3. **One block.** Look at the pictures of the closest ones (`preview`, [MCP or CLI](../../../registry/mcp.md)) and mount one whole. Leave empty the slots you do not need.
4. **One primary act.** The others are quiet or in «…».
5. **Take out.** Look at the screen as someone who has never seen it. Remove the least useful thing, look again, and stop only when the next removal would hurt the decision.

## What to take out first

- A greeting, a question box, suggested questions, a band of counts, a summary of other screens.
- A subtitle or label that repeats what is above it; a second place that says the same state or number.
- An explanation. If it needs one, the screen is wrong; if it is a term, an `InfoTip`.
- A third line in a row, a third column of figures, a filter nobody asked for, an icon beside a word.
- A card around something that space already separates; a tint, a badge on what is normal.
- Example data nobody needs to see the point: six good rows, not thirty.

## Where things come from

A block or a piece: `@/house/<job>/<piece>`. A small control: `@/stacks/ui/<slug>`. A glyph: `@/house/icons`. Columns: `Workspace`; cards: `Row` and `Cell`.
Never install, never edit `src/stacks` by hand, never copy a gallery sample. If nothing fits, a small piece beside the page, in tokens, and one line in `DESIGN.md` saying why.

## Before you deliver

`bun run lint && bun run build && bun run test`, then each screen at 1280 and 375, light and dark, or hand the routes to the reviewer and say what was not seen.

- [ ] In three seconds: what is this, what do I do?
- [ ] Something was taken out of every screen since it first worked
- [ ] Edges meet: one inset, headers on one line, nothing floats
- [ ] Every act does something real; records open by link and Back returns to the same place
- [ ] Loading, empty and failed are as clean as the rest
- [ ] It works with the keyboard, on a phone and with the copilot open
