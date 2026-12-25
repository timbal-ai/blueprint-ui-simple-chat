# Timbal Blueprint UI · ui-v4

One shell, one copilot and the house: our own blocks, pieces and controls over 73 small MIT components.
No page templates. An agent starts with `AGENTS.md`; a person can start here.

```
bun install && bun run dev:ui   # no API, no sign-in: typed stand-in answers
bun run dev                     # the real API (VITE_API_PROXY_TARGET, or `timbal start`), the platform's sign-in
bun run ux:find allocate payment across invoices       # optional local interaction notes
bun run stacks:find allocate payment across invoices   # compare implementations before deciding
bun run stacks:show payment-allocation   # contract, working sample and what it is built with
bun run dev:showcase            # optional reference gallery for visual review at /gallery
bun run lint && bun run build && bun run test
```

## Where things are

```
AGENTS.md          the rules of the kit (CLAUDE.md points to it)
DESIGN.md          this product's decisions: what leads the first screen, what was left out
registry/          the guides: INDEX (start), screens, design, jobs, recipes, mcp, composer (for a host)
scripts/
  design-mcp.mjs   the MCP server, `blueprint-design`: local, read-only, no key
  catalogue.mjs    the same index from a terminal
  catalogue/       that index: what exists, its search, contracts and pictures
  checks/          what a page is measured against; `*-check.mjs` and `check-*.mjs` run it
src/
  app/  domain/  pages/     yours: settings and navigation, data and stand-ins, screens
  house/                    blocks, pieces and controls, one folder per job
  shell/  chat/  lib/       the frame, the copilot, the API and the address
  stacks/ui/                the 73 base components (never edited)
  styles/                   tokens and the faces a utility cannot draw
  gallery/                  every piece running, only in `dev:showcase`
tests/             blocks, controls, figures, shell, kit (the MCP, the catalogue and the checks)
evaluation/        briefs to judge what a builder makes, outside the app
```

Local overrides: `.env.example`. Hosted under `ui/`: [Composer](registry/composer.md) and `bun run composer:check`.

Spanish or Catalan: set `locale: "es"` or `"ca"` and e.g. `currency: "EUR"` in `src/app/config.ts`, then
`bun run stacks:sync` to put the base components in it. Nothing is downloaded and there is no key.

## Licences

Code: Apache-2.0, except `src/stacks/ui`: 73 MIT components with our changes; keep their
notice, `src/stacks/LICENSE`, in every copy. Inter: SIL Open Font License 1.1
(`src/assets/fonts/inter/OFL.txt`). Check Nucleo's licence for `nucleo-ui-essential-outline-18`
before distribution. Builds using MapLibre include `licenses/maplibre-gl.txt`; retain it
along with any attribution required by your cartography.
