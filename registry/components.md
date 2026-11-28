# Components (generated: do not edit; `bun run registry:build`)

Read `INDEX.md` first: it has the decision to make before any code. `recipes.md` maps the jobs of a domain to an archetype and blocks.

Every entry says the job it does, when not to use it, its props and a minimal usage. Props are read from the source, so they are always current.

## Primitives (layer 1, fixed)

The look lives here and nowhere else. Use these as they are: never restyle one, never set a colour, radius, shadow, font size or icon style above this layer.

| import | exports | what it is |
|---|---|---|
| `@/ui/alert` | `Alert` | A notice that belongs to a region of the page: a soft tinted banner in the 5px frame, one line or two. It stays until its cause is gone or it is dismissed. |
| `@/ui/avatar` | `Avatar` | A person: initials on the primary button face. 24px in a rail row, 28px beside a name, 32px on its own. |
| `@/ui/badge` | `Badge` | A status or a count beside the thing it describes: 22px, an 8px cut, caption type at 500 on the tone's tint. `dot` adds the tone's 6px status dot. |
| `@/ui/button` | `Button` | A button. `variant` is `default` (paper), `primary` (the one action a view is for), `danger`, `ghost` (tertiary, and every icon button) or `link`; `size` is `xs` 24, `sm` 28, `md` 32 or `lg` 36px. |
| `@/ui/calendar` | `Calendar` | One month to pick a day from: the month and its arrows, then a grid of 32px days. Today wears a hairline ring, the chosen day is ink. |
| `@/ui/chart` | `ChartContainer` | The frame of a chart: sizes the plot to its box and sets what every chart shares (caption-size ticks in the tertiary ink, no focus outlines on the SVG layers). Give it a height (`h-64`) or let it keep 16:9. |
| `@/ui/checkbox` | `Checkbox` | A tick box: an 18px paper box with a 4px cut that fills with ink when ticked. `checked` may be `"indeterminate"` for a select-all over a partial selection. |
| `@/ui/date-picker` | `DatePicker` | Pick one day: a field that shows the chosen date and opens a month to choose from. It stands in for the browser's date input everywhere, and takes its label and error from the `Field` around it. |
| `@/ui/dialog` | `Dialog` `DialogTrigger` `DialogClose` `DialogContent` | A centred modal: a blurred, tinted page behind a 16px panel in a 5px translucent frame. For a question the reader must answer or a short form; a record or anything long goes in a `Sheet`. |
| `@/ui/dropdown-menu` | `DropdownMenu` `DropdownMenuTrigger` `DropdownMenuContent` `DropdownMenuItem` `DropdownMenuRadioGroup` `DropdownMenuRadioItem` `DropdownMenuCheckboxItem` `DropdownMenuLabel` `DropdownMenuSeparator` | The platform's menu. A 12px panel with 4px of padding whose edge and lift are one shadow, so it takes no border. |
| `@/ui/field` | `Field` | A labelled control: the label, an optional hint and the error that replaces it. The control inside (`Input`, `Textarea`, `SelectTrigger`, `Checkbox`, `Switch`) takes its id, description and invalid state from here, so nothing is wired by hand. |
| `@/ui/icons` | `Archive` `ArrowDown` `ArrowLeft` `ArrowRight` `ArrowUp` `ArrowUpRight` `AtSign` `AudioLines` `Award` `Bell` `Bolt` `BookOpen` `Bookmark` `Box` `Briefcase` `Bug` `Building` `Calendar` `CalendarDays` `Camera` `Cart` `ChartBar` `Check` `ChevronDown` `ChevronLeft` `ChevronRight` `ChevronUp` `ChevronsUpDown` `ClipboardCheck` `Clock` `Cloud` `Computer` `Copy` `CreditCard` `Download` `Expand` `ExternalLink` `Eye` `EyeOff` `Factory` `File` `FileText` `Filters` `Fingerprint` `Flag` `Flame` `Folder` `FolderOpen` `Funnel` `Gauge` `Gift` `Globe` `GraduationCap` `GripVertical` `Handshake` `Headset` `Heart` `History` `Home` `Image` `Inbox` `Info` `Keyboard` `Languages` `Laptop` `Layers` `LayoutGrid` `Leaf` `LifeRing` `Lightbulb` `Link` `List` `ListChecks` `Loader` `Locate` `Lock` `LockOpen` `LogOut` `Mail` `Map` `MapPin` `Megaphone` `MessageSquare` `Mic` `MicOff` `Minus` `Moon` `MoreHorizontal` `NewChat` `Nodes` `OrderedList` `PanelLeft` `Paperclip` `Pause` `Pencil` `Phone` `Pin` `Play` `Plug` `Plus` `Printer` `Receipt` `Refresh` `Rocket` `Route` `Scale` `Search` `Send` `Settings` `ShieldCheck` `Shop` `Signal` `Sitemap` `Sliders` `Sparkle` `Square` `Star` `Stopwatch` `Sun` `Tag` `Tags` `Target` `Tasks` `ThumbsUp` `Ticket` `TimbalMark` `Trash` `TriangleAlert` `Upload` `User` `UserSearch` `Users` `Video` `Volume` `Wallet` `Wand` `X` | Every icon in the app: one outline set at a 1.5 stroke. Import the glyph by name and size it with a class (`size-3.5` beside a label, `size-4` on its own). |
| `@/ui/input` | `Input` | A single-line text field. `className` sizes the field's box (its width); the text inside always reads at the body size. |
| `@/ui/kbd` | `Kbd` | A key cap, for a shortcut hint beside the action it triggers: 20px, caption type. |
| `@/ui/popover` | `Popover` `PopoverTrigger` `PopoverContent` | A small panel anchored to its trigger: a 16px card with a hairline and the overlay elevation. For a few controls or a short explanation that belongs to one thing on the page: a filter's options, how a number is computed. |
| `@/ui/search-input` | `SearchInput` | A search field: `Input` with the search glyph and a clear control once something is typed. Clearing returns focus to the field. |
| `@/ui/segmented-control` | `SegmentedControl` | One-of-N choice (a time range, a metric, a view mode): the platform's segmented control. A soft grey track at the control cut, and a thumb that is a paper button face sitting 1px inside it and sliding between segments on the tabs recipe. |
| `@/ui/select` | `Select` `SelectGroup` `SelectValue` `SelectTrigger` `SelectContent` `SelectLabel` `SelectItem` `SelectSeparator` | Pick one value from a short list: a field face with the up/down chevron, and the choices in the shared menu panel, a tick on the current one. The panel is as wide as the field. |
| `@/ui/separator` | `Separator` | A hairline between two groups. Decorative by default, so it is not announced. |
| `@/ui/sheet` | `Sheet` `SheetTrigger` `SheetClose` `SheetContent` | A panel docked to an edge: the dialog's chrome, with the frame's corners only where it leaves the edge. It travels its own extent on the sheet recipe. |
| `@/ui/skeleton` | `Skeleton` | A loading placeholder: a quiet block that pulses on the skeleton recipe (transitions.css). Size it to the content it stands in for. |
| `@/ui/state` | `EmptyState` `ErrorState` | What a region says when there is nothing to show: a title, one line of help, and at most one way out. Centred in the space the content would take. |
| `@/ui/surface` | `Surface` | The frame a region of the page sits in: the table's frame (12px, one firm edge, the card fill), with an optional header row. One frame per region: never put a `Surface` inside a `Surface`, and never wrap a table in one, since a table draws this frame itself. |
| `@/ui/switch` | `Switch` | An on/off switch: a 28x16 recessed track that turns ink when on, and a 12px thumb that glides on the toggle recipe. One size. |
| `@/ui/table` | `Table` `TableHeader` `TableBody` `TableRow` `TableHead` `TableCell` | The platform's table: one 12px frame with a firm edge, a sunken 40px head band of sentence-case labels in the secondary ink, and 48px rows parted by hairlines. Cells are inset 16px and the row's hover and selected fills paint to the frame's edge. |
| `@/ui/tabs` | `Tabs` `TabsList` `TabsTrigger` `TabsContent` | Underline tabs: the quiet strip for a sheet or a record, where choosing a tab replaces the view below it. Every tab is the same size and weight, selected or not; only the colour and the 2px rule move, and the rule slides on the tabs recipe. |
| `@/ui/textarea` | `Textarea` | A multi-line field: the same paper as `Input`, but it grows. Three rows by default and resizable downwards. |
| `@/ui/toast` | `Toaster` | Where toasts appear. Mount it once, in the app root; show one with `toast()` from `@/ui/toast-store`. |
| `@/ui/tooltip` | `TooltipProvider` `Tooltip` `TooltipTrigger` `TooltipContent` | The platform's tooltip: a short label on a surface that inverts the page (ink in light, paper in dark), 24px tall with an 8px cut and no arrow. It waits 350ms on hover, shows at once on keyboard focus, and opens and closes on the tooltip recipe (transitions.c… |

