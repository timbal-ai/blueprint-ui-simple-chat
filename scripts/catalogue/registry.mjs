import { existsSync, readFileSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { BLOCKS } from "./blocks.mjs";
import { outlineOf } from "./outline.mjs";
import { analyse, modelTypes, signatures } from "./props.mjs";
import { houseCatalog, jobRows, stacksRows } from "./rows.mjs";
import { choices, entriesOf, fold, identifier, noticesFor, rank } from "./search.mjs";

export const root = resolve(import.meta.dirname, "../..");
const house = await houseCatalog();
const jobs = jobRows();
export const entries = entriesOf(stacksRows(), house.rows, house.jobs);
const ids = new Map(entries.map((entry) => [entry.id, entry]));
const blocks = entries.filter((entry) => entry.kind === "block");
const relativePath = (file) => relative(root, file).replaceAll("\\", "/");

// Never take a file or route from a tool argument. A slug can name both a
// house piece and a base component, each with its own contract.
export function resolveEntry(value) {
  const asked = value.toLowerCase();
  if (ids.has(asked)) return ids.get(asked);
  // The family is easy to guess wrong ("block:decision-queue" is a house piece): the name decides, the answer carries the real id.
  const id = asked.replace(/^(?:block|house|component):/, "");
  const file = (entry) => entry.row.from?.split("/").at(-1);
  const tries = [(entry) => entry.slug === id, (entry) => entry.aliases.includes(identifier(id)), (entry) => file(entry) === id];
  const matches = tries.map((test) => entries.filter(test)).find((found) => found.length) ?? [];
  if (matches.length === 1) return matches[0];
  if (matches.length) throw new Error(`Ambiguous name. Choose ${matches.map((entry) => entry.id).join(" or ")}.`);
  throw new Error(`Unknown piece: ${value}. Search by action or browse a category.`);
}

export function galleryPath({ kind, slug, row }) {
  if (kind === "component") return `/gallery/components/${slug}`;
  return row.sample ? `/gallery/house/${slug}` : null;
}

function guidance(entry) {
  const ref = BLOCKS[entry.slug];
  if (entry.kind === "block" && (ref?.reserved || ref?.integrate)) return ref.reserved ? `Platform boundary: ${ref.reserved}.` : ref.integrate;
  if (entry.slug === "context-meter") return "Use measured parts and the actual context limit (>0), not the sample counts. The blueprint does not supply these. PromptInput has its own contextPercent/contextDetail; do not draw two rings.";
  if (entry.slug === "prompt-input") return "The shell already owns the composer. Pass a measured contextPercent and contextDetail only with real usage. PromptBox starts a conversation but does not expose these props.";
  if (entry.slug === "route-map") return "Supply local geography and actual coordinates. No online street tiles or geocoding. Keep freshness and a keyboard-accessible location list alongside live tracking.";
  if (entry.slug === "operations-map") return "Use a complete snapshot with epoch milliseconds, unique ids, real WGS84 geography and its credit. Events refer to item ids. Earlier snapshots enable replay. Live updates and confirmed actions belong to the host.";
  if (/^(sidebar-|app-switcher$|page-header$|bottom-tab-bar$)/.test(entry.slug)) return "The shell owns navigation and page titles; study the interaction only.";
  if (["side-sheet", "bottom-sheet", "record-detail"].includes(entry.slug)) return "Records and editors have their own routes. Do not put them in a sheet.";
}

/** What lets a piece be a real screen or link to one, read from its own props. */
const SCREEN = {
  page: "`page` when it is the screen: the page's header names it",
  rowHref: "`rowHref` links each record to its own route",
  itemHref: "`itemHref` links each record to its own route",
  cellHref: "`cellHref` links each cell to its own route",
  onNew: "`onNew` goes to the route that creates",
  onEdit: "`onEdit` goes to the route that edits",
  address: "`address` keeps search, filters, order and page in the URL (useTableAddress)",
  onFiltersChange: "`filters` and `onFiltersChange` keep the filters in the URL (useUrlState)",
};
const screens = new Map();
function screenOf(entry) {
  if (entry.kind === "component") return [];
  if (!screens.has(entry.id)) {
    const code = read(paths(entry).source) ?? "";
    screens.set(entry.id, Object.keys(SCREEN).filter((prop) => new RegExp(`^\\s+${prop}\\?:`, "m").test(code)));
  }
  return screens.get(entry.id);
}

function summary(entry, hit) {
  const { id, name, kind, slug, category, text } = entry;
  return {
    id, name, category, kind,
    use: (kind === "block" && BLOCKS[slug]?.reserved) || /^(sidebar-|app-switcher$|page-header$|bottom-tab-bar$|copilot-pill$)/.test(slug) ? "reference" : "reuse",
    purpose: (kind === "block" && BLOCKS[slug]?.job) || text,
    guidance: guidance(entry),
    routes: entry.kind === "block" && screenOf(entry).length ? screenOf(entry) : undefined,
    preview: galleryPath(entry),
    matched: hit?.matches,
  };
}

export function search({ query = "", kind, category, limit = 10, offset = 0, uses } = {}) {
  const part = uses && resolveEntry(uses);
  const pool = entries.filter((entry) =>
    (!kind || entry.kind === kind) && (!category || fold(entry.category) === fold(category)) &&
    (!part || (entry.kind === "block" && partsOf(entry).has(part.id))),
  );
  if (!query.trim()) {
    const categories = {};
    for (const entry of pool) categories[entry.category] = (categories[entry.category] ?? 0) + 1;
    const page = pool.slice(offset, offset + limit);
    return { total: pool.length, categories, items: page.map((entry) => summary(entry)), next: offset + limit < pool.length ? offset + limit : null };
  }
  const key = identifier(query.trim());
  const exact = pool.filter((entry) => entry.id === query.trim().toLowerCase() || entry.aliases.includes(key));
  if (exact.length) {
    // "ContextMeter" is a lookup, not a request for every kind of meter.
    const fullName = exact.filter((entry) => identifier(entry.slug) === key);
    const found = fullName.length ? fullName : exact;
    return {
      total: found.length, next: offset + limit < found.length ? offset + limit : null,
      items: found.slice(offset, offset + limit).map((entry) => summary(entry)),
      notes: noticesFor([query]).map(({ text }) => text), alternatives: [], suggestions: [],
    };
  }
  const result = rank(pool, jobs, [query]);
  const candidates = choices(result, pool.length);
  const notes = noticesFor([query]).map(({ text }) => text);
  const best = candidates[0];
  const unmatched = result.terms.map(({ word }) => word).filter((word) => !best?.matches.includes(word));
  // A long brief matching only one generic term isn't evidence of fit. Offer
  // narrower searches rather than filling the answer with false positives.
  const partial = best && (!best.primary || best.primary * 2 < result.terms.length || (best.primary === 1 && unmatched.length));
  const shortlist = partial && best.matched < 2 && result.terms.length > 3 ? [] : candidates;
  if (!shortlist.length) notes.push("No reliable match. Retry with a shorter action, or compose the missing interaction locally.");
  else if (partial) notes.push("Partial match only. Check the missing constraints before using this. Split the request into smaller actions.");
  const hits = shortlist.slice(offset, offset + limit);
  return {
    total: shortlist.length,
    next: offset + limit < shortlist.length ? offset + limit : null,
    items: hits.map((hit) => summary(hit.entry, hit)),
    notes, unmatched,
    alternatives: kind || part || !shortlist.length ? [] : result.jobs.slice(0, 3),
    suggestions: result.missed.filter(({ near }) => near.length).slice(0, 3),
  };
}

function paths(entry) {
  const { kind, row, slug } = entry;
  if (kind === "component") return { source: join(root, "src/stacks", row.file), sample: join(root, "src/stacks/samples", `${slug}.tsx`) };
  const base = join(root, "src", row.from.replace(/^@\//, ""));
  return {
    source: [".tsx", ".ts", "/index.ts"].map((ext) => base + ext).find(existsSync),
    sample: join(root, "src/gallery/house", `${slug}.tsx`),
    model: `${base}-model.ts`,
  };
}

const byImport = new Map(entries.map((entry) => [entry.kind === "component" ? `@/stacks/${entry.row.file.replace(/\.tsx?$/, "")}` : entry.row.from, entry.id]));
const used = new Map();

/** The catalogued pieces a block is really built with: its own imports and those of its sample, read from the source. */
function partsOf(entry) {
  if (!used.has(entry.id)) {
    const files = paths(entry);
    const code = [files.source, files.sample].map((file) => read(file) ?? "").join("\n");
    used.set(entry.id, new Set([...code.matchAll(/from "(@\/(?:stacks|house|chat)\/[^"]+)"/g)].map((match) => byImport.get(match[1])).filter((id) => id && id !== entry.id)));
  }
  return used.get(entry.id);
}

// Alternatives are edges, not redirects. One with an absent end is left out.
function related(entry) {
  const { kind, slug, row } = entry;
  const links = [];
  function link(name, relation) {
    for (const id of name.includes(":") ? [name] : ["house", "block", "component"].map((family) => `${family}:${name}`)) {
      if (ids.has(id) && id !== entry.id && !links.some((known) => known.id === id)) return links.push({ id, relation });
    }
  }
  if (kind === "block") for (const id of partsOf(entry)) link(id, "built with");
  if (kind === "component") for (const block of blocks) if (partsOf(block).has(entry.id)) link(block.id, "appears in");
  for (const name of row.instead ?? []) link(name, "compare contracts");
  for (const name of row.with ?? []) link(name, "pairs with");
  for (const [name, relation] of Object.entries(row.compare ?? {})) link(name, relation);
  for (const piece of house.rows) {
    if (piece.slug === slug) continue;
    if (piece.compare?.[slug]) link(piece.slug, piece.compare[slug]);
    else if (piece.instead?.includes(slug)) link(piece.slug, "compare contracts");
    else if (piece.with?.includes(slug)) link(piece.slug, "pairs with");
  }
  return links;
}

const read = (path) => path && existsSync(path) ? readFileSync(path, "utf8").trim() : undefined;

/** Work from the current source, including local edits, never a generated props cache. */
export function inspect(id, section = "contract", offset = 0) {
  const entry = resolveEntry(id);
  const { kind, slug, row } = entry;
  const files = paths(entry);
  const code = read(files.source);
  if (!code) throw new Error(`Missing catalogue source for ${entry.id}.`);
  const sample = read(files.sample);
  const source = relativePath(files.source);
  if (section === "source" || section === "sample") {
    const text = section === "source" ? code : sample;
    if (!text) throw new Error(`No standalone sample for ${entry.id}; inspect the source instead.`);
    const lines = text.split("\n");
    const excerpt = lines.slice(offset, offset + 100);
    return { id: entry.id, file: relativePath(files[section]), offset, next: offset + excerpt.length < lines.length ? offset + excerpt.length : null, code: excerpt.join("\n") };
  }
  const base = {
    ...summary(entry), source, description: entry.text,
    related: related(entry),
    contrasts: jobs.filter((job) => (job.take.includes(entry.name) || job.take.includes(slug)) && job.notWhen && job.notWhen !== "—").map((job) => job.notWhen),
  };
  const main = kind === "component" ? row.export : row.name;
  const exports = [main, ...(row.also ?? [])];
  const shape = analyse(slug, code, main);
  const model = read(files.model);
  const from = kind === "component" ? `@/stacks/${row.file.replace(/\.tsx?$/, "")}` : row.from;
  const props = shape.name === main && shape.propsText ? shape.propsText : signatures(files.source, code, exports);
  return {
    ...base, from, exports, props, outline: kind === "block" ? outlineOf(code, { name: main }) : undefined, required: row.needs ?? (shape.name === main ? shape.needs : []),
    model: model && modelTypes(files.model, model),
    samplePath: sample && relativePath(files.sample),
    example: sample?.slice(0, 4000),
    integration: kind === "block" ? ["Import it and pass typed product data and real callbacks; the sample shows the shape. Records and editors keep their own routes", ...screenOf(entry).map((prop) => SCREEN[prop])].join(". ") + "." : undefined,
  };
}

/** Suggest implementation options per intention. No layout template, quota or forced winner. */
export function compose(regions) {
  return regions.map((intent) => {
    const { items, notes, suggestions, unmatched } = search({ query: intent, limit: 6 });
    const options = items.map((item) => {
      const links = related(ids.get(item.id));
      return { ...item, links: links.slice(0, 6) };
    });
    return { intent, options, notes, unmatched, suggestions };
  });
}
