import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

interface SuggestionsProps {
  items: readonly { label: string; description?: string; icon?: ReactNode }[];
  onSelect: (label: string) => void;
  className?: string;
}

export function Suggestions({ items, onSelect, className }: SuggestionsProps) {
  if (!items.length) return null;
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {items.map(({ label, description, icon }, i) => (
        <button
          key={i}
          type="button"
          aria-description={description}
          className="flex min-h-8 max-w-full items-center gap-1.5 rounded-2xl px-3 py-1.5 text-left text-sm leading-5 wrap-anywhere text-ink inset-ring inset-ring-ink/14 outline-none hover:bg-fill-hover focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-background active:bg-fill-selected"
          onClick={() => onSelect(label)}
        >
          {icon}{label}
        </button>
      ))}
    </div>
  );
}
