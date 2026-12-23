import type { ComponentType } from "react";

import { HOUSE, HOUSE_JOBS, type HouseJob, type HousePiece } from "@/house/catalog";

type Module = Record<string, unknown>;

// Each sample loads on its own, as the library's do.
const samples = import.meta.glob<Module>("/src/gallery/house/*.tsx");
const sampleTexts = import.meta.glob<string>("/src/gallery/house/*.tsx", { query: "?raw", import: "default" });

const samplePath = (slug: string) => `/src/gallery/house/${slug}.tsx`;

export const housePath = (piece: HousePiece) => `/gallery/house/${piece.slug}`;

export const findHouse = (slug: string | undefined) => HOUSE.find((piece) => piece.slug === slug);

/** The shelf's groups, in the order of `HOUSE_JOBS`, without the jobs that have no piece. */
export function houseByJob(pieces: HousePiece[] = HOUSE) {
  return (Object.keys(HOUSE_JOBS) as HouseJob[])
    .map((job) => ({ job, label: HOUSE_JOBS[job], pieces: pieces.filter((piece) => piece.job === job) }))
    .filter((group) => group.pieces.length > 0);
}

/** The line a page writes to use it. */
export const houseUsage = (piece: HousePiece) => `import { ${[piece.name, ...(piece.also ?? [])].join(", ")} } from "${piece.from}";`;

export async function loadHouseSample(piece: HousePiece): Promise<ComponentType> {
  const load = samples[samplePath(piece.slug)];
  if (!load) throw new Error(`src/gallery/house/${piece.slug}.tsx is missing.`);
  const module = await load();
  if (typeof module.default !== "function") throw new Error(`src/gallery/house/${piece.slug}.tsx has no default export.`);
  return module.default as ComponentType;
}

export async function loadHouseSampleText(piece: HousePiece): Promise<string | null> {
  const load = sampleTexts[samplePath(piece.slug)];
  return load ? (await load()).trim() : null;
}
