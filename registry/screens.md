# Screens

How a screen is put together once its job and pieces are picked (`INDEX.md`). Verify props with `inspect` or `bun run stacks:show <id>`; colour and state words are in `design.md`. The rules (R1–R15) are AGENTS.md's and are not repeated here.

## 1. Shared frame, product-specific body

The shell fixes navigation, header and copilot. The body follows the decision in `DESIGN.md`.
Choose who scrolls separately from how much space the work needs (`@/shell/page-body`).

- **Scroll.** `PageBody` scrolls the page. `PageFill` lets the tool inside it manage scrolling. `PageFill bleed` runs to the edges of the sheet, with no gutter.
- **Width: every page writes its own, the least that holds what is read together.** `form` (672 px): a few fields, one after another. `reading` (768): one decision, a document, a list of a name and one fact. `column` (896): a list of up to five columns with its search, a task with its context. `wide` (1,280): cards side by side, an analysis read downwards; on a large monitor they keep the proportions of a laptop, and a `StartPage` with cards takes it by itself. `full`: what is wide by nature: hours or days, a map, a plan, a board, six or more columns that are compared, a list with its record open beside it. If more room only widens the gap between a name and its figure, it is too wide: look at it at 1920 as well. A product moves between them: all `full` is nobody choosing.
- **Mixed widths.** If a short decision precedes a wide comparison, constrain just the decision with `className="@container/page mx-auto w-full max-w-(--sheet-reading)"`. Never nest frames. Use `@…/page:` for the space left when docked, not window breakpoints.
- **Header.** The title is the nav row's label (`src/app/nav.ts`). `description` is one live value ("3 overdue"). `full` and `wide` give the bar; a narrower frame draws the single large title with its content and keeps Back and actions in the bar. A `RecordPage` goes straight in a full `PageBody`: it owns its cap and title (§3). `back.groupControls` groups compact navigation on phones.
- **Actions.** Pass `HeaderActions` (`@/house/menu/header-actions`) to `ScreenHeader`'s `actions`. Two named actions by default, only the primary on a phone. The bar is one line at every width: what does not fit folds into «…», a menu with a search from eight items, or on a phone a drawer from the foot of the screen. Never pass loose buttons, which cannot fold. Give glyphs a label. Pass `step` only for a record reached from a list, taking previous and next from `shownRows` with the same search, filters and order. See `/gallery/house/header-actions` and `/gallery/screens/people`.
- **Disclosures and footer.** Plain `<details>` gets the house chevron. Use `data-marker="custom"` for your own marker or `"native"` for the triangle. A page's sticky action row uses `data-slot="page-foot"` on the sheet ground, not `bg-card`; card actions and `setup-wizard` keep their own surface. See `/gallery/screens/brief`.
- **The focus.** One clear priority can span several regions. A line of figures belongs only where it changes a decision (`MetricStrip`, with a `@why` on `/`). The first screen is `starts.md`.
- **Optional context.** `TablePanel.summary` folds figures or short content into the search bar; `Panel.searchBar` shares the title row when it fits. `MetricStrip size="compact"` fits the header's `status`. Keep the period picker as `lead` for totals that change with it.

## 2. A list, start to finish

```tsx
/**
 * Invoices: what is unpaid, the oldest first.
 *
 * @job Locate the unpaid invoice to chase.
 * @see The oldest unpaid items and the customer responsible for each.
 * @act Open the invoice for follow-up.
 */
export default function InvoicesPage() {
  const invoices = useApiQuery<Invoice[]>("/api/invoices");
  const address = useTableAddress({ filters: { customer: "customer" }, defaultView: "open" });
  useListReturn();

  return (
    <PageFill width="column">
      <ScreenHeader description={overdueLine(invoices.data)} actions={<HeaderActions acts={[{ id: "new", label: "New invoice", primary: true, onSelect: () => navigate("/invoices/new") }]} />} />
      <PageState query={invoices} skeleton="page" empty={{ title: "No invoices yet" }} isEmpty={(rows) => rows.length === 0}>
        {(rows) => (
          <TablePanel {...address} rows={rows} columns={COLUMNS} getRowId={(row) => row.id}
            rowHref={(row) => `/invoices/${encodeURIComponent(row.id)}`}
            search={{ text: (row) => `${row.id} ${row.customer}` }} fields={fieldsOf(rows)} views={VIEWS}
            itemLabel="invoices" itemOne="invoice" waiting={(row) => row.state === "waiting"} />
        )}
      </PageState>
    </PageFill>
  );
}
```