## Blocks (layer 2, the main resource)

### ActionList

`@/blocks/action-list/action-list`

Clear what needs attention: groups of rows, each a thing and its one verb. The count sits in the group's header; an empty group disappears. The page removes a row once its action is done.

**Not for:** Browsing or comparing records: that is `DataTable`. History that needs no action: that is `ActivityFeed`.

Also takes: `BlockStateProps`

| prop | type | default | what it is |
|---|---|---|---|
| groups | `ActionListGroup[]` |  | A group with no items is not drawn. |
| initialCount? | `number` | `5` | Rows a group shows before "Show N more". |

```tsx
<ActionList
  groups={[{
    id: "expenses",
    title: "Expenses to approve",
    items: expenses.map((expense) => ({
      id: expense.id,
      title: expense.title,
      meta: `${expense.owner} · ${formatRelative(expense.submittedAt)}`,
      trailing: formatUsd(expense.amount),
      action: { label: "Approve", onAction: () => approve(expense.id) },
    })),
  }]}
  empty={{ title: "Nothing needs you right now" }}
/>
```

### ActivityFeed

`@/blocks/activity-feed/activity-feed`

What happened to something, newest first: a thin rail of events grouped by day, each with who, what and when. The audit trail of a record, the log of a run, the history of an account.

**Not for:** A conversation with an agent: that is `ChatThread`. Things waiting for an action: that is `ActionList`.

Also takes: `BlockStateProps`

| prop | type | default | what it is |
|---|---|---|---|
| items | `ActivityItem[]` |  | Newest first. |
| hasMore? | `boolean` |  | There is more history than what is shown. |
| onLoadMore? | `() => void` |  | Called by "Show earlier". |
| now? | `Date` | `new Date()` | "Now", for the day headers and the relative times. Defaults to the current time. |

```tsx
<ActivityFeed
  items={events.data ?? []}
  loading={events.isLoading}
  error={events.blockError}
  empty={{ title: "No activity yet" }}
/>
```

### AssistantPanel

`@/blocks/assistant-panel/assistant-panel`

Ask the agent about what is on screen without leaving it: a button that opens a conversation in a side sheet (the whole screen on a phone). The conversation is kept while the page stays mounted, so closing the sheet to look at the page does not lose it. Focus lands in the composer and returns to the button.

**Not for:** A product whose main job is the conversation: that is the chat template at `/chat`. More than one per screen.

