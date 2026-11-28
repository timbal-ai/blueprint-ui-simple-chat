# Recipes

A domain is not a template. It is a handful of jobs, and each job has an archetype and a few blocks. A recipe is that mapping in five lines: read the one closest to the brief, then make the decision in `INDEX.md` for the product in front of you. The first line of each recipe is what `/` opens on; the rest are other routes.

A recipe is a starting point for the decision, not the decision: a clinic that mostly takes walk-ins opens on a queue, not on the calendar. If the brief's first job differs from the recipe's first line, the brief wins. A domain that is not here is built the same way: list its jobs, give each an archetype from the table in `INDEX.md`, pick the blocks.

Names in `code` are in `components.md`.

## People (HR)

- `/` find a person and see their record: `list-detail` with `FilterBar` + `DataTable` (name, team, role, start date), the person in `RecordSheet` with `DetailList` and `ActivityFeed`.
- `/onboarding` move new hires through their steps: `board` with `Board` (stages as columns).
- `/time-off` see who is out when: `schedule` with `Schedule` (month view).
- `/approvals` clear requests: `queue` with `ActionList` (Approve as the row's verb).
- Headcount and attrition are a `/reports` route (`monitor` with `Figure`, `TrendChart`, `BarList`), never `/`.

## Analytics

- `/` answer one question about a period: `monitor` with `Figure` vitals, one `TrendChart` against the previous period, a `DataTable` that is also the filter. This is the one domain that opens on metrics; say why in `@why`.
- `/explore` break a metric down: `list-detail` with `FilterBar` + `BarList`, the selected slice's `TrendChart` beside it.
- `/reports/:id` read a saved report: `record` with charts in the document column, its filters in the aside.
- Ask about the numbers with `AssistantPanel` in the header's actions; the period and the filters on screen go in each suggestion's `prompt`.

## Sales (CRM)

- `/` move deals to close: `board` with `Board` (stages as columns, the column sum in `columnAside`), a deal in `RecordSheet`.
- `/accounts` find a company: `list-detail` with `FilterBar` + `DataTable`, the account's `DetailList` and `ActivityFeed` beside it.
- `/today` clear follow-ups: `queue` with `ActionList` (Call, Reply, Send quote as verbs).
- `/accounts/:id` work one account: `record` with notes in the document column, contacts and deals in the aside.
- Pipeline value over time is a `/reports` route.

## Fleet and logistics

- `/` dispatch today's stops: `map-list` with `PlaceMap` (vehicles or stops, a route line) and `PlaceList` (late first), a stop in `RecordSheet`.
- `/vehicles` find a vehicle and its state: `list-detail` with `DataTable`, maintenance history as `ActivityFeed`.
- `/maintenance` plan workshop slots: `schedule` with `Schedule` (week view).
- `/alerts` clear exceptions: `queue` with `ActionList` (Reassign, Call driver).

## Support

- `/` clear the queue: `list-detail` with `FilterBar` + a compact `DataTable` (subject, requester, age, priority) and the conversation beside it (`ChatThread` when an agent drafts replies, `ActivityFeed` otherwise).
- `/tickets/:id` work one ticket: `record` with the thread in the document column, `DetailList` in the aside.
- `/escalations` what breached: `queue` with `ActionList` (Take over as the verb).
- Volume and response times are a `/reports` route.

## Bookings (clinic, studio, rentals)

- `/` see today and book the next slot: `schedule` with `Schedule` (day or week view, `onSlotSelect` to create), a booking in `RecordSheet`.
- `/clients` find a person and their history: `list-detail` with `FilterBar` + `DataTable`, visits as `ActivityFeed`.
- `/requests` confirm or decline requests: `queue` with `ActionList`.
- Locations on a map only when there are several sites: `map-list` with `PlaceMap` + `PlaceList`.

## Finance (invoices, expenses)

- `/` chase what is unpaid: `list-detail` with `FilterBar` (status, customer, due) + `DataTable` (number, customer, due, amount right-aligned), the invoice in `RecordSheet`.
- `/approvals` approve expenses: `queue` with `ActionList` (amount as `trailing`, Approve as the verb).
- `/invoices/:id` edit one invoice: `record` with line items in the document column, totals and customer in the aside.
- Cash flow is a `/reports` route (`TrendChart`, `BarList`).

## Back office (approvals, operations across modules)

- `/` clear what needs attention across modules: `queue` with `ActionList`, one group per module, each row with its verb.
- Each module gets its own route with the archetype of its own first job (a list, a board, a schedule).
- A record opens in `RecordSheet` from any of them, with `ActivityFeed` for its audit trail.
- Counts per module are the group headers of the queue, not stat tiles above it.

## Inventory and catalogue

- `/` find an item and fix its stock: `list-detail` with `FilterBar` + `DataTable` (SKU, name, stock right-aligned, status), edit in `RecordSheet` with `FormSection`.
- `/reorder` clear what is running low: `queue` with `ActionList` (Reorder as the verb, quantity as `trailing`).
- `/locations` stock by site: `map-list` with `PlaceMap` + `PlaceList` when sites are places; otherwise a `DataTable`.

## Operations monitoring (uptime, pipelines, agents)

- `/` watch the system and react: `monitor` with `Figure` vitals, `TrendChart` for the signal, the incident feed as `ActivityFeed`. Say why in `@why`: the first job is watching.
- `/incidents` work what is open: `list-detail` with `DataTable`, the incident timeline as `ActivityFeed`.
- `/runs/:id` read one run: `record`.

## Knowledge and content (editor, prompts, docs)

- `/` open a document and edit it: `record` with the editor in the document column and its properties (`FormSection`) in the aside.
- `/library` find a document: `list-detail` with `FilterBar` + `DataTable`.
- Draft or review with the agent beside the document: `AssistantPanel`, with the document's id or title in each suggestion's `prompt`.

## Assistant products

- `/` talk to the agent: the `chat` template mounted at the index route (history in the rail, composer pinned, the voice call beside the composer).
- An agent beside another screen is `AssistantPanel`, not a second chat page.
- `/settings` is the `settings` template in every product.
- A product that is a voice line to the agent opens on `conversation` with `useVoiceCall`: `VoiceCallBar` for the call and its `turns` as the transcript, not the text thread.

## Field service (technicians, inspections, deliveries on a phone)

- `/` do the next visit: `queue` with `ActionList` (today's visits in order, Start as the verb), built for 375 px first.
- `/visits/:id` complete one visit: `record` with the checklist as `FormSection`s and the customer in the aside.
- `/map` see the day's route: `map-list` with `PlaceMap` (route line) + `PlaceList`.
- The office's view of the same data is a different product: it opens on `map-list` or `schedule`.

## Recruiting

- `/` move candidates through the process: `board` with `Board` (stages as columns), the candidate in `RecordSheet` with the interview notes as `ActivityFeed`.
- `/roles` find a role and who is in it: `list-detail` with `FilterBar` + `DataTable`.
- `/interviews` see who meets whom this week: `schedule` with `Schedule` (week view).
- `/review` clear the scorecards waiting for you: `queue` with `ActionList`.

## Admin console (users, roles, audit)

- `/` find an account and change it: `list-detail` with `FilterBar` + compact `DataTable` (bulk actions on the ticked rows), the account in `RecordSheet` with `FormSection`.
- `/audit` read what happened: `list-detail` with `FilterBar` (actor, action, date) + `DataTable`, or `ActivityFeed` when it reads as a timeline.
- `/settings` is the `settings` template; do not build a second one for workspace options.
