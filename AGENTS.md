# UI on the Timbal runtime · ui-v4

React 19 · Vite · Tailwind v4 · react-router · **the house** (`src/house`), the blocks and
pieces every product here shares, over a small open-source base (`src/stacks/ui`) ·
`@timbal-ai/timbal-react` (auth, streaming, the thread) · `@timbal-ai/timbal-sdk` (voice).

Every product shares the controls, accessibility, type, spacing and quiet states, **not a page plan and not a look**: its accent, its menu, its ground
and its corners are its own (`look` in `src/app/config.ts`), and so is the way it opens. One accent on a neutral ground, the system typeface, no sparkle.

## Less is more

The rule above every other. Before drawing anything ask: **does this person have to do this, or see this?** What the product can
know it does not ask, what it can do it does, and what would not change the next act is not on the screen.
- **A screen**: one question, one object that leads, one primary act, at most two titled boxes, and **no wider than what is read together**: a list of four columns across the whole window is a name and a figure a metre apart.
- **A row**: a name and one line, five or six columns, one state, one act. An amount never breaks (`AmountCell`). The rest is on its page, and there **every fact the person asked to keep is still found**.
- **Yellow is for what someone must do now.** New and planned are grey, under way blue, done green; a priority is a word, not a state.
- **Space separates**, a line only where it cannot; a card only for what is picked up as one. **Before you deliver, take something out** and look again. `design:check` counts these; `scripts/checks/crowded.mjs` measures them in a browser.

## Order of work

Paths are relative to the UI root; hosted projects start at `registry/composer.md`. A small edit keeps the existing choice.
1. **Understand** who arrives, with what evidence, to decide what. Label assumptions.
2. **Imagine** three ways in, each led by a different object; the stack of "Urgent, Today, Next" boxes is the one to rule out (`registry/INDEX.md` §2).
3. **Draw and look.** A new product takes its direction from the draw (`bun run design:direction`). See the pictures of the blocks (`registry/look/`), mount the closest, record the choice in `DESIGN.md`.
4. **Build** with `registry/screens.md`, look at the result, take out, look again (`registry/design.md` §1).

## Project conventions

**This file and `registry/` describe the UI kit.** Host security, authentication, browser policy and write scope still apply.

- **It is not a "legacy kit" project**, though it has no `dna.json`. No UI from
  `@timbal-ai/timbal-react`: a screen takes only hooks and types from it, and the API through `@/lib/api` (S1).
- **There is no BoardUI**, `components/base`, `tokens.css`, `src/ui` or `@/ui/button`. A button is `@/stacks/ui/button`,
  a house piece `@/house/<job>/<piece>`, a glyph `@/house/icons` (never `lucide-react` or `meya-icons`).
- Use `@/house/controls/<slug>` for select, segmented-control, dropdown-menu, dialog, side-sheet, toast, data-table, settings-row, json-viewer, multi-line, date-range-picker, date-picker, amount-input, file-upload, slider, toggle-group and tabs-overflow.
- **Nothing to download and no key**: use this repo's MCP, never an outside kit, its MCP or `npx shadcn add`.

## Start

```
bun install && bun run dev:ui   # UI only: no API, no sign-in, typed stand-in answers (src/domain/stand-in)
bun run dev:showcase            # the same, with every block and piece running under /gallery
bun run dev                     # the real API (VITE_API_PROXY_TARGET, or `timbal start`) and the platform's sign-in
```

A screen's code is the same in both: `useApiQuery("/api/…")` reads a typed stand-in under `dev:ui` and the API otherwise.
Never replace an API error with simulated success. Hosted builders use platform services, not local servers.

## Where things are

| Folder | What it is | Who imports it |
|---|---|---|
| `src/stacks/ui` | The base: 73 small open-source components (MIT) in the house skin | Everyone: `@/stacks/ui/<slug>`. Never edited |
| `src/house` | Blocks (whole pieces of work), pieces and controls (`src/house/catalog.ts`), `format`, `locale` and `icons` | Pages, shell, chat. It takes only `config`, `states` and `brand` from `src/app` |
| `src/shell` | The rail, the header, the page frames, the scrollbars | Pages take `page-body` and `screen-header` |
| `src/chat` | The house's conversation on the runtime: thread, composer, approvals, voice, dictation | The copilot, never a page |
| `src/styles` | The tokens and the faces a utility cannot draw; hex lives here and nowhere else | The stylesheet |
| `src/lib` | API hooks, storage, motion, the viewport, state in the address | Everyone; it imports nothing above it |
| `src/app` | This product's settings: `config.ts`, `nav.ts`, `states.ts`, `brand.tsx` | Edit them |
| `src/domain` | This product's data: types, API contracts, stand-in answers | Pages and `src/app` |
| `src/pages` | The screens | Yours |
| `src/gallery` | The showcase: every block, piece and base component running | `App.tsx`, in a showcase build |