| prop | type | default | what it is |
|---|---|---|---|
| workforceId | `string` |  | The agent the panel talks to. |
| title? | `string` | `"Assistant"` | The sheet's title: who is answering, or about what. |
| label? | `string` | `"Ask"` | The trigger's label. |
| trigger? | `ReactNode` |  | Your own trigger (one element), in place of the default button. |
| welcome? | `{ title?: string; description?: string }` |  | The empty thread's line: what to ask about. |
| suggestions? | `ThreadSuggestion[]` |  | Starter prompts. Put what the agent should know about the screen in each one's `prompt`. |
| open? | `boolean` |  | Pass both to control the panel from the page. |
| onOpenChange? | `(open: boolean) => void` |  |  |

```tsx
<AssistantPanel
  workforceId={workforceId}
  title="Ask about this order"
  suggestions={[{ title: "Why is it late?", prompt: `Why is order ${order.number} late? ${JSON.stringify(order)}` }]}
/>
```

### BoardCard

`@/blocks/board/board-card`

What a `Board` card shows by default: a title, a quiet line, and a bottom row with a label on the left and a person on the right. The board draws the card's frame; this is only its content.

| prop | type | default | what it is |
|---|---|---|---|
| title | `string` |  | What the card is. Two lines at most. |
| meta? | `ReactNode` |  | A quiet line under the title: a reference, a customer, a due date. |
| footer? | `ReactNode` |  | Bottom left: a `Badge`, a priority. |
| trailing? | `ReactNode` |  | Bottom right: who has it, as an `Avatar`. |

```tsx
<BoardCard title={deal.name} meta={deal.company} footer={<Badge>{deal.stage}</Badge>} trailing={<Avatar name={deal.owner} size="xs" />} />
```

### Board

`@/blocks/board/board`

Move work through stages: columns of cards, dragged between and within columns with the pointer or the keyboard (Space lifts and drops, arrows move, Escape puts it back). Controlled: the block reports the move and the page changes `cards`. It fills its container; columns scroll on their own and the board scrolls sideways, one column at a time on a phone.

**Not for:** Records with no stages: that is `DataTable`. Things on a date: that is `Schedule`. More than six or seven columns: the process needs fewer.

Also takes: `BlockStateProps`

| prop | type | default | what it is |
|---|---|---|---|
| label | `string` |  | Accessible name of the board: what moves through it ("Deals"). |
| columns | `BoardColumn[]` |  |  |
| cards | `Card[]` |  | Every card, in the order they sit in their columns. |
| getCardId | `(card: Card) => string` |  |  |
| getColumnId | `(card: Card) => string` |  |  |
| getCardLabel | `(card: Card) => string` |  | The card's name, for the drag announcements a screen reader hears. |
| renderCard | `(card: Card) => ReactNode` |  | What a card shows: usually a `BoardCard`. |
| onMove? | `(move: BoardMove) => void` |  | A card was dropped somewhere new. The page updates `cards` (and saves): `moveCard` from `@/blocks/board/move-card` applies the move to an array in state. Leave out for a read-only board. |
| onCardOpen? | `(card: Card) => void` |  | Makes a card open its record: a click, or Enter. |
| onAdd? | `(columnId: string) => void` |  | Adds a quiet "+" to each column's header. |
| columnAside? | `(column: BoardColumn, cards: Card[]) => ReactNode` |  | After the column's count: a sum, an average. |

```tsx
<Board
  label="Deals"
  columns={STAGES}
  cards={deals}
  getCardId={(deal) => deal.id}
  getColumnId={(deal) => deal.stage}
  getCardLabel={(deal) => deal.name}
  renderCard={(deal) => <BoardCard title={deal.name} meta={deal.company} />}
  onMove={(move) => setDeals((all) => moveCard(all, move, (deal) => deal.id, (deal) => deal.stage, (deal, stage) => ({ ...deal, stage })))}
  onCardOpen={(deal) => setOpenId(deal.id)}
/>
```

### BarChart

`@/blocks/charts/bar-chart`

Compare categories: flat bars from zero, rounded at the value end only, the accent for the first series and greys or accent shades for the rest.

**Not for:** A change over time: that is `TrendChart`. One ranked breakdown that people read row by row: that is `BarList`.

Also takes: `BlockStateProps`

| prop | type | default | what it is |
|---|---|---|---|
| label | `string` |  | What the chart shows, read out in place of the drawing: "Tickets by team, this month". |
| title? | `string` |  | A heading drawn above the chart: "Runs per day". Leave it out when the region already has one. |
| data | `ChartPoint[]` |  | One point per category; `label` names it. |
| series | `ChartSeries[]` |  |  |
| orientation? | `"vertical" \| "horizontal"` | `"vertical"` | `horizontal` lays the bars along the row, for long category names or many categories. |
| stacked? | `boolean` | `false` | Stack the series into one bar per category instead of side by side. Parts of a whole only. |
| formatValue? | `(value: number, seriesKey: string) => string` | `formatCompact` | Formats a value in the tooltip. |
| formatTick? | `(value: number) => string` |  | Formats a tick on the value axis. Defaults to `formatValue`. |
| height? | `ChartHeight` | `"md"` | Plot height: 192, 256 or 320px. |
| legend? | `boolean` | `series.length > 1` | Show the legend. Defaults to on when there is more than one series. |

```tsx
<BarChart
  label="Tickets by team, this month"
  data={teams.map((team) => ({ label: team.name, opened: team.opened, closed: team.closed }))}
  series={[{ key: "opened", label: "Opened" }, { key: "closed", label: "Closed" }]}
/>
```

### BarList

`@/blocks/charts/bar-list`

What a total is made of: a ranked list where each row is a name, its value, and a bar of its share. Plain rows, no chart library; a row can be pressed to filter the rest of the screen.

**Not for:** A change over time: that is `TrendChart`. Two or more measures per category: that is `BarChart`, or a `DataTable`.

Also takes: `BlockStateProps`

