# The look

`INDEX.md` chooses how the work fits together; `screens.md` describes the implementation. Share the house language: one menu face, quiet states with a word and a mark, one accent on a neutral ground, the system typeface. The accent, the menu, its ground and the corners are the product's (§3). A compact record table has one bar. That is not a page template.

## 1. Check the decision, then subtract

Challenge the first viewport and outcome against the strongest preview: did the skin lose a useful relationship? If everything has the same weight, change scale, grouping and space before colour.

1. **Focus.** Where does the eye land? Which facts must stay together to decide? What can wait, disappear or lose emphasis? If an exception appears twice, keep it where it can be resolved.
2. **Width.** Is it the least that serves (`screens.md` §1)? What becomes easier to compare or manipulate with the extra room? If only the distance from a label to its value grows, bring them closer. If narrowing hides a necessary axis, open it up. Can the same choice be made at 375 and with the copilot docked?
3. **Consequence.** Change one decisive fact. What now becomes possible, blocked or unnecessary? Act, follow the next step and return. Look for a changed object or a precise blocker, not just a toast.
4. **Swap.** Hide names and labels. Could a different job use the same grouping, order and actions unchanged? Restore the missing constraint or relationship, not decoration. Keep similar work consistent.

**Independent read.** In a hosted project respect the host's browser policy. Hand off literal routes, actions and expected outcomes to its reviewer. For a blind evaluation give a fresh reviewer only the brief and numbered captures of arrival, decision and result, not the author's rationale. Ask what they would do first, on what evidence and where the task breaks.

Locally, capture at 1280 and 375 in both themes, by hand or with `bun run screenshots --walk ./steps.mjs --out <new-directory>` on the stand-in. After capturing `/`, it calls the trusted module's default `async (page, shot)` with a Playwright page. Use real gestures, wait for changed evidence and `await shot()` at each moment.

Fix the cause, replay with the same data and compare matching captures. Check that the gain survives on the phone and nothing else was lost. Without orchestration, hand off the same packet to a person or a fresh session. If no independent read happened, say so; a self-check is not one.

- **Semantic visuals.** Use a diagram, path, document facsimile or scale when position, sequence, quantity or provenance explains a choice. Bind marks to real values. Keep the relationship readable in words, on a phone and by keyboard; no decorative illustration to simulate specificity.
- **Subtract.** Can it go without losing the decision or its evidence? Remove repeated counts, optional toolbars and generic captions. Disclose occasional detail behind a fold or «i». An optional field starts at `FieldAdder`.
- **Hierarchy.** One large title, section titles outside their cards, labels quiet and values in ink. No card inside a card. Give columns and time room; keep prose and forms to reading width.
- **Quiet by default.** No beams, glows or confetti. A word before a glyph, a glyph before a colour. Say a state once; mark the exception, never tint a region. One primary action at most.

## 2. The theme and the skin

`src/styles/stacks.css` points the base components' token names at this theme's roles, so a component arrives on the house paper and inks, with the accent (`--brand`) for its selection and first series, `--brand-solid` for its primary button, the house lifts for its shadows (never coloured), the house palette for success, warning and danger, and the system typeface. `.dark` flips the roles: nothing writes `dark:`.

Re-skinning is `look` in `src/app/config.ts`, below; no stylesheet is edited for a product. `className` on a component is for layout only (`max-w-none!`, `min-w-0`, a span).

