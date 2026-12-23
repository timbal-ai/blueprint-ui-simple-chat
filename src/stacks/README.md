# src/stacks

The base: 73 small open-source components (MIT, see `LICENSE`) in the house skin. Everything
larger, blocks included, is the house's own (`src/house`, listed in `src/house/catalog.ts`).

| Path | What it is |
|---|---|
| `ui/<slug>.tsx` | A component: props in, no data of its own. Imported as `@/stacks/ui/<slug>`. |
| `samples/<slug>.tsx` | A working use of each component that needs props. The gallery and the MCP show it. |
| `catalog.ts` | One row per component: what the search, the MCP and the gallery read. |
| `snapshot.json` | The language the components are in, and a checksum of their source. |

The look comes from `src/styles/stacks.css`, which points their token names at this app's roles.
Wrap a component that needs another behaviour; do not edit it on a product. `bun run stacks:sync`
puts them in the language and currency of `src/app/config.ts`. Nothing is downloaded.