| prop | type | default | what it is |
|---|---|---|---|
| label | `string` |  | What is being broken down: "Runs by agent". |
| title? | `string` |  | A heading drawn above the list: "Runs by agent". Leave it out when the region already has one. |
| items | `BarListItem[]` |  | In any order; the list ranks them, largest first. |
| formatValue? | `(value: number) => string` | `formatCompact` |  |
| share? | `boolean` | `false` | Show each row's share of the total after its value. |
| onSelect? | `(id: string) => void` |  | Makes a row a button: the page filters by it. |
| selectedId? | `string \| null` |  | The row the page is filtered by. |
| limit? | `number` | `6` | Rows shown before "Show N more". |

```tsx
<BarList
  label="Revenue by channel"
  items={channels.map((channel) => ({ id: channel.id, label: channel.name, value: channel.revenue }))}
  formatValue={formatUsd}
  share
  selectedId={channelId}
  onSelect={setChannelId}
/>
```

### Figure

`@/blocks/charts/figure`

One number, its name, and how it moved: type on the page, no card, no icon tile, no coloured background. A few of these in a row are the vitals of a `monitor` screen; one can head a chart.

**Not for:** A row of these above a list or a board to "summarise" it: open on the list. More than four in a row: the rest belong in a table.

| prop | type | default | what it is |
|---|---|---|---|
| label | `string` |  | What the number is: "Orders", "Median reply time". |
| value | `ReactNode` |  | The number, already formatted. |
| delta? | `FigureDelta` |  | How it moved against the comparison. |
| context? | `string` |  | What it is compared with, after the delta: "vs previous 28 days". |
| hint? | `string` |  | How the number is computed. Waits behind an info icon. |
| trend? | `number[]` |  | The series behind the number, drawn as a `Sparkline`. |
| loading? | `boolean` |  |  |
| className? | `string` |  |  |

```tsx
<Figure
  label="Median reply time"
  value={formatSeconds(report.replyTime)}
  delta={{ text: "18%", direction: "down", good: "down" }}
  context="vs previous 28 days"
  trend={report.days.map((day) => day.replyTime)}
/>
```

### Sparkline

`@/blocks/charts/sparkline`

The shape of a series in the space of a word: one line, no axes, no tooltip. It sits beside a `Figure`'s number or in a table cell and takes its colour from the text around it (`text-brand`, `text-ink-tertiary`).

**Not for:** Anything the reader should take values from: that is `TrendChart`.

| prop | type | default | what it is |
|---|---|---|---|
| values | `number[]` |  | The values in time order. Fewer than two draws nothing. |
| label? | `string` |  | What it shows, for a screen reader. Leave it out when the number beside it already says so. |
| className? | `string` |  |  |

```tsx
<Sparkline values={week.map((day) => day.orders)} className="h-7 w-24 text-brand" />
```

### TrendChart

`@/blocks/charts/trend-chart`

How a number moves over time: straight lines on a hairline grid, the accent for what the chart is about and a grey dashed line for what it is compared with. The tooltip follows the pointer and the arrow keys.

**Not for:** Comparing categories: that is `BarChart`. What a total is made of: that is `BarList`. A single number: that is `Figure`.

Also takes: `BlockStateProps`

| prop | type | default | what it is |
|---|---|---|---|
| label | `string` |  | What the chart shows, read out in place of the drawing: "Runs per day, last 28 days". |
| title? | `string` |  | A heading drawn above the chart: "Runs per day". Leave it out when the region already has one. |
| data | `ChartPoint[]` |  | In time order, oldest first. |
| series | `ChartSeries[]` |  | One series is the usual; add a `comparison` one for the period before. |
| variant? | `"line" \| "area"` | `"line"` | `area` fills under the line: use it for a volume, never for a rate. |
| formatValue? | `(value: number, seriesKey: string) => string` | `formatCompact` | Formats a value in the tooltip. |
| formatTick? | `(value: number) => string` |  | Formats a tick on the value axis. Defaults to `formatValue`. |
| baseline? | `"zero" \| "fit"` | `"zero"` | `zero` reads amounts from zero. `fit` fits the scale to the data, for a rate that hovers near its ceiling. |
| ceiling? | `number` |  | The hard maximum of the scale (1 for a rate shown as a share, 100 for a percentage). |
| annotations? | `TrendAnnotation[]` | `[]` | Moments or stretches to mark on the time axis. |
| height? | `ChartHeight` | `"md"` | Plot height: 192, 256 or 320px. |
| legend? | `boolean` | `series.length > 1` | Show the legend. Defaults to on when there is more than one series. |

```tsx
<TrendChart
  label="Orders per day, last 28 days"
  data={days.map((day) => ({ label: formatShortDate(day.date), orders: day.orders, previous: day.previousOrders }))}
  series={[{ key: "orders", label: "Last 28 days" }, { key: "previous", label: "Previous 28 days", comparison: true }]}
  loading={report.isLoading}
  error={report.blockError}
/>
```

### ChatThread

`@/blocks/chat-thread/chat-thread`

A conversation with an agent on the Timbal runtime, in whatever region it is given: streaming, tool rows, uploads and artifacts are the runtime's; the welcome, the composer and charts wear this app's look. The composer stays pinned to the bottom. Opening a past conversation shows a skeleton while it loads and says so, with a retry, if it cannot. The runtime has no side channel for page context: what the agent should know about the screen goes in a suggestion's `prompt`.

**Not for:** Hand-rolling a message list, a composer or streaming. A history of events nobody replies to: that is `ActivityFeed`.

