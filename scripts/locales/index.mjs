/**
 * The language a base component speaks: the project's, set once in
 * `src/app/config.ts` (`locale`, `currency`). English is the base's own and
 * needs no pack; another language is a pack beside this file (`es.mjs`,
 * `ca.mjs`), its words as data. The sync applies rule 6 last, both after a source rebuild
 * and when changing just the language of the vendored snapshot.
 */

import { readFileSync } from "node:fs";

import { ca } from "./ca.mjs";
import { es } from "./es.mjs";

const PACKS = { es, ca };
const CONFIG = new URL("../../src/app/config.ts", import.meta.url);
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The language and the currency the config names, read as text: the sync runs without the app. */
export function projectLanguage() {
  const text = readFileSync(CONFIG, "utf8");
  const locale = /^\s*locale:\s*"(\w+)"/m.exec(text)?.[1];
  const currency = /^\s*currency:\s*"([A-Z]{3})"/m.exec(text)?.[1];
  if (!locale || !currency) throw new Error('stacks-sync: src/app/config.ts names no `locale: "…"` or `currency: "…"`: the sync reads both from it.');
  if (locale !== "en" && !Object.hasOwn(PACKS, locale)) throw new Error(`stacks-sync: no language pack for "${locale}" in scripts/locales (there is ${Object.keys(PACKS).join(", ")}).`);
  return { locale, currency };
}

/** In reverse, recover the skinned English source using the very same rules, last first. */
export function translate(code, path, { locale, currency }, reverse = false) {
  if (!path.startsWith("ui/")) return code;
  if ((locale !== "en" && !Object.hasOwn(PACKS, locale)) || !/^[A-Z]{3}$/.test(currency)) throw new Error("stacks-sync: invalid snapshot language or currency.");
  const pack = PACKS[locale];
  const formats = currency === "USD" ? [] : [['currency = "USD"', `currency = "${currency}"`]];
  if (pack) formats.push(['"en-US"', `"${pack.intl}"`], ...pack.everywhere);
  const words = pack?.words[path] ?? [];
  // Some file-specific rules consume translated formats (e.g. reordered Spanish weekdays).
  const rules = [...formats, ...words];
  let next = code;
  for (const rule of reverse ? rules.reverse() : rules) {
    const [english, local] = Array.isArray(rule) ? rule : [rule.line, rule.to];
    const [from, to] = reverse ? [local, english] : [english, local];
    const before = next;
    if (Array.isArray(rule)) next = next.replaceAll(from, () => to);
    else next = next.replace(new RegExp(`^([ \\t]*)${escape(from)}$`, "gm"), (_, indent) => indent + to);
    if (next === before && words.includes(rule)) {
      throw new Error(`stacks-sync: src/stacks/${path} no longer matches \`${from.slice(0, 90)}\`. Check the vendored snapshot and scripts/locales/${locale}.mjs.`);
    }
  }
  return next;
}