Check props with `stacks:show` before writing JSX. This snippet is for a searchable list. While the API does not answer, use typed `STAND_IN` data (`src/domain/stand-in/index.ts`). The shelf shows the list at `/gallery/screens/jobs` (`src/gallery/screens/jobs-screen.tsx`), a timeline at `/gallery/screens/visits` and a report at `/gallery/screens/visit-hours`.

- **The screen's list has no `title` and no card**: it hangs on the page, the header names it. A `title` is for a secondary list, e.g. exceptions under a comparison. Cells are `@/house/list/cells` (`TitleCell` wraps its description and the row grows; `IconCell` is a glyph with words or alone; `IconSet` a few glyphs, dim when off), `StatusBadge` (one a cell), `PersonCell` for a person, `numeric` for a figure and `AmountCell` for one that is part of another ("€25,000", "of €43,000" under it). Rows that wait for a person are dark (`waiting`), the rest grey. A row links to the record route with `rowHref`, never a button of your own in the first cell; a write is `save` (`@/house/confirm/save`: Undo, or the server's words).
- **One bar, with every filter in it.** A field is `{ id, label, options: optionsFrom(rows, …), value }`, a date `{ id: "due", label: "Due", kind: "date", value: (row) => row.due }`: no dropdown, From or To of yours beside it. `TablePanel` draws the views menu, the search-and-filter capsule, the columns menu, the band, the rows and the pager. The count lives in the pager alone; a split of the list is a view, not a row of tabs; a field with fewer than two options is not offered.
- **A list fits its frame and never moves sideways on its own**, measured on the room it really has (a phone, half a row). A cut line gives up width, then columns step out by `priority` (the highest number first), then the cells' inset tightens, the row acts join the bulk bar (choose the row to reach them), and last the `1`s, rightmost first; the first column never goes. Mark `1` what a phone must keep: the name and one more, the state or the figure. What stepped out waits in the columns menu as "No room"; only a column a person brings back may make the table move inside its frame, or `sideways`, for a list whose columns are all read (orders): they all stay and a thin bar closes the table. **The docked copilot covers, it does not squeeze.** A table, board or calendar as wide as the page keeps its columns, its lines and its row heights when the panel opens: a table gives up the blank between its columns, and what is still over goes under the panel, behind a fade, one swipe away. `TablePanel`, the boards, `CoverGrid` and anything in `SideScroll` do it on their own; never hide or resize something of yours when the copilot opens.
- **Selection** (`selection.actions`) puts a box on each row: the bar turns into the count and the acts, the header box goes mixed, Shift picks a range, Escape lets go, and an act with `confirm` asks first.
- **The address** keeps the search, filters, view, order and page (`useTableAddress`), so a list can be linked and comes back as it was left.

## 3. A record

- **Columns on a page** are `Workspace` with its `Pane`s in `<PageFill bleed>`: one header line, hairlines from top to bottom, the case in the pane without a size. Inside a pane nothing is a card: parts are `PaneSection`, facts `PaneFacts` (or `Facts`, for many); only a `flush` part goes to the edge. `support-inbox` with `page` is already one. The one primary act is at the right of a header or at the end of what it sends.

- **A record and its editor have dedicated routes**, never drawers: `/<things>/:id`, `/<things>/:id/edit`, `/<things>/new`, each a `RecordPage`. Use `RecordLink` (`@/lib/record-link`), `RecordRows href`, `DecisionQueue rowHref` or `CoverGrid cellHref`. **A block takes the same routes**: `page` (the header names it), `rowHref`, `onNew`, `onEdit`, and `address` or `filters` for the URL; a detail beside its list is then a preview whose name is the link, and on a phone the row is. `stacks:show` says which it has. See `/gallery/screens/sales` and `/gallery/screens/contacts`. Only short inline choices and confirmations stay on the page. For an exceptional short sheet give `@sheet <reason>` (R7).
- Use `useListReturn()` and `const way = useRecordReturn("/things")` (`@/lib/list-return`): the list path is fixed, never from data. `way.back` preserves the query. Same-tab Back, even after reload, restores scroll and focus; a new tab starts fresh. Use `HeaderActions step={way.state && { previous, next, state: way.state }}` in `shownRows` order.
- Use `RecordViews` with `useUrlState` for sections of that record. Changing a section keeps the originating list. A new record, an editor or a document gets its own link, not a tab. For a short irreversible act, `ConfirmButton` opens the question; it never commits on opening.
- **A record's own page is `RecordPage`** (`@/house/record/record-page`), straight in `PageBody`: the bar keeps the way back and the acts, the page says the name large (`PageTitle`). Its fewest props are the **simple** form, the default, and the shortest page there is:

```tsx
/**
 * @job Check a machine before it goes out on hire.
 * @see The papers, with the one that falls due.
 * @act Hire it out.
 */
export default function MachinePage() {
  const machine = useApiQuery<Machine>(`/api/machines/${encodeURIComponent(useParams().id ?? "")}`);
  const { back } = useRecordReturn("/fleet");
  return (
    <PageBody width="full">
      <ScreenHeader back={{ to: back, label: "Fleet" }} title={machine.data?.name} actions={<HeaderActions acts={[{ id: "hire", label: "Hire out", primary: true, onSelect: hireOut }]} />} />
      <RecordState query={machine} missing={{ title: "Not in the fleet", action: { label: "Back to the fleet", href: back } }}>
        {(m) => (
          <RecordPage title={m.name} state={<StateMark state={m.state} />} line={`${m.kind} · ${m.depot}`} history={<ActivityTimeline label={m.name} events={m.history} />}>
            <RecordSection title="Rate">{money(m.dayRate)} a day</RecordSection>
            <RecordSection title="Papers" flush add={{ label: "Add a paper", onAdd: addPaper }}>
              {m.papers.length ? <RecordRows rows={m.papers.map(paperRow)} /> : null}
            </RecordSection>
          </RecordPage>
        )}
      </RecordState>
    </PageBody>
  );
}
```