| prop | type | default | what it is |
|---|---|---|---|
| workforceId | `string` |  | The agent the thread talks to. |
| conversationId? | `string` |  | A past conversation to open. Leave it out for a new thread. |
| onConversationStart? | `(conversationId: string) => void` |  | A new thread got its id with the first reply: put it in the URL. |
| onTitleChange? | `(title: string \| null) => void` |  | The thread's title (its first message), for the page header. Null while empty. |
| welcome? | `{ title?: string; description?: string }` |  | The empty thread's one line, and an optional second. |
| suggestions? | `ThreadSuggestion[]` |  | Starter prompts under the welcome. `prompt` is what gets sent when it is longer than the label. |
| composerPlaceholder? | `string` |  |  |
| composerActions? | `ReactNode` |  | Beside the composer's attach button: a control that starts something other than a message. |
| composerBanner? | `ReactNode` |  | Above the composer: what that control is doing, e.g. a live voice call. |
| attachments? | `boolean` |  | False hides the composer's attach button, where the thread takes no uploads. |
| variant? | `"page" \| "panel"` |  | `panel` is the narrow form for a side sheet: full width, tighter padding. |
| className? | `string` |  |  |

```tsx
<ChatThread
  workforceId={workforceId}
  conversationId={conversationId}
  onConversationStart={(id) => navigate(`/chat/${id}`, { replace: true })}
  welcome={{ title: "Ask about your orders" }}
  suggestions={[{ title: "Late orders this week" }]}
/>
```

### DataTable

`@/blocks/data-table/data-table`

Scan many records, sort them, tick some, open one. One frame holds the toolbar, the head, the rows and the pager; it scrolls sideways inside itself on a narrow screen. Sorting, paging and selection are the table's own over `rows`: the page filters and passes what is left.

**Not for:** A handful of things to act on one by one: that is `ActionList`. Label and value pairs of a single record: that is `DetailList`.

Also takes: `BlockStateProps`

| prop | type | default | what it is |
|---|---|---|---|
| label | `string` |  | Accessible name of the table: what the rows are ("Invoices"). |
| columns | `DataTableColumn<Row>[]` |  |  |
| rows | `Row[]` |  |  |
| getRowId | `(row: Row) => string` |  |  |
| onRowOpen? | `(row: Row) => void` |  | Makes a row open its record: a click on the row, or Enter on its first cell. |
| activeId? | `string \| null` |  | The row whose record is open beside the table. It stays tinted. |
| selectedIds? | `string[]` |  | Ids of the ticked rows. Pass it with `onSelectionChange` to get the checkbox column. |
| onSelectionChange? | `(ids: string[]) => void` |  |  |
| bulkActions? | `ReactNode` |  | Actions on the ticked rows. They replace the toolbar while anything is ticked. |
| rowActions? | `(row: Row) => ReactNode` |  | `DropdownMenuItem`s for one row's "more" menu, at the end of the row. |
| toolbar? | `ReactNode` |  | A row inside the frame above the head, usually a `FilterBar`. |
| defaultSort? | `DataTableSort` |  | The sort the table opens with. Sorting is then the table's own. |
| pageSize? | `number` |  | Rows per page. Leave it out to show every row. |
| density? | `"comfortable" \| "compact"` | `"comfortable"` | `compact` is 40px rows for scanning hundreds; `comfortable` (48px) is the default. |

```tsx
<DataTable
  label="Invoices"
  rows={invoices.data ?? []}
  getRowId={(invoice) => invoice.id}
  loading={invoices.isLoading}
  error={invoices.blockError}
  empty={{ title: "No invoices yet" }}
  columns={[
    { id: "number", header: "Number", cell: (invoice) => invoice.number, sortValue: (invoice) => invoice.number },
    { id: "amount", header: "Amount", numeric: true, cell: (invoice) => formatUsd(invoice.amount), sortValue: (invoice) => invoice.amount },
  ]}
  onRowOpen={(invoice) => setOpenId(invoice.id)}
  pageSize={25}
/>
```

### FilterBar

`@/blocks/filter-bar/filter-bar`

Narrow a list: a search field, a few filters, and one way back to everything. Fully controlled, so the page owns the state and can keep it in the URL. It usually sits in `DataTable`'s `toolbar`. `/` focuses the search.

**Not for:** Switching between views of the same data (a range, a mode): that is `SegmentedControl`. More than four or five filters: the list needs fewer.

| prop | type | default | what it is |
|---|---|---|---|
| search? | `{ value: string; onChange: (value: string) => void; placeholder?: string }` |  | The search field. Leave it out when the list has nothing to search by. |
| filters? | `FilterBarFilter[]` | `[]` |  |
| onClear? | `() => void` |  | Shows "Clear" while anything is narrowed, and is called when it is pressed. |
| summary? | `ReactNode` |  | One quiet line after the filters: "128 results". |
| actions? | `ReactNode` |  | Buttons at the end of the bar: Export, New. |
| className? | `string` |  |  |

```tsx
<FilterBar
  search={{ value: query, onChange: setQuery, placeholder: "Search invoices" }}
  filters={[{ id: "status", label: "Status", options: STATUSES, multiple: true, value: status, onChange: setStatus }]}
  onClear={() => { setQuery(""); setStatus([]); }}
  summary={`${rows.length} invoices`}
/>
```

### FormSection

`@/blocks/form-section/form-section`

A group of related settings in one frame: a title, the fields, and its own save when it has one. A settings screen is a column of these. The browser's validation runs on submit (`required`, `type="email"`); show a rejected value through `Field`'s `error`.

**Not for:** A form that creates one thing in one go: put its fields in a `Dialog` or a `Sheet`. Read-only values: that is `DetailList`.

Also takes: `Pick<BlockStateProps, "loading" | "error">`

| prop | type | default | what it is |
|---|---|---|---|
| title | `string` |  | What the group of settings is about. Sentence case. |
| description? | `string` |  | One line under the title saying what changing them does. |
| children | `ReactNode` |  | The fields: `Field`s with their controls, stacked. |
| onSubmit? | `() => void` |  | Makes the section a form with its own save. Called on a valid submit. |
| footer? | `ReactNode` |  | The row under the fields: `FormActions`, or a single button. |
| className? | `string` |  |  |

