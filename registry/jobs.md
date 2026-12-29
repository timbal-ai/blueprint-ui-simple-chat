# Jobs

Search leads, not page plans. Everything here is importable: PascalCase or a slug names a house piece or block. Read **Not when**.

## Lists and records

| Job | Take | Not when |
|---|---|---|
| Find, look up and filter records (invoices, customers, orders) by name or state in a long list | `TablePanel` `useTableAddress` | a short set read for context: `grouped-list` |
| Work through rows in bulk (archive, send, assign) | `TablePanel` (selection) `ConfirmDialog` | each row needs its own reading first: `decision-queue` |
| Narrow a list by dates, a person or a state, and keep it in a link | `TablePanel` `fields` (`kind: "date"` for dates), its one bar; `useTableAddress` | a report's span: `PeriodPicker` |
| Read one record and act on it | `RecordPage` on its own route; lead with what changes the decision | a comparison needs several records: compare first, link to each |
| Return from a record to the filtered list | `useTableAddress` `useListReturn` `useRecordReturn` `ScreenHeader` with back | the source is a board or calendar: keep its view with `useUrlState` |
| Step to the previous and next record | `HeaderActions` with `step` from `shownRows`, a route per record | a direct link without a source list |
| Find a person and reach them | `TablePanel` `contact-card` `org-chart` | the job is who reports to whom: `org-chart` alone |
| See a record's history and leave a note | `ActivityTimeline` `timeline` | the history is a run of an agent: `run-trace` |
| Edit a record's fields | `RecordPage` `TitleField` on an edit route, `setup-wizard` when it has steps | — |

## Queues and approvals

| Job | Take | Not when |
|---|---|---|
| Clear what waits for me | `decision-queue` | the items need comparing side by side: `TablePanel` with `waiting` |
| Approve or deny a request | `approval-request` `ConfirmDialog` | it moves money or cannot be undone: `ConfirmButton` |
| Decide independent requests one at a time | `DecisionQueue` (oldest first) | items draw on one limit: show the effect of each on the rest |
| Approve purchase requests against remaining budget | `approvals-inbox` `DecisionQueue` `budget-pace` | checking delivery, not affordability: `purchase-order-match` |
| Review an expense receipt line by line | `receipt-policy-review` | a single yes or no suffices: `DecisionQueue` |
| Sign off in order (several approvers) | `document-review` | one approver: `approval-request` |
| See how long each item has waited | `Elapsed` `TablePanel` | the wait is days, not minutes: a date column with `ago` |
| Triage an inbox of tickets | `support-inbox` `discussion` on the ticket route | an agent drafts the replies: the copilot with `useCopilot` |
| Pay, send or delete for good | `ConfirmDialog` | the act can be undone: a `Button` and a `toast` with Undo |

## Figures and reports

| Job | Take | Not when |
|---|---|---|
| Answer one question with a few figures | `MetricStrip`; over a list, with its period, `ListFigures` | the figures are the whole screen with no question: that is a report |
| Explore a metric by period, split and filter | `ReportView` `PeriodPicker` | one fixed chart answers it: `multi-line` or `grouped-bar`, a card by itself |
| Compare this period with the last | `ReportView` `multi-line` | — |
| Pick a period to look at | `PeriodPicker` | a single day: `date-picker` |
| Explain how a number is computed | `InfoTip` | the explanation is a paragraph: a `Popover` |
| Show a share or a capacity in a row | `Meter` `SplitBar` | the share is the subject: `donut-chart` |
| Show a trend in a row | `Sparkline` | the trend is the subject: `multi-line` |
| Watch a wall of live figures | `MetricStrip` (size lg) `useLiveMessages` | someone works the items: a queue |
| Retention by cohort, and the people behind a cell | `retention-grid` | one trend answers it: `time-chart` |
| Follow energy or money from source to use | `node-flow` `threshold-gauge` | changing a reserve also needs a control and a forecast |
| A funnel of stages | `funnel-chart` | the stages hold cards someone moves: `pipeline-board` |

## Time

| Job | Take | Not when |
|---|---|---|
| See the week and what is booked | `team-calendar` `StateTile` | the rows are people or rooms: `CalendarBar` `ResourceTimeline` |
| Read a weekly timetable of room bookings | `ResourceTimeline` `CalendarBar` | two resources must be free together: `equipment-booking-board` |
| See who is away and when | `CalendarBar` `ResourceTimeline` | single days only: `month-calendar` |
| Check who covers each shift, post or unit day by day | `CoverGrid` `CalendarBar` | balancing hours to publish: `shift-planner`; one post at a time: `substitute-coverage` |
| Accept a shift handoff with critical notes | `handoff-readback` | filling a vacancy rather than accepting responsibility: `substitute-coverage` |
| Locate vehicles, sites and stops | `RouteMap` | operations centre with layers, alerts and replay: `OperationsMap`; one address: `RouteMap`; totals by country or region, with no place to find: `DottedMap` |
| See everyone's certificates or a timesheet at once | `CoverGrid` (a column per kind or per day) | one person's: `DocumentList` |
| Book the next free slot | `slot-picker` `team-calendar` | someone already has priority: `workshop-waitlist` |
| Offer a cancelled seat to the waitlist | `workshop-waitlist` | matching a party to physical space: `room-layout-capacity` |
| Today's agenda; book a free hour | `month-calendar`; `SlotPicker` | several people's days: `ResourceTimeline` |
| See what lands when (a plan) | `project-timeline` | — |
| Watch a live clock of jobs | `ResourceTimeline` `useNow` | — |

