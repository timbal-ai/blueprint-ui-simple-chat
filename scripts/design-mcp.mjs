#!/usr/bin/env node
// Project-local, read-only MCP. stdout belongs exclusively to JSON-RPC.
import { statSync } from "node:fs";
import { isAbsolute } from "node:path";
import { parseArgs } from "node:util";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

import { direction } from "./catalogue/direction.mjs";
import { preview, savedPreview } from "./catalogue/preview.mjs";
import { compose, inspect, root, search } from "./catalogue/registry.mjs";
import { review } from "./catalogue/review.mjs";
import { flowNotes } from "./catalogue/search.mjs";

const { values } = parseArgs({ options: { "no-browser": { type: "boolean" }, "preview-dir": { type: "string" } } });
const directory = values["preview-dir"];
if (directory !== undefined && (!isAbsolute(directory) || !statSync(directory, { throwIfNoEntry: false })?.isDirectory())) {
  throw new Error("--preview-dir requires an existing absolute directory of approved samples.");
}
const visualMode = directory ? "saved" : values["no-browser"] ? "none" : "live";
const visualPolicy = {
  live: "Preview plausible candidates before committing to a composition.",
  saved: "Only pre-rendered reference PNGs are available. A missing sample is not a reason to start a browser.",
  none: "No browser or preview. Inspect contracts and hand the implemented routes and outcome to the visual reviewer.",
};
const server = new McpServer({ name: "blueprint-design", version: "1.1.0" }, {
  instructions: `Start with the user's decision, evidence and recovery. For a new product call direction before sketching. Use find_flows before choosing a composition. Search in English or Spanish. ${visualPolicy[visualMode]} Blocks, pieces and components are all this project's: import them with typed product data. Keep one shell and copilot.`,
});
/** An error reaches a model and its log: it names the file, never where this machine keeps it. */
const quiet = (error) => new Error(String(error?.message ?? error).replaceAll(root, ".").replaceAll(directory ?? root, "."));
const intent = z.string().trim().min(1).max(360);
const id = z.string().trim().min(1).max(100).regex(/^[a-z0-9][a-z0-9 :_-]*$/i)
  .describe("Catalogue ID such as block:payment-allocation, house:route-map or component:button. Not a path.");
const browse = {
  query: intent.optional().describe("Action and constraint, or a component name. Omit to browse by category."),
  category: z.string().trim().min(1).max(96).optional(),
  limit: z.number().int().min(1).max(30).optional(),
  offset: z.number().int().min(0).max(10000).optional(),
};
const annotations = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

function register(name, description, shape, handler) {
  server.registerTool(name, { description, annotations, inputSchema: z.strictObject(shape) }, async (args, extra) => {
    const { image, ...result } = await Promise.resolve().then(() => handler(args, extra)).catch((error) => { throw quiet(error); });
    const content = [{ type: "text", text: JSON.stringify(result) }];
    if (image) content.push({ type: "image", mimeType: "image/png", data: image.toString("base64") });
    return { content, structuredContent: result };
  });
}

register("find_flows", "Find interaction analogies without prescribing components or layouts. These are local patterns, not user research.",
  { query: intent }, ({ query }) => ({ analogies: flowNotes([query]) }));

register("direction", "For a product with no design yet: its opening, accent, menu, ground and corners, each in an order drawn for this product, and two examples to borrow an idea from. Take the first of each list that fits the work. Call it once, before sketching the first screen.",
  { product: intent.describe("The product and what it is for, in the brief's own words."), places: z.number().int().min(1).max(60).optional().describe("How many places its menu will have."), draw: z.number().int().min(1).max(20).optional().describe("Another order, when the person rejected where the first one led.") },
  direction);

register("search", "Search the hybrid registry or browse its categories. Three families: block (a whole piece of work), house (a piece to build with) and component (the small base).",
  { ...browse, kind: z.enum(["block", "component", "house"]).optional() }, search);

register("explore_blocks", "Find importable blocks by task, or those built with a particular piece.",
  { ...browse, uses: id.optional() }, (args) => search({ ...args, kind: "block" }));

register("inspect", "Read the actual contract, examples, related pieces and interaction outline. Request source or sample in pages of 100 lines.",
  { id, section: z.enum(["contract", "source", "sample"]).optional(), offset: z.number().int().min(0).max(100000).optional() },
  ({ id, section, offset }) => inspect(id, section, offset));

register("compose", "Compare implementation options per region, with links between blocks and the pieces they use. Pass one intent per region, not a whole brief.",
  { regions: z.array(intent).min(1).max(6) }, ({ regions }) => ({ regions: compose(regions) }));

register("review", "Check the current project's page-local imports, structures and block citations against an intent. Static evidence only, not a visual verdict.",
  { route: z.string().trim().startsWith("/").max(160).optional().describe("Literal route from App.tsx (default /)."), intent: intent.optional() },
  ({ route, intent }) => review(route, intent));

if (visualMode !== "none") {
  let rendering = false;
  const description = directory
    ? "Read an approved catalogue PNG by ID. No live browser or product screenshots."
    : "Render a catalogue example as a PNG using the local gallery and a fresh browser context. Accepts catalogue IDs only.";
  register("preview", description,
    { id, width: z.union([z.literal(375), z.literal(768), z.literal(1280)]).optional(), theme: z.enum(["light", "dark"]).optional() },
    async ({ id, width, theme }, { signal }) => {
      if (directory) return savedPreview(directory, id, width, theme);
      if (rendering) throw new Error("A preview is already rendering. Request one at a time.");
      rendering = true;
      try {
        return await preview(id, width, theme, signal);
      } finally {
        rendering = false;
      }
    });
}

await server.connect(new StdioServerTransport());
