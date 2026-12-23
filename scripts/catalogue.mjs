#!/usr/bin/env node
// Text client of the same registry used by the local design MCP.
import { compose, inspect, search } from "./catalogue/registry.mjs";
import { review } from "./catalogue/review.mjs";
import { flowNotes } from "./catalogue/search.mjs";

const [mode, ...rest] = process.argv.slice(2);
const words = rest.filter((arg) => !arg.startsWith("--"));
const kind = rest.find((arg) => arg.startsWith("--kind="))?.slice(7);
const json = rest.includes("--json");
const print = (data) => console.log(JSON.stringify(data, null, 2));

function flows() {
  const notes = flowNotes(words);
  if (!words.length) return console.log("Usage: bun run ux:find <short action and constraint>");
  if (!notes.length) return console.log("No matching local flow. Try fewer words or use the brief; mark any unobserved behaviour as a hypothesis.");
  console.log("Local examples, not evidence about your users. Keep only behaviour that fits:");
  for (const note of notes) console.log(`- ${note}.`);
}

function find() {
  const result = search({ query: words.join(" "), kind });
  if (json) return print(result);
  if (!words.length) {
    console.log(`Search ${result.total} pieces with an English or Spanish task. Optional: --kind=block, --kind=component or --kind=house.`);
    for (const [category, count] of Object.entries(result.categories)) console.log(`${category} (${count})`);
    return;
  }
  for (const note of result.notes) console.log(`Note: ${note}`);
  if (result.unmatched?.length) console.log(`Not matched by the leading result: ${result.unmatched.join(", ")}.`);
  if (!result.items.length) {
    for (const { word, near } of result.suggestions) console.log(`  ${word}: did you mean ${near.join(", ")}?`);
    return;
  }
  for (const { id, name, use, purpose, guidance, routes } of result.items) {
    console.log(`${id} · ${use} ${name} — ${purpose.length > 155 ? `${purpose.slice(0, 152)}…` : purpose}`);
    if (guidance) console.log(`  ${guidance}`);
    if (routes) console.log(`  Works as a screen: ${routes.join(", ")}`);
  }
  for (const job of result.alternatives) {
    console.log(`${job.job} → ${job.take.join(", ")}${job.notWhen && job.notWhen !== "—" ? ` · not when: ${job.notWhen}` : ""}`);
  }
  console.log("Compare contracts with `bun run stacks:show <id…>`. Only with local browser access: `bun run design:preview <id>`.");
}

function show(piece) {
  console.log(`\n# ${piece.id} · ${piece.category}\n${piece.purpose}\nSource: ${piece.source}`);
  if (piece.preview) console.log(`Preview: ${piece.preview}`);
  for (const note of [piece.guidance, piece.integration, ...piece.contrasts]) if (note) console.log(note);
  for (const { id, relation } of piece.related) console.log(`${relation}: ${id}`);
  if (piece.outline) console.log(piece.outline.join("\n"));
  if (piece.from) console.log(`\nimport { ${piece.exports.join(", ")} } from "${piece.from}";`);
  if (piece.props) console.log(piece.props);
  if (piece.model) console.log(piece.model);
  if (piece.example) console.log(`\n// ${piece.samplePath}\n${piece.example}`);
}

try {
  if (mode === "flows") flows();
  else if (mode === "find") find();
  else if (mode === "show" && words.length) {
    const pieces = words.map((name) => inspect(name));
    if (json) print(pieces);
    else pieces.forEach(show);
  } else if (mode === "compose" && words.length) print(compose(words));
  else if (mode === "review") print(review(words[0]));
  else throw new Error("usage: node scripts/catalogue.mjs flows <words> | find [words] | show <id…> | compose <intent…> | review [route]");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
