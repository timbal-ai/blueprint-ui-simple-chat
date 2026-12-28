import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { productRoutes } from "./checks/product-pages.mjs";

// Exercise the wire protocol from outside the project, not by importing the
// handlers. The default run needs no browser or server already listening.
const client = new Client({ name: "blueprint-check", version: "1.0.0" });
const root = resolve(import.meta.dirname, "..");
const { values } = parseArgs({ options: {
  "no-browser": { type: "boolean" }, "visual": { type: "boolean" }, "preview-dir": { type: "string" },
} });
const saved = values["preview-dir"];
const hosted = values["no-browser"] || saved !== undefined;
assert.ok(!(hosted && values.visual), "--visual is for live previews only");
const args = [join(root, "scripts/design-mcp.mjs")];
if (hosted) args.push("--no-browser");
if (saved !== undefined) args.push("--preview-dir", saved);
const transport = new StdioClientTransport({
  command: process.execPath,
  args,
  cwd: hosted ? dirname(root) : tmpdir(),
});
const call = (name, args) => client.callTool({ name, arguments: args });
async function checked(name, args) {
  const result = await call(name, args);
  assert.ok(!result.isError, `${name}: ${result.content[0]?.text}`);
  assert.deepEqual(JSON.parse(result.content[0].text), result.structuredContent);
  return result;
}

try {
  await client.connect(transport);
  const { tools } = await client.listTools();
  const expected = ["compose", "direction", "explore_blocks", "find_flows", "inspect", "review", "search"];
  if (!hosted || saved) expected.push("preview");
  assert.deepEqual(tools.map(({ name }) => name).sort(), expected.sort());
  assert.equal(client.getServerVersion().name, "blueprint-design");
  assert.ok(tools.every(({ annotations }) => annotations.readOnlyHint));
  for (const [name, args] of [
    ["inspect", { id: "../../.env" }],
    ["inspect", { id: "metric-strip" }],
    ["search", { kind: "template" }],
    ["search", { limit: 20000 }],
    ["search", { query: "a".repeat(400) }],
    ["explore_blocks", { uses: "../table-panel" }],
    ["preview", { id: "button", url: "https://example.com" }],
    ["preview", { id: "house:use-now" }],
    ["compose", { regions: [] }],
    ["review", { route: "/../../.env" }],
  ]) assert.equal((await call(name, args)).isError, true, `Unexpected success: ${name} ${JSON.stringify(args)}`);
  const get = async (name, args) => (await checked(name, args)).structuredContent;
  const drawn = await get("direction", { product: "a choir" });
  assert.deepEqual(drawn, await get("direction", { product: "a choir" }));
  assert.ok(drawn.opening.length > 5 && drawn.accent.every(({ hex }) => /^#[0-9a-f]{6}$/.test(hex)));
  const { analogies } = await get("find_flows", { query: "traspaso entre almacenes" });
  assert.ok(analogies.some((note) => note.includes("source balance")));
  assert.equal((await get("search", { query: "repartir un cobro entre facturas" })).items[0].id, "block:payment-allocation");
  assert.ok((await get("explore_blocks", { uses: "house:confirm-dialog" })).items.some((item) => item.id === "block:payment-allocation"));
  const block = await get("inspect", { id: "payment-allocation" });
  assert.equal(block.from, "@/house/record/payment-allocation");
  assert.ok(block.props && block.example && block.outline.length && block.related.some((link) => link.id === "house:confirm-dialog"));
  assert.ok((await get("inspect", { id: "PaymentAllocation", section: "sample" })).code.includes("<PaymentAllocation"));
  const { regions } = await get("compose", { regions: ["stopped work by reason", "locate vehicles on map"] });
  assert.deepEqual(regions.map((region) => region.options[0].id), ["block:blocked-work", "house:route-map"]);
  // Generated apps may redirect / to a literal product route.
  const pages = productRoutes(readFileSync(join(root, "src/App.tsx"), "utf8"));
  const route = pages.find((page) => page.route === "/")?.route ?? pages[0]?.route;
  if (route) assert.equal((await get("review", { route })).route, route);
  if (hosted && !saved) {
    assert.equal((await call("preview", { id: "component:button" })).isError, true);
  }
  if (values.visual || saved) {
    const out = join(root, "screenshots", "registry");
    if (!saved) mkdirSync(out, { recursive: true });
    for (const id of ["component:approval-request", "block:payment-allocation", "house:route-map"]) {
      for (const [width, theme] of [[1280, "light"], [375, "dark"]]) {
        const { content, structuredContent } = await checked("preview", { id, width, theme });
        assert.equal(structuredContent.source, saved ? "saved" : "live");
        assert.equal(content[1].mimeType, "image/png");
        const bytes = Buffer.from(content[1].data, "base64");
        assert.equal(bytes.toString("hex", 0, 8), "89504e470d0a1a0a");
        assert.ok(bytes.readUInt32BE(16) > 200 && bytes.readUInt32BE(20) > 100);
        const file = `${id.replace(":", "-")}-${width}-${theme}.png`;
        if (saved) assert.deepEqual(bytes, readFileSync(join(saved, file)));
        else {
          writeFileSync(join(out, file), bytes);
          console.log(join(out, file));
        }
      }
    }
  }
  console.log(`MCP: ${tools.length} tools; stdio and validation passed.`);
} finally {
  await client.close();
}