```tsx
<FormSection
  title="Profile"
  description="How you appear to your team"
  onSubmit={save}
  footer={<FormActions dirty={dirty} saving={saving} onDiscard={reset} />}
>
  <Field label="Name"><Input value={name} onChange={(event) => setName(event.target.value)} required /></Field>
</FormSection>
```

### PlaceList

`@/blocks/place-map/place-list`

The places on a `PlaceMap` as a list: a dot of each one's state, its name and a quiet line. One is picked at a time, with a press or the arrow keys, and the picked row scrolls into view when the map picks it.

**Not for:** A list that needs sorting, columns or several ticked rows: that is `DataTable`.

Also takes: `BlockStateProps`

| prop | type | default | what it is |
|---|---|---|---|
| label | `string` |  | Accessible name of the list: what the places are ("Stops"). |
| places | `Place[]` |  |  |
| selectedId? | `string \| null` |  | The place picked, here or on the `PlaceMap` beside it. |
| onSelect? | `(id: string) => void` |  |  |
| renderMeta? | `(place: Place) => ReactNode` |  | The end of a row: a time, a distance, a `Badge`. |
| className? | `string` |  |  |

```tsx
<PlaceList label="Stops" places={places} selectedId={stopId} onSelect={setStopId} renderMeta={(place) => windows[place.id]} />
```

### PlaceMap

`@/blocks/place-map/place-map`

Place things on a map and pick one: a marker per place, coloured by its state, with a card over the picked one. Pair it with `PlaceList` through the same `selectedId`. The map library loads only when the block is on screen, the style follows the theme, and it fills its container.

**Not for:** Places nobody needs to see in space (a table of branches with a city column): that is `DataTable`. Decoration: a map earns its room only when distance or position changes a decision.

Also takes: `BlockStateProps`

| prop | type | default | what it is |
|---|---|---|---|
| label | `string` |  | Accessible name of the map: what is on it ("Today's stops"). |
| places | `Place[]` |  |  |
| selectedId? | `string \| null` |  | The place picked, here or in the `PlaceList` beside it. |
| onSelect? | `(id: string \| null) => void` |  | A marker was pressed (its id), or the map around them (null). |
| route? | `[number, number][]` |  | A line through these points, in order, as `[lat, lng]`: a route, a boundary. |
| renderPopup? | `(place: Place) => ReactNode` |  | What the card over the picked marker shows. Defaults to its label and detail. |
| styleUrl? | `string` |  | A MapLibre style URL for this map only. Leave it out to use the app's map configuration. |
| className? | `string` |  |  |

```tsx
<PlaceMap
  label="Today's stops"
  places={stops.map((stop) => ({ id: stop.id, lat: stop.lat, lng: stop.lng, label: stop.customer, detail: stop.address }))}
  selectedId={stopId}
  onSelect={setStopId}
  route={stops.map((stop) => [stop.lat, stop.lng])}
/>
```

### DetailList

`@/blocks/record-sheet/detail-list`

The fields of one record as label and value pairs: quiet labels on the left, values in ink, a dash where there is none. For the body of a `RecordSheet` or the aside of a `record` page.

**Not for:** Many records side by side: that is `DataTable`. Editable fields: that is `FormSection`.

| prop | type | default | what it is |
|---|---|---|---|
| items | `DetailListItem[]` |  |  |
| columns? | `1 \| 2` | `1` | Two columns of pairs from `sm` up, for a wide sheet or a page aside with many fields. |
| className? | `string` |  |  |

```tsx
<DetailList
  items={[
    { label: "Customer", value: invoice.customer },
    { label: "Reference", value: invoice.reference, copyText: invoice.reference },
    { label: "Due", value: formatDate(invoice.due) },
  ]}
/>
```

### RecordSheet

`@/blocks/record-sheet/record-sheet`

One record, opened beside the list it came from: read it, act on it, step to the next, close it. The header stays while the body loads or fails. On a phone it is the whole screen.

**Not for:** A record that is the screen itself (its own route, an editor): that is the `record` archetype. A question with two answers: that is `Dialog`.

Also takes: `BlockStateProps`

| prop | type | default | what it is |
|---|---|---|---|
| open | `boolean` |  |  |
| onOpenChange | `(open: boolean) => void` |  |  |
| title | `string` |  | What the record is called: a name, a number. |
| subtitle? | `string` |  | One line under the title: what kind of thing it is, who owns it. |
| status? | `ReactNode` |  | The record's state, as a `Badge`, beside the title. |
| tabs? | `RecordSheetTab[]` |  | Views of the record. Leave it out and pass `children` for a single view. |
| children? | `ReactNode` |  |  |
| footer? | `ReactNode` |  | Pinned under the body: the record's actions, the main one last. |
| onPrevious? | `() => void` |  | Steps to the record above in the list without closing. Leave out at the first one. |
| onNext? | `() => void` |  | Steps to the record below in the list without closing. Leave out at the last one. |
| size? | `"md" \| "lg" \| "xl"` | `"md"` | 448, 512 or 768px wide from `md` up. |

```tsx
<RecordSheet
  open={invoice !== undefined}
  onOpenChange={(open) => !open && setOpenId(null)}
  title={invoice?.number ?? ""}
  subtitle={invoice?.customer}
  status={<Badge tone="warning" dot>Overdue</Badge>}
  footer={<Button variant="primary">Send reminder</Button>}
>
  <DetailList items={fields} />
</RecordSheet>
```

### Schedule

`@/blocks/schedule/schedule`

See what happens when: timed events on a day, a week or a month, with previous, next and Today in its own header. Overlapping events share the column, all-day events sit above the hours, and on a phone the week becomes a strip of days over that day's list. It fills its container and scrolls inside. PageUp and PageDown change the period, T goes to today.

**Not for:** Work moving through stages: that is `Board`. A list of dated records nobody reads against the clock: that is `DataTable` sorted by date.

Also takes: `BlockStateProps`