- **The dense form** adds `figures` (three or four `Metric`s on one unframed line) and `aside` (`FactsGroup`s of `FactRow`s parted by hairlines, each group's add or edit glyph at its title), for a record read for many facts at once: a person, a customer, an account. Its `@why` names what the side column holds and why it is not a section. The record's state then goes atop the side, not in the title line.
- **The technical form** is where a person edits a complicated thing: `title={<TitleField … />}`, fields in its sections (`Fields`, with `FieldRow` for two or three side by side; every control's own `label`; money in a form is `CurrencyInput`; a `FieldAdder` for each optional one, `ValueChip`, a `Switch` at a part's title that folds it away), `FactSelect`s in its side, `CardListDetail` for a short list with its detail, Discard and Save in the header while it is dirty. Its `@why` says what is edited and why the page needs a side column. The bar keeps the record's name small as a breadcrumb.
  - **A section** is its title outside its card, at most one `description` line, its one act or its `fold` (chips while folded) at the right, and one body: `raised` for what is read or edited, `sunken` for a preview or a tray, `dashed` for what is empty, `none` for a list that only indexes the record. Rows in a card are `RecordRows`; an optional field is a `FieldAdder`, a label and its value one `ValueChip`. A section's title never repeats the page's or its parent's name.
  - **Order for the work.** On a request, lead with the facts it hinges on; after deciding, show the outcome. For an editor, keep the effect of an edit near what changes it. A record need not have history, figures or a checklist. Say its state once, unfilled; a filled badge marks only the exception. What is only read is `Facts` (`@/house/record/record-fields`), never a `<dl>` of your own; ask of each line who checks it before acting.
  - **Full weight only for what matters now**: the trail, drafts, alternatives and explanations are a fold that says what it holds, a "Show more" or an «i» away; a check shows when it warns or fails. Before taking something off, say where it went.
- **A message keeps its line breaks** in `customer-note`, `discussion` or `conversation-viewer`, never in a hand-made `whitespace-pre-wrap`.

## 4. A report

A figure explored over time is a report on its own route, not a chart on a list: `ReportView` with a `ReportDataset` (metrics, dimensions, filters). The pills say the period (`PeriodPicker`), the comparison and the filters; the chart sits over its table; the controls are a column at the side (`ControlList`), a sheet on a phone. Its state lives in the address (`useUrlState(REPORT_PARAMS, defaults)`); saved views come from `useSavedViews`. The header adds `hint` (how the figures are made) and `status` (how fresh they are).

## 5. Composing

Inspect the working block's source, regions and callbacks. Preserve its useful hierarchy, visual relationships and interactions, with typed product data and real callbacks. Never copy a sample's data, a second sidebar, dialogs for records or a second assistant.

For example, `receipt-policy-review` ties a numbered line to its policy and a decision, then recalculates the split and blocks approval while lines remain open. Keep those links on the record route, pair each line with its choice at 375, and ask first for money. `DecisionQueue` can find a claim but cannot replace that comparison.

- **Cards on the twelve columns**: `<Row><Cell span={8}>…</Cell><Cell span={4}>…</Cell></Row>` (`@/house/layout/grid`). **One edge runs down the page**: two rows of the same number of cards take the same spans, 5 and 7 over 5 and 7, never over 7 and 5 (`design:check`). What asks for a person on one side and what is only read on the other, all the way down, is an order people see. A row's cells share their top and bottom and fall to one column at 375, so only cards of a similar height go together: a chart beside a table ends half empty, and goes above it at full width. Never a hand-made `grid-cols-*` of cards.
- **A titled region is a `Panel`** (title, «i», `aside`, `toolbar`); its body runs to the card's edges. A block or a figure that draws its own card goes beside panels, never inside one; `className="max-w-none!"` lets it fill its cell. Sections are space and, when they need a name, `SectionHeading`; not nested boxes, not rules.
- **Controls over a view that is not a table** are `Toolbar` (`FilterSelect`, `PeriodPicker`, a `SegmentedControl`, the view's acts at its end as `size="xs"`). Its dropdowns are all one pill, 28 tall: never a bare `Select` or a button of another size among them.
- **Purpose-built representations** can show real sequence, fit or spatial relationships in tokens. Keep units and corresponding text visible; offer keyboard actions for any pointer interaction. Verify decisions on both sides of a limit.

### What the components do not do

- **`TeamCalendar` and `MonthCalendar`** bring their own Today, arrows and period. Every other calendar (`CoverGrid` with date columns, `ResourceTimeline`) has none: `CalendarBar` goes above it, in one wrapper with it, with `useCalendarKeys` on the wrapper (PageUp, PageDown, T). The page keeps the date and the view, passes `period={formatPeriod({ from, to }, today)}` (`@/house/time/period`), `canToday={false}` while today is in the window, and steps one whole window. `MonthCalendar` takes single-day events: a range (leave, nights, a hire) is `ResourceTimeline`.
- **`PipelineBoard` and `ResourceTimeline`** link to records with `itemHref` and `onNavigate={open}`, where `const open = useRecordClick()` runs at the top of the page. See `/gallery/screens/joiners` and `/gallery/screens/visits`. `KanbanBoard` drags.
- **`ApprovalRequest`** carries its own buttons and never asks first: for money use `DecisionQueue` or a `ConfirmButton` on the record page.
- **`EmptyState`** does not centre itself in a column: `className="mx-auto"`.
- **A toast is short** (about 28 characters beside an action); when the words matter, `toast.error(title, { description, layout: "detailed" })`.
- **A controlled `Dialog`** focuses its panel: focus the first field when it opens.

## 6. What waits for a click

- How a figure is made: `InfoTip` beside its label, or the `hint` of a `MetricStrip` figure. A cut cell: `Truncated`.
- A choice before going on: `ConfirmDialog`; a reversible act happens at once and offers Undo in its `toast`. A row's second acts: its `rowActions`, or the menu in its record.
- **An act that cannot be undone** (paying, sending, deleting for good) asks in `ConfirmDialog`, whose title carries the object and the amount:

```tsx
<ConfirmButton label="Pay the run" act="Pay" title="Pay 48 people?" description="€61,240 leaves on 30 Dec." onConfirm={pay} />
```

The focus opens on the dialog, not on its button, so a stray Enter commits nothing. Return the write's promise from `onConfirm`: the button waits, a rejection keeps the dialog open with `error`. `danger` for what destroys; never a second confirmation after it.

## 7. States

`PageState` takes the query: the skeleton in the page's shape (`skeleton="record"`, `"report"`, or your own bands) while it loads, the error with its retry when it fails, the first-use `empty` when there is nothing yet; what was on screen stays through a failed refresh. A search or a filter that matches nothing is the table's own line, with a way to clear it. Something about the region that stays true is an `AlertBanner` above it. Saving is the button's `loading`, the result a `toast`; a failed save keeps what was typed.

## 8. The copilot on a screen

- One copilot for the whole app (`copilot` in `src/app/config.ts`): the pill at the foot of the page, the docked panel, the full width at `/chat`. A screen mounts no chat of its own.
- **Asking from a screen**: `useCopilot().ask("Why is 4812 late?")` opens it with the question and tells the agent which screen asked; put the record's facts in the question. Only the start has a question box (`StartPage`'s `ask`, and the pill steps aside while it is in sight); no page suggests questions. **What the agent asks back** (an approval, a question with options) arrives in the thread on its own.
- **What agents did elsewhere** (runs, a trace, what waits on a person) is page data in the agent blocks: `decision-queue`, `agents-overview`, `run-trace`.

## 9. Phone (375 px)

- The rail is a drawer; the header stays one line: the title is cut, a live value that does not fit steps out, the acts fold into the «…» drawer. A `Row` falls to one column; a table keeps its first columns; the copilot takes the screen.
- The page never moves sideways and draws no horizontal bar (but a `TablePanel sideways`), docked or not: `bun run smoke` pushes every frame of every route (`--docked` with the copilot open) and fails on one that moves, or that moves without the fade. What is wide by nature is `SideScroll`.
