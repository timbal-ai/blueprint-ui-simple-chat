import { BLOCKS } from "./blocks.mjs";
import { HOUSE } from "../../src/house/catalog.ts";
import { isBlock, stacksRows } from "./rows.mjs";
import { SYNONYMS } from "./synonyms.mjs";
import { INTERACTIONS, NOTICES, QUIET, SPECIALIST_CATEGORIES, SPECIALIST_FOLDERS, SPECIALIST_WORDS, STACK_WORDS } from "./words.mjs";

/** Words that say nothing about which piece is meant, in English and in Spanish. */
const NOISE = new Set(
  [
    "a an and the of for to in on with by or as at it is are be that this from into over under my our your who what which how each every s i need",
    "if was were been would could should can have has had will than about much any when where its their there do does me we you they want please",
    "ui app page screen view component section thing show see before after against when their then",
    "de del la el los las un una unos unas y o en para con por que al mi mis su sus tu tus es son ver pantalla pagina vista antes despues segun contra sin necesito",
    "si ya sea como cual cuales quien cuando donde cuanto cuantos cuanta cuantas entender quiero saber hay sobre entre me nos ha he pueda poder",
  ]
    .join(" ")
    .split(" "),
);

/** Lower case, without accents: "aprobación" is "aprobacion". */
export const fold = (text) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
export const wordsOf = (text) => fold(text.replace(/([a-z0-9])([A-Z])/g, "$1 $2")).match(/[a-z0-9]+/g) ?? [];
export const identifier = (text) => fold(text).replace(/[\s_-]+/g, "");

/** Match the entire phrase: “plano de calles” must not fire for “pedido de compra”. */
export function noticesFor(words) {
  const query = ` ${words.flatMap(wordsOf).join(" ")} `;
  return NOTICES.filter((notice) => notice.words.some((phrase) => query.includes(` ${wordsOf(phrase).join(" ")} `)));
}

/** "Approving" and "approved" share a root; a record's state is not a stat. */
export const stem = (word) => {
  if (/^states?$/.test(word)) return "state";
  // Prefer an unambiguous plural to stripping arbitrary participles and
  // adjectives ("boarded" / "board", "medical" / "medic").
  return word.length > 4 ? word.replace(/ies$/, "y").replace(/(?:ing|es|s|e)$/, "") : word;
};

const SYNONYM_OF = new Map();
for (const group of SYNONYMS) {
  const stems = group.map((word) => stem(fold(word)));
  for (const one of stems) SYNONYM_OF.set(one, [...new Set([...(SYNONYM_OF.get(one) ?? []), ...stems])]);
}

/** The query as terms: each meaningful word with the stems that count as it (its own and its synonyms'). */
export function termsOf(words) {
  const seen = new Set();
  const terms = [];
  for (const word of wordsOf(words.join(" ").replace(/\blook\s+up\b/gi, "lookup"))) {
    if (NOISE.has(word)) continue;
    const base = stem(word);
    if (seen.has(base)) continue;
    seen.add(base);
    terms.push({ word, alts: [...new Set([base, ...(SYNONYM_OF.get(base) ?? [])])] });
  }
  return terms;
}

// No open-ended prefix matches: "ventas" is not "ventana", "pay" is not "payroll".
const hits = (words, alts) => words.filter((word) => alts.includes(word) || alts.includes(stem(word))).length;

// A flow is evidence about a gesture, not the name of a layout. Do not show the
// gallery or implementation names until the caller asks for implementations.
let flows;
export function flowNotes(words) {
  const terms = termsOf(words);
  if (!terms.length) return [];
  flows ??= [...stacksRows(), ...HOUSE].flatMap((row) => {
    const { slug, words: tags } = row;
    const jobs = BLOCKS[slug] ? [BLOCKS[slug].job, ...(BLOCKS[slug].also ?? [])] : INTERACTIONS[slug] ? [INTERACTIONS[slug]] : row.does && isBlock(row) ? [row.does.replace(/\.$/, "")] : [];
    return jobs.map((job) => ({ job, cues: wordsOf([job, ...(tags ?? []), ...(STACK_WORDS[slug] ?? [])].join(" ")) }));
  });
  // A whole sentence always brings words no flow uses ("CRM", "weekly"): they neither help nor
  // count against. A word few flows share ("signature") says more than one they all do ("review").
  const known = terms.map(({ alts }) => {
    const using = flows.filter(({ cues }) => hits(cues, alts)).length;
    return { alts, weight: using ? Math.log(1 + flows.length / using) : 0 };
  }).filter(({ weight }) => weight);
  const found = flows.map(({ job, cues }) => {
    const mine = known.filter(({ alts }) => hits(cues, alts));
    const direct = mine.filter(({ alts }) => hits(cues, alts.slice(0, 1))).length;
    return { job, count: mine.length, direct, score: mine.reduce((sum, { weight }) => sum + weight, 0) };
  })
    .filter(({ count }) => count >= Math.min(known.length, 2) && count > 0)
    .sort((a, b) => b.score - a.score || b.direct - a.direct);
  const enough = (found[0]?.score ?? 0) * 0.6;
  // One generic word in a long sentence is not an analogy.
  if (known.length === 1 && terms.length > 1) return [];
  return found.filter(({ score }) => score >= enough).slice(0, 5).map(({ job }) => job);
}

