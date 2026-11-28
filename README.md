# Timbal Blueprint UI

The starting point for every UI built on the Timbal platform: Timbal's own design system
(the platform's buttons, radii, icons, type and motion, inside the inset shell) on the
Timbal runtime (`@timbal-ai/timbal-react` for chat, streaming, uploads, artifacts and auth;
`@timbal-ai/timbal-sdk` for voice).

The components are source in this repo, shadcn-style: Radix underneath, Tailwind v4 on top,
one theme in `src/styles`. There is no component library to upgrade and nothing vendored
from a third party.

## Run

```
bun install
bun run dev:fake      # vite + a fake Timbal API (:5301), with the catalogue and the examples mounted
bun run dev           # vite only: "/" (placeholder), "/chat", "/settings"
bun run lint          # eslint + design:check
bun run build         # tsc + vite
bun run screenshots   # every route at 1280 and 375, light and dark → screenshots/
```

Environment: copy `.env.example` to `.env`. `bun run dev:fake` needs no backend
(`scripts/fake-api.mjs`: three agents, stored conversations, streaming with tools and
artifacts, in-memory settings; a prompt containing "slow" or "fail" exercises the running and
error states). Point `VITE_API_PROXY_TARGET` at a real API, or run `timbal start`, to stream
for real.

`/` is a placeholder on a fresh scaffold. Decide the product's first screen in `DESIGN.md`,
build it in `src/pages/`, point the index route at it and delete
`src/pages/placeholder-page.tsx`.

Sign-in is the platform's: `AuthGuard` sends signed-out users to the Timbal login page and
back. The app has no login screen of its own.

## How it is organised

Four layers, one folder each. The rule that keeps generated apps from all looking alike is
that only two things are ever whole screens.

| Layer | Folder | What it is |
|---|---|---|
| 1. Primitives and theme | `src/ui`, `src/styles`, `src/shell` | Buttons, fields, menus, sheets, icons, type, motion and the inset shell. Fixed: this is what makes an app look like Timbal. |
| 2. Blocks | `src/blocks` | The main resource. Pieces with typed props and their loading, empty and error states: table, filters, board, calendar, map with its list, charts, record sheet, activity feed, action list, form section, chat thread, assistant panel, voice call. Named by what they do, never by domain. |
| 3. Archetypes | `src/archetypes` | Skeletons of a screen, with slots and no content: list-detail, board, map-list, schedule, monitor, conversation, record, queue. |
| 4. Templates | `src/templates` | Complete screens, only where every app should be the same: chat and settings. |

A domain (HR, CRM, fleet, analytics) is not a template. It is a five-line recipe in
`registry/recipes.md` that says which archetype and blocks each of its jobs takes.

```
AGENTS.md            the rules for agents          DESIGN.md   the direction of this product
registry/            INDEX.md (the decision and the rules) · recipes.md · screens.md
                     components.md + registry.json (generated from the source)
src/ui               primitives                    src/styles  theme, tokens, motion
src/shell            the inset shell, rail, header, nav
src/blocks           blocks                        src/archetypes  screen skeletons
src/templates        chat, settings                src/pages   the product's screens
src/examples         six example products          src/gallery the catalogue (both showcase only)
src/lib              api hooks, formatting, dates, motion
scripts/             design-check · registry-build · screenshots · fake-api
```

## The showcase

`bun run dev:fake` sets `VITE_SHOWCASE=1`, which mounts two things a product never ships:

- `/gallery`: the primitives, the blocks, the archetypes and the settings template, each in
  every one of its states.
- `/examples/*`: six products built from the same pieces (approvals, pipeline, dispatch,
  bookings, people, reports), to show how far apart they land. They are illustrations of
  range, not starting points: `design:check` fails a page that is a near-copy of one.

## The checks

`bun run design:check` (part of `lint`) reads the code and fails on: an `<h1>` above the
shell, a colour or size outside the tokens, a block that fetches, an archetype with content,
UI imported from the runtime package's own kit, a routed page without its decision (`@job`
and `@archetype` on the default export), an entry route that opens on metrics without a
reason, a `DESIGN.md` that is empty or disagrees with the entry page, and a `registry/` that
has drifted from the source. It also runs the platform's `timbal-ui-lint --strict`, the lint
the composer's stop hook applies to every file a turn changes, so nothing in the blueprint
can bounce a turn.