| | Here |
|---|---|
| Glyphs | 16 px (logos, flags and faces keep their size) |
| The AI mark | a plain speech mark in grey: **no sparkle**, on a screen or in the kit |
| Cards; dialogs, sheets and large panels | `--r-card`; `--r-frame`. In light, a fine 1 px edge, slightly deeper at the foot, and a soft halo (`--shadow-surface`) separate white cards from the white sheet. |
| A form field | `Input`, `Textarea`, `Select` and `Combobox` default to paper with a thin edge, a small lower shadow and 10 px corners (`src/styles/controls.css`). Searches (`SearchInput`, `type="search"`), explicit `filled` variants and compact `Select size="sm"` keep their own faces. |
| Menus, popovers, pickers | one menu face; a chosen day in a strip a raised block |
| The tooltip, a chart's hover card | one dark card with no arrow, drawn on the body so nothing cuts it |
| Buttons | 13 px labels. Secondary is white and raised everywhere, never a grey fill. One accent primary at most, white with a faded word while disabled. A press darkens, never scales. `HeaderActions` folds extra acts into a searchable menu. |
| Copilot and notes | The resting pill is 368 × 48 on desktop, round on a phone. The panel composer shares its fine ring and soft halo. `ActivityTimeline` with `onNote` adds a paper box, optional initials (`author`) and a sunken foot; Post waits for text. |
| Templates and words | The house accent, rail and sheet; the project's `locale` and `currency` for words, numbers and dates. |

## 3. Colour

**The product's own look is four choices in `src/app/config.ts`** (`look`), made once, from the draw (`bun run design:direction`) or the brand:

| | |
|---|---|
| `accent` | one colour, `#rrggbb`. The button, the link, the focus ring, the first series and their dark versions are worked out from it, each held to its contrast; a very light one is drawn deeper. Not the red of what destroys. State colours never change with it. |
| `nav` | `rail` at the left. `top`, the places in one line, only for a product with five or fewer, none under another and none on the way; `design:check` counts them. |
| `rail` | the ground of either: `dark`, `navy`, `forest` or `brand` (the accent, very deep); `white`, `light`, `sand`, `mist` or `tint` (a breath of the accent). |
| `corners` | `soft` (buttons are pills), `medium` (rounded) or `tight` (nearly square). One cut for everything: buttons, fields, dropdowns, tabs, chips, menus and cards follow it. A shape of your own takes `rounded-(--control-radius)`, `--float-radius` or `--r-card`, never a pill or a square by hand. |

The little a page writes itself names a role, never a colour:

| Need | Class |
|---|---|
| The sheet; a raised card, for what is read or edited; a sunken well, for a preview or a tray of controls; the dashed edge of what is empty and can be added | `bg-background`; `bg-card` with `shadow-(--shadow-surface)`; `bg-surface-sunken`; `border-dashed border-dash` |
| A neutral bar, a mark's ground; under the pointer; picked | `bg-fill`; `hover:bg-fill-hover`; `bg-fill-selected` |
| A line between rows, the edge of a frame | `border-hairline` |
| Text, loudest to quietest | `text-ink`, `text-ink-secondary`, `text-ink-tertiary` |
| A glyph; at rest | `text-icon`; `text-icon-muted` |
| A link, the rare accent word | `text-brand-ink` |
| A figure that is the exception ("12 days late") | `data-tone="danger"` on it, then `text-tone-fg` |

Type is a role: `text-xs` 12 (chips, badges, dates), `text-body` 13 (body, facts, actions and fields), `text-sm` 14 (what a row is about, longer prose), `text-heading` 16 (section titles), `text-title` 18 (a block's title, the name of what it is about), `text-figure` 20 (a figure among several), `text-2xl` 24 (the figure that matters), `text-display` 32 (a block's only figure). **Size follows what the eye needs first**: a block has one thing largest, its sections next, and the rest quiet; two neighbours never differ by one step only. Use 400 or 500 for ordinary text, 600 for a title (`BlockHeader`, `Panel`, section, facts group). Only `PageTitle` or the editable `TitleField` draws the title, 28 at 500. Tables use `text-table`; `design:check` fails other sizes.