/**
 * Every piece as one shape: the house's blocks (whole pieces of work) and
 * pieces, with their job words as `tags`, and the base components.
 */
export function entriesOf(stacks, house, houseJobs) {
  return [
    ...house.map((row) => ({
      kind: isBlock(row) ? "block" : "house",
      id: `${isBlock(row) ? "block" : "house"}:${row.slug}`,
      slug: row.slug,
      name: row.name,
      category: houseJobs[row.job],
      text: row.does,
      aliases: [row.slug, row.name, ...(row.also ?? [])].map(identifier),
      // What a piece also exports counts as its name when it is a component (`SheetLines`), not a helper (`route`, `day`).
      nameWords: wordsOf(`${row.slug} ${row.name} ${(row.also ?? []).filter((name) => /^[A-Z]/.test(name)).join(" ")}`),
      tagWords: [...row.words, ...(STACK_WORDS[row.slug] ?? [])].flatMap(wordsOf),
      categoryWords: wordsOf(houseJobs[row.job]),
      textWords: wordsOf(row.does),
      workflow: BLOCKS[row.slug] && [BLOCKS[row.slug].job, ...(BLOCKS[row.slug].also ?? [])].flatMap(wordsOf),
      specialist: SPECIALIST_FOLDERS.test(row.from) || BLOCKS[row.slug]?.specialist,
      row,
    })),
    ...stacks.map((row) => ({
      kind: "component",
      id: `component:${row.slug}`,
      slug: row.slug,
      name: row.name,
      category: row.category,
      text: row.description,
      aliases: [row.slug, row.name, row.export, ...(row.also ?? [])].filter((name) => name !== "default").map(identifier),
      nameWords: [row.slug, row.name, ...(row.also ?? [])].flatMap(wordsOf),
      tagWords: (STACK_WORDS[row.slug] ?? []).flatMap(wordsOf),
      categoryWords: wordsOf(row.category),
      textWords: wordsOf(row.description),
      specialist: SPECIALIST_CATEGORIES.has(row.category),
      row,
    })),
  ];
}

const KINDS = ["house", "component", "block"];
/** Of the pieces that only mention a word in passing, a few: the ones named for it, or curated for its job, are the answer. */
const MENTIONS = 3;
const NAME_WEIGHT = 9;
const SPECIALIST = new Set(SPECIALIST_WORDS.map((word) => stem(fold(word))));

const relevance = (a, b) => Number(b.exact) - Number(a.exact) || Number(b.named || b.curated) - Number(a.named || a.curated) || b.score - a.score || b.primary - a.primary || a.entry.id.localeCompare(b.entry.id);

