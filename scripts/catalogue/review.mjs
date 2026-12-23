import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { BASICS, designRows, pageUsage, productRoutes, repeatedStructures } from "../checks/product-pages.mjs";
import { entries, root, search } from "./registry.mjs";

const src = join(root, "src");
const read = (file) => readFileSync(file, "utf8");

/** Evidence for a human/visual review, not a score. Always re-read the current product. */
export function review(route = "/", intent) {
  const pages = productRoutes(read(join(src, "App.tsx"))).flatMap(({ route, module }) => {
    if (!/^pages\/[\w/-]+$/.test(module)) return [];
    const path = join(src, `${module}.tsx`);
    return existsSync(path) ? [{ route, path }] : [];
  });
  const current = pages.find((page) => page.route === route);
  if (!current) throw new Error(`Use a literal page route from App.tsx: ${pages.map((page) => page.route).join(", ")}`);
  const screens = new Map();
  for (const { path } of pages) if (!screens.has(path)) screens.set(path, pageUsage(src, path));
  const screen = screens.get(current.path);
  const code = read(current.path);
  const decision = designRows(read(join(root, "DESIGN.md"))).get(route);
  const job = intent || (decision?.object === "empty" ? undefined : /@job\s+([^\n*]+)/.exec(code)?.[1]?.trim() || decision?.object);
  const components = [...screen.imports].filter((name) => name.startsWith("@/stacks/ui/")).map((name) => name.split("/").pop());
  const house = entries.filter(({ kind, row }) => kind === "house" && screen.imports.has(row.from)).map(({ id }) => id);
  const references = entries.filter(({ kind, slug }) =>
    kind === "block" && decision?.pieces.split(/[^a-z0-9-]+/i).includes(slug),
  ).map(({ id }) => id);
  const similar = repeatedStructures(pages, screens).find(([, routes]) => routes.includes(route))?.[1] ?? [];
  const questions = [];
  if (!job) questions.push("This is a placeholder. Supply an intent to compare real options before building.");
  if (route === "/") questions.push("Name the one object that leads this screen and its one act. Would a newcomer say the same in three seconds? Put another product's nouns in: if it still works, it is the usual home and not this product's.");
  if (screen.structure.includes("MetricStrip") && screen.regions.includes("TablePanel")) {
    questions.push("Figures and a table compete here. What decision needs both on arrival? Can the second wait?");
  }
  if (similar.length) questions.push(`Same JSX structure as ${similar.filter((other) => other !== route).join(", ")}. Are the decisions really equivalent?`);
  if (!references.length && components.every((slug) => BASICS.has(slug))) {
    questions.push("Only basic controls or none. Compare a working block with the current interaction before writing more local UI.");
  }
  const used = new Set([...components.map((slug) => `component:${slug}`), ...house, ...references]);
  const options = job ? search({ query: job }).items.filter(({ id }) => !used.has(id)).slice(0, 5) : [];
  return {
    route, job, structure: screen.structure, imports: { components, house }, citedBlocks: references,
    alternatives: options, questions,
    limits: "Static page-local imports and declared references only. Neither proves adaptation. Compare actual first viewport, decision and recovery at 1280 and 375, including docked copilot. Test effects separately.",
  };
}