## Work and pipelines

| Job | Take | Not when |
|---|---|---|
| Move deals or candidates through stages | `pipeline-board` | evidence gates a transition: inspect that evidence first |
| Schedule interviews around candidate availability | `interview-loop-builder` | extracting evidence from interviews: `call-transcript` |
| Review a phone call: hear it, read it, find what went wrong | `call-transcript` with `src` (the recording), `moments` and `summary`, as the body of a `RecordPage` | the call is still going: `call-panel`; there is only audio, a voicemail: `call-player` |
| Follow the calls going on now | a `GroupedList` with `Elapsed` and the followed one beside it in a `call-panel` (`Workspace`) | they have ended: `call-transcript` |
| Look through calls and what came of them | `TablePanel` with who, about what, how it ended and how long; the row opens its record | what they were about, counted: an analysis page (`recipes.md`) |
| Link interview quotes to findings | `call-transcript` | cutting a clip for delivery: `recording-editor` |
| Pick orders along a warehouse route | `warehouse-pick-path` | constrained by parcel weight instead of location: `parcel-packing-bench` |
| Pack an order into boxes or parcels under a weight limit | `parcel-packing-bench` | the walk to collect it comes first: `warehouse-pick-path` |
| Reorder stock before it runs out | `usage-forecast` | deciding who gets today's scarce stock: `stock-allocation` |
| Move tasks along | `kanban-board` | a dense team reads lines: `grouped-list` |
| See a task's subtasks and talk | `checklist` `discussion` | — |
| Watch agents work and unblock them | `agents-overview` `decision-queue` | one run in detail: `run-trace` |
| Read one agent run | `run-trace` | a known plan as each step reports progress: `AgentSteps` |
| Check whether services are up | `health-strip` `uptime-strips` | an incident to work: `grouped-list` with `timeline` |

## Money and documents

| Job | Take | Not when |
|---|---|---|
| Pick or create a client while filling in a form | `PickOrCreate` | just choosing from a few values: `select` |
| Calculate a quote with taxes, discounts and pending charges | `AmountBreakdown` | a single period's pay: `PayStatement` |
| Chase unpaid invoices | `TablePanel` `useTableAddress` `amount-input` | a few recurring bills: `billing-history` |
| Allocate a payment across invoices | `PaymentAllocation` | goods received decide what is payable: `purchase-order-match` |
| Write an invoice's lines | `invoice-editor` | — |
| Track spend against a budget | `budget-pace` `spend-controls` | — |
| Sign or send a document | `signature-pad` `ConfirmDialog` | — |
| Keep a record's documents valid (contracts, certificates, licences) | `DocumentList` `file-upload` | a shared drive of folders: `file-browser` |
| Check one person's pay for a period | `PayStatement` on the statement route | a US paycheck with year to date: `pay-statement`; closing a run needs unresolved issues and totals |
| Take a joiner or a leaver through their steps | `Checklist` `pipeline-board` | an inspection with pass and fail: `checklist` |
| Fill something in, in steps (a new hire); bring a CSV | `setup-wizard`; `CsvImport` | one short form: its fields on the page |

## The agent

| Job | Take | Not when |
|---|---|---|
| Open the product: receive the person, show the day | `StartPage` in the opening that fits (`registry/starts.md`) | a tool that is one surface used all day: that surface, at full size |
| Ask the assistant about what is on screen | `useCopilot` | a question box of the page's own: only the start has one, `StartPage`'s `ask` |
| Talk to the copilot by voice | `VoiceBar` (its own call) | another agent, from a page: `agent-call` |
| Try a phone agent, or practise with it | `agent-call` on a page of its own | — |
| Talk instead of typing to the agent | `VoiceBar`; dictation is `transcribe` in the copilot's config | — |

## Layout, state and search

| Job | Take | Not when |
|---|---|---|
| Lay cards out in a row | `Row` `Panel` | a block or a figure alone: it is its own card |
| Say loading, failed and nothing yet | `PageState` | inside a card of a page that loaded: `PanelEmpty` |
| Say a record's state | `StatusBadge` in a list, `StateMark` on its record | a fill that carries a word in a calendar: `StateTile` |
| Filter a view that is not a table | `Toolbar` `FilterSelect` | a table: its fields in `TablePanel` |
| A menu of the page's own | `FloatingPanel` | a list of choices: `dropdown-menu` or `select` |
| Go from a summary into its page | `OpenLink` `Panel` | — |
| Narrow the app to a branch or region | `useScope` | a filter of one list: a field of `TablePanel` |
| Jump to a record or a place | `useSearch` | a search inside one list: `TablePanel` |
| Work with no API yet | `collection` (stand-in) | — |
| Settings of what is on screen | `ControlList` | the app's settings: `/settings` |