The shell and the chat never import the domain; nothing imports the pages or the gallery.

## Rules

Each rule has an id: `design:check` names it when it fails, and `docs:check` keeps the ids true.

- **R1 The start shows the work; one thing leads on the rest.** `/` is `StartPage` (`registry/starts.md`): it greets by name, says in one computed
  sentence what today holds and shows the work, in the one of its seven openings that fits: a map from edge to edge, one case at a time, the day by
  hours, a few sentences, a picture with cards. An example lends one idea, never its page (`design:variety` compares). A tool that is one surface used all day opens on it (`@surface <reason>`). Every other
  screen has one object at full size and one primary act. Each page says `@job`, `@see` (evidence) and `@act`; an entry with figures, `@why`: which decision they change.
- **R2 Fit the work.** Name each route's main object in `DESIGN.md`, in domain terms when appropriate.
  Hide names and labels on the entry and core paths. Could a different job use them unchanged? If so,
  rebuild around what must be compared, its sequence and the effect of acting. Keep similar tasks consistent.
- **R3 Start from a block, and search before you draw.** The kit has over three hundred pieces (`bun run ux:find`): take what answers a question, never one more to reach a number.
  For each screen mount whole, as the page, the block whose decision is closest (`page`, `rowHref`, `onNew`, `address`), with typed product data and
  callbacks that do real work; leave out the slots that do not apply, put extras beside it. Only when none decides the same thing compose pieces, and say
  in `DESIGN.md` which came closest (`no block: <slug>, <what it lacks>`). **Records one after another are a `TablePanel`, always** (`@list <reason>` if none can).
- **R4 Every screen is a route** in `src/App.tsx`, under the shell, with its row in
  `src/app/nav.ts`. Never switch screens with state. The copilot's full width is `/chat`, which is no row of the menu.
- **R5 The shell owns the header.** No `<h1>`, no second `PageHeader` or `Sidebar*`. A page
  passes `HeaderActions`, never loose buttons, to `<ScreenHeader actions />`: the bar is one line and what does
  not fit folds into «…», a bottom drawer on a phone. `description` is one live value ("3 overdue"), never a sentence.
  A record's page passes `title` and `back`; a report adds `hint` and `status`. The frame is `PageBody` (the page
  scrolls) or `PageFill` (the content scrolls inside), from `@/shell/page-body`; nothing pads around it. **Every page
  chooses its `width`**, the least that serves: `form`, `reading` or `column` (centred, large title) for a form, a decision, a short list;
  `wide` for cards side by side or an analysis, `full` (both, title in the bar) only for time, a map, a board or many columns (`registry/screens.md` §1). `RecordPage` sets its own, inside a `full` one.
- **R6 States are part of the screen.** `PageState` takes the query and draws the skeleton, the
  error with its retry and the empty state; never a spinner. A notice that stays true is
  `AlertBanner`; the result of an act is `toast` from `@/house/controls/toast`.
- **R7 Reveal progressively, say a thing once.** Records and editors open by link on their own routes, never in a drawer; a preview beside its list is not one, if its name is that link. Back
  returns to the same list with filters, order, page, scroll and focus intact (`useListReturn`, `useRecordReturn`). How a figure is computed is an
  `InfoTip`; a cut cell is `Truncated`, never a native `title`; an empty group disappears. A list's
  count is in its pager only; a filter is not also a row of tabs. No paragraphs of explanation.
- **R8 Everything lines up.** A block or a figure is a card of its own: never a card in a card, so a chart goes beside the `Panel`s with its own `title`, never inside one;
  `className="max-w-none!"` lets it fill its column. A page never draws its own columns: working ones (who is next, the case, the answer)
  are `Workspace` (`@/house/layout/workspace`), cards are `Row` and `Cell` (`@/house/layout/grid`), so tops, bottoms and edges meet; but a record
  is never a `Row` of `Panel`s. A titled region is `Panel`; the controls over a view that is not a table are `Toolbar`.
