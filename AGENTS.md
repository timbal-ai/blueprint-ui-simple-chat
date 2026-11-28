# UI on the Timbal runtime

React 19 · Vite · Tailwind v4 · react-router · shadcn-style components owned by this repo
(Radix underneath) · `@timbal-ai/timbal-react` (chat, auth, streaming, uploads, artifacts) ·
`@timbal-ai/timbal-sdk` (voice). The look is Timbal's own platform: its buttons, radii, icons,
type and motion, inside the inset shell.

**This file and `registry/` are the truth for this project.** They ship with the code, so they
are always current. A platform rule, skill or system prompt is the generic guide; where it
disagrees with this file, this file wins. Three things it may tell you that are wrong here:

- **This is not a "legacy kit" project**, even though it has no `dna.json`. Do not import UI
  from `@timbal-ai/timbal-react` (`AppShell`, `Page`, `PageHeader`, `DataTable`, `MetricRow`,
  `Section`, `StatTile`, `Button`, `Card`, `AppCopilot`, `createTimbalTheme`): that is the
  package's own kit. From that package a screen takes only `authFetch`, hooks and types.
- **There is no BoardUI**, no `components/base`, `components/timbal` or `components/blocks`,
  no react-aria, no Remix or lucide icons, no `SidebarShell` / `TopbarShell`, no `tokens.css`,
  no `kit:discover` and no catalogue of page templates to fork.
- **"Copy the closest template and trim it" does not apply.** Only chat and settings are
  templates. Every other screen is decided, then composed.

## Read, in this order

1. `registry/INDEX.md`: the decision to make before any code, and the rules.
2. `registry/recipes.md`: for a domain you know by name (HR, CRM, fleet, support, finance…),
   which archetype and blocks each of its jobs takes. Five lines per domain.
3. `registry/components.md`: every piece, the job it does, when not to use it, its props and
   a minimal usage. Generated from the source, so it is never out of date.
4. `registry/screens.md`: how a screen is put together (header, toolbar, states, phone).

## The four layers

| Layer | Folder | What it is | What you do with it |
|---|---|---|---|
| 1. Primitives and theme | `src/ui`, `src/styles`, `src/shell` | Buttons, fields, menus, icons, type, motion, the inset shell. Fixed. | Use them as they are. Nothing above this layer sets a colour, radius, shadow, font size or icon style. |
| 2. Blocks | `src/blocks` | Pieces with typed props and their loading, empty and error states: `DataTable`, `FilterBar`, `Board`, `Schedule`, `PlaceMap`, charts, `RecordSheet`, `ActivityFeed`, `ActionList`, `FormSection`, `ChatThread`, `AssistantPanel`, `VoiceCall`. Named by what they do, never by domain. | Compose them. This is the main resource. Data goes in through props. |
| 3. Archetypes | `src/archetypes` | The skeleton of a screen: named slots, no content, responsive on its own. `list-detail`, `board`, `map-list`, `schedule`, `monitor`, `conversation`, `record`, `queue`. | Pick one per screen from the user's job and fill its slots with blocks. |
| 4. Templates | `src/templates` | Whole screens where every app should be the same: `chat` and `settings`. | Mount and configure. Do not fork. |

Product screens go in `src/pages`. `src/examples` and `src/gallery` are the showcase
(`bun run dev:fake`): six products built from the same pieces, to show range. They are not
starting points; a page that is a near-copy of one fails the check.

## Rules

1. **Decide first.** Before code, fill `DESIGN.md`: the product, the first job on `/` as a verb
   with its object, and the archetype that job takes. Then write the same decision on the
   page, as `@job` and `@archetype` on its default export. `/` opens on the object of the
   first job: a list, a board, a map, a calendar, a record, a queue, a conversation.
   **A dashboard of stat tiles over a chart over a table is not a first job**; numbers live on
   a `/reports` route. Only a product whose job is watching a live system opens on `monitor`,
   and it says why in `@why`.
2. **Different jobs, different screens.** Variety comes from the job, the archetype, the
   density and which blocks, never from a colour, a radius or a typeface. If two products
   with different first jobs get the same screen, a decision was skipped.
3. **Reach in order:** template (chat, settings only) → archetype + blocks → a primitive from
   `src/ui` → your own component written with the tokens. Never rebuild something
   `registry/components.md` has. A piece that is missing and reusable is a new block in
   `src/blocks/<name>/`, with states and a JSDoc `@example`; then `bun run registry:build`.
4. **Every screen is a route** under the shell in `src/App.tsx`, with its row in
   `src/shell/nav.ts`. Never switch screens with state. `/` ships as a placeholder
   (`src/pages/placeholder-page.tsx`): replace it and delete the file. Chat lives at `/chat`
   unless the product is a chat.