| prop | type | default | what it is |
|---|---|---|---|
| label | `string` |  | Accessible name of the schedule: what is on it ("Appointments"). |
| events | `Event[]` |  |  |
| view? | `ScheduleView` |  | The view shown. Pass it with `onViewChange` to control it; otherwise it starts on `defaultView`. |
| defaultView? | `ScheduleView` | `"week"` |  |
| onViewChange? | `(view: ScheduleView) => void` |  |  |
| date? | `Date` |  | The day in focus. Pass it with `onDateChange` to control it; otherwise it starts on `defaultDate` (today). |
| defaultDate? | `Date` |  |  |
| onDateChange? | `(date: Date) => void` |  | Also the moment to fetch the events of the period now on screen. |
| onEventOpen? | `(event: Event) => void` |  | Makes an event open its record. |
| onSlotSelect? | `(slot: { start: Date; end: Date }) => void` |  | A click on a free slot proposes an hour there; the page creates the event. |
| dayStart? | `number` | `7` | The hours always drawn; the grid grows to hold an event outside them. |
| dayEnd? | `number` | `20` |  |
| weekStart? | `WeekStart` | `1` | 1 starts the week on Monday, 0 on Sunday. |
| now? | `Date` | `new Date()` | "Now", for today's marker and the time line. Defaults to the current time. |

```tsx
<Schedule
  label="Appointments"
  events={appointments.map((item) => ({ id: item.id, title: item.patient, start: item.start, end: item.end }))}
  loading={appointments.isLoading}
  error={appointments.blockError}
  onEventOpen={(event) => setOpenId(event.id)}
  onSlotSelect={({ start }) => setDraft({ start })}
/>
```

### VoiceCall

`@/blocks/voice-call/voice-call`

Talk to an agent by voice from the browser: a button that becomes the call bar. The session is the Timbal SDK's (`LiveKitVoiceSession`): it publishes the microphone, plays the agent and reports when both sides are ready; the agent keeps its own voice settings. The call ends with its End button or when the block leaves the screen. In a chat, split it: `useVoiceCall`, `VoiceCallButton` in the thread's `composerActions` and `VoiceCallBar` in its `composerBanner`.

**Not for:** Building a call on `livekit-client` or SDP offers by hand, or showing "connected" before the SDK says `ready`.

| prop | type | default | what it is |
|---|---|---|---|
| agentId | `string` |  | The agent to call: a workforce id. |
| connect? | `UseVoiceCallOptions["connect"]` |  | Replaces how the call's connection is fetched. Leave it out: the default is the backend's `/api/workforce/:id/voice/session`. |
| agentName? | `string` |  | Who answers, shown in the call bar. |
| label? | `string` | `"Start voice call"` | The idle button's label. |
| className? | `string` |  |  |

```tsx
<VoiceCall agentId={workforceId} agentName="Support" />
```

## Archetypes (layer 3, screen skeletons)

### BoardScreen

`@/archetypes/board`

Move work through stages. The board fills the sheet under a single toolbar row; columns scroll on their own and the page never does.

| prop | type | default | what it is |
|---|---|---|---|
| toolbar? | `ReactNode` |  | Above the board: filters, who, the button that adds a card. |
| children | `ReactNode` |  | The board. It gets all the height that is left and scrolls inside itself. |

```tsx
<BoardScreen toolbar={<FilterBar … />}>
  <Board … />
</BoardScreen>
```

### ConversationScreen

`@/archetypes/conversation`

Talk to an agent. The thread takes the whole sheet, edge to edge, with the composer pinned; an optional column beside it shows the thing being discussed (a record, a document, sources).

| prop | type | default | what it is |
|---|---|---|---|
| children | `ReactNode` |  | The thread. It fills the sheet and keeps its composer at the bottom. |
| aside? | `ReactNode` |  | A column beside the thread from `lg` up: what the conversation is about. Hidden below. |

```tsx
<ConversationScreen>
  <ChatThread workforceId={workforceId} />
</ConversationScreen>
```

### ListDetailScreen

`@/archetypes/list-detail`

Browse records and open one. Without `detail` it is a scrolling column (toolbar, then the list) and the record opens in a sheet over it. With `detail` it is a split: the list keeps its place on the left and the open record fills the right, each scrolling on its own.

| prop | type | default | what it is |
|---|---|---|---|
| toolbar? | `ReactNode` |  | Above the list: search, filters, the button that adds a record. |
| list | `ReactNode` |  | The records: a table or a list. |
| detail? | `ReactNode` |  | A pane for the open record, beside the list from `lg` up and in place of it below. Leave it out when the record opens in a sheet: render the sheet anywhere on the page instead. |
| detailOpen? | `boolean` | `false` | Whether a record is open. Below `lg` the pane then takes the place of the list. |

```tsx
<ListDetailScreen
  list={<DataTable … onRowOpen={(row) => setOpenId(row.id)} toolbar={<FilterBar … />} />}
/>
```

### MapListScreen

`@/archetypes/map-list`

Find something by where it is. The list and the map sit side by side and share one selection; on a phone the map takes the top of the screen and the list scrolls under it.

| prop | type | default | what it is |
|---|---|---|---|
| toolbar? | `ReactNode` |  | Above both: filters, a date, the view's actions. |
| list | `ReactNode` |  | The places as a list. A fixed column beside the map; under it on a phone. |
| map | `ReactNode` |  | The map. It takes the room that is left. |

```tsx
<MapListScreen
  list={<PlaceList … selectedId={id} onSelect={setId} />}
  map={<PlaceMap … selectedId={id} onSelect={setId} />}
/>
```

### MonitorScreen

`@/archetypes/monitor`

Watch a system and react: the vitals, the one chart that matters, what it is made of, then the rows. For a product whose first job is watching (uptime, spend, a live operation), and for a `/reports` route in any other product.

**Not for:** The entry screen of a product whose first job is doing something: that opens on the thing being done, not on numbers about it.

