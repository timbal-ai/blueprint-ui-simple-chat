# The first screen

`/` receives a person: it greets them, says in one sentence what today holds, and shows their work before any list. It is the screen
people judge the product by, and the one where two products must never look alike.

**Begin with the draw, not with an example**: `bun run design:direction "<product and what it is for>" --places=<how many rows its menu has>` (or `direction` in the MCP). It
gives this product its own order of openings, accents, menus, grounds and corners. Go down each list and take the first that fits the
work. Left to habit everyone builds the same page: words, a picture and three cards, in blue. When you pass one over, `DESIGN.md` says why.

## 1. Seven ways to open

`StartPage` (`@/house/agent/start-page`) writes the name, the greeting in the product's language, the sentence and the pills of what waits.

| `opening` | The work it is for | What it is made of |
|---|---|---|
| `stage` | done on a map, a plan, a calendar or a board | the `scene` from edge to edge and one list in the column beside it, in `PageFill bleed` |
| `turn` | cases settled one by one, the first matters more than the list | `start-turn`: the case with its evidence and its answers; the rest wait beside it |
| `day` | a day lived in order: a round, a shift, an event | `start-day`: the hours down the page, the present one open with what it needs |
| `brief` | one minute to be told what happened | `start-brief`: three to six sentences, each with its proof and its act |
| `split` | one figure or one curve rules the rest | the words and the `first` act on five columns, the `scene` on seven; the cards after take the same five and seven |
| `scene` | a place or a stretch of hours is read first | the `scene` under the words; cards after |
| `ask` | several areas, and most questions have no screen | the question in the middle, the `scene` behind; cards after |

The last three read alike from afar: **with one of them, the cards must be this trade's own**. A tool that is one surface used all day
(a board, a rota, an inbox) opens on that surface at full size, with no `StartPage` and an `@surface` reason.

- **`line`** is computed: what is different today and what it costs ("Room 2 runs fifteen minutes late. The first gap is at 11:30").
  Never "Here is your summary". A product with a clock of its own passes it (`at`), so the greeting is right too.
- **The day's figures**, up to four and only if they change what is done first, go in the header: `<ScreenHeader status={<MetricStrip size="compact" … />} />`, with a `@why`.

## 2. The scene: what does this work look like?

| The work happens in… | Scene |
|---|---|
| a building, a warehouse, a dining room | `place-plan` · seats: `room-layout-capacity` |
| a country, a region, a city | `route-map`, `operations-map` (real streets) · `dotted-map` (a hint; its outline: `spain-outline`, `world-outline`) · `tile-map` (regions compared) |
| the hours or days of people, rooms, machines | `resource-timeline` · `cover-grid` · `team-calendar` · `month-calendar` · `project-timeline` · `itinerary` |
| money that comes and goes | `time-chart` with `forecastFrom` · `waterfall-chart` · `cash-runway-scenario` · `treasury-overview` |
| steps every case goes through | `flow-strip` · `node-flow` · `funnel-chart` · `deal-pipeline-board` |
| a stock or a whole that is shared out | `treemap-chart` · `stack-chart` · `limit-bars` |
| a rhythm: when it gets busy | `hour-heatmap` · `activity-heatmap` |
| lines, services or machines that run or stop | `line-status` · `day-strips` · `uptime-strips` |

Give it the room it needs: a map in a strip 200 px tall is not a map. If it matters that much, the opening is `stage`.

## 3. What comes after: only what this person would ask next

| The question | Pieces |
|---|---|
| What needs me? | `grouped-list` by reason · `decision-queue` · `blocked-work` · `waiting-queue` |
| What happened without me? | `activity-timeline` · `since-visit` · `change-digest` |
| Whom do I call? | `contact-card` · `deals-closing-soon` |
| Are we on target? | `target-bars` · `goal-rings` · `budget-pace` · `cycle-card` · `threshold-gauge` |
| Who carries how much? | `rank-chart` · `limit-bars` · `gap-chart` |
| How is it going against before? | `kpi-card` · `metric-switch` · `dual-line-chart` · `bar-chart` · `slope-chart` |
| What is it made of? | `donut-chart` · `waffle-chart` · `share-table` |
| What runs out, and when? | `document-list` · `countdown` · `renewal-notice-window` · `price-calendar` |
| How is each site or team? | a `Panel` each: one large figure, a bar of `marks`, one line |
| What do I do first here? | `getting-started`, on a product with no data yet |

- **Three at most, and one is often enough** (`design:check` counts them). One large block that settles something beats three small cards; three
  equal cards in a row is what every product has. What is left out has its own page. `grouped-list` and `rank-chart` are the two everybody takes: look at the other rows first.
- Different shapes side by side; never two lists. `Row` and `Cell` only, spans that add up to 12, one frame each.
- Every card leads somewhere (`href`, `rowHref` or its act), or it is not needed. A list keeps six rows; the rest is behind its title.

## 4. The examples lend one idea each

[The sheet](look/starts.jpg) has nine whole starts, `src/gallery/starts/*-start.tsx`, each with a look of its own. They show how far apart two products of
this kit can be, and how the pieces are wired. The draw names two from other trades: take **one idea** from each and neither's page.
`design:check` compares: a start with an example's opening, picture, cards and look goes back.

## 5. Before it leaves

1. Hide the words. Can you still tell what business it is? If not, the scene is wrong.
2. `bun run design:variety`: how close is it to each example? `design:variety <app> <app>` does the same between products. From 0.5 they are the same page.
3. At 1280 the first viewport shows what today is about and where to act; at 375 what is acted on comes before what is only read.
4. No data yet, one row, and the busiest day: the sentence still reads well in all three.