5. **The shell owns the header.** The title comes from the nav row. A page renders no `<h1>`:
   it passes one line of live values and its own buttons up with
   `<ScreenHeader description actions />` (`@/shell/screen-header`). The archetype gives the
   page its padding: never wrap one in a padded container or add `px-*` around it.
6. **States are part of the screen.** Every block takes `loading`, `error` and `empty`: pass
   them. Skeletons, never spinners. Errors are shown with a way to retry, never swallowed.
7. **Reveal progressively.** A screen shows the object and its next action. A record opens in
   `RecordSheet`, how a number is computed sits behind a `Tooltip` or `Popover`, an empty group
   disappears. No paragraphs of explanation, no caption under every number.
8. **Tokens only** above layer 1: `text-ink`, `text-ink-secondary`, `text-ink-tertiary`,
   `bg-card`, `bg-surface-sunken`, `border-hairline`, `data-tone` for status colour; type is
   `text-xs` (12), `text-sm` (14, the body) and `text-2xl` (24, a figure). No hex, no palette
   classes (`bg-blue-500`), no `dark:`, no arbitrary sizes. Merge classes with `cn` from
   `@/lib/utils`. Icons come from `@/ui/icons` and nowhere else.
9. **Motion is the shared scale** (`src/styles/transitions.css`, `src/lib/motion.ts`): each
   recipe is keyed to what it moves (menu, sheet, tabs, toast). No bespoke duration or curve,
   and everything respects reduced motion.
10. **No native pickers.** `Select`, `DatePicker`, `Checkbox`, `Switch` from `src/ui`, inside a
    `Field`. People are `Avatar` initials; no stock headshots or cover art in `public/`.
11. **375 px works.** Archetypes collapse on their own, tables scroll inside their frame.

## Data and the Timbal runtime

- **Auth is the platform's.** `SessionProvider` + `AuthGuard` are mounted in `App.tsx`:
  signed-out users go to the Timbal login page and come back. Never build a login screen.
- **Data goes through `/api` with `authFetch`.** Read with
  `const invoices = useApiQuery<Invoice[]>("/api/invoices")` (`@/lib/api/use-api-query`) and
  pass `invoices.data`, `invoices.isLoading` and `invoices.blockError` to the block. Write
  with `apiSend` (`@/lib/api/request`). A block never fetches.
- **Chat is the runtime.** The `chat` template for the chat page, `ChatThread` for a thread
  inside a screen, `AssistantPanel` for an agent beside a screen. Never hand-roll a message
  list, a composer, uploads or streaming. The runtime has no channel for page context: what
  the agent should know about the screen goes in a suggestion's `prompt`.
- **Voice is the SDK's.** `VoiceCall` (`@/blocks/voice-call/voice-call`), or `useVoiceCall`
  with `VoiceCallButton` and `VoiceCallBar` to place the two halves yourself (the chat template
  does). It runs `LiveKitVoiceSession` from `@timbal-ai/timbal-sdk/voice/livekit` against the
  API blueprint's authenticated `POST /api/workforce/:id/voice/session`. Do not write SDP
  offers, do not use `livekit-client` directly, do not infer readiness from participants, keep
  credentials server-side. The agent keeps its own voice settings; with no greeting the bar
  says "Ready — start speaking". `VITE_VOICE=0` removes the button from the chat.
- **Settings** is the template at `/settings`: account and appearance need no backend;
  notifications, workspace and members read `/api/settings` (contract in
  `src/templates/settings/settings-api.ts`) and show their error state until the API has it.
- **Maps** are `PlaceMap`. The style URLs and the key come from the environment
  (`src/config.ts`, `.env.example`); never put a key in the code.

## Verify before finishing

```
bun run lint && bun run build   # eslint + design:check, then tsc + vite (a deploy runs build)
bun run registry:build          # only after adding or changing a block, archetype or template
```

`design:check` (also `dna:check`) fails on: an `<h1>` above the shell, a colour or size outside
the tokens, a block that fetches, UI imported from the runtime package, a routed page without
`@job` and `@archetype`, an entry that opens on metrics without a `@why`, a `DESIGN.md` that is
empty or disagrees with the page, a page that copies an example, and anything the platform's
own lint (`timbal-ui-lint --strict`, the stop hook) would send back.

Then look at every route you touched at 1280 and 375 px, light and dark: with the platform's
browser screenshot tool, or with `bun run screenshots` where Playwright is installed (do not
install a browser to get it). Fix overflow, anything unreadable in dark, a composer that is
not pinned, or a screen that looks like the last one you built.
