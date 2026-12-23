# Contrasts by domain

These are forks in the work, **not** starting layouts, route sets or an order of priority.
Read the relevant contrast and follow the brief (`INDEX.md`). Search for the decision even
outside the industry. Time, money or people appearing in the data need not be the organizing axis.

Every name is a block or a piece of this project, ready to import: `bun run stacks:show <id…>`
prints its contract, a working sample and what it is built with. Give it product data, never the
sample's. A match is worth using only if the behaviour fits the facts available.

## Returning to a SaaS product

- For a shared workspace, orient the person: a greeting with real context, what changed since their last visit, what matters now, and a way back into the work. Contrast a briefing (`HomeWelcome`, whole at `/gallery/screens/home`; `since-visit`) with scoped shortcuts (`PromptBox`). Use only what the product can substantiate. A greeting alone is not an insight.
- A brief and a working surface need not share a width. Keep a short read together; give a comparison, drawing or route the space it actually uses. Don't put every module on the home screen or begin every product with a chat box. A dedicated tool can open directly on the work.

## People (HR)

- Look up contact details: search people in `TablePanel` and open the person's route. Trace reporting lines instead: `org-chart`, `org-directory`. A team capability gap may lead directly to assigning training (`cover-grid` by certificate).
- For coverage by day `CoverGrid` fits. Balancing hours before publication (`shift-planner`), selecting eligible relief (`substitute-coverage`) and accepting responsibility for checks (`handoff-readback`) need different evidence and controls.
- Check a payslip: `PayStatement`. Close the run: align the cutoff, unresolved inputs and their impact on the debit. If a signature blocks a start, find who hasn't signed which revision (`document-list`), not every document.
- Compare candidates' assessments before moving a stage (`pipeline-board`); rearrange an interview loop against each participant's availability (`interview-loop-builder`).

## Finance (invoices, expenses, cash)

- For bulk reminders use `TablePanel` with ageing and selection; open individual invoices on their routes. `invoices-workspace`. For reimbursement pair each line with the policy and recalculate the split (`receipt-policy-review`). Slide to send, approve money or pay.
- On that record, use `SheetFacts` for dates and `SheetLines` for itemised amounts inside a `RecordSection`. Show the supplied total once, in `total.value` (use the figure size for the one amount that matters). Do not promote dates to peer `SheetFigures`, join amounts into prose or infer a missing total from partial lines. `AmountBreakdown` calculates a draft from additive minor units instead.
- Judge affordability against remaining budget (`budget-pace`); match received quantities against the order and invoice (`purchase-order-match`); distribute a transfer across open balances (`payment-allocation`). Only independent requests are a straightforward `DecisionQueue`.
- Comparing actuals across periods may need `ReportView` (`report-view`). Testing a proposed cost instead needs an adjustable assumption and a visible change in runway (`cash-runway-scenario`).

## Sales (CRM)

- For stage movement compare deal totals, with what puts a close in doubt on its card (`deal-pipeline-board`, `signal`). For follow-up, bring the next close and last customer exchange together (`deals-closing-soon`, `contact-record`). For handoffs, trace mentions to accounts (`activity-timeline`).

## Help desk (support)

- If a response target drives work, rank by remaining time (`grouped-list`). For checking replies, pair the draft with the reason and the customer context on the ticket route (`support-inbox`). After sending, show who must act next.

## Call centre

- An operator needs the next call and wait (`Elapsed`); a supervisor may need a threshold across all lines, live. A reviewer needs a passage in `call-transcript`, not a wallboard: jump from a decision to its moment (`document-review`).

## Bookings (studios, rooms, classes)

- A timetable can be the entire job: `team-calendar` for a week of appointments, `ResourceTimeline` with `CalendarBar` for spans by resource. For a joint hold, expose conflicts across selected assets and find a common window (`equipment-booking-board`).
- If physical fit decides, change the layout against headcount (`room-layout-capacity`). If arrival decides, match a person to a usable place (`room-layout-capacity`). If a cancellation decides, preserve offer order and advance on a reply (`workshop-waitlist`).

## Clinic

- Read appointments in order (`month-calendar`) or call walk-ins to available counters, keeping busy counters visible through a no-show (`service-walk-in-queue`). Choosing a new appointment is different: `slot-picker`.

## Rental and fleet (units hired out)

- For dispatch compare availability with the promised return (`ResourceTimeline`, `equipment-booking-board`). Contrast planned work by stage (`project-hub`) with checking one vehicle (`checklist`). To locate vehicles and routes use `RouteMap`; regional context alone can be `DottedMap`.

## Field service (dispatch and visits)

- A dispatcher needs feasible assignments: availability and skill against each open job (`capacity-tradeoff`). A technician arriving on a phone needs the current stop, instructions and the evidence still missing to close it (`checklist`, `file-upload`, `signature-pad` as needed). When jobs stop, lead with the longest stopped, why, and the act that frees it (`blocked-work`).

## Projects and work

- Pull work by stage (`kanban-board`, `project-hub`), trace the impact of a delay along dependencies (`project-timeline`) or weigh reassignment against both workloads and a qualification (`capacity-tradeoff`).

## Agent operations

- Unblocking an agent needs the proposed change and preceding steps (`decision-queue`); diagnosing a run needs its timing and logs (`run-trace`). Compare model changes on the cases that regressed (`rate-comparison`). Agent activity is data, not another chat.

## Operations monitoring

- For outages, connect a service signal to the incident and the current owner (`health-strip`, `response-log`). For a slow overnight job, trace the critical path (`run-trace`).
- For power, follow energy from source to load (`node-flow`). If choosing a reserve, show how a change affects the evening peak and cost (`threshold-gauge`).

## Analytics (reports)

- `ReportView` fits exploration by period and dimension. To investigate retention, connect a cohort cell to the people behind it (`retention-grid`); to diagnose abandonment, pair the drop with responses to that question (`funnel-chart`).

## Wholesale and distribution

- To promise delivery, vary order time across a cutoff (`delivery-promise-cutoff`). To book a pickup, check that the carrier and dock have a common slot (`equipment-booking-board`).
- To pick, map stops to bins and log short counts (`warehouse-pick-path`). To pack, move contents between parcels against weight limits (`parcel-packing-bench`). To allocate scarce units, preview the effect of changing priority on other orders (`stock-allocation`).

## Commerce and inventory

- Compare incoming stock to the last reorder date (`usage-forecast`); select perishable lots by expiry excluding quarantines (`stock-allocation`); find a bundle's limiting part by varying quantities (`bundle-availability`). These are not three inventory tables.
- Change prices across unlocked variants (`variant-price-grid`) or schedule staged changes and catch duplicate dates (`markdown-ladder`).

## Documents and knowledge

- Browsing folders (`file-browser`) differs from preparing a signature packet. Preserve signer order, field placement and checks for missing signatures (`signature-pad`). When importing, map columns and preview rejected rows (`csv-import`).
- Trace a finding to an interview quote and its transcript moment (`call-transcript`). If the goal is an excerpt, select transcript lines and refine clip boundaries instead (`recording-editor`).

## Admin (members, roles, audit, billing)

- `/settings` is the page this repo ships (`src/pages/settings`); never a second one.
- Compare permission scope and duration to grants about to expire (`permission-matrix`), or inspect who changed what after the fact (`audit-log`). Sign-in and the platform subscription stay with the platform.

## Assistant products

- If conversation is the work, route into the existing full-width copilot. If the task is deciding something with an agent's help, lead with the evidence; `useCopilot().ask` passes that context. Never mount a second assistant.

## What the catalogue does not have

- **A PDF viewer.** The file opens in the browser.