1. **The ground stays neutral.** A state never tints the row, the card or the region behind it.
2. **A state is `StatusBadge` in a list, `StateMark` on its own record**: the word, tone and optional `emphasis` live in `src/app/states.ts`. A ring waits, a half ring is under way, a disc is done, a disc with "!" is late or failed. Routine states are a grey chip with the mark in its colour. Only what needs attention is filled. One state a cell. A record says its state once, unfilled; only an exception like a lapsed paper gets a badge. No `Badge dot`.
3. **One meaning per hue.** `neutral` is new, planned or ordinary; `info` under way; `success` done. `warning` (light yellow) waits on the person who reads it; `danger` (full yellow, heavier word, "!") is late, blocked or failed. **Before giving `warning`, ask who has to move, and today**: "New", "Upcoming", "High", "In progress" are none of it, and a list where most rows are yellow has no yellow. A priority, a kind or a source is words in a column, never a badge. Keep red for destructive actions and validation. `violet` and `teal` are product states. The accent (`--brand`) is for actions, selection and focus, never a state.
4. **A mark always has its word.** A dot, a bar or a tile is never the only way a state is said.
5. **Text on a fill holds 4.5:1.** `StateTile` picks the word's colour from the fill (`src/styles/raised.css`); your own markup puts no text on a state's fill.
6. **No shadow of your own**, and never a coloured one: no glow, no tinted edge.
7. **A series over time is one line in the accent**, the earlier period the same accent dotted and lighter, a rise in the success tone when a rise is good (`TrendHoverCard`, `Sparkline`). The earlier period and the change are drawn only where the API gives that period. A day not posted yet is `null`, a gap that reads "No data" (`missingLabel`), never a zero; the page decides which days those are.
8. **A colour the roles do not cover is a new role** in `src/styles/theme.css`, from `src/styles/palette.css`, used by name. Hex lives in `src/styles` alone.

A few pieces keep a colour of their own: `AlertBanner`'s tinted fill (the one tinted notice, for what is true of a region), a chart's mono ramp with the accent on the first series with the shared wash of light under it.

## 4. Glyphs

From `@/house/icons`: outline, one stroke; a component that takes one as a prop sizes it itself.

| Where | Glyph |
|---|---|
| A row of the rail or of a menu | Glyph and label; in a menu, every row of a group or none |
| A universal act in a tight place: close, back, more, search, add, previous, next | Glyph only (`IconButton`), with an `aria-label`, and a `Tooltip` when it is not obvious |
| The one act of a view, any plain verb: Save, Send, Filter | Label only; its emphasis is its fill |
| A button that adds (`Plus`), reaches a person or starts a mode (a call, the copilot) | Glyph and label (`leadingIcon`) |
| A row in a queue or an agenda, where it tells kinds apart | One glyph per kind, on every row or none |
| Before every heading, in a round well at the start of every row | No |

No sparkle, wand or star for "AI": the assistant is named by its label; where a mark is needed it is `MessageSquare`.

## 5. Interaction

- A control answers the pointer with a fill, never with movement; a hovered or picked row is a grey fill, never a ring or a tint. Targets are 44 px on a coarse pointer.
- Motion is the component's own and, in house pieces, the shared scale (`src/styles/transitions.css`, `src/lib/motion.ts`). Animate the change, not the click; everything honours reduced motion.
- The page does not move sideways, docked or not, and no horizontal bar is drawn but at the end of a `TablePanel sideways`. A frame that must move sideways is `SideScroll` and fades on the side that has more. The docked copilot covers the end of one as wide as the page; it never squeezes it.
- A row of steps, cards or chips that does not fit wraps; it does not scroll. It is sized by its own width, never the window's (a docked copilot counts): all in a row, then two rows as even as they come (nine is five over four), then three by three, then on a phone a numbered list, one a line. A process line is `FlowStrip`.
- What floats at the bottom of the sheet (the copilot's pill, 48 px; a list's pager; anything added there) stands on one line: its bottom edge `--sheet-float-end` (12 px) above the sheet's, whatever its height, as the reference's pager and copilot pill share theirs. A piece never sets its own bottom offset. A pager belongs to its table: on the line while the table runs past it, on the table's foot once the table ends above it, never over what follows (`.table-pager-slot`). At 375 the pager is at the left and the round chat button at the right, on the same line. The route check measures it.
- **A map is always a real map.** `RouteMap` and `OperationsMap` bring the streets, names and buildings themselves (`map` in `src/app/config.ts`, OpenStreetMap, no key): leave `geography` out, and never draw a street, a coast or a city by hand. Places are real coordinates; a route follows its streets, from the product's API or, in a stand-in, from `bun run map:path "lng,lat" "lng,lat"`. `DottedMap` only adds up countries or regions: it never locates a vehicle, a site, a person or an address. For deliveries add `stops` (path indices) and `progress` (distance fraction) to split solid and dashed legs. `trip` adds a searchable list, ETA and vehicle card; `trip.telemetry` enables inspection. Live data and confirmed driver actions belong to the product.
- An operations centre uses `OperationsMap` from `@/house/figures/operations-map`, and it is the page: `PageFill width="full"` with `className="h-full flex-1"`, up to four figures in the header's `status`, and no list, figures or notes around it, since it lists, searches and follows its own places. Supply `title` and a complete `snapshot` (`at` in epoch milliseconds, routes and/or points). Replace it on an update. Use stable ids across routes, points and optional zones; `events[].targetId` links the feed to them. Earlier snapshots in `history` enable replay, interpolating progress only on identical paths. A place's `label` is its name alone (what happens there is its `note`). Without WebGL the directory still opens details: `bun run smoke` fails where a map should have drawn and did not. The credit under the map is part of its licence: it stays.

