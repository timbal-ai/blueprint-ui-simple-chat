# Start from the moment of use

**Less is more.** Every choice below ends with the same question: what can go?

For a small edit keep the existing decision, check the affected contract and test the change.
For a new product, entry or consequential flow use the local MCP or CLI (`registry/mcp.md`).

## 1. Learn from a flow, not a layout

Reconstruct one arrival: who, when, on what device, with what intent? What is at stake?
Start with the user's material and observed practices. Use relevant experience **while
imagining the work**: what must be seen together at the decision? Which gesture changes what?
What stays in context, and how does someone recover or return without starting over?

If an analogy helps, look for the same constraint in a task you can substantiate, even in
another field. `bun run ux:find <short action and constraint>` searches local interaction
notes only. For example, `bun run ux:find traspaso entre almacenes` finds an edit that
updates a shared balance and preserves both amounts for correction when it goes negative.
Borrow that relationship only if it matters here. A local example isn't user research; a still
doesn't prove what a gesture does. Label inferences as hypotheses. No suitable reference?
Work from the brief. Never invent a source or require an external service.

## 2. Sketch before naming components

For the entry and decisive steps only, sketch three different organisations in one line each.
Change what leads, the reading order, what stays together or where the person acts. Use the
evidence above to challenge each option. No catalogue, gallery or preset page types yet.
Walk the **same case** through all three, then change a fact that blocks or redirects the
action. At 375 px, which facts would get separated, and what can disappear? Which region
needs width? Would the same arrangement work unchanged for a different decision?

**What leads follows what is compared, never the kind of product.** *The day in order*, when time rules: the next
call large, the rest after it. *One case open*, the next behind it, when decisions come one by one. *The whole set on
its axis* (stages, places, dates, people), when balance rules. *One measure and its cause*, when a deviation starts the
work. *The thing being made* (a quote, a rota), when making it is the job. Record which leads, the runner-up and what left.

| What leads | Blocks that can be the whole screen (`page`); look at them before drawing your own |
|---|---|
| The day in order | `team-calendar` `shift-planner` `equipment-booking-board` `service-walk-in-queue` `project-timeline` |
| One case open | `support-inbox` `approvals-inbox` `issues-split-view` `invoices-workspace` `transactions-ledger`, or yours in `workspace` |
| The set on its axis | `deal-pipeline-board` `project-hub` `orders-workspace` `accounts-table` `contact-record` `operations-map` |
| What is stuck | `blocked-work` `waiting-queue` `workshop-waitlist` |
| A measure and its cause | `revenue-overview` `growth-analytics` `budget-pace` `period-scorecard` |
| The thing being made | `invoice-editor` `sheet-editor` `document-review` `workflow-studio` |

At most two supporting blocks may share that screen, under it or beside it on the same grid, if they serve the same decision.
A greeting over a question box and cards fits any product, so it says nothing.

## 3. Compare real candidates before committing

**Look first**: `preview` the two or three closest blocks where images are available; a name does not show a layout.
Search per region in English or Spanish, inspect contracts and callbacks, and try the same case.
`registry/jobs.md` and `registry/recipes.md` give trade-offs. A stronger example can change
the plan. No template, family priority or usage quota. Record the outcome, grouping, width
and closest alternative in `DESIGN.md`; keep the reason, not a design diary.

Build with `registry/screens.md`. Give each literal route a row in `DESIGN.md`, including nested
paths and parameters. Page owners return rows to the integrator. Use the brief's language.

**Main object** can name the actual work, e.g. a split across outstanding balances.
Name a rendered JSX component or slug there or in **Pieces**. Shorthand still works;
the familiar contract names don't define the design space.

Describe the actual choice briefly. **Reuse** means importing a house piece or UI component.
**Use a block** by importing it with product data: name its slug and
what survived. **Compose** means arranging pieces around a relationship particular to this
brief. A search hit or a similar name is not evidence of fit.
Never import example pages, data or chrome.

Each page's default export carries its `@job`, `@see` and `@act` (R1), for example:

    @job Allocate a transfer without exceeding the received amount.
    @see The unassigned amount alongside the open balance of each invoice.
    @act Adjust each share and post the checked allocation.

## 4. Check the result

Verify or hand off each distinct outcome requested for the main decision, including recovery
and return where relevant; for irreversible actions, check that the effect and finality are
clear beforehand and that completed work is distinct from pending work afterwards.
Apply the visual and swap checks and independent handoff in `registry/design.md` §1.
Only if a specific visual question remains, contrast the working screen with an example
in `registry/compositions.md`. This is optional.
