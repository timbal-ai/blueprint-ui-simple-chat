import { useResolvedSuggestions, useThreadRuntime, type SuggestionsSlotProps } from "@timbal-ai/timbal-react";
import { cn } from "@/lib/utils";

import { Button } from "@/ui/button";

/**
 * Starter prompts, as the platform draws them: capsules on the paper button
 * face, in a centred row that wraps. Clicking one sends it.
 *
 * Renders nothing without suggestions. Pass real ones for the product
 * (`<Thread suggestions={…} />`): a starter earns its place by naming
 * something this agent actually does.
 */
export function Suggestions({ suggestions, className }: SuggestionsSlotProps) {
  const items = useResolvedSuggestions(suggestions);
  const runtime = useThreadRuntime();
  if (!items || items.length === 0) return null;

  return (
    <ul aria-label="Suggested prompts" className={cn("flex flex-wrap justify-center gap-2", className)}>
      {items.map((suggestion) => (
        <li key={suggestion.prompt ?? suggestion.title}>
          <Button
            round
            title={suggestion.description}
            className="[&_svg]:size-4"
            onClick={() =>
              runtime.append({
                role: "user",
                content: [{ type: "text", text: suggestion.prompt ?? suggestion.title }],
              })
            }
          >
            {suggestion.icon}
            {suggestion.title}
          </Button>
        </li>
      ))}
    </ul>
  );
}
