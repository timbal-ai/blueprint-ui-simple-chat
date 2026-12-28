# Start from the moment of use

**Less is more.** Every choice below ends with the same question: what can go?

For a small edit keep the existing decision, check the affected contract and test the change.
For a new product, entry or consequential flow use the local MCP or CLI (`registry/mcp.md`).

## 0. Does this person have to do this, or see this?

Go through the brief's words one by one, before any layout. Write the answers in one line each.
- **Can the product know it?** Then it is not asked for. **Can it propose it?** Then it arrives filled in, to correct.
- **Can it do it alone?** Then it does, and says so only when it fails.
- **Would the next act change if it were not there?** If not, it is not on this screen. A brief lists what the
  product *holds*; a screen shows what one person needs *now*. Everything else is a search, a filter or a record away.

## 1. Learn from a flow, not a layout

Reconstruct one arrival: who, when, on what device, with what intent? What is at stake?
Start with the user's material and observed practices. Use relevant experience **while
imagining the work**: what must be seen together at the decision? Which gesture changes what?
What stays in context, and how does someone recover or return without starting over?

If an analogy helps, look for the same constraint in another field: `bun run ux:find <short
action and constraint>` searches local interaction notes. It isn't user research: label
inferences as hypotheses, and never invent a source.

## 2. Sketch before naming components

**The first screen has its own page, [starts.md](starts.md)**: seven ways to open, and the draw (`bun run design:direction`) that keeps two
products apart in shape and in colour. What follows is for how that picture and the other decisive screens are led.

For the entry and decisive steps only, sketch three different organisations in one line each:
change what leads, what stays together, where the person acts. Walk the **same case** through
all three, then change a fact that blocks it. What can disappear at 375 px?

**One of the three is always the same, and it is the wrong one**: *the attention stack*, a column of boxes
("Urgent", "Today", "Next"), each row a name, a line of facts, a yellow badge and a button. It fits any product, so it
says nothing about this one, and nothing leads. Write it down to rule it out. The work has a shape of its own:

| The work | The stack everyone draws | What it looks like |
|---|---|---|
| Repairs in a hotel | "Critical", "Overdue", "Upcoming" | the building: floors by rooms, what is broken where; press a room and act |
| Money a firm is owed | four figures over a list of late payers | the coming weeks, what enters and leaves each; press a week and see whose |
| Supplier invoices to check | cards with four buttons each | one invoice beside its order, the differences marked; decide, and the next comes |

They show the move, not three layouts to copy: find the axis in *this* brief.

**The second default is a queue with one case open.** It is right when each case is judged on evidence that only it has
(an invoice against its order). It is lazy when the cases compete for the same thing: hours, rooms, money or a week
show on their axis, and a queue hides that. If two of your products open on it, ask which one would be better otherwise.

**On a phone what is acted on comes first**, the plan or the map it hangs from after it, or behind a tab.

**What leads follows what is compared, never the kind of product.** *The day in order*, when time rules: the next
call large, the rest after it. *One case open*, the next behind it, when decisions come one by one. *The whole set on
its axis* (stages, places, dates, people), when balance rules. *One measure and its cause*, when a deviation starts the
work. *The thing being made* (a quote, a rota), when making it is the job. Record which leads, the runner-up and what left.

**Open the pictures before you choose**: one sheet per row, readable without a browser.

| What leads | Its sheet, and the blocks on it |
|---|---|
| The day in order | [the-day](look/the-day.jpg) `team-calendar` `shift-planner` `equipment-booking-board` `service-walk-in-queue` `project-timeline` `price-calendar` |
| One case open | [one-case](look/one-case.jpg) `support-inbox` `approvals-inbox` `issues-split-view` `invoices-workspace` `purchase-order-match` `receipt-policy-review` |
| The set on its axis | [the-set](look/the-set.jpg) `deal-pipeline-board` `project-hub` `orders-workspace` `accounts-table` `contact-record` `room-layout-capacity` |
| What is stuck | [stuck](look/stuck.jpg) `blocked-work` `waiting-queue` `workshop-waitlist` `deals-closing-soon` |
| A measure and its cause | [a-measure](look/a-measure.jpg) `revenue-overview` `budget-pace` `cash-runway-scenario` `period-scorecard` `share-table` `growth-analytics` |
| The thing being made | [being-made](look/being-made.jpg) `invoice-editor` `sheet-editor` `document-review` `workflow-studio` `payment-allocation` `milestone-billing-schedule` |

Outside the sheets: `cover-grid` (people, rooms or posts by day), `operations-map`, `resource-timeline`, and `workspace` for a case of your own.

On a screen that is not the start, at most two supporting blocks share it, on the same grid, if they serve the same decision.

## 3. Compare real candidates before committing

**Look first**: the sheet, then `preview` or `stacks:show` for the two or three closest; a name does not show a layout.
Search per region in English or Spanish and try the same case. `registry/jobs.md` and
`registry/recipes.md` give trade-offs. A stronger example can change the plan.

Build with `registry/screens.md`. Give each literal route a row in `DESIGN.md`, nested paths and
parameters too: its **Main object** in the words of the work, and in **Pieces** the component or
slug that draws it (`block:slug`, and what survived). Keep the reason and the closest
alternative, not a design diary. Page owners return their rows to the integrator.

Each page's default export carries its `@job`, `@see` and `@act` (R1), for example:

    @job Allocate a transfer without exceeding the received amount.
    @see The unassigned amount alongside the open balance of each invoice.
    @act Adjust each share and post the checked allocation.

## 4. Check the result

Walk each outcome the main decision asks for, with its recovery and return; for an act that
cannot be undone, that its effect is clear before and after. Then the checks and the
independent read in `registry/design.md` §1, and the last look of the skill.
