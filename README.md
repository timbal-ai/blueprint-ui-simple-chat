# Timbal Blueprint UI · ui-v4

The Timbal shell, one copilot and `/settings`. The [local design MCP](registry/mcp.md) combines
The house: our own blocks, pieces and controls, over 73 small MIT components. No page templates.
Start with `AGENTS.md` and `registry/INDEX.md`. Sketch the flow, preview real options, decide in `DESIGN.md`.

```
bun install && bun run dev:ui   # no API, no sign-in: typed stand-in answers
bun run dev                     # the real API (VITE_API_PROXY_TARGET, or `timbal start`), the platform's sign-in
bun run ux:find allocate payment across invoices       # optional local interaction notes
bun run stacks:find allocate payment across invoices   # compare implementations before deciding
bun run stacks:show payment-allocation   # contract, working sample and what it is built with
bun run dev:showcase            # optional reference gallery for visual review at /gallery
bun run lint && bun run build && bun run test
```

Local overrides: `.env.example`. Hosted under `ui/`: [Composer](registry/composer.md) and `bun run composer:check`.

Spanish: set `locale: "es"` and e.g. `currency: "EUR"` in `src/app/config.ts`, then
`bun run stacks:sync` to put the base components in it. Nothing is downloaded and there is no key.

## Licences

Code: Apache-2.0, except `src/stacks/ui`: 73 components from the free, MIT-licensed set of
UI Stacks (© Meya Lab Studio), with our changes; the notice is `src/stacks/LICENSE`. Inter: SIL Open Font License 1.1
(`src/assets/fonts/inter/OFL.txt`). Check Nucleo's licence for `nucleo-ui-essential-outline-18`
before distribution. Builds using MapLibre include `licenses/maplibre-gl.txt`; retain it
along with any attribution required by your cartography.