| prop | type | default | what it is |
|---|---|---|---|
| controls? | `ReactNode` |  | One row of controls for the whole screen: the period, the segment. |
| vitals? | `ReactNode` |  | Two to four `Figure`s: the numbers someone checks first. |
| primary | `ReactNode` |  | The one chart the screen is about. |
| breakdowns? | `ReactNode` |  | Two or three breakdowns under it, side by side from `md` up. |
| detail? | `ReactNode` |  | The rows behind the numbers: a table at the foot. |

```tsx
<MonitorScreen
  controls={<SegmentedControl … />}
  vitals={<><Figure … /><Figure … /><Figure … /></>}
  primary={<TrendChart … />}
  detail={<DataTable … />}
/>
```

### QueueScreen

`@/archetypes/queue`

Work through what needs attention. One readable column of groups, each row a thing and its verb, so the screen empties as the work gets done. The entry screen of a product with several modules where the day starts with "what is waiting for me".

**Not for:** Browsing: that is `ListDetailScreen`. Numbers about the queue: the count is already in each group's header.

| prop | type | default | what it is |
|---|---|---|---|
| toolbar? | `ReactNode` |  | Above the queue: whose queue, a filter. Often nothing. |
| children | `ReactNode` |  | What needs attention, most urgent first: an `ActionList`. |

```tsx
<QueueScreen>
  <ActionList groups={groups} empty={{ title: "Nothing needs you right now" }} />
</QueueScreen>
```

### RecordScreen

`@/archetypes/record`

Work on one thing: the record is the page (its own route), with its content in the main column and what describes it in a column beside. The record's name and its actions go in the shell header through `ScreenHeader`.

**Not for:** A record glanced at from a list: open it in a `RecordSheet` over the list instead.

| prop | type | default | what it is |
|---|---|---|---|
| summary? | `ReactNode` |  | Under the header: the record's state and its two or three key facts, on one line. |
| children | `ReactNode` |  | The record's content: its sections, its editor, its line items. |
| aside? | `ReactNode` |  | A narrower column on the right from `lg` up: its fields, its history. Under the content below. |

```tsx
<RecordScreen summary={<Badge tone="warning" dot>In review</Badge>} aside={<DetailList items={fields} />}>
  <Surface title="Line items">…</Surface>
</RecordScreen>
```

### ScheduleScreen

`@/archetypes/schedule`

See and change what happens when. The calendar fills the sheet; an optional column beside it holds what belongs to the day in focus.

| prop | type | default | what it is |
|---|---|---|---|
| toolbar? | `ReactNode` |  | Above the calendar: whose calendar, filters, the button that adds an event. |
| children | `ReactNode` |  | The calendar. It gets the height that is left and scrolls inside itself. |
| aside? | `ReactNode` |  | A column beside the calendar from `lg` up: what is next, the open event. Hidden below. |

```tsx
<ScheduleScreen>
  <Schedule … />
</ScheduleScreen>
```

## Templates (layer 4, only where sameness is right)

### ChatPage

`@/templates/chat/chat-page`

The chat template: a conversation with one of the backend's agents, the same in every app. `/chat` is a new thread, `/chat/:conversationId` a past one; the rail lists the recent ones (`recent-conversations.tsx`). The header names the open conversation and, when the backend has several agents, carries the menu that picks one. Voice is the same agent by voice: the button beside the composer starts a call on the Timbal SDK and the call's bar sits above the composer while it lasts. Set `VITE_VOICE=0` where the agent takes no calls. Starter prompts and the welcome line are the product's: pass `suggestions` and `welcome` to `ChatThread` below.

### SettingsPage

`@/templates/settings/settings-page`

The settings template: the same screen in every app. Each section is a route (`/settings/:section`), listed down the left on a wide screen and as a strip above the content on a narrow one. A section is a column of `FormSection`s: a form with one save, or switches that apply at once. The account and the theme work with no backend. Notifications, the workspace and its members read `/api/settings` (settings-api.ts has the contract); when a route is missing the section says so in place.

## Examples (illustrations of range, not things to copy)

Each example is one product's entry screen, built only from an archetype and blocks. They exist to show how different the same pieces can look. Do not start from one: start from the decision in `INDEX.md`. `bun run design:check` fails a page that is a near-copy of an example. They are mounted only in a showcase build (`bun run dev:fake`).

| example | archetype | blocks | what it shows |
|---|---|---|---|
| `src/examples/approvals/approvals-page.tsx` | queue | action-list | Approvals: everything waiting for a decision, most overdue first. Each row is the request and its verb; deciding takes it off the list, with an undo. |
| `src/examples/bookings/bookings-page.tsx` | schedule | record-sheet, schedule | Bookings: the week's appointments. Press a free slot to book it, press an appointment to open it; day, week and month are the same calendar. |
| `src/examples/dispatch/dispatch-page.tsx` | map-list | filter-bar, place-map | Dispatch: today's deliveries by where they are. The list and the map share one selection, a late stop is red in both, and the filters narrow both. |
| `src/examples/people/people-page.tsx` | list-detail | activity-feed, data-table, filter-bar, record-sheet | People: the company directory. Search and filter the table, open a person in the sheet beside it, move to the next one without closing. |
| `src/examples/pipeline/pipeline-page.tsx` | board | board, filter-bar, record-sheet | Pipeline: the open deals by stage. Drag a deal to the stage it reached; each column says what it is worth; a deal going cold says so on its card. |
| `src/examples/reports/reports-page.tsx` | monitor | charts, data-table | Reports: how the agents are doing over a period. The four figures, the line of the one picked against the period before, what the total is made of, then every agent. Pressing an agent filters the screen to it; the range, the agent and the metric live in the query string, so a view can be linked. The numbers are demo data (reports-data.ts): swap `buildReport` for a fetch to wire real ones. |
