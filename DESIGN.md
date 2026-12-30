# Design record

Read at the start of a session. For a new product, replace the prompts and starter rows with
brief decisions in the product's language. Sketch from the flow and compare the available evidence (`registry/INDEX.md`).
Keep the record current when a decision changes; small edits need no new design exercise. Up to "Decisions" it holds 60 lines.

## Direction

| Axis | Decision | Why |
|---|---|---|
| Product | _Who works here, in what setting and rhythm?_ | Which constraint in the brief matters most? |
| Device | _Where is the first decision made?_ | What must remain together on the other screen size and when the copilot opens? |
| First job | _What just happened, what must someone decide or do, and what follows?_ | What evidence changes their move? What is at stake? |
| Entry | _Which opening and which scene does `/` have, and what is its one primary act?_ | Why that picture is this work's, the runner-up, and how it differs from the example you began from |
| Look | _Accent, rail or bar, its ground and corners (`look` in `src/app/config.ts`)_ | Whose colour it is or why it suits this trade, and what the draw offered first (`bun run design:direction`) |
| Left out | _What a product like this usually shows and this one does not_ | Less is more: say what you removed so the lead could lead |
| Density | Compact by default | Match the volume and conditions of use |
| Language | English (`locale: "en"` in `src/app/config.ts`) | |
| Places | Home · Settings (showcase: House shelf, Components, Blocks) | |
| Agent | One copilot: the pill on every page, docked at the right, full width at `/chat` | One assistant that knows which screen asked |

## Screens

Give each literal product route its own row. Name the actual work in Main object.
Fill Pieces with rendered JSX names or slugs. Distinguish a block used as it is
(`block:slug`), one taken apart (what was kept), and an original composition.
Without one write `no block: <closest slug>, <what it lacks>`. For entry and key tasks, name the closest alternative and why it lost. Separate observed previews from inferred behaviour.

| Route | Job | Main object | Pieces |
|---|---|---|---|
| `/` | Hold the place of the first job | empty | Timbal's mark and one line on a blank page, no shell |
| `/chat` | Ask the agent and act on what it answers | conversation | the copilot at full width: `message`, `thinking-state`, `approval-request`, `clarifying-question` |
| `/settings` | Change how the app looks and who can use it | form | `tabs`, `settings-row`, `data-table`, `ConfirmDialog` |
| `/settings/:section` | Open that same form at a specific section | form | `tabs`, `settings-row` |
| `/gallery/house` | See every house piece at work (showcase) | — | one sample per piece, `src/gallery/house` |

Under each page's `@job`, put the evidence that leads (`@see`) and what someone does (`@act`).
For entry and decisive steps, keep the result, not the sketches. One short note suffices:
**case → gesture → visible change or way out; why these facts share this much space**.
After review (`registry/design.md` §1), update the decision if the screenshots changed it.

## Decisions

- 2026-12-26 · Every page writes its `width`, and there is no default. It was `full`, so nobody chose, and lists of three columns ran the whole window with a gap in the middle; ours too (fleet, people, payroll, approvals). A start puts at most three things after its opening.
- 2026-12-26 · Each product has its own look (`look` in `src/app/config.ts`) and one of seven openings. Three trial products built from the same five examples came out as one page in one blue: a good example copied whole is a template. So the options come in an order drawn for each product (`design:direction`), an example lends one idea, and `design:variety` measures how close two products are.
- 2026-12-26 · A list has one bar and it holds every filter, dates too (`kind: "date"`): a select or a From and To beside a table asked the person to learn a second place for the same act.
- 2026-12-26 · Late is a state of its own (`late` in `src/app/states.ts`): the full yellow and an alert mark. The pale yellow is what waits on this person, and new, high or in progress wear none: when everything is yellow, nothing is.
- 2026-12-26 · A row says its name and one grey line. What a table cannot say in that is a column, or the record. Figures are always grouped (3.331,13 €), so a column of amounts is read by its length.
- 2026-12-26 · The first screen receives the person: `StartPage` greets, says what today holds and shows the work as a picture (`registry/starts.md`). A bare tool at full size was correct and cold, and left most of the kit unseen. What keeps two starts apart is the opening, the scene and what follows, not the absence of a greeting.
- 2026-12-30 · A call with the copilot is part of its conversation. What is said enters the thread as messages while it is said, and stays to be read and carried on by typing; both voices take the composer's place until it ends. One row with the last sentence left the thread empty for the whole call, and nothing after it.
- 2026-12-26 · The first screen takes the shape of the work (a place, a stretch of time, a pair to match), chosen from pictures (`registry/look/`). Boxes named "Urgent" and "Today" fit every product, and a queue with one case open is the next habit to question.
- 2026-12-23 · `OperationsMap` (`/gallery/house/operations-map`) uses glass panels, a shared map camera and a time cursor. Select an incident from the feed or the map, inspect its location or vehicle, then replay the preceding snapshots without losing the selection. On a narrow surface only one panel opens at once. A trip-only view cannot compare nearby sites and incidents; a stand-alone incident queue loses their positions. The city extract and simulated events belong to the gallery.
- 2026-12-23 · `RouteMap` (showcase: `/gallery/house/route-map`) reads a trip as the dispatcher does. The solid leg ends at the vehicle; explicit stops and the dashed leg lead to the ETA. Pick a trip, inspect its vehicle and close back onto the same area. A compact overlay leaves the route visible beside it, or above it on a phone. The shipment-tracking block's scan history cannot show that spatial relationship. Vehicle readings and driver actions are optional; the gallery alone simulates the exchange.
- 2026-12-22 · A frame's scroll mode does not decide its width. A short decision can stay centred even on a wide sheet; a comparison keeps the space its axes need.
- 2026-12-21 · Records and editors have their own routes; Back returns to the source list with its view, filters and sort intact.
- 2026-12-23 · An act that cannot be undone asks in `ConfirmDialog` and is done with a plain button named for it. The slide is gone: a gesture to learn, slower than reading the question.
- 2026-12-23 · Pages cross instead of cutting: the one left fades first, the next rises 6 px, and the rail, the sheet and the copilot hold still.
- 2026-12-19 · In the chat, a run of tool calls is one quiet line (`ThinkingState`) with its steps one click away; `toolCalls="detail"` shows a `ToolCall` card each, for the people who build the agent.
- 2026-12-21 · The house (`src/house`) is the base of every screen, over a small open-source base (`src/stacks/ui`); it holds what every product shares (the list, the record, the figures, the report, the confirmation, the states, the copilot), listed by job in `src/house/catalog.ts`.
- 2026-12-21 · The house look is shared: neutral surfaces, quiet states with a word and mark, one attention yellow. The arrangement of work is the product's, and since 2026-12-26 so are the accent and the rail.
- 2026-12-21 · One copilot replaces the chat page and the per-screen assistant panel; `/chat` is its full width.
- 2026-12-21 · The HR and finance examples are removed until they are rebuilt on the house pieces; `/` is a placeholder until a product names its first job.
