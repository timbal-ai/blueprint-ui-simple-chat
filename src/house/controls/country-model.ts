import { fold } from "./choice-model";

export interface CallingRegion {
  code: string;
  prefix: `+${string}`;
  aliases?: readonly string[];
}

const aliases: Record<string, string[]> = { GB: ["UK", "Britain"], US: ["USA", "EEUU", "EE.UU."], AE: ["UAE"], KR: ["Korea"] };

export function countryOptions(regions: readonly CallingRegion[], locale: string) {
  const names = new Intl.DisplayNames(locale, { type: "region", fallback: "none" });
  return regions.flatMap(region => {
    const code = region.code.toUpperCase();
    if (!/^[A-Z]{2}$/.test(code) || !/^\+[1-9]\d{0,5}$/.test(region.prefix)) return [];
    const label = names.of(code);
    if (!label) return [];
    const flag = String.fromCodePoint(...Array.from(code, c => c.charCodeAt(0) + 127397));
    const terms = [code, ...aliases[code] ?? [], ...region.aliases ?? []].map(fold);
    return [{ ...region, code, label, flag, terms }];
  }).sort((a, b) => a.label.localeCompare(b.label, locale));
}

export function filterCountries(options: ReturnType<typeof countryOptions>, query: string, recent: readonly string[]) {
  const term = fold(query);
  const rank = (code: string) => recent.includes(code) ? recent.indexOf(code) : recent.length;
  if (!term) return [...options].sort((a, b) => rank(a.code) - rank(b.code));
  if (/^\+?\d*$/.test(term)) return options.filter(o => o.prefix.slice(1).startsWith(term.replace("+", "")));
  return options.filter(o => fold(o.label).includes(term) || o.terms.some(t => t.startsWith(term)))
    .sort((a, b) => Number(b.terms.includes(term)) - Number(a.terms.includes(term)));
}
