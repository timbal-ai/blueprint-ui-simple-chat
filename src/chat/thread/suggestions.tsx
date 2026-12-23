import { useResolvedSuggestions, useThreadRuntime, type SuggestionsSlotProps } from "@timbal-ai/timbal-react";

import { Suggestions as StarterPrompts } from "@/house/conversation/suggestions";

/**
 * Starter prompts. Clicking one sends it:
 * its `prompt` when it has one (where what the agent should know about the
 * screen goes), its title otherwise.
 *
 * Renders nothing without suggestions. Pass real ones for the product: a
 * starter earns its place by naming something this agent actually does.
 */
export function Suggestions({ suggestions, className }: SuggestionsSlotProps) {
  const items = useResolvedSuggestions(suggestions);
  const runtime = useThreadRuntime();
  if (!items || items.length === 0) return null;

  return (
    <StarterPrompts
      // A chip is its label. One with an icon of its own keeps it.
      items={items.map((item) => ({ label: item.title, description: item.description, icon: item.icon }))}
      onSelect={(label) => {
        const picked = items.find((item) => item.title === label);
        runtime.append({ role: "user", content: [{ type: "text", text: picked?.prompt ?? label }] });
      }}
      className={className}
    />
  );
}