/** Compare actual actions. A precise component match must not eliminate a related workflow or vice versa. */
export function rank(entries, jobs, words) {
  const terms = termsOf(words);
  const query = identifier(words.join(" "));
  // A "payroll run" does not become an engineering query via run → trace.
  const specialistQuery = terms.some(({ word }) => SPECIALIST.has(stem(word)));
  const scored = new Map();
  const workflows = new Map(terms.map((term) => [term, []]));
  for (const entry of entries) {
    const exact = entry.aliases.includes(query) || entry.id === words.join(" ").toLowerCase();
    let matched = 0;
    let score = 0;
    let named = false;
    let tagged = false;
    const matches = [];
    let ownNames = 0;
    let primary = 0;
    for (const term of terms) {
      const { alts } = term;
      const inName = hits(entry.nameWords, alts) > 0;
      const inTags = hits(entry.tagWords, alts) > 0;
      const inWorkflow = entry.workflow && hits(entry.workflow, alts) > 0;
      // Named by the query's own word, not by a synonym of it ("review" does not name a code review for "approve").
      const ownName = hits(entry.nameWords, alts.slice(0, 1)) > 0;
      const inCategory = hits(entry.categoryWords, alts) > 0;
      const inText = hits(entry.textWords, alts);
      if (!inName && !inTags && !inWorkflow && !inCategory && inText === 0) continue;
      matched += 1;
      matches.push(term.word);
      if (inName || inTags || inWorkflow) primary += 1;
      if (ownName) ownNames += 1;
      tagged ||= inTags;
      named ||= inName || inTags || inCategory || inWorkflow;
      if (entry.workflow && (inName || inTags || inWorkflow)) workflows.get(term).push(entry);
      const directTag = inTags && hits(entry.tagWords, alts.slice(0, 1)) > 0;
      score += (ownName ? NAME_WEIGHT : inName ? 5 : 0) + (directTag ? 9 : inTags ? 5 : 0) + (inWorkflow ? 5 : 0) + (inCategory ? 2 : 0) + Math.min(inText, 2);
    }
    if (!matched && !exact) continue;
    // One shared word ("run") does not bring a technical piece into a longer business query.
    if (entry.specialist && !specialistQuery && !exact && matched < 2 && terms.length > 2) continue;
    if (!exact && !tagged) {
      // An incidental hit in a specialist area is weak. Never hide a specific
      // match, a catalogue name, or an aliased export like ContextMeter.
      if (entry.specialist && !specialistQuery && !ownNames && primary < 2) continue;
      if (QUIET.has(entry.slug) && matched < 2 && terms.length > 1) continue;
      if (entry.specialist && !specialistQuery) score *= 0.7;
    }
    scored.set(entry, { entry, matched, primary, matches, score, named, exact, curated: false });
  }

  // For equally complete matches, a distinctive constraint ("weight") says more than
  // a shared noun ("orders"). Split one name match across the workflows for each term.
  for (const group of workflows.values()) {
    const hits = group.map((entry) => scored.get(entry)).filter(Boolean);
    for (const hit of hits) hit.score += NAME_WEIGHT / hits.length;
  }

  // The curated tier: what a matching job takes ranks with the pieces named for the words.
  const need = Math.max(1, Math.ceil(terms.length / 2));
  const matchedJobs = jobs
    .map((job) => ({ job, matches: terms.filter(({ alts }) => hits(wordsOf(job.job), alts) > 0).map(({ word }) => word) }))
    .filter(({ matches }) => matches.length >= need)
    .sort((a, b) => b.matches.length - a.matches.length);
  for (const { job, matches } of matchedJobs) {
    for (const token of job.take) {
      const entry = entries.find((entry) => entry.kind !== "component" && (entry.name === token || entry.slug === token)) ?? entries.find((entry) => entry.slug === token);
      if (!entry) continue;
      const hit = scored.get(entry) ?? { entry, matched: 0, primary: 0, matches: [], score: 0, named: false, exact: false };
      if (hit.curated) continue;
      hit.curated = true;
      hit.matches = [...new Set([...hit.matches, ...matches])];
      hit.matched = hit.matches.length;
      hit.primary = Math.max(hit.primary, matches.length);
      hit.score += 5 * matches.length;
      scored.set(entry, hit);
    }
  }

  // When a whole interaction is a strong match, include its documented
  // companion (e.g. a time range controller), not every possible substitute.
  const leaders = new Map();
  for (const hit of scored.values()) {
    if (hit.primary >= 2) leaders.set(hit.entry.slug, hit.score);
  }
  for (const hit of scored.values()) {
    if (hit.entry.kind === "component" || !hit.primary) continue;
    const best = Math.max(0, ...(hit.entry.row.with ?? []).map((slug) => leaders.get(slug) ?? 0));
    if (best) hit.score += Math.min(best / 4, hit.score / 2);
  }
  const found = [...scored.values()].sort(relevance);
  const result = { terms, jobs: matchedJobs.slice(0, 5).map((item) => item.job), missed: [] };
  for (const kind of KINDS) {
    result[kind] = found.filter((hit) => hit.entry.kind === kind);
  }
  if (!found.length) result.missed = nearWords(terms, entries);
  return result;
}

/** Show strong alternatives together. Don't fill a category with incidental mentions. */
export function choices(result, limit = 10) {
  const best = Math.max(0, ...KINDS.map((kind) => result[kind][0]?.primary ?? 0));
  const lists = KINDS.map((kind) => {
    const hits = result[kind];
    const floor = Math.max(1, Math.ceil((hits[0]?.primary ?? 0) / 2));
    return hits.filter((hit) => hit.exact || (hit.primary >= floor && (hit.primary > 1 || hit.curated || best < 2)));
  });
  const all = lists.flat().sort(relevance);
  if (!all.length) return KINDS.flatMap((kind) => result[kind]).sort(relevance).slice(0, Math.min(limit, MENTIONS));
  // Promote the best relevant result of each family into the first page,
  // keeping the rest in a stable order even when the client paginates.
  const first = lists.flatMap((list) => list.slice(0, 1)).sort(relevance);
  const rest = all.filter((hit) => !first.includes(hit));
  const cut = 10 - first.length;
  return [...[...first, ...rest.slice(0, cut)].sort(relevance), ...rest.slice(cut)].slice(0, limit);
}

function distance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i++) {
    let previous = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const current = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
      previous = current;
    }
  }
  return row[b.length];
}

/** For a query nothing matched: the catalogue's words that are spelled closest to each of its words. */
function nearWords(terms, entries) {
  const counts = new Map();
  for (const entry of entries) for (const word of [...entry.nameWords, ...entry.tagWords, ...entry.textWords]) if (word.length > 3) counts.set(word, (counts.get(word) ?? 0) + 1);
  for (const group of SYNONYMS) for (const word of group) counts.set(fold(word), (counts.get(fold(word)) ?? 0) + 1);
  return terms.map(({ word }) => {
    const limit = word.length > 5 ? 2 : 1;
    const near = [...counts]
      .map(([other, count]) => ({ other, count, gap: distance(word, other) }))
      .filter((item) => item.gap > 0 && item.gap <= limit)
      .sort((a, b) => a.gap - b.gap || b.count - a.count)
      .slice(0, 5)
      .map((item) => item.other);
    return { word, near };
  });
}
