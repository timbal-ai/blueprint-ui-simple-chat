# Screens

How a screen is put together once the archetype is picked (`INDEX.md`). Props are in `components.md`.

## 1. Anatomy

```
┌ rail ┐┌──────────────── sheet ────────────────┐
│ nav  ││ Title   one line of live values   [actions] │  ← the shell's header (ScreenHeader)
│      ││ [search] [filter] [filter]          [view]  │  ← the archetype's toolbar slot
│      ││                                             │
│      ││ the object of the job                       │  ← the archetype's main slot
│ acct ││                                             │
└──────┘└─────────────────────────────────────────────┘
```

- **Header.** The title is the nav row's label. `description` is one line of live values, 90 characters at most: "12 open · 3 overdue", not "Manage your invoices here". `actions` holds the page's own buttons: one `primary` at most, the rest `default` or in a menu.
- **Toolbar.** `FilterBar` (search, filter chips, a count) on the left; a `SegmentedControl` for a view or a range on the right. A screen with nothing to filter has no toolbar.
- **Main.** One object: the table, the board, the map and its list, the calendar, the queue, the document. It is not preceded by a strip of numbers.
- **Detail.** Opening a row opens a `RecordSheet` (`DetailList`, tabs, `ActivityFeed`), and the list stays behind it. A record with its own URL and long content is a `record` screen instead.

## 2. A page, start to finish

```tsx
/**
 * Invoices: what is unpaid, the oldest first.
 *
 * @job        chase unpaid invoices
 * @archetype  list-detail
 */
export default function InvoicesPage() {
  const invoices = useApiQuery<Invoice[]>("/api/invoices");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const rows = useMemo(() => search(invoices.data ?? [], query), [invoices.data, query]);
  const open = rows.find((invoice) => invoice.id === openId);

  return (
    <>
      <ScreenHeader description={`${rows.length} unpaid`} actions={<Button variant="primary">New invoice</Button>} />
      <ListDetailScreen
        list={
          <DataTable
            label="Invoices"
            rows={rows}
            columns={COLUMNS}
            getRowId={(invoice) => invoice.id}
            onRowOpen={(invoice) => setOpenId(invoice.id)}
            activeId={openId}
            toolbar={<FilterBar search={{ value: query, onChange: setQuery, placeholder: "Search invoices" }} />}
            loading={invoices.isLoading}
            error={invoices.blockError}
            empty={{ title: "No unpaid invoices" }}
          />
        }
      />
      <RecordSheet open={open !== undefined} onOpenChange={(next) => !next && setOpenId(null)} title={open?.number ?? ""}>
        <DetailList items={fieldsOf(open)} />
      </RecordSheet>
    </>
  );
}
```

The shape is always the same: the decision in the JSDoc, data from a hook, state for what is selected, an archetype whose slots take blocks, the record in a sheet, and `ScreenHeader` anywhere in the tree.

## 3. Surfaces

- The shell paints the page and the sheet. A region with a frame is a `Surface` or a block that draws its own (a table, a board column, a chart).
- **One frame per region.** Never a `Surface` inside a `Surface`, never a table wrapped in a card, never a bordered card inside a bordered card.
- Sections of a page are separated by space (`gap-6`) and, when they need a name, a small heading in `text-sm font-medium`. Not by nested boxes.
- A status is a `Badge` with a `tone`, or a dot. Colour never carries meaning on its own: the word is there too.

## 4. What waits for a click

- A list shows its rows; the record waits in the sheet.
- How a number is computed, a definition, a caveat: an info `Tooltip` or a `Popover`.
- Secondary actions on a row: its `DropdownMenu`. The row shows one verb.
- A group with nothing in it is not rendered. A filter with no matches shows the block's `empty` with a "Clear filters" action.
- Destructive actions confirm in a `Dialog`; reversible ones act at once and offer Undo in a `toast`.

## 5. States

Every block takes `loading`, `error`, `empty`. Pass all three wherever data comes from the network.

- **Loading** is the block's own skeleton, shaped like its content. Never a spinner, never a blank region.
- **Error** replaces the content, says what failed in plain words and offers "Try again" (`useApiQuery` wires `blockError.onRetry`).
- **Empty** has a title in the user's noun, one line of help at most, and one way out (create the first, clear the filters).
- **Saving** is the button's own pending state; the result is a `toast`. A failed save keeps what the person typed.

## 6. Numbers

- Numbers are not the first thing on a screen unless the job is watching (`monitor`).
- When they are there: `Figure` for a vital (value, a delta against the previous period, an optional sparkline), `TrendChart` for one metric over time, `BarChart` to compare a few categories, `BarList` for a ranked breakdown. Four figures at most, one trend chart, one breakdown.
- A chart has a title that says what it shows and a tooltip with the exact value. No pie charts, no 3D, no legend when there is one series.
- Counts that describe a list belong in the header's description or in a group's heading, not in tiles above the list.

## 7. The agent on a screen

- The product is a chat: the `chat` template at `/chat` (or at `/` when chat is the first job).
- An agent that helps with a screen: `AssistantPanel` in the header's `actions`. It opens beside the screen and keeps its conversation while the page is mounted. Give it suggestions whose `prompt` carries what is on screen (the filters, the selected record's id).
- A thread that is part of a record (a ticket's replies): `ChatThread` in the `record` or `list-detail` slot.
- Voice: `VoiceCall` where the person starts the call. In the chat template it is the button beside the composer.

## 8. Phone (375 px)

- The rail becomes a drawer. The header keeps the title, so give it one or two actions, not five.
- `list-detail` and `map-list` show one pane at a time; the sheet takes the whole screen.
- Tables scroll sideways inside their frame. Boards scroll by column.
- Nothing overflows the viewport sideways. `bun run screenshots` prints every route that does.
