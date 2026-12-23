import { config } from "@/app/config";

/**
 * What a tool is doing, in the person's words: the product's own label
 * (`config.copilot.toolLabels` in `src/app/config.ts`) when it has one;
 * otherwise its name read aloud, `knowledge_base_query` and `getWeather` as
 * "Knowledge base query" and "Get weather". The thread's steps and the
 * copilot's pill say the same.
 */
export function toolLabel(toolName: string) {
  const known = config.copilot?.toolLabels[toolName];
  if (known) return known;
  const words = toolName
    .replace(/_/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}
