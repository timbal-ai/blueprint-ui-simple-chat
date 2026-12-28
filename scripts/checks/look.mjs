/**
 * The product's look (`look` in src/app/config.ts), read from its code. The stylesheet already holds every shade
 * of the accent to its contrast, so what is left to check is what a formula cannot decide.
 *
 *   lookProblems(config, nav) → [{ where: "config" | "nav", message, warn? }]
 */
const channel = (value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);

/** `#rrggbb` → OKLCH: lightness 0–1, chroma, hue in degrees. */
export function oklch(hex) {
  const [r, g, b] = [1, 3, 5].map((at) => channel(parseInt(hex.slice(at, at + 2), 16) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const y = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return { l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, c: Math.hypot(a, y), h: ((Math.atan2(y, a) * 180) / Math.PI + 360) % 360 };
}

/** Degrees between two accents. A near-grey has no hue: it is only close to another near-grey. */
export function hueApart(one, two) {
  const [a, b] = [oklch(one), oklch(two)];
  if (a.c < 0.04 || b.c < 0.04) return a.c < 0.04 && b.c < 0.04 ? 0 : 180;
  const apart = Math.abs(a.h - b.h);
  return Math.min(apart, 360 - apart);
}

/** What fits in a line across the top and is still read at a glance; with more, a rail names and groups them. */
export const BAR_PLACES = 5;

/** The kit's own blue: what a product has when nobody chose. */
export const DEFAULT_ACCENT = "#0990ff";

export function lookProblems(config, nav) {
  const look = /\blook:\s*\{([^}]*)\}/.exec(config)?.[1];
  if (!look) return [{ where: "config", message: "no `look`: the accent, the place of the menu, its ground and the corners (registry/design.md §3, R9)" }];
  const problems = [];
  const accent = /\baccent:\s*"([^"]*)"/.exec(look)?.[1] ?? "";
  if (!/^#[0-9a-fA-F]{6}$/.test(accent)) problems.push({ where: "config", message: `the accent is ${accent ? `"${accent}"` : "missing"}: one colour, \`#rrggbb\` (R9)` });
  else {
    const { l, c, h } = oklch(accent);
    if (accent.toLowerCase() === DEFAULT_ACCENT) problems.push({ where: "config", warn: true, message: "the accent is still the kit's blue: every product nobody dressed wears it. The brand's colour, or the first that suits in `bun run design:direction` (registry/design.md §3, R9)" });
    if (c > 0.17 && h > 15 && h < 36 && l > 0.52) problems.push({ where: "config", message: `${accent} is the red of what destroys: a button in it reads as "delete". Take it deeper, to a wine or a brick (R9)` });
    if (l > 0.86) problems.push({ where: "config", warn: true, message: `${accent} is so light that its buttons and marks will be drawn much deeper than it. Give the deep companion of the brand's colour here and leave the light one to the logotype (R9)` });
  }
  if (/\bnav:\s*"top"/.test(look)) {
    const places = [...nav.replace(/\.\.\.\(config\.showcase[\s\S]*?: \[\]\),/, "").replace(/export const NAV_FOOTER[\s\S]*/, "").matchAll(/\bto:\s*"/g)].length;
    if (/\bchildren:\s*\[/.test(nav)) problems.push({ where: "nav", message: "rows under a row, and the places are across the top, where they cannot be seen: `nav: \"rail\"` for these (R9)" });
    else if (places > BAR_PLACES) problems.push({ where: "nav", message: `${places} places in a line across the top: \`nav: "rail"\` names, groups and counts them; the bar is for ${BAR_PLACES} at most (R9)` });
  }
  return problems;
}