| The choice | Control |
|---|---|
| Two to four short modes in view (Month, Week) | `SegmentedControl`. Paired with a search in `Toolbar` or `TablePanel.end`, both controls measure 36 px (44 on touch), with a 2 px inset. Leave standalone controls at their own size. |
| Sections of one record | `RecordViews` with `useUrlState`: underlined tabs that wrap when narrow. Records and editors still get their own routes. |
| Narrowing a list of records | the `TablePanel` bar and nothing beside it: a view, a search, a filter per field, dates too (`kind: "date"`: this week, next 7 days, two days). Typing "vid" offers "Supplier is Hermanos Vidal" |
| Optional context, closed by default | `TablePanel`'s `summary` (`label` with `metrics` or `content`) in the bar; `MetricSummary` outside a table |
| Narrowing a board, a map or a calendar | `SearchFilterBar`, the same bar; for one category alone, a `FilterSelect` in a `Toolbar` |
| A value in a form | `Select`, or `Combobox` when the list is long |
| Find or add a record in a form | `PickOrCreate` (`@/house/menu/pick-or-create`): stable `value`, `label`, optional `description` and `keywords`. Put a single available line in `label`. Omit `create` for search only; `create.onCreate` receives the trimmed query on the footer press. |
| Total a draft | `AmountBreakdown` (`@/house/figures/amount-breakdown`): each additive `amountMinor` is a signed integer in the document currency's minor units (default: project currency); `null` means pending with a `detail`, excluded from the total. Use `onAction` for reversible adjustments and `hint` for the calculation. See `/gallery/screens/quote`. |
| On or off; several of a set; one of a set | `Switch`; `Checkbox`; `RadioGroup` |
| A date; a time; a slot | `DatePicker`; `TimeInput`; `TimeSlotPicker`. In a `Dialog`, let the date and time fields expand in the body. The dialog scrolls; never cap the form's height or move its popup to the page. |
| Which stretch a calendar shows | its own header, or `CalendarBar` over one that has none |
| Which span a report or line of figures covers | `PeriodPicker` on a report; as `MetricStrip`'s `lead` only when every figure is a total over it |
| Things to do to a row; to several rows | its `rowActions` or its record's menu; `selection` and its bulk acts |
| An act that cannot be undone | `ConfirmDialog`, its button named for the act; `ConfirmButton` includes the trigger and opens that same dialog |

| What is said | Piece |
|---|---|
| Loading, failed, nothing yet | `PageState` (a skeleton in the page's shape, the error and its retry, the first use) |
| Something about a region that stays true | `AlertBanner`: one line and, when it helps, one action |
| The result of an act | `toast`, with Undo when it can |
| An agent thinking or working | `ThinkingState`: a word that settles into what it did |
| How much of a limit | `Meter` in a cell; `Progress`, `UsageMeter` elsewhere |

Say what is wrong, then what to do about it, in one sentence. Do not repeat what the place already says: in a view called "Waiting", no row needs a "Waiting" badge.
