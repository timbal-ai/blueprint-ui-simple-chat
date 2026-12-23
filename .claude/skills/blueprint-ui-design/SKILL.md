---
name: blueprint-ui-design
description: Designs and reviews product screens in this blueprint. Uses UX evidence to compose the work before selecting blocks and pieces. Use for UI briefs, screen changes, component selection and interaction reviews.
---

# Blueprint UI design

Read `AGENTS.md` and `DESIGN.md` from the UI root (`ui/` in a hosted project). For a small fix preserve the flow, inspect the affected contract and verify the change. For a new product, entry or core flow follow [registry/INDEX.md](../../../registry/INDEX.md):

Use the [blueprint-design MCP or equivalent CLI](../../../registry/mcp.md). The index is the same in English and Spanish, independent of product locale.
Hosted builds: [Composer contract](../../../registry/composer.md). Respect the host's permissions and assigned files. Only the integrator edits shared direction, routes and locale. Other owners return their proposed rows and changed paths.

1. **Trace the experience.** Start with user material, observed practices and `find_flows` for analogies. Establish evidence, gesture, effect and recovery. Distinguish assumptions from observations.
2. **Imagine.** For entry and decisive steps only, sketch three brief alternatives without naming pieces. Vary focus, reading order or interaction. Each lets a different object lead (`registry/INDEX.md` §2); keep the one a newcomer reads in three seconds. No greeting, question box or band of counts. Test the same case, blocker and phone constraint.
3. **Challenge the sketch before choosing.** `compose` by region or `search` by intent. Compare blocks via `explore_blocks` with single pieces and their contracts. **Look** at viable candidates with `preview` when available; otherwise inspect source, props and transitions with `inspect` and flag missing visual evidence. Change the sketch if a better interaction emerges. No quotas, prescribed layout, templates or second copilot.
4. **Decide and build.** In `DESIGN.md` keep the outcome, grouping, width, best alternative and which blocks it uses. A block is more than the controls it uses. If none fits, say why briefly. Follow [screen contracts](../../../registry/screens.md).
5. **Check.** `review` flags structural risks; it cannot judge appeal. Replay the case and use [visual review and independent handoff](../../../registry/design.md) §1. Fix, recapture and compare. Report any missing verification.

## What to import, and from where

| What | From |
|---|---|
| A block: a whole piece of work (allocate a payment, plan shifts) | `@/house/<job>/<piece>`, with typed product data, real callbacks and your routes (`page`, `rowHref`, `onNew`, `address`) |
| A piece to build with (list, record, chart, control) | `@/house/<job>/<piece>` |
| A small base component (button, field, badge) | `@/stacks/ui/<slug>` |
| A glyph | `@/house/icons`, never an icon package |

Nothing is installed and there is no key. Outside kits, their MCPs and `npx shadcn add` do not apply here.
The gallery's samples show the shape of the data a piece takes; they are never imported or copied as data (R3).

## When the catalogue does not cover the need

- **A piece behaves almost right**: wrap it beside the page (as `src/chat/prompt-box.tsx` wraps `PromptInput`). Never edit `src/stacks` (R14).
- **A colour or a shape is wrong in every piece**: a token in `src/styles/stacks.css`. Never a `className` per screen.
- **Changing language or currency**: set `locale` and `currency` in `src/app/config.ts`, then `bun run stacks:sync`. Write the product's own words in its language.
- **Nothing close exists** (e.g. a PDF viewer): a small component beside the page, in tokens, with its loading, empty and error states, noted in `DESIGN.md`. Do not force the nearest match.

## Checklist

```
bun run lint && bun run build && bun run test
```

Then review touched routes at 1280 and 375 px, light and dark. If the host withholds browser access, do not launch a browser or screenshot script. Hand the reviewer concrete URLs, steps, blockers and outcomes; report what was not checked. The checklist applies to the integrated result:

- [ ] Every prop used exists (checked with `inspect` or `stacks:show`); every callback does something real
- [ ] Nothing was installed, nothing in `src/stacks` edited, no key in any file or message
- [ ] `@job`, `@see` and `@act` agree with the working path; `/` earns its first screenful
- [ ] The first viewport and the outcome hold together on a phone and with the copilot docked
- [ ] Previewed and compared actual candidates, or reported what was unavailable. No table or KPI strip merely to fill the start
- [ ] Every piece is a house piece, a base component, the shell, or a few lines in tokens
- [ ] No card inside a card; a row's cards share their top and bottom
- [ ] A record's own page is `RecordPage`: the name large once, sections titled outside their cards, the history last, the state unfilled, a filled badge only for an exception
- [ ] Records and editors have real links, never a drawer, dock or dialog (`design:check` R7): a block gets them through `rowHref`, `onNew` and `page`; keep inline choices, confirmations, the copilot and mobile navigation
- [ ] Test Enter, a new tab, reload, previous/next, browser Back and the header link: `useListReturn` + `useRecordReturn` restore filters, sort, page, scroll and focus; an unknown id has a safe way back, and navigating never writes
- [ ] No tinted region, no shadow of colour, no sparkle; no labelled button with a decorative glyph
- [ ] Nothing said twice: a count in the pager only, a state not repeated by its view
- [ ] Nothing clipped (shadows, focus rings, menus); the page never moves sideways and draws no horizontal bar but a `TablePanel sideways`'s (what is wide by nature is `SideScroll`); it reads in dark
- [ ] Loading, empty and failed were each looked at
- [ ] Every control is reached with Tab and shows its focus; a glyph-only button has an `aria-label`
- [ ] A changed fact leads to the right next action on the actual screen, including at 375 px
