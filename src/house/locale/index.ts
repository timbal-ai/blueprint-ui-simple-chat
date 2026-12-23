import { config } from "@/app/config";
import type { Locale } from "@/house/config";

import { en, type Words } from "./en";
import { es } from "./es";

export type { Words };

const PACKS: Record<Locale, Words> = { en, es };

/**
 * Every word the house, the shell and the chat say, in the config's language.
 * the base's own words follow the same setting through `bun run stacks:sync`
 * (`scripts/locales`).
 */
export const words: Words = PACKS[config.locale];
