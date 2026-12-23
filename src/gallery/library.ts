import type { ComponentType } from "react";

import { STACKS, type StackItem } from "@/stacks/catalog";

type Module = Record<string, unknown>;

// Every source and every sample loads on its own: opening one piece never
// pulls the others, and a piece that fails takes nothing down with it.
const sources = import.meta.glob<Module>("/src/stacks/ui/*.tsx");
const samples = import.meta.glob<Module>("/src/stacks/samples/*.tsx");
// The same samples as text: the working use of a component, to be read and copied.
const sampleTexts = import.meta.glob<string>("/src/stacks/samples/*.tsx", { query: "?raw", import: "default" });

/** Where a component runs in the gallery. */
export const piecePath = (item: StackItem) => `/gallery/components/${item.slug}`;

export function findStack(slug: string | undefined) {
  return STACKS.find((item) => item.slug === slug);
}

const samplePath = (slug: string) => `/src/stacks/samples/${slug}.tsx`;

/** A sample passes a component the props it cannot render without. */
export function hasSample(slug: string) {
  return samplePath(slug) in samples;
}

/** The source of a component's sample, or null when it renders with no props and has none. */
export async function loadSampleText(slug: string): Promise<string | null> {
  const load = sampleTexts[samplePath(slug)];
  return load ? (await load()).trim() : null;
}

/** What a page writes to use it. */
export function usageLine(item: StackItem) {
  const path = `@/stacks/${item.file.replace(/\.tsx?$/, "")}`;
  return item.export === "default" ? `import ${item.name.replace(/\W/g, "")} from "${path}";` : `import { ${item.export} } from "${path}";`;
}

/** The thing to render: its sample when it has one, otherwise the piece itself, which then takes no props. */
export async function loadStack(item: StackItem): Promise<ComponentType> {
  const sample = samples[samplePath(item.slug)];
  if (sample) {
    const module = await sample();
    if (typeof module.default !== "function") throw new Error(`src/stacks/samples/${item.slug}.tsx has no default export.`);
    return module.default as ComponentType;
  }
  const load = sources[`/src/stacks/${item.file}`];
  if (!load) throw new Error(`src/stacks/${item.file} is missing: run \`bun run stacks:sync\`.`);
  const module = await load();
  const piece = module[item.export];
  if (piece === undefined || piece === null) throw new Error(`src/stacks/${item.file} does not export ${item.export}.`);
  return piece as ComponentType;
}
