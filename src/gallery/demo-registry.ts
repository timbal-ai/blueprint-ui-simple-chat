import type { Demo } from "@/gallery/demo";

export const LAYERS = ["primitives", "blocks", "archetypes", "templates"] as const;
export type Layer = (typeof LAYERS)[number];

export const LAYER_LABEL: Record<Layer, string> = {
  primitives: "Primitives",
  blocks: "Blocks",
  archetypes: "Archetypes",
  templates: "Templates",
};

const modules = import.meta.glob<{ default: Demo }>("./demos/*/*.demo.tsx");

export interface DemoEntry {
  layer: Layer;
  name: string;
  load: () => Promise<{ default: Demo }>;
}

/** Every demo file on disk, by layer then name. Each loads on its own, so one broken demo never takes the rest down. */
export const DEMOS: DemoEntry[] = Object.entries(modules)
  .flatMap(([path, load]) => {
    const match = /^\.\/demos\/([^/]+)\/([^/]+)\.demo\.tsx$/.exec(path);
    const layer = LAYERS.find((candidate) => candidate === match?.[1]);
    return match && layer ? [{ layer, name: match[2], load }] : [];
  })
  .sort((a, b) => LAYERS.indexOf(a.layer) - LAYERS.indexOf(b.layer) || a.name.localeCompare(b.name));

export function findDemo(layer: string | undefined, name: string | undefined) {
  return DEMOS.find((entry) => entry.layer === layer && entry.name === name);
}

/** `data-table` → `Data table`. */
export function demoLabel(name: string) {
  const words = name.replace(/-/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}
