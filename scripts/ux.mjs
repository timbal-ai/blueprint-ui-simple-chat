import { flowNotes } from "./catalogue/search.mjs";

const words = process.argv.slice(2);
const notes = flowNotes(words);
if (!words.length) {
  console.log("Usage: bun run ux:find <short action and constraint>");
} else if (!notes.length) {
  console.log("No matching local flow. Try fewer words or use the brief; mark any unobserved behaviour as a hypothesis.");
} else {
  console.log("Local examples, not evidence about your users. Keep only behaviour that fits:");
  for (const note of notes) console.log(`- ${note}.`);
}
