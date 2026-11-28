# v4 guide

Read this before writing UI. Then `CATALOG.md` (generated from the code: every piece, its job, when not to use it, its props, a minimal usage) and, for a domain you know by name, `RECIPES.md`.

## 1. Decide before code

Every screen starts from a decision, not from a file. Answer these five and write the answer where the check can read it: as JSDoc tags on the page's default export.

```tsx
/**
 * Dispatch board: today's deliveries on the map, the late ones first.
 *
 * @job        dispatch today's deliveries
 * @archetype  map-list
 */
export default function DispatchPage() { … }
```

1. **First job.** What does the person do on this screen, as a verb with its object? "Dispatch today's deliveries", "approve expenses", "find a patient's next appointment". If the answer is "see an overview", you have not found the job yet.
2. **Archetype.** The skeleton that fits that job (table below). One per screen.
3. **Shell.** One shell for the app: the inset shell (`shell/app-shell`) with the rail. The rail's rows are the app's places (`shell/nav.ts`), named by the user's nouns.
4. **Density.** How many rows does this person scan in a sitting? A dispatcher scans hundreds (compact rows, no cards). A manager approving five things a day gets one column and room.
5. **Why.** Required when `/` opens on metrics (the `monitor` archetype or any chart) or when no archetype fits (`@archetype none`). One sentence.

### Pick the archetype from the job

| The first job is to…                                   | Archetype      | The object on screen                    |
|--------------------------------------------------------|----------------|------------------------------------------|
| find one of many and act on it                         | `list-detail`  | a table or list, the record beside it    |
| move work through stages                               | `board`        | columns of cards                         |
| place things or people geographically                  | `map-list`     | a map, and the list of what is on it     |
| see or change what happens when                        | `schedule`     | a calendar or a timeline                 |
| watch a live system and react                          | `monitor`      | vitals, a trend, the live feed           |
| talk to an agent                                       | `conversation` | the thread, the composer pinned          |
| read or edit one thing                                 | `record`       | the document, its properties aside       |
| clear what needs attention                             | `queue`        | one column of rows, each with its verb   |

`/` opens on the object of the first job. A dashboard of stat tiles over a trend chart over a table is not a first job, and a stat strip above the real object is the same screen: the check rejects both. Only a product whose first job is watching a live system opens on `monitor`, and it says why. Everything else puts its numbers on a `/reports` route.

### Different products must look different

Variety comes from the decision (job, archetype, density, which blocks, how many), never from colour, radius or type. Two products with different first jobs that end up with the same screen means one of the decisions was skipped. The examples under `src/v4/examples` show how far apart the same pieces can land; they are illustrations of range, not starting points. Do not copy one and swap the nouns: the check fails a near-copy.

## 2. The four layers

| Layer | Folder | What it is | You may |
|---|---|---|---|
| 1. Primitives and theme | `ui/`, `styles/`, `shell/` | Buttons, radii, icons, type, motion, the inset shell. This is "looks like Timbal". | Use them. Never restyle, never add a colour, radius, shadow, font size or icon style above this layer. |
| 2. Blocks | `blocks/` | Self-contained pieces with typed props and their loading, empty and error states. Named by what they do (`DataTable`), never by domain. | Compose them. Pass data in; a block never fetches. |
| 3. Archetypes | `archetypes/` | The skeleton of a screen: named slots, no content, responsive on its own. | Fill the slots with blocks. |
| 4. Templates | `templates/` | Whole screens where sameness is good: `chat`, `settings`. | Mount them and configure. |

Order of reach: template (only chat and settings) → archetype + blocks → a primitive from `ui/` → your own component, written with the tokens. Never rebuild something the catalogue has.

## 3. Rules

- **Every page is a route** in `src/v4/App.tsx`, under the shell. Product pages live in `src/v4/pages/`. Never switch screens with state.
- **The shell owns the header.** A page renders no `<h1>`: it passes one line of live values and its own buttons up with `<PageHeader description actions />`.
- **States are part of the screen.** Every block takes `loading`, `error` and `empty`; pass them. Skeletons, never spinners.
- **Reveal progressively.** The screen shows the object and its next action. A record opens in `RecordSheet`; how a number is computed sits behind a tooltip; empty groups disappear.
- **Tokens only.** `text-ink`, `text-ink-secondary`, `bg-card`, `border-hairline`, `text-xs` / `text-sm` / `text-2xl`. No hex, no palette classes, no `dark:`.
- **Icons** from `@/v4/ui/icons` only.
- **Motion** is transitions.dev's scale (`styles/transitions.css`, `lib/motion.ts`), keyed to usage: a dropdown uses the dropdown recipe, a sheet the sheet recipe. No bespoke durations or curves.
- **375 px works.** Archetypes collapse on their own; tables scroll inside their frame.
- **Copy** is sentence case, short and specific. No explanation paragraphs, no caption under every number.

## 4. Data and the Timbal SDK

- **Auth is the platform's.** `SessionProvider` + `AuthGuard` are mounted in `App.tsx`. Never build a login screen.
- **Data goes through `/api` with `authFetch`**, in small typed hooks: `const invoices = useApiQuery<Invoice[]>("/api/invoices")` (`lib/api/use-api-query`), then pass `invoices.data`, `invoices.isLoading` and `invoices.blockError` to the block. Writes use `apiSend` (`lib/api/request`). Errors are shown, never swallowed.
- **Chat is the runtime.** Mount the `chat` template, `ChatThread` for a thread inside a page, or `AssistantPanel` for an assistant beside a screen. Never hand-roll a message list, a composer, uploads or streaming.
- **Voice is the SDK's.** `VoiceCall` (`blocks/voice-call`) runs `LiveKitVoiceSession` from `@timbal-ai/timbal-sdk/voice/livekit` against the authenticated `/api/workforce/:id/voice/session` route. Do not write SDP, do not infer readiness from participants, keep credentials server-side.

## 5. Verify

```
bun run lint && bun run build   # eslint, design-check (v3), v4-check, tsc, vite
bun run v4:catalog              # after adding or changing a block, archetype or template
```

`bun run v4:check` reads the decision on every page and fails on: an `<h1>` above the shell, a colour or size outside the tokens, a block that fetches, a page without `@job` and `@archetype`, an entry that opens on metrics without a `@why`, and a page that is a near-copy of an example. Then look at the screen at 1280 and 375, light and dark.
