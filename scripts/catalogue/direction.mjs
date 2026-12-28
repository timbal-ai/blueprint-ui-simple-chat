/**
 * A direction for a product that has none yet. Left to itself, whoever builds takes the same opening, the same blue and
 * the same three cards every time. So the options come in an order drawn for this product, and the builder takes the
 * first one of each list that fits the work. The same product always gets the same order; another gets another.
 *
 *   bun run design:direction "<product and what it is for>"
 *     --places=7        how many places its menu will have: a bar across the top is only offered to a product with few
 *     --draw=2          the next order, when the person did not like where the first one led
 *     --recent=<file>   prints of what the host built last (`design:variety --json`): what they used goes to the end
 */
import { fileURLToPath } from "node:url";

import { BAR_PLACES, hueApart } from "../checks/look.mjs";
import { root } from "./registry.mjs";
import { examplePrints, readPrints } from "./variety.mjs";

/** Each opening of `StartPage`, with the work it is for (`registry/starts.md` §1). */
export const OPENINGS = {
  stage: "the work is done on a map, a plan, a calendar or a board, and it deserves the whole page",
  turn: "cases are settled one by one and in order, and the first one matters more than the list",
  day: "somebody lives the day in order: a round, a shift, an event, a route",
  brief: "somebody has one minute and wants to be told, not to look for it",
  split: "one figure or one curve rules the rest",
  scene: "a place or a stretch of hours is read first, and then what surrounds it",
  ask: "several areas, and most questions have no screen of their own",
  surface: "one tool open all day (a board, a rota, an inbox): no StartPage, with its `@surface` reason",
};

/** Accents that hold in light and dark. A brand's own colour always comes before any of these. */
export const ACCENTS = {
  cobalt: "#2563d9", sky: "#1391c9", petrol: "#0f7892", teal: "#0a9a94", forest: "#1f7a54", green: "#2f9e5b", olive: "#7d8b1f", amber: "#c98a00",
  orange: "#d9720f", clay: "#b8623a", wine: "#9c2f4b", magenta: "#c9317f", plum: "#9b3fa8", violet: "#8250df", indigo: "#5b5bf0", graphite: "#3a3f4b",
};
/** `navy` and `forest` are left out: `brand` is that same depth in the product's own hue, so it never clashes with it. */
const RAILS = ["dark", "brand", "white", "light", "sand", "mist", "tint"];

/** What a start can say after its opening, one family of pieces each (`registry/starts.md` §3). */
const VOICES = {
  "a person to reach": ["contact-card", "profile-header", "customer-note"],
  "one case to settle here": ["a whole block: preview the ones of this job"],
  "how it goes against before": ["metric-switch", "dual-line-chart", "slope-chart", "kpi-card"],
  "what runs out, and when": ["document-list", "countdown", "renewal-notice-window"],
  "what happened without you": ["activity-timeline", "since-visit", "change-digest"],
  "who carries how much": ["limit-bars", "gap-chart", "rank-chart"],
  "the target": ["goal-rings", "target-bars", "budget-pace", "threshold-gauge"],
  "what it is made of": ["treemap-chart", "waffle-chart", "stack-chart", "donut-chart"],
  "when it gets busy": ["hour-heatmap", "activity-heatmap", "day-strips"],
  "each site or team by its own": ["a panel each: one large figure, a split bar, one line"],
};

/** The same words give the same numbers, on any machine. */
function dice(text) {
  let seed = 2166136261;
  for (const char of text.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim()) seed = Math.imul(seed ^ char.codePointAt(0), 16777619) >>> 0;
  return () => {
    seed = (seed + 0x6d2b79f5) >>> 0;
    let t = Math.imul(seed ^ (seed >>> 15), seed | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(items, roll) {
  const list = [...items];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(roll() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

/** Few places can go either way. With more, or while nobody has said how many, it is a rail. */
const menu = (drawn, places) => (places === undefined ? ["rail", "top"] : places > BAR_PLACES ? ["rail"] : drawn);

/** What was used lately goes to the end, the latest last. */
const stale = (items, times) => [...items].sort((a, b) => times(a) - times(b));

export function direction({ product, places, draw = 1, recent = [] }) {
  const roll = dice(`${draw} ${product}`);
  const used = (key) => (item) => recent.filter((one) => one.look?.[key] === item || one[key] === item).length;
  const openings = stale(shuffle(Object.keys(OPENINGS), roll), used("opening"));
  const accents = stale(shuffle(Object.keys(ACCENTS), roll), (name) => recent.filter((one) => one.look && hueApart(one.look.accent, ACCENTS[name]) < 25).length);
  const examples = shuffle(examplePrints(root), roll);
  // Two ideas from two trades that open in different ways: what is taken from each is an idea, not its page.
  const first = examples[0];
  const second = examples.find((one) => first && one.opening !== first.opening);
  return {
    product, draw,
    how: "Each list is in this product's own order. Take the first entry that fits the work, not the one you know best; when you pass one over, DESIGN.md says why in a few words. What the person asked for comes before all of this.",
    opening: openings.map((name) => ({ opening: name, when: OPENINGS[name] })),
    accent: accents.slice(0, 6).map((name) => ({ name, hex: ACCENTS[name] })),
    menu: menu(stale(shuffle(["rail", "top"], roll), used("nav")), places),
    ground: stale(shuffle(RAILS, roll), used("rail")).slice(0, 4),
    corners: stale(shuffle(["soft", "medium", "tight"], roll), used("corners")),
    then: shuffle(Object.keys(VOICES), roll).slice(0, 5).map((says) => ({ says, pieces: stale(shuffle(VOICES[says], roll), (piece) => recent.filter((one) => one.cards?.includes(piece)).length).join(", ") })),
    borrow: [first, second].filter(Boolean).map(({ name }) => `src/gallery/starts/${name}.tsx`),
    limits: `The menu is not a matter of taste: \`top\` is for ${BAR_PLACES} places or fewer, none under another and none that has to say a count; everything else is a rail${places === undefined ? " (say how many there are with --places)" : ""}. The first opening that fits is a starting point to sketch, not a verdict: if the sketch does not show this trade, take the next.`,
  };
}

function main(args) {
  const product = args.filter((arg) => !arg.startsWith("--")).join(" ").trim();
  const option = (name) => args.find((arg) => arg.startsWith(`--${name}=`))?.slice(name.length + 3);
  if (!product) return console.log('Usage: bun run design:direction "<product and what it is for>" [--places=7] [--draw=2] [--recent=prints.json]');
  const recent = option("recent");
  const found = direction({ product, places: Number(option("places")) || undefined, draw: Number(option("draw")) || 1, recent: recent ? readPrints(recent) : [] });
  if (args.includes("--json")) return console.log(JSON.stringify(found, null, 2));
  const list = (title, lines) => console.log(`\n${title}\n${lines.map((text, i) => `  ${i + 1}. ${text}`).join("\n")}`);
  console.log(found.how);
  list("How it opens (registry/starts.md §1)", found.opening.map(({ opening, when }) => `${opening.padEnd(8)}${when}`));
  list("Accent, unless the brand has one", found.accent.map(({ name, hex }) => `${name.padEnd(10)}${hex}`));
  list("Where the places are", found.menu);
  list("The ground under them", found.ground);
  list("Corners", found.corners);
  list("What it says after the opening: one to three, the ones this person would ask", found.then.map(({ says, pieces }) => `${says}: ${pieces}`));
  console.log(`\nBorrow one idea from each, and neither's page:\n${found.borrow.map((path) => `  ${path}`).join("\n")}\n\n${found.limits}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
