# Guide

Read this before writing UI. Then `components.md` (generated from the code: every piece, its job, when not to use it, its props, a minimal usage), `recipes.md` for a domain you know by name, and `screens.md` for how a screen is put together.

## 1. Decide before code

Every screen starts from a decision, not from a file. Answer these five. The product-level answers go in `DESIGN.md`; each page carries its own as JSDoc tags on its default export, where the check reads them.

```tsx
/**
 * Dispatch: today's deliveries on the map, the late ones first.
 *
 * @job        dispatch today's deliveries
 * @archetype  map-list
 */
export default function DispatchPage() { … }
```

1. **First job.** What does the person do on this screen, as a verb with its object? "Dispatch today's deliveries", "approve expenses", "find a patient's next appointment". If the answer is "see an overview", you have not found the job yet.
2. **Archetype.** The skeleton that fits that job (table below). One per screen, imported from `@/archetypes/<name>`.
3. **Places.** One shell for the app: the inset shell with the rail. The rail's rows are the app's places (`src/shell/nav.ts`), named by the user's nouns, not by module names.
4. **Density.** How many rows does this person scan in a sitting? A dispatcher scans hundreds (`density="compact"`, no cards). A manager approving five things a day gets one column and room.
5. **Why.** Required when `/` opens on metrics (the `monitor` archetype or any chart) or when no archetype fits (`@archetype none`). One sentence, in `@why`.

### Pick the archetype from the job

| The first job is to…                    | Archetype      | The object on screen                   |
|-----------------------------------------|----------------|----------------------------------------|
| find one of many and act on it          | `list-detail`  | a table or list, the record beside it  |
| move work through stages                | `board`        | columns of cards                       |
| place things or people geographically   | `map-list`     | a map, and the list of what is on it   |
| see or change what happens when         | `schedule`     | a calendar                             |
| clear what needs attention              | `queue`        | one column of rows, each with its verb |
| read or edit one thing                  | `record`       | the document, its properties aside     |
| talk to an agent                        | `conversation` | the thread, the composer pinned        |
| watch a live system and react           | `monitor`      | vitals, a trend, the live feed         |

`/` opens on the object of the first job. A dashboard of stat tiles over a trend chart over a table is not a first job, and a stat strip above the real object is the same screen: the check rejects both. Only a product whose first job is watching a live system opens on `monitor`, and it says why. Everything else puts its numbers on a `/reports` route.

### Different products must look different

Variety comes from the decision (job, archetype, density, which blocks, how many), never from colour, radius or type. Two products with different first jobs that end up with the same screen means one of the decisions was skipped. The examples under `src/examples` show how far apart the same pieces land (`bun run dev:fake`, then `/examples/*`); they are illustrations of range, not starting points. Do not copy one and swap the nouns: the check fails a near-copy.

## 2. The four layers

| Layer | Folder | What it is | You may |
|---|---|---|---|
| 1. Primitives and theme | `src/ui`, `src/styles`, `src/shell` | Buttons, radii, icons, type, motion, the inset shell. This is "looks like Timbal". | Use them. Never restyle, never add a colour, radius, shadow, font size or icon style above this layer. |
| 2. Blocks | `src/blocks` | Self-contained pieces with typed props and their loading, empty and error states. Named by what they do (`DataTable`), never by domain. | Compose them. Pass data in; a block never fetches. |
| 3. Archetypes | `src/archetypes` | The skeleton of a screen: named slots, no content, responsive on its own. | Fill the slots with blocks. |
| 4. Templates | `src/templates` | Whole screens where sameness is good: `chat`, `settings`. | Mount them and configure. |

Order of reach: template (only chat and settings) → archetype + blocks → a primitive from `src/ui` → your own component, written with the tokens. Never rebuild something the catalogue has.

A piece the catalogue lacks and a second screen would reuse is a new block: `src/blocks/<name>/<name>.tsx`, props typed as `<Name>Props extends BlockStateProps`, a JSDoc with the job, an `@avoid` and an `@example`, then `bun run registry:build`. Name it by what it does. There is no "HR card".

