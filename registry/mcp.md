# Blueprint Design — one registry, two clients

`blueprint-design` is a local stdio MCP server, not an app feature or the vendor's service.
After `bun install --frozen-lockfile`, use Node 22.18+ or 24+. The workspace configuration is
`.cursor/mcp.json`. Enable it in the host for this trusted workspace. Elsewhere, launch `node`
with the absolute path to `scripts/design-mcp.mjs` as its only argument. No HTTP endpoint,
key or download. Restart after editing catalogue metadata.

## Hosted project (`ui/` below the workspace root)

Do not assume discovery of a nested `.cursor/mcp.json`. A host explicitly launches
`node ui/scripts/design-mcp.mjs --no-browser` **inside its isolated project environment**.
This advertises seven tools, no `preview`. Never start arbitrary tenant code on a privileged host.
To also serve saved samples add `--preview-dir /absolute/read-only/registry` at launch.
Only approved `<kind>-<slug>-<width>-<theme>.png` files from the same blueprint revision
belong there. Missing images fail without launching a live renderer. A directory by itself
also selects saved-only mode. `node ui/scripts/check-composer.mjs` tests browserless stdio.
The CLI below runs from `ui/`; skip `design:preview` and browser scripts when prohibited.
Hand off product inspection separately. See `registry/composer.md`.

Use the same index without an MCP host (`design:direction` first, for a new product):

```
bun run design:direction "bookings of a climbing gym"
bun run ux:find "catch up since last visit"
bun run stacks:find "bienvenida copiloto acciones rápidas"
bun run stacks:find --kind=block "approve expenses"
bun run design:compose "daily overview" "locate vehicles" "pending approvals"
bun run stacks:show block:payment-allocation house:record-page component:button
bun run design:preview block:payment-allocation 1280 light
bun run design:review /
```

1. `find_flows({query})` returns analogies about the work, not page types. Sketch first.
2. `search({query})` ranks English or Spanish actions. Search one region at a time. Leave
   `query` out to browse counts, then use `category`, `kind`, `limit` and `offset` (`next`).
   Three families: `block` (a whole piece of work), `house` (a piece to build with) and
   `component` (the small base). IDs are namespaced because `component:metric-strip` and
   `house:metric-strip` have different contracts. Check `notes` and `unmatched` for gaps.
3. `explore_blocks({uses:"signature-pad"})` finds blocks by the pieces they use. Or pass a
   `query` to find a workflow. `compose({regions:["…","…"]})` returns options and their
   actual connections, not a page template. Local ranking uses names, aliases, descriptions,
   bilingual intent terms and curated jobs; it does not call an embedding or translation service.
4. `preview({id,width:375,theme:"dark"})` returns a PNG of a synthetic sample
   (viewport 375/768/1280, light/dark; source `live` or `saved`). Local rendering uses
   a temporary loopback gallery, a fresh Playwright context and local Chromium or Chrome.
   Requests outside the gallery origin and to `/api/` are blocked. Helpers without a sample
   have no preview. CLI screenshots are in the ignored `screenshots/registry/` directory.
5. `inspect({id})` returns the contract or block outline, source path and related pieces.
   `section:"sample"` or `"source"` pages through actual code with zero-based line `offset`.
   `reuse` = typed import, blocks included. `reference` = respect the stated platform
   boundary. Never import a sample: it shows the shape of the data, not your data.
6. `review({route:"/",intent:"…"})` checks the current workspace's routed JSX and design
   record, not arbitrary files. The intent is optional. Imports are not proof of use; check
   first viewport, transitions and outcomes in the browser (`registry/design.md` §1).

`node scripts/check-design-mcp.mjs --visual` runs an official SDK client and checks all seven
tools including renders. Omit the flag to test the protocol without a browser. Catalogue
terms live in `scripts/catalogue/words.mjs` and `scripts/catalogue/synonyms.mjs`. Product
locale and translation of UI text are independent of search (`scripts/locales/es.mjs`).
