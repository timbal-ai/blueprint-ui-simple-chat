import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { BLOCKS } from "./blocks.mjs";

const ROOT = resolve(import.meta.dirname, "../..");
export const STACKS_CATALOG = join(ROOT, "src/stacks/catalog.ts");
export const HOUSE_CATALOG = join(ROOT, "src/house/catalog.ts");
export const JOBS = join(ROOT, "registry/jobs.md");

/** The base components' rows, from `src/stacks/catalog.ts`. */
export function stacksRows() {
  if (!existsSync(STACKS_CATALOG)) throw new Error("src/stacks/catalog.ts is missing: restore it from git.");
  return JSON.parse(/export const STACKS: StackItem\[\] = (\[[\s\S]*\]);\s*$/.exec(readFileSync(STACKS_CATALOG, "utf8"))[1]);
}

const WORK = /^@\/house\/(?:stock|money|assistant|usage|reliability|delivery|access|planning|files)\//;
/** A block is a house piece that carries a whole piece of work, with its sample; the rest are pieces to build with. */
export const isBlock = (row) => Boolean(row.sample && (WORK.test(row.from) || BLOCKS[row.slug]));

/** The house's rows and jobs, from `src/house/catalog.ts` (plain data: node reads it as it is). */
export async function houseCatalog() {
  const { HOUSE, HOUSE_JOBS } = await import(pathToFileURL(HOUSE_CATALOG).href);
  return { rows: HOUSE, jobs: HOUSE_JOBS };
}

/**
 * The curated tier: `registry/jobs.md`, one row per job, `| Job | Take | Not when |`.
 * What a row takes is every `code` span of its second cell that names a piece:
 * a slug (`payment-allocation`) or a house piece by its name (`TablePanel`).
 */
export function parseJobs(text) {
  const jobs = [];
  for (const line of text.split("\n")) {
    const cells = line.split("|").slice(1, -1).map((cell) => cell.trim());
    if (cells.length < 3 || /^-+$/.test(cells[0]) || cells[0] === "Job") continue;
    const take = [...cells[1].matchAll(/`([^`]+)`/g)].map((match) => match[1]).filter((token) => /^(?:[a-z0-9-]+|[A-Za-z][A-Za-z0-9]*)$/.test(token));
    if (take.length > 0) jobs.push({ job: cells[0], take, notWhen: cells[2] });
  }
  return jobs;
}

export function jobRows() {
  return existsSync(JOBS) ? parseJobs(readFileSync(JOBS, "utf8")) : [];
}