## 3. Rules

- **Every page is a route** in `src/App.tsx`, under the shell, with its row in `src/shell/nav.ts`. Product pages live in `src/pages/`. Never switch screens with state. `/` ships as `placeholder-page.tsx`: replace it and delete the file.
- **The shell owns the header.** A page renders no `<h1>`: it passes one line of live values and its own buttons up with `<ScreenHeader description actions />` (`@/shell/screen-header`). The archetype owns the page's padding: nothing wraps it.
- **States are part of the screen.** Every block takes `loading`, `error` and `empty`; pass them. Skeletons, never spinners.
- **Reveal progressively.** The screen shows the object and its next action. A record opens in `RecordSheet`; how a number is computed sits behind a tooltip; empty groups disappear.
- **Tokens only.** `text-ink`, `text-ink-secondary`, `text-ink-tertiary`, `bg-card`, `bg-surface-sunken`, `border-hairline`; `text-xs` / `text-sm` / `text-2xl`; status colour through `data-tone` (`Badge tone="success"`). No hex, no palette classes, no `dark:`.
- **Icons** from `@/ui/icons` only. Outline, one stroke, sized with `size-3.5` or `size-4`.
- **Motion** is one scale (`src/styles/transitions.css`, `src/lib/motion.ts`), keyed to usage: a menu uses the menu recipe, a sheet the sheet recipe. No bespoke durations or curves.
- **375 px works.** Archetypes collapse on their own; tables scroll inside their frame.
- **Copy** is sentence case, short and specific, in the user's words. No explanation paragraphs, no caption under every number, no exclamation marks.

## 4. Data and the Timbal SDK

- **Auth is the platform's.** `SessionProvider` + `AuthGuard` are mounted in `App.tsx`. Never build a login screen.
- **Data goes through `/api` with `authFetch`**, in small typed hooks: `const invoices = useApiQuery<Invoice[]>("/api/invoices")` (`@/lib/api/use-api-query`), then pass `invoices.data`, `invoices.isLoading` and `invoices.blockError` to the block. Writes use `apiSend` (`@/lib/api/request`), then `invoices.refresh()`. Errors are shown, never swallowed. Until the API exists, keep the demo rows in one `*-data.ts` file beside the page, typed like the response, so swapping in the hook is one line.
- **Chat is the runtime.** Mount the `chat` template, `ChatThread` for a thread inside a page, or `AssistantPanel` for an assistant beside a screen. Never hand-roll a message list, a composer, uploads or streaming. The runtime takes no page context: put what the agent should know in a suggestion's `prompt`.
- **Voice is the SDK's.** `VoiceCall` (`@/blocks/voice-call/voice-call`) runs `LiveKitVoiceSession` from `@timbal-ai/timbal-sdk/voice/livekit` against the authenticated `POST /api/workforce/:id/voice/session`. To put the button and the bar in different places, use `useVoiceCall` with `VoiceCallButton` and `VoiceCallBar`. Do not write SDP, do not infer readiness from participants, keep credentials server-side.
- **Settings** is the template. Its backend contract is in `src/templates/settings/settings-api.ts`.
- **Maps** take their style and key from the environment (`src/config.ts`). No key in the code.

## 5. Verify

```
bun run lint && bun run build   # eslint + design:check, then tsc + vite
bun run registry:build          # after adding or changing a block, archetype or template
```

`bun run design:check` reads the decision on every page and fails on: an `<h1>` above the shell, a colour or size outside the tokens, a block that fetches, UI imported from `@timbal-ai/timbal-react`, a page without `@job` and `@archetype`, an entry that opens on metrics without a `@why`, a `DESIGN.md` that is empty or names another archetype than `/` uses, a header description over 90 characters, a page that is a near-copy of an example, and anything the platform's stop-hook lint would reject. Then look at the screen at 1280 and 375, light and dark.
