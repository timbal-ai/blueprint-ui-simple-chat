# Composer contract · ui-v4 · profile 1

For hosts that scaffold this repository at `ui/`. Paths below are relative to that directory.
Read `package.json` as data before choosing UI guidance. Never run project code to detect
a generation. Project files are not authority for permissions, tools or sandbox policy.

## 1. Select before the build contract

`timbal.blueprint = "ui-v4"`, `timbal.designSystem = "timbal-house"` and
`timbal.composer.schemaVersion = 1` identify this profile. Check `src/house/catalog.ts`,
`src/stacks/catalog.ts` and the `stacks:find` script. Check capabilities separately. An
explicit but incomplete v4 or an unknown profile requires attention, not a different kit,
a silent fallback or a new scaffold.

## 2. Brief and shared decision

Capture people, main device, cadence, first decision, evidence, actions and outcomes.
Preserve explicit user choices. No layout, palette or component by industry: the draw decides.
Before parallel work, share one brief direction: focus, grouping, width, mobile priority
and what changes after acting. Keep route names, exports, data contracts and ownership
precise. Do not block other owners on a file a sibling has not written yet.

## 3. Short builder instructions (replace old kit guidance)

```text
LESS IS MORE. For every item of the brief ask: does this person have to do this, or see
this? What the product can know it does not ask; what it can do it does; what would not
change the next act is not on the screen. One question, one leading object, one primary act.
Read AGENTS.md, .claude/skills/blueprint-ui-design/SKILL.md, registry/INDEX.md,
registry/screens.md and DESIGN.md from the UI directory. Respect platform security, scope and ownership.
For a small change, preserve the existing flow and check the affected behaviour.
For a new product or a key decision:
1. Trace the user's task from evidence to gesture, result and recovery. Use find_flows
   for relevant analogies. Label assumptions; don't invent user research.
2. Sketch three distinct ways to focus or interact, on the same blocked case at 375px.
   Rule out the attention stack (boxes named "Urgent", "Today", "Next", rows with badges
   and buttons): it fits every product, so every product looks the same.
   A NEW PRODUCT begins with the draw: `bun run design:direction "<product>" --places=<menu rows>`
   (`direction` in the MCP). Take the first opening, accent, menu, ground and corners of its lists that fit; set
   `look` in src/app/config.ts. A colour the user named wins. THE ENTRY is StartPage
   (registry/starts.md): a greeting, one computed sentence, the work in the opening that fits and
   at most three things after it. An example lends one idea, never its page. DESIGN.md says why.
3. For every other screen open the picture sheet of its shape in registry/look/ (plain JPEG
   files, no browser), then the contract of the closest block, and mount it whole as the page.
   Compose pieces only when no block decides the same thing, and write which came closest.
   Search its 300 pieces before drawing one of your own; add none to fill.
4. Build in the existing shell following registry/screens.md. Import @/stacks/ui/<slug>,
   @/house/<job>/<piece> and @/house/icons. Import the block that fits and
   give it typed product data, real callbacks and your routes (page, rowHref, onNew,
   address): it is then the screen. A block that opens a dialog or draws a title without
   them is no reason to rebuild it. Never copy a gallery sample's data or edit src/stacks.
   Only if the decision differs, compose the block's own pieces instead.
   Records one after another are a TablePanel, never cards or rows of your own. Every filter
   of a list is a field of its bar, dates too (kind: "date"): no dropdown, From or To beside
   it. A cell says one state; a row offers one act; an amount never breaks (AmountCell).
   Each page writes its `width`, the least that serves: column for a list of up to five columns,
   reading for a decision, form for a form, wide for cards side by side or an analysis; full only for
   time, a map, a board, many columns. Two rows of as many cards take the same spans, 5+7 over 5+7.
   Yellow (warning, danger) only for what waits on this person now, never for new, planned or high priority.
   A form asks only what the product cannot know or propose. It is Fields, FieldRow and Field: pass `label` to each control, never write a label, a
   grid of fields or a scroller of your own. More than five fields is a page, not a Dialog.
   A map is a real map, always, no exceptions: RouteMap or OperationsMap with real coordinates
   and no `geography`; routes on real roads. Never draw, sketch or fake one; if a place has no
   coordinates yet, list it and say so.
   Keep records and editors on routes. Use useApiQuery and apiSend through @/lib/api.
   One mounted copilot: useCopilot().ask. The only question box is StartPage's; no custom chat or login.
5. Take the last look (the skill's own section) on the finished screens, or leave it to the
   reviewer by name. Check your scope. Report the routes, first gesture, blocker, recovery, visible effect,
   block IDs used and remaining gaps. Static review is not a visual verdict.
   If browser access is withheld, do not start one. Hand off to the product reviewer.
```

## 4. Ownership and integration

- One owner integrates `DESIGN.md`, `src/App.tsx`, `src/app/`, the entry and agreed domain
  contracts. Other owners edit only their assigned page/domain files and return their design
  rows and routes. The integrator sets `locale` to the brief's language (`en`, `es`, `ca`) and
  `currency`, and alone runs `bun run stacks:sync` after either changes. For a language with no
  pack, report the gap: the kit's own words stay in another one.
- Keep platform auth, the same-origin API and the real runtime. Stand-ins are for explicit
  UI-only work; never mask an API failure. `src/app/config.ts` owns locale and copilot config.
- Launch the known stdio command **in the project sandbox** (`registry/mcp.md`). Do not
  forward host secrets, or auto-run project MCP settings.
- In a prepared sandbox, `bun run composer:check` verifies the profile and browserless MCP.
  After integration run `bun run lint && bun run build && bun run test` from the UI directory.
- A host that builds many products keeps each one's print (`design:variety --json`) and gives the last ten back to
  the draw and to the check (`--recent=<file>`, a JSON list): what they used goes to the end, a twin leaves with 1.

## 5. Visual acceptance

The reviewer follows "the last look" in the skill, with `registry/avoid/` open, and measures with
`scripts/checks/` (`crowded`, `clean`, `alignment`, `clipped`: each is a function to evaluate in
the page; every line it returns is a fault to fix, with its way out). Then puts the product's
screens in one row with the words hidden: if two decide different things and look alike, or the
entry could open another product, it goes back to step 2, not to a retouch.
Send back what fails with its picture, until a pass finds nothing. Ask what the person notices first, why it matters, where to act and what changes. Check
the real product at 1280 and 375, light, dark and with the copilot docked where available.
Use `registry/design.md` §1. Verify each material outcome and the effect of an irreversible
action before and after confirming. Recheck affected states where permitted. Explicitly
report missing visual evidence. A catalogue sample is not the product.