`bun run registry:build` regenerates `registry/components.md` and `registry/registry.json`
from the JSDoc and the props types. Run it after adding or changing a block, an archetype or
a template.

`bun run screenshots` needs Playwright, which is not a dependency of the app:
`bun add -d playwright && bunx playwright install chromium`. Add `-- --fake --showcase` to
shoot the examples and the catalogue with data.

## Working with the Timbal SDK

**Data.** Everything goes through `/api` with `authFetch`. `useApiQuery` (`src/lib/api`)
reads and hands back `data`, `isLoading` and a `blockError` in the shape every block takes;
`apiSend` writes.

**Chat.** `src/templates/chat` is the chat page: the thread, the history in the rail, the
agent menu when the backend has several, and the voice call beside the composer.
`ChatThread` puts a thread inside any screen and `AssistantPanel` opens one beside a screen.
All three are the runtime's thread wearing this app's look; none of them reimplements
messages, streaming or uploads.

**Voice.** `VoiceCall` (`src/blocks/voice-call`) is a button that becomes the call bar. It
runs the SDK's `LiveKitVoiceSession` (`@timbal-ai/timbal-sdk/voice/livekit`, SDK 0.18.0)
and gets its connection from the API blueprint's authenticated
`POST /api/workforce/:id/voice/session`:

```tsx
<VoiceCall agentId={workforceId} agentName="Support" />
```

`useVoiceCall({ agentId })` returns the call's state (`status`, `mode`, `turns`, `muted`,
`start`, `end`, `toggleMute`, `resumeAudio`, `level`) for a screen that places the button
and the bar itself, as the chat template does. The hook starts from a click, refuses a second
start, ends the session on unmount, and tells apart a browser without microphone support, a
denied microphone, an agent with no voice and a dropped call. `ready` is the SDK's: the
microphone was published and Timbal emitted `session_started`. With no greeting configured
the bar says "Ready — start speaking". Set `VITE_VOICE=0` to remove the button from the chat.

The API project needs SDK >= 0.18.0 and that route; platform keys stay on the backend. The
fake API answers the route with a 404, so the call bar shows its "not available" state there:
a real spoken round trip can only be checked against a real backend.

**Settings.** `src/templates/settings` works without a backend for the account and the theme.
Notifications, the workspace and its members read and write `/api/settings` and
`/api/settings/members`; the contract is at the top of `settings-api.ts`, and each section
shows its error state until the API provides it.

**Maps.** `PlaceMap` draws with MapLibre. The style URLs and the provider key come from
`VITE_MAP_STYLE_LIGHT`, `VITE_MAP_STYLE_DARK` and `VITE_MAP_API_KEY`; unset, it uses CARTO's
keyless basemaps, whose terms you should read before a commercial launch.

## Adding to it

- **A screen:** a file in `src/pages/`, a `<Route>` in `src/App.tsx`, a row in
  `src/shell/nav.ts`.
- **A block:** `src/blocks/<name>/<name>.tsx` with a props type that extends
  `BlockStateProps`, a JSDoc that says its job, an `@avoid` and an `@example`, a demo in
  `src/gallery/demos/blocks/`, then `bun run registry:build`.
- **A primitive from shadcn:** `components.json` points the CLI at `src/ui`. A component
  added that way arrives with shadcn's default look and lucide icons: restyle it to the
  tokens in `src/styles` and take its icons from `src/ui/icons` before using it.

## Licences

Code: Apache-2.0. Inter: SIL Open Font License 1.1 (`src/assets/fonts/inter/OFL.txt`).
Icons: Nucleo UI Essential (`nucleo-ui-essential-outline-18`), under Nucleo's licence; check
that it covers your distribution before publishing a product built on this.

## For agents

Read `AGENTS.md`, then `registry/INDEX.md`. Decide the first job and its archetype, write it
in `DESIGN.md`, then build.