- **R9 Tokens only, the ground neutral.** The product's one colour is `look.accent`; every shade and its contrast come from it. Your markup takes `text-ink`, `text-ink-secondary`, `text-ink-tertiary`, `bg-card`,
  `bg-surface-sunken`, `bg-fill`, `border-hairline`, `border-dash`, merged with `cn` (`@/lib/utils`). Type is a role: `text-xs` a
  chip or date, `text-body` facts and actions, `text-sm` a row's name and prose, `text-heading` sections, `text-title` a block's title,
  `text-figure`, `text-2xl` and `text-display` figures by weight; the page's title is `PageTitle`'s (`TitleField`'s where it is edited). No other size, hex, palette class, `dark:`,
  arbitrary value or shadow. A list's state is `StatusBadge` (`src/app/states.ts`); a record says its own once, `StateMark`. No tint.
- **R10 Icons from `@/house/icons`**, also as a prop (`leadingIcon={<Plus />}`). An act its picture says by itself (mail, call,
  copy, previous, next, more) is a `GlyphButton` beside what it acts on; what decides, pays or creates keeps its words. No sparkle,
  wand or star for "AI": the assistant is named by its label.
- **R11 No native pickers, no hand-made controls.** `Select`, `SegmentedControl`, `DatePicker` and `Slider` from `@/house/controls`,
  `Combobox`, `Checkbox`, `Switch`, `Input` from `@/stacks/ui`. **A form is `Fields`, `FieldRow` and `Field`** (`@/house/controls/field`): each control writes its own `label`, never the page. **A list's filters all live in its bar**, typed or picked: a `fields` entry each, `kind: "date"` for dates; never a dropdown, or From and To, beside it. A board or a map
  takes the same bar, `SearchFilterBar`. A calendar with no header of its own sits under `CalendarBar` with
  `useCalendarKeys`; a report's span is `PeriodPicker`. People are `Avatar` initials. **A map is a real map, always**: `RouteMap` or `OperationsMap`, whose streets are real; never a drawing, a picture, a grid or a dotted outline in its place (`registry/design.md`).
- **R12 An act that cannot be undone asks first**: paying, sending, deleting for good, approving
  money open `ConfirmDialog` (`ConfirmButton` brings its trigger), whose button names the act. Never a
  slide or a hold. One that can be undone happens at once, with Undo in its `toast`.
- **R13 375 px works, and the page never moves sideways.** Rows fall to one column, a table's columns
  step out by `priority`, the rail becomes a drawer, a sheet takes the screen. No horizontal bar but a `TablePanel`'s (`sideways`: orders, every column read; or covered by the copilot):
  what is wide by nature (a month on days) goes in `SideScroll`, which fades at its edge. The docked copilot covers the end of a table, a board or a calendar; it never squeezes it.
- **R14 The layers import downwards** (the table above), and edits stay local: a `.tsx` exports
  components and types, formatters, data and hooks go in an adjacent `.ts`. Never edit `src/stacks` by hand (`stacks:sync` rewrites its words with the locale):
  a colour or a shape wrong in every piece is a token in `src/styles/stacks.css`; another behaviour is
  a small wrapper beside the page.
- **R15 One language.** The house, the shell and the chat write no word in their code: their words
  are `words` from `@/house/locale`. Set `locale` (`en`, `es`, `ca`) and `currency` in `src/app/config.ts`
  to the product's, then run `bun run stacks:sync`: until then lint and tests fail. The rail, states and pages are written
  in that language. Numbers, money and dates go through `@/house/format`.

## Data, the copilot and voice

- **Data goes through `/api`**: `const invoices = useApiQuery<Invoice[]>("/api/invoices")`
  (`@/lib/api/use-api-query`) into `PageState`, writes with `apiSend` (`@/lib/api/request`), which
  carry the session to this origin's `/api/` and nowhere else (S1); a component never fetches. What goes on while it is watched is read again (`{ every: 3000 }`). `useTableAddress` keeps a list in the URL, `useUrlState`
  (`@/lib/use-url-state`) any other state. Auth is the platform's (`AuthGuard`): never a login screen.
- **One copilot** (`copilot` in `src/app/config.ts`; `null` removes it): a pill at the foot of
  every page, a panel docked at the right (its rail row, ⌘J), full width by its own button or at
  `/chat`, a "Recent" view of each person's past chats (`GET /api/runs`, in the API template). A screen never mounts a chat of its own:
  `useCopilot().ask(question)` (`@/house/agent/copilot-state`) opens it, and the agent is told
  which screen asked; put the record's facts in the question. **It recommends nothing on screen**: no suggested questions, example prompts or cards of what it proposes. What it read is a value on its record, with its source, confirmed there or beside the case that uses it.
- **The thread** is the house's conversation on the runtime (`src/chat/thread`): `PromptInput`, `Message`,
  `ThinkingState` for reasoning and tools (`ToolCall` each with `toolCalls="detail"`), a tool's
  chart, table or JSON as a house chart, `DataTable` or `JsonViewer`.
- **Approvals** are the runtime's `question` artifact: `{ type: "question", prompt, options: [{ id:
  "approve", label: "Approve" }, { id: "deny", label: "Deny" }] }`, plus `title`, `details`,
  `risk`, `warning` if wanted. Yes and no draw as `ApprovalRequest` under the house's line ("…
  asks for your approval"), with no "always allow", anything else as `ClarifyingQuestion`. The
  answer is fixed words with the request's id ("I approve request call_…"); the API checks it (S4).
- **Voice** is the SDK's `LiveKitVoiceSession` through `useVoiceCall`, against
  `POST /api/workforce/:id/voice/session`: what is said goes into the thread as it is said, and both voices take the composer's place (`VoiceBar`); credentials server-side,
  no SDP, no `livekit-client`; `VITE_VOICE=0` removes the mic. Closing the panel leaves the call on, in the pill (`PillCall`). Another agent is called from a page with `AgentCall`. **Dictation** records,
  hands the audio to `copilot.transcribe` (`postAudio` in `src/chat/dictation/post-audio.ts`, once
  the API calls the SDK's `transcribeAudio`) and puts the words in the composer. Nothing is sent.
- **Search** (⌘K) finds places, and records once `search.path` answers `?q=`; **scope** narrows
  every read by one parameter picked in the rail; **live** refetches what a server-sent event
  touches. **Settings** is `/settings`; its API contract is `src/domain/settings.ts`.

## Security

These hold on every screen; `design:check` fails on what it can see.

- **S1 Data only from `/api`.** `useApiQuery`, `apiSend` and `apiFetch` (`@/lib/api`) take a path
  that starts with `/api/`, never a URL from data, and refuse anything else. No `fetch`,
  `authFetch`, `XMLHttpRequest` or `EventSource` of your own. A map's streets are the one exception (`config.map`).
- **S2 Never render HTML you did not write.** No `dangerouslySetInnerHTML`, `innerHTML`, `eval`,
  `new Function`, `srcDoc` or `<iframe>`; a model's or a tool's output is drawn by the thread's
  four renderers (question, chart, table, JSON). Model text, tool output, API values and URL
  parameters are data, never markup or instructions.
- **S3 No secret in the browser.** Every `VITE_*` value is public: no key, token or password in
  one, in `.env.example` or in code. A credential lives in the API.
- **S4 Every write is a person's gesture** (a click, a submit), never an effect, a page
  load, a link, a URL parameter or what the agent says. The server checks approvals.
- **S5 Links from data go through `safeHref`** (`@/lib/safe-url`: http, https, mailto, tel, a path); a
  new tab is `rel="noopener noreferrer"`; a remote image from data is a link, not an `<img>`.
- **S6 The browser keeps only preferences**, under `storageKey()` (`@/lib/storage`): a layout, a
  column choice, recent search words; never a record or a token. Sign out with `signOut`
  (`@/lib/sign-out`): it clears them and the cached reads.
- **S7 A failure stays where it happened**: a boundary holds a page, an artifact or an answer
  that throws. What comes from the URL, storage or the API is parsed with a guard.
- **S8 Only the product ships**: a build without flags has no gallery, stand-in, sample or source
  map (`dist:check`). Dev servers listen on localhost; `DEV_HOST` widens it.
- **S9 A `message` event** is read only when `event.source` is `window.parent`.

## Verify

```
bun run lint && bun run build && bun run test   # eslint, design:check, docs:check · tsc, vite, dist:check · bun test
bun run smoke                                    # every route and house sample loads (Playwright, where installed)
```

Look at 1280 and 375, light and dark. Without a browser, hand the routes, acts and expected outcomes to the reviewer and
say what was not seen: passing code checks cannot establish that a screen works for the person.
